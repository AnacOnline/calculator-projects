# Calculator Projects

A simple vanilla JavaScript calculator built as a learning project, featuring a responsive keypad, chained expression evaluation and full keyboard support.

**Live demo:** https://anaconline.github.io/calculator-projects/

## Features

- Basic arithmetic: addition (`+`), subtraction (`-`), multiplication (`×`), division (`÷`)
- Chained expressions (e.g. `12 + 5 × 3`)
- Decimal numbers and percentages (`%` converts the current number to a fraction of 100)
- `AC` (clear all) and `DEL` (delete last character) controls
- Calculation history line above the main display
- Error handling for invalid input and division by zero (`Erreur (div / 0)`)
- Floating-point precision rounding (`0.1 + 0.2 = 0.3`)
- Keyboard support with visual key press feedback
- Safe evaluation: input is whitelisted to math characters only before evaluation

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a digit |
| `+`, `-`, `*` / `x`, `/` | Operators |
| `%` | Percentage |
| `.` or `,` | Decimal point |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete last character (`DEL`) |
| `Escape` or `C` | Clear all (`AC`) |

## Tech stack

- HTML5
- CSS3 (Flexbox + CSS Grid keypad)
- Vanilla JavaScript (ES6+, event delegation, no frameworks)
- [Bootstrap 5.3](https://getbootstrap.com/) (loaded via CDN)

## Project structure

```text
.
├── index.html      # Calculator layout and keypad markup
├── style.css       # Layout, keypad grid and button styles
└── calculator.js   # Calculator state, expression parsing and event handling
```

## Run locally

No build step or installation is required. Open `index.html` in a browser, or serve the folder locally:

```bash
# Python 3
python -m http.server 5500
# then open http://localhost:5500
```

> An internet connection is needed for the Bootstrap CDN stylesheet.

## How it works

- `calculator.js` keeps the current `expression` string and renders it to the display.
- Button clicks are handled through a single delegated listener on `.keypad` using `data-action` and `data-value` attributes.
- `calculate()` validates the expression against a strict character whitelist (`0-9 + - * / . ( )`) before evaluating it, formats the result, and handles non-finite results (such as division by zero).

## Deployment

The site is published with GitHub Pages from the `main` branch.
