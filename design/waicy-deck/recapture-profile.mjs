// Re-renders the profile review screen from the recorded responses in raw.json (no model calls),
// so that native date and time inputs use the English format.
//   node design/waicy-deck/recapture-profile.mjs
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "web/package.json"));
const { chromium } = require("@playwright/test");
const folder = join(root, "docs/evidence/walkthrough");
const { site, traffic } = JSON.parse(readFileSync(join(folder, "raw.json"), "utf8"));

const browser = await chromium.launch({ args: ["--lang=en-US"], env: { ...process.env, LANG: "en_US.UTF-8", LANGUAGE: "en_US" } });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, locale: "en-US", timezoneId: "Asia/Taipei" });
let next = 0;
await page.route("**/api/chat", (route) => route.fulfill({ json: traffic[next++].response }));
await page.goto(site, { waitUntil: "networkidle" });
for (const turn of traffic.slice(0, 3)) {
  await page.getByLabel("Describe your availability and skills").fill(turn.request.messages.at(-1).content);
  await Promise.all([page.waitForResponse("**/api/chat"), page.getByRole("button", { name: "Send", exact: true }).click()]);
  await page.waitForTimeout(500);
}
const tile = page.locator(".profile-tile");
await tile.scrollIntoViewIfNeeded();
await page.waitForTimeout(700);
await tile.screenshot({ path: join(folder, "04-review-profile.png"), animations: "disabled" });
console.log(JSON.stringify({ replayed: next, from: await page.getByLabel("From", { exact: true }).inputValue() }));
await browser.close();
