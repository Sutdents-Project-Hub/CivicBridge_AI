// Builds the WAICY submission PDF from slides.mjs and checks the Bento layout rules.
//   node design/waicy-deck/build.mjs                 -> docs/submission/LLM_High_CivicBridgeAI.pdf (public team.json only)
//   node design/waicy-deck/build.mjs --desktop       -> also ~/Desktop copy, merged with team.local.json
//   node design/waicy-deck/build.mjs --shots <dir>   -> also one PNG per slide (of the Desktop version with --desktop)
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { slides } from "./slides.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const require = createRequire(join(root, "web/package.json"));
const { chromium } = require("@playwright/test");

const args = process.argv.slice(2);
const shotsDir = args.includes("--shots") ? resolve(args[args.indexOf("--shots") + 1]) : null;
const PDF_NAME = "LLM_High_CivicBridgeAI.pdf";

// Static weights embed as TrueType in the PDF; the variable font would become Type 3 outlines.
const fontDir = join(root, "web/node_modules/geist/dist/fonts");
const fontFaces = [
  ["Geist", "geist-sans/Geist-Regular", 400, "normal"],
  ["Geist", "geist-sans/Geist-Medium", 500, "normal"],
  ["Geist", "geist-sans/Geist-SemiBold", 600, "normal"],
  ["Geist", "geist-sans/Geist-Bold", 700, "normal"],
  ["Geist", "geist-sans/Geist-Italic", 400, "italic"],
  ["Geist Mono", "geist-mono/GeistMono-Regular", 400, "normal"],
  ["Geist Mono", "geist-mono/GeistMono-SemiBold", 600, "normal"],
]
  .map(([family, file, weight, style]) => {
    const data = readFileSync(join(fontDir, `${file}.ttf`)).toString("base64");
    return `@font-face{font-family:"${family}";src:url(data:font/ttf;base64,${data}) format("truetype");font-weight:${weight};font-style:${style}}`;
  })
  .join("\n");
const css = readFileSync(join(here, "deck.css"), "utf8");
const shot = (name) => `data:image/png;base64,${readFileSync(join(root, "docs/evidence", name)).toString("base64")}`;
// Member photos live in the gitignored private/ folder and are named in team.local.json.
const photo = (file) => `data:image/jpeg;base64,${readFileSync(join(here, file)).toString("base64")}`;
const qr = readFileSync(join(here, "qr-site.svg"), "utf8");
const prompts = Object.fromEntries(
  ["v2", "v3", "v4", "v5"].map((v) => [v, readFileSync(join(root, `docs/evidence/live/prompt-advisor-${v}.txt`), "utf8")]),
);
const catalogue = JSON.parse(
  execFileSync(join(root, "web/node_modules/.bin/tsx"), [join(here, "catalogue.mts")], { cwd: join(root, "web"), encoding: "utf8" }),
);
const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {});
const publicTeam = readJson(join(here, "team.json"));
const localTeam = readJson(join(here, "team.local.json"));

const evidence = (file) => join(root, "docs/evidence", file);
const paired = readJson(evidence("live/paired-v3-v4.json"));
const baseline = readJson(evidence("model-baseline.json"));
const ruleRun = readJson(evidence("rule-evaluation-v3.json"));
const walkthroughSession = readJson(evidence("walkthrough/session.json"));
const participantSession = readJson(evidence("team-session/session.json"));
const desktopSession = participantSession.kind === "team" && participantSession.link?.startsWith("https://")
  ? participantSession
  : walkthroughSession;
const walkthrough = readJson(evidence("walkthrough/raw.json"));
const promptComparison = readJson(evidence("live/prompt-comparison-v2-v5.json"));

function render(team, session) {
  const pages = slides({ team, shot, photo, qr, catalogue, paired, session, baseline, ruleRun, walkthrough, prompts, promptComparison });
  const body = pages
    .map((s, i) => `<section class="slide" id="${s.id}" aria-label="Slide ${i + 1}">${s.html.join("\n")}</section>`)
    .join("\n");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>CivicBridge AI · WAICY 2026 LLM &amp; AI Agent Track</title>
<style>${fontFaces}
${css}</style></head><body>${body}</body></html>`;
}

/** Runs in the page: returns every violation of the grid and Bento rules. */
function audit() {
  const issues = [];
  const allowedHero = ["3x2", "3x3", "4x3", "4x4"];
  for (const [index, slide] of [...document.querySelectorAll(".slide")].entries()) {
    const where = `slide ${index + 1} (${slide.id})`;
    const tiles = [...slide.querySelectorAll(":scope > .tile")];
    const cells = new Map();
    for (const tile of tiles) {
      const [c, r, w, h] = ["c", "r", "w", "h"].map((k) => Number(tile.dataset[k]));
      for (let x = c; x < c + w; x++)
        for (let y = r; y < r + h; y++) {
          const key = `${x},${y}`;
          if (cells.has(key) || x > 6 || y > 4) issues.push(`${where}: grid overlap or overflow at ${key}`);
          cells.set(key, true);
        }
    }
    if (cells.size !== 24) issues.push(`${where}: grid covers ${cells.size}/24 cells`);
    const sun = tiles.filter((t) => t.classList.contains("sun")).length;
    const ink = tiles.filter((t) => t.classList.contains("ink")).length;
    if (sun !== 1) issues.push(`${where}: ${sun} sunflower tiles`);
    if (ink > 1) issues.push(`${where}: ${ink} ink tiles`);
    // The closing slide uses the theme's 5x4 call-to-action tile.
    const sizes = tiles.map((t) => `${t.dataset.w}x${t.dataset.h}`);
    if (!sizes.some((s) => allowedHero.includes(s) || s === "5x4")) issues.push(`${where}: no hero tile (${sizes})`);

    for (const [i, tile] of tiles.entries()) {
      const box = tile.getBoundingClientRect();
      const style = getComputedStyle(tile);
      const inner = {
        top: box.top + parseFloat(style.paddingTop) - 0.5,
        left: box.left + parseFloat(style.paddingLeft) - 0.5,
        right: box.right - parseFloat(style.paddingRight) + 0.5,
        bottom: box.bottom - parseFloat(style.paddingBottom) + 0.5,
      };
      let worst = 0;
      let culprit = "";
      const note = (value, el, kind) => {
        if (value > worst) {
          worst = value;
          culprit = `${kind} ${el.tagName.toLowerCase()}.${el.getAttribute("class") ?? ""} "${el.textContent.trim().slice(0, 40)}"`;
        }
      };
      for (const el of tile.querySelectorAll("*")) {
        if (el.closest("svg") && el.tagName.toLowerCase() !== "svg") continue;
        // A cropped screenshot is intentionally larger than its clipping box.
        if (el.parentElement.classList.contains("crop")) continue;
        const b = el.getBoundingClientRect();
        if (!b.width && !b.height) continue;
        note(Math.max(b.bottom - inner.bottom, b.right - inner.right, inner.top - b.top, inner.left - b.left), el, "bounds");
        // Tight display numerals report glyph overhang as scroll height, so they are checked by bounds only.
        const own = getComputedStyle(el);
        const tight = parseFloat(own.lineHeight) < parseFloat(own.fontSize) * 1.1;
        const clipped = el.scrollHeight - el.clientHeight;
        if (!tight && el.clientHeight && clipped > 2 && own.display !== "inline" && !el.classList.contains("crop") && !el.querySelector(".num"))
          note(clipped, el, "clipped");
      }
      if (worst > 1) issues.push(`${where}: tile ${i + 1} (${tile.dataset.w}x${tile.dataset.h} at ${tile.dataset.c},${tile.dataset.r}) content exceeds its box by ${Math.round(worst)}px (${culprit})`);
      // Flex children that were squeezed on top of each other.
      const kids = [...tile.children].filter((k) => getComputedStyle(k).position !== "absolute").map((k) => k.getBoundingClientRect());
      for (let k = 1; k < kids.length; k++)
        if (style.flexDirection === "column" && kids[k].top < kids[k - 1].bottom - 1 && kids[k].height)
          issues.push(`${where}: tile ${i + 1} blocks ${k} and ${k + 1} overlap`);
    }

    const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent.trim()) continue;
      const el = node.parentElement;
      let size = parseFloat(getComputedStyle(el).fontSize);
      const svg = el.closest("svg");
      if (svg) size *= svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
      if (size < 13.9) issues.push(`${where}: ${size.toFixed(1)}px text "${node.textContent.trim().slice(0, 40)}"`);
    }
  }
  for (const img of document.images) if (!img.complete || !img.naturalWidth) issues.push(`broken image ${img.alt}`);
  return issues;
}

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const buildDir = join(here, "output");
mkdirSync(buildDir, { recursive: true });
let failed = false;

async function build(team, session, target, name) {
  const html = join(buildDir, `${name}.html`);
  writeFileSync(html, render(team, session));
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(pathToFileURL(html).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const fontOk = await page.evaluate(() => document.fonts.check('600 20px "Geist"') && document.fonts.check('400 14px "Geist Mono"'));
  const issues = await page.evaluate(audit);
  if (!fontOk) issues.push("Geist font did not load");
  const count = await page.locator(".slide").count();
  if (shotsDir && name === (args.includes("--desktop") ? "deck-desktop" : "deck")) {
    mkdirSync(shotsDir, { recursive: true });
    for (let i = 0; i < count; i++)
      await page.locator(".slide").nth(i).screenshot({ path: join(shotsDir, `slide-${String(i + 1).padStart(2, "0")}.png`) });
  }
  mkdirSync(dirname(target), { recursive: true });
  await page.pdf({ path: target, width: "1280px", height: "720px", printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log(`${target}\n  ${count} slides, ${(statSync(target).size / 1024).toFixed(0)} KB, ${issues.length} layout issue(s)`);
  for (const issue of issues) console.log(`  - ${issue}`);
  if (issues.length) failed = true;
}

await build(publicTeam, walkthroughSession, join(root, "docs/submission", PDF_NAME), "deck");
if (args.includes("--desktop"))
  await build({ ...publicTeam, ...localTeam }, desktopSession, join(homedir(), "Desktop", PDF_NAME), "deck-desktop");
await browser.close();
process.exitCode = failed ? 1 : 0;
