# React + Vite Calculator

Overview
--------
A small, responsive calculator web app built with React and Vite. Supports basic arithmetic (addition, subtraction, multiplication, division), a clean modern UI, a display for input/result, Clear (C) and Equals (=) buttons, graceful handling of invalid input (including divide-by-zero), and smooth button click animations. Designed to work well on both mobile and desktop.

Features
--------
- Digits 0–9 and decimal support
- Operators: +, -, *, /
- Clear (C) to reset input
- Equals (=) to evaluate expressions
- Graceful error handling (e.g., "Cannot divide by zero")
- Responsive layout and smooth button animations
- Small, dependency-light stack: React + Vite

Prerequisites
-------------
- Node.js (recommended >= 16)
- npm (bundled with Node)

Quick setup
-----------
Clone the repository, install dependencies, and start the dev server:

```bash
git clone <repo-url> my-calculator
cd my-calculator
npm install
npm run dev
```

- Development server (Vite) typically runs at: http://localhost:5173/
- Open the URL in a browser to use the calculator interactively.

Build for production
--------------------
Create an optimized production build:

```bash
npm run build
```

The production files are output to the `dist/` directory. Preview the production build locally (Vite preview):

```bash
npm run preview
```

Testing (non-interactive CI-friendly checks)
--------------------------------------------
These commands validate the project in CI without requiring interactive input.

1. Install dependencies and run a production build (fail the job on error):

```bash
npm ci --silent
npm run build --silent
```

2. Basic CI assertion to confirm build output exists:

```bash
npm run build --silent
[ -d dist ] && echo "build: ok" || (echo "build: missing dist directory" >&2; exit 1)
```

Notes & Troubleshooting
-----------------------
- If the dev server port 5173 is in use, Vite will suggest another port. To force a port, run `npm run dev -- --port 3000`.
- If you see an evaluation error in the UI, the calculator intentionally displays a friendly message rather than throwing — check the console for details during development.
- For CI environments, prefer `npm ci` (clean install) over `npm install`.

Project structure
-----------------
- index.html — App root (loads bundled JS, links stylesheet)
- package.json — scripts: `dev`, `build`, `preview`
- src/
  - main.jsx — React entry
  - App.jsx — Top-level layout and mount
  - components/Calculator.jsx — Calculator implementation
  - styles.css — All styles (responsive + animations)

License & Contribution
----------------------
Open for contributions. Feel free to open issues or PRs to add features (history, keyboard input, scientific ops) or improve accessibility.