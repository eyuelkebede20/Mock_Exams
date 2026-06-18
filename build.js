// build.js — runs on every Vercel deploy (and locally via `npm run build`).
// Scans the assets/ folder for Mock<N>.html files and writes mocks.json.
// Add a new Mock5.html, git push, and it shows up automatically — no hardcoding.

const fs = require("fs");
const path = require("path");

const ASSETS_DIR = path.join(__dirname, "assets");
const OUT_FILE = path.join(__dirname, "mocks.json");

function readMeta(file) {
  const html = fs.readFileSync(path.join(ASSETS_DIR, file), "utf8");

  // Title: prefer <h1>, fall back to <title>.
  const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const heading = (h1?.[1] || title?.[1] || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Count questions: each question object looks like `{ q: "..." }`.
  const questions = (html.match(/\{\s*q\s*:/g) || []).length;

  // Collect distinct course names: `course: "..."`.
  const courses = [
    ...new Set([...html.matchAll(/course\s*:\s*"([^"]+)"/g)].map((m) => m[1])),
  ];

  return { heading, questions, courses };
}

function build() {
  if (!fs.existsSync(ASSETS_DIR)) {
    console.error(`No assets/ directory found at ${ASSETS_DIR}`);
    fs.writeFileSync(OUT_FILE, JSON.stringify([], null, 2));
    return;
  }

  const mocks = fs
    .readdirSync(ASSETS_DIR)
    .map((file) => {
      const m = file.match(/^Mock(\d+)\.html$/i);
      return m ? { file, num: parseInt(m[1], 10) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.num - b.num)
    .map(({ file, num }) => {
      const meta = readMeta(file);
      return {
        num,
        file,
        href: `assets/${file}`,
        title: `Mock ${num}`,
        subtitle: meta.heading,
        questions: meta.questions,
        courses: meta.courses,
      };
    });

  fs.writeFileSync(OUT_FILE, JSON.stringify(mocks, null, 2));
  console.log(`Wrote ${mocks.length} mock(s) to mocks.json:`);
  mocks.forEach((m) => console.log(`  • ${m.title} (${m.file}) — ${m.questions} questions`));
}

build();
