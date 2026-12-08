# Age Calculator

Enter a date of birth and get an exact age in years, months and days.

[Live site](https://babatundeawo.github.io/age-calculator/) · [Report an issue](https://github.com/babatundeawo/age-calculator/issues)

![Age Calculator showing 31 years, 5 months and 22 days](docs/assets/screenshot.png)

## About

A fast, private age calculator. Everything runs in the browser, so a date of birth never leaves the device. It installs like an app and keeps working offline.

## Features

- Exact age in years, months and days, shown on a rolling odometer
- Live count of seconds lived
- Age on any chosen date, not only today
- Next birthday countdown, weekday of birth, and totals in months, weeks, days and hours
- Correct handling of month ends and 29 February births
- Light and dark themes
- Installable on Android and iOS, with an offline fallback
- Accessible: keyboard friendly, labelled fields, reduced-motion support

## How to use it

1. Choose a date of birth.
2. Optionally choose another date to compute the age on.
3. Select **Calculate my age**.

## Tech stack

Plain HTML, CSS and JavaScript with no dependencies. A small service worker provides offline support. Deployed to GitHub Pages with GitHub Actions. Fonts are the system font stack, so nothing is downloaded.

## Project structure

```
public/            The website that is published
  index.html       The calculator page
  app.js           Date maths and page behaviour
  styles.css       Design tokens and styles
  sw.js            Offline support
  manifest.webmanifest  App install details
  icons/           App icons
docs/              Owner guides
.github/workflows/ Automatic deployment
```

## License

MIT. See [LICENSE](LICENSE).
