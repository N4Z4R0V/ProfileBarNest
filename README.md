# ProfileBarNest

1D cutting optimizer for profiles and bars, with cut angles, blade kerf and reusable offcuts. Installable PWA, works offline, EN / PL.

**Open the app: https://n4z4r0v.github.io/ProfileBarNest/**

## Features

- First Fit / Best Fit Decreasing, blade kerf, end trim, decimal dimensions
- Offcuts from stock are used before new bars
- Left / right cut angles drawn on every bar, mark parts as cut
- Named projects, JSON export / import, paste rows from Excel
- Light / dark / system theme, mobile and desktop layouts, A4 print

Data stays in your browser (`localStorage`). Export a JSON file as a backup.

## Run locally

Double-click `START.bat` (Windows) and keep the server window open. Do not open `index.html` from disk.

To rebuild `styles.css`, put the [Tailwind standalone CLI](https://github.com/tailwindlabs/tailwindcss/releases) here as `tailwindcss.exe`, run `.\build.ps1`, then bump the cache version in `sw.js`.

Optimizer tests: http://localhost:8090/tests.html

## How it calculates

- One kerf for the first cut of every bar or offcut, one between parts and one to cut off the remnant.
- End trim is removed from both ends of every new bar, not from offcuts.
- The smallest fitting offcut is used first, then a new bar.
- Angles are information for the operator; length is the longest dimension.

## Po polsku

Optymalizator rozkroju profili: rzaz piły, kąty cięcia, końcówki z magazynu, projekty, wydruk A4. Działa w przeglądarce, także offline. Na telefonie otwórz stronę aplikacji i wybierz „Dodaj do ekranu głównego”.

## License

[MIT](LICENSE). Icons: [Material Icons](https://github.com/google/material-design-icons) (Apache 2.0). Built with [Tailwind CSS](https://tailwindcss.com) (MIT).
