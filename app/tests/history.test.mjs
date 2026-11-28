import assert from "node:assert/strict";
import test from "node:test";
import { sessionHistory } from "../src/history.ts";

const profile = {
  age: null, skills: [], interests: [], serviceTypes: [], availability: [],
  qualifications: [], guardianConsent: "unknown", supervision: "unknown",
  location: null, travelConfirmed: null, travelLocations: [], confirmed: false,
};

test("fits Traditional Chinese chat inside the full UTF-8 request limit", () => {
  const content = "請幫我找合適的活動。";
  const turns = Array.from({ length: 16 }, (_, i) => ({
    role: i % 2 ? "assistant" : "user",
    content: "志工🌿".repeat(620),
  }));
  const locale = "zh";
  const messages = sessionHistory(turns, content, profile, locale);
  assert.ok(messages.length > 1 && messages.length < 16);
  assert.deepEqual(messages.at(-1), { role: "user", content });
  assert.ok(Buffer.byteLength(JSON.stringify({ messages, profile, locale })) <= 24_000);
  const next = [{ role: "assistant", content: turns[0].content.slice(0, 2500) }, ...messages];
  assert.ok(Buffer.byteLength(JSON.stringify({ messages: next, profile, locale })) > 24_000);
});

test("keeps only the latest 16 turns and only sends role and content", () => {
  const turns = Array.from({ length: 20 }, (_, i) => ({ role: "user", content: String(i), evidence: ["local only"] }));
  const history = sessionHistory(turns, "Next", profile, "en");
  assert.equal(history.length, 16);
  assert.deepEqual(history[0], { role: "user", content: "5" });
  assert.deepEqual(history.at(-1), { role: "user", content: "Next" });
});
