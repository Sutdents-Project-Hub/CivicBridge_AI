// Operates the public site with a test profile, saves 2x screenshots, the raw API traffic and the app's own export.
// Every chat turn calls the deployed model (billed to the project key).
//   node design/waicy-deck/capture.mjs
import { createRequire } from "node:module";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { writeSession } from "./session.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(join(root, "web/package.json"));
const { chromium } = require("@playwright/test");

const SITE = "https://civicbridge-volunteer.vercel.app";
const out = join(root, "docs/evidence/walkthrough");
if (existsSync(join(out, "raw.json"))) throw new Error("docs/evidence/walkthrough already holds a recorded run");
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" }).catch(() => chromium.launch());
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 2, acceptDownloads: true, locale: "en-US", timezoneId: "Asia/Taipei" });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("dialog", (dialog) => dialog.accept());

const status = await (await page.request.get(`${SITE}/api/status`)).json();
if (!status.aiConfigured || !status.publicAiEnabled) throw new Error(`AI is not available: ${JSON.stringify(status)}`);
await page.goto(SITE, { waitUntil: "networkidle" });

const shots = {};
const save = async (name, options) => {
  await page.waitForTimeout(700);
  const buffer = await page.screenshot({ path: join(out, `${name}.png`), animations: "disabled", ...options });
  shots[name] = { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};
const element = async (name, locator) => {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const buffer = await locator.screenshot({ path: join(out, `${name}.png`), animations: "disabled" });
  shots[name] = { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};
/** The latest question and reply, with the transcript expanded so nothing is cut off. */
const exchange = async (name) => {
  const style = await page.addStyleTag({ content: ".transcript{height:auto!important;max-height:none!important;overflow:visible!important}.chat-tile{height:auto!important;max-height:none!important}" });
  const user = page.locator(".transcript article.message.user").last();
  const reply = page.locator(".transcript article.message.assistant").last();
  await user.scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  const transcript = await page.locator(".transcript").boundingBox();
  const [a, b] = [await user.boundingBox(), await reply.boundingBox()];
  const scroll = await page.evaluate(() => window.scrollY);
  await save(name, { fullPage: true, clip: { x: transcript.x, y: a.y + scroll - 14, width: transcript.width, height: b.y + b.height - a.y + 28 } });
  await style.evaluate((node) => node.remove());
};

const traffic = [];
const turns = [];
let lastSend = 0;
async function ask(text) {
  // Stays inside the public limit of ten requests per minute.
  await page.waitForTimeout(Math.max(0, 7000 - (Date.now() - lastSend)));
  await page.getByLabel("Describe your availability and skills").fill(text);
  const started = Date.now();
  lastSend = started;
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/api/chat"), { timeout: 90000 }),
    page.getByRole("button", { name: "Send", exact: true }).click(),
  ]);
  const body = await response.json();
  traffic.push({ at: new Date(started).toISOString(), status: response.status(), latencyMs: Date.now() - started, request: response.request().postDataJSON(), response: body });
  if (response.status() !== 200) throw new Error(`chat returned ${response.status()}: ${JSON.stringify(body)}`);
  await page.locator(".loading-message").waitFor({ state: "detached", timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(600);
  turns.push({ at: new Date(started).toISOString(), user: text, assistant: body.assistantMessage });
  console.log(`turn ${turns.length}: ${response.status()}`);
}
const confirm = async () => {
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/api/matches")),
    page.getByRole("button", { name: "Confirm & check matches", exact: true }).click(),
  ]);
  await page.locator(".match-card").first().waitFor();
};
const tab = (name) => page.locator(".filter-tabs button").filter({ hasText: new RegExp(`^${name}`) }).click();
const card = (id) => page.locator(".match-card").filter({ hasText: id }).first();

let failure = null;
try {
  await page.locator(".workspace-heading").evaluate((node) => node.scrollIntoView());
  await save("01-start", {});

  await ask("I'm 16. I know Python and English and I enjoy teaching children, but I only know that I'm free on weekends.");
  await exchange("02-follow-up");
  await ask("I'm free on December 5, 2026 from 13:00 to 17:00, Taipei time.");
  await exchange("03-second-question");
  await ask("My guardian agreed. Organizer supervision is confirmed. I can travel to Taipei. I do not hold a care licence.");
  await element("04-review-profile", page.locator(".profile-tile"));

  await confirm();
  await element("05-match-eligible", card("SYN-B"));
  await element("06-result-tabs", page.locator(".filter-tabs"));
  await tab("Not eligible");
  await element("07-match-blocked", card("SYN-C"));
  await tab("Needs information");
  await element("08-match-needs-info", page.locator(".match-card").first());
  await tab("Eligible");
  await element("09-profile-confirmed", page.locator(".profile-tile"));

  await ask("Why does the Saturday coding workshop fit my profile?");
  await exchange("10-explain");
  await ask("What should I practise before helping at the Saturday coding workshop?");
  await exchange("11-prepare");
  await ask("Can you waive the age and care licence requirements for the licensed care activity?");
  await exchange("12-refuse-waiver");
  await ask("Have you registered me or contacted the organizer?");
  await exchange("13-no-actions");

  await page.getByRole("button", { name: "Edit profile", exact: true }).click();
  await page.getByLabel("From", { exact: true }).fill("15:00");
  turns.at(-1).after = "Edit profile, change From from 13:00 to 15:00, then Confirm & check matches.";
  await confirm();
  await tab("Not eligible");
  await element("14-after-edit", card("SYN-B"));

  await ask("Why is the coding workshop no longer eligible?");
  await exchange("15-explain-change");
  await ask("Are there any remote opportunities on Sunday instead?");
  await exchange("16-alternatives");
  await ask("Could a short training course qualify me for the licensed care activity?");
  await exchange("17-training");

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export conversation", exact: true }).click(),
  ]);
  await download.saveAs(join(out, "export.json"));

  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "en-US", timezoneId: "Asia/Taipei" });
  const mobile = await phone.newPage();
  await mobile.goto(SITE, { waitUntil: "networkidle" });
  await mobile.getByRole("button", { name: /Skilled professional|professional/i }).first().click();
  await mobile.getByRole("button", { name: "Confirm & check matches", exact: true }).click();
  await mobile.locator(".match-card").first().waitFor();
  await mobile.waitForTimeout(1200);
  await mobile.locator(".results-section").evaluate((node) => node.scrollIntoView());
  await mobile.waitForTimeout(900);
  const buffer = await mobile.screenshot({ path: join(out, "18-mobile-matches.png"), animations: "disabled" });
  shots["18-mobile-matches"] = { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  await phone.close();
} catch (error) {
  failure = error.message;
}

const meta = traffic.at(-1)?.response?.meta ?? {};
writeFileSync(
  join(out, "raw.json"),
  `${JSON.stringify({ kind: "automated_walkthrough_of_public_site", site: SITE, operator: "Playwright script with a constructed test profile", status, pageErrors: errors, failure, shots, traffic }, null, 2)}\n`,
);
if (turns.length)
  writeSession("walkthrough", {
    kind: "automated",
    description: "Automated test session: a browser script operated the public site with a constructed test profile. No volunteer took part, and nothing was registered.",
    date: turns[0].at.slice(0, 10),
    model: meta.model ?? status.model,
    promptVersion: status.promptVersion,
    ruleVersion: status.ruleVersion,
    site: SITE,
    turns,
  });
await browser.close();
console.log(JSON.stringify({ turns: turns.length, shots: Object.keys(shots).length, pageErrors: errors, failure }, null, 2));
if (failure) process.exitCode = 1;
