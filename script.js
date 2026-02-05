/**
 * CPR Number Validator
 * Danish Personal Identification Number validation and generation
 */

(function () {
    'use strict';

    // DOM Elements
    const cprInput = document.getElementById('cpr-input');
    const validListSection = document.getElementById('valid-list-section');
    const maleList = document.getElementById('male-list');
    const femaleList = document.getElementById('female-list');
    const maleCount = document.getElementById('male-count');
    const femaleCount = document.getElementById('female-count');
    const resultSection = document.getElementById('result-section');
    const statusEl = document.getElementById('status');
    const genderEl = document.getElementById('gender');
    const ageYearsEl = document.getElementById('age-years');
    const ageDaysEl = document.getElementById('age-days');

    // Store generated CPRs for filtering
    let cachedCPRs = { males: [], females: [], datePrefix: '' };

    // Modulo 11 weights
    const WEIGHTS = [4, 3, 2, 7, 6, 5, 4, 3, 2, 1];

    /**
     * Calculate the century from 7th digit and 2-digit year
     * @param {number} year - 2-digit year (0-99)
     * @param {number} digit7 - 7th digit of CPR (0-9)
     * @returns {number} Century (1800, 1900, or 2000)
     */
    function getCentury(year, digit7) {
        if (year >= 0 && year <= 36) {
            if (digit7 >= 0 && digit7 <= 3) return 1900;
            if (digit7 === 4) return 2000;
            if (digit7 >= 5 && digit7 <= 8) return 2000;
            if (digit7 === 9) return 1900;
        } else if (year >= 37 && year <= 57) {
            if (digit7 >= 0 && digit7 <= 4) return 1900;
            if (digit7 >= 5 && digit7 <= 8) return 2000;
            if (digit7 === 9) return 1900;
        } else if (year >= 58 && year <= 99) {
            if (digit7 >= 0 && digit7 <= 4) return 1900;
            if (digit7 >= 5 && digit7 <= 8) return 1800;
            if (digit7 === 9) return 1900;
        }
        return 1900;
    }

    /**
     * Validate a date
     * @param {number} day
     * @param {number} month
     * @param {number} year - 4-digit year
     * @returns {boolean}
     */
    function isValidDate(day, month, year) {
        const date = new Date(year, month - 1, day);
        return date.getFullYear() === year &&
            date.getMonth() === month - 1 &&
            date.getDate() === day;
    }

    /**
     * Check if CPR passes Modulo 11 checksum
     * @param {string} cpr - 10 digit CPR string (no hyphen)
     * @returns {boolean}
     */
    function passesModulo11(cpr) {
        const digits = cpr.split('').map(Number);
        let sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += digits[i] * WEIGHTS[i];
        }
        return sum % 11 === 0;
    }

    /**
     * Generate all valid CPR serial numbers for a given date
     * @param {string} datePrefix - First 6 digits (DDMMYY)
     * @returns {{males: string[], females: string[]}}
     */
    function generateValidCPRs(datePrefix) {
        const males = [];
        const females = [];
        const day = parseInt(datePrefix.substring(0, 2), 10);
        const month = parseInt(datePrefix.substring(2, 4), 10);
        const year2 = parseInt(datePrefix.substring(4, 6), 10);

        // Try all possible 4-digit serial numbers (0000-9999)
        for (let serial = 0; serial <= 9999; serial++) {
            const serialStr = serial.toString().padStart(4, '0');
            const digit7 = parseInt(serialStr[0], 10);
            const digit10 = parseInt(serialStr[3], 10);
            const fullCpr = datePrefix + serialStr;

            // Calculate century for this combination
            const century = getCentury(year2, digit7);
            const fullYear = century + year2;

            // Skip if date is invalid for this century
            if (!isValidDate(day, month, fullYear)) continue;

            // Skip future dates
            if (new Date(fullYear, month - 1, day) > new Date()) continue;

            // Check modulo 11 (only use valid ones)
            if (!passesModulo11(fullCpr)) continue;

            // Format with hyphen
            const formatted = datePrefix + '-' + serialStr;

            // Odd last digit = male, even = female
            if (digit10 % 2 === 1) {
                males.push(formatted);
            } else {
                females.push(formatted);
            }
        }

        // Sort numerically
        males.sort();
        females.sort();

        return { males, females };
    }

    /**
     * Format CPR input with automatic hyphen
     * @param {string} value
     * @returns {string}
     */
    function formatCPRInput(value) {
        // Remove all non-digits
        const digits = value.replace(/\D/g, '');

        if (digits.length <= 6) {
            return digits;
        }
        return digits.substring(0, 6) + '-' + digits.substring(6, 10);
    }

    /**
     * Parse CPR string and return components
     * @param {string} cpr - CPR with or without hyphen
     * @returns {Object|null}
     */
    function parseCPR(cpr) {
        const digits = cpr.replace(/\D/g, '');
        if (digits.length !== 10) return null;

        const day = parseInt(digits.substring(0, 2), 10);
        const month = parseInt(digits.substring(2, 4), 10);
        const year2 = parseInt(digits.substring(4, 6), 10);
        const digit7 = parseInt(digits[6], 10);
        const digit10 = parseInt(digits[9], 10);

        const century = getCentury(year2, digit7);
        const fullYear = century + year2;

        if (!isValidDate(day, month, fullYear)) return null;

        return {
            day,
            month,
            year: fullYear,
            digit7,
            digit10,
            isMale: digit10 % 2 === 1,
            digits
        };
    }

    /**
     * Calculate age in years and days
     * @param {number} day
     * @param {number} month
     * @param {number} year
     * @returns {{years: number, days: number}}
     */
    function calculateAge(day, month, year) {
        const birthDate = new Date(year, month - 1, day);
        const today = new Date();

        // Age in years
        let years = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            years--;
        }

        // Age in days
        const diffTime = today - birthDate;
        const days = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        return { years, days };
    }

    /**
     * Display validation result
     * @param {Object} result
     */
    function showResult(result) {
        resultSection.classList.remove('hidden');

        if (result.valid) {
            statusEl.textContent = 'Gyldigt';
            statusEl.className = 'value valid';
        } else {
            statusEl.textContent = 'Ugyldigt';
            statusEl.className = 'value invalid';
        }

        if (result.gender !== undefined) {
            genderEl.textContent = result.gender;
            genderEl.className = 'value ' + (result.isMale ? 'male' : 'female');
        } else {
            genderEl.textContent = '-';
            genderEl.className = 'value';
        }

        if (result.age !== undefined) {
            ageYearsEl.textContent = result.age.years + ' år';
            ageDaysEl.textContent = result.age.days.toLocaleString('da-DK') + ' dage';
        } else {
            ageYearsEl.textContent = '-';
            ageDaysEl.textContent = '-';
        }
    }

    /**
     * Hide result section
     */
    function hideResult() {
        resultSection.classList.add('hidden');
    }

    /**
     * Display valid CPR list with optional filtering
     * @param {string} datePrefix - First 6 digits (DDMMYY)
     * @param {string} serialPrefix - Optional prefix of the serial number to filter by
     */
    function showValidList(datePrefix, serialPrefix = '') {
        const day = parseInt(datePrefix.substring(0, 2), 10);
        const month = parseInt(datePrefix.substring(2, 4), 10);
        const year2 = parseInt(datePrefix.substring(4, 6), 10);

        // Check if any century gives a valid date
        let hasValidDate = false;
        for (const century of [1800, 1900, 2000]) {
            if (isValidDate(day, month, century + year2)) {
                const testDate = new Date(century + year2, month - 1, day);
                if (testDate <= new Date()) {
                    hasValidDate = true;
                    break;
                }
            }
        }

        if (!hasValidDate) {
            validListSection.classList.add('hidden');
            return;
        }

        // Regenerate CPRs only if date changed
        if (cachedCPRs.datePrefix !== datePrefix) {
            const generated = generateValidCPRs(datePrefix);
            cachedCPRs = { ...generated, datePrefix };
        }

        // Filter by serial prefix if provided
        let males = cachedCPRs.males;
        let females = cachedCPRs.females;

        if (serialPrefix) {
            const filterFn = num => {
                // num format: DDMMYY-XXXX, we need to match XXXX prefix
                const serial = num.split('-')[1];
                return serial.startsWith(serialPrefix);
            };
            males = males.filter(filterFn);
            females = females.filter(filterFn);
        }

        // Update counts
        maleCount.textContent = `(${males.length})`;
        femaleCount.textContent = `(${females.length})`;

        // Clear and populate lists
        maleList.innerHTML = '';
        femaleList.innerHTML = '';

        males.forEach(num => {
            const li = document.createElement('li');
            li.textContent = num;
            maleList.appendChild(li);
        });

        females.forEach(num => {
            const li = document.createElement('li');
            li.textContent = num;
            femaleList.appendChild(li);
        });

        validListSection.classList.remove('hidden');
    }

    /**
     * Hide valid CPR list
     */
    function hideValidList() {
        validListSection.classList.add('hidden');
    }

    /**
     * Handle input changes
     */
    function handleInput() {
        const formatted = formatCPRInput(cprInput.value);
        cprInput.value = formatted;

        const digits = formatted.replace(/\D/g, '');

        // If we have at least 6 digits, show valid list with filtering
        if (digits.length >= 6) {
            const datePrefix = digits.substring(0, 6);
            const serialPrefix = digits.length > 6 ? digits.substring(6) : '';
            showValidList(datePrefix, serialPrefix);
        } else {
            hideValidList();
        }

        // If we have 10 digits, validate
        if (digits.length === 10) {
            const parsed = parseCPR(digits);

            if (!parsed) {
                showResult({ valid: false });
                return;
            }

            const isValid = passesModulo11(digits);
            const age = calculateAge(parsed.day, parsed.month, parsed.year);

            showResult({
                valid: isValid,
                gender: parsed.isMale ? 'Mand' : 'Kvinde',
                isMale: parsed.isMale,
                age: age
            });
        } else {
            hideResult();
        }
    }

    // Event listeners
    cprInput.addEventListener('input', handleInput);

    // Focus input on load
    cprInput.focus();
})();
