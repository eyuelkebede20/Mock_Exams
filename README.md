# Exit Exam 2026 — Mock Exams

A simple static site that lists self-contained quiz files and links to each one.

## Adding a new mock

1. Drop a file named `Mock<N>.html` into `assets/` (e.g. `assets/Mock5.html`).
2. `git push`.

That's it. Vercel runs `node build.js`, which scans `assets/`, regenerates
`mocks.json`, and the new mock appears on the home page automatically — no code
changes needed.

> Naming must be `Mock` + a number + `.html` (`Mock1.html`, `Mock2.html`, …).
> The number controls the order shown on the home page.

## Local preview

```bash
npm run build          # regenerate mocks.json
npx serve .            # or: python -m http.server
```

Then open the printed URL. (Opening `index.html` directly via `file://` won't
work because it `fetch()`es `mocks.json` — use a local server.)

## How it works

- `assets/Mock*.html` — the quizzes (each is fully self-contained).
- `build.js` — scans `assets/`, extracts the title / question count / course
  list from each file, and writes `mocks.json`.
- `index.html` — fetches `mocks.json` and renders the cards.
- `vercel.json` — tells Vercel to run the build and serve the repo root.

## Deploying on Vercel

Import the repo in Vercel. Settings are already in `vercel.json` (build command
`node build.js`, output the repo root). No framework preset needed.
