# CPR-nummer Validator

A Danish CPR number (personnummer) validator built as a static GitHub Pages site.

![Demo](https://img.shields.io/badge/demo-GitHub%20Pages-blue)

## Features

- **Real-time validation** - Validates CPR numbers as you type
- **Auto-formatting** - Automatically inserts hyphen after date digits (DDMMYY-)
- **Valid CPR list** - Shows all valid CPR numbers for entered birthdate
  - Two columns: Men (blue) / Women (red)
  - Filters in real-time as you type the last 4 digits
  - Shows count for each gender
- **Full validation** - Displays:
  - Valid/Invalid status (Modulo 11 checksum)
  - Gender (Køn)
  - Age in years and days

## CPR Number Format

```
DDMMYY-XXXX
│││││  ││││
││││└──┴┴┴┴── Serial number (7th digit indicates century)
│││└──────── Year (00-99)
││└───────── Month (01-12)
└┴────────── Day (01-31)
```

- **Last digit odd** = Male (Mand)
- **Last digit even** = Female (Kvinde)

## Usage

Open `index.html` in a browser, or deploy to GitHub Pages.

## Tech Stack

- Vanilla HTML, CSS, JavaScript
- No dependencies
- Dark theme, mobile-first responsive design

## License

MIT
