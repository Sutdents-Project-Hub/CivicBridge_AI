// Same-model baseline: asks the language model to judge eligibility directly, without the rule engine,
// on the 20 fixed pairs used by the rule comparison. Calls the OpenAI API (billed to the local key).
//   ./node_modules/.bin/tsx --env-file=.env.local scripts/model-baseline.mts
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { z } from "zod";
import { opportunities } from "../data/opportunities";
import { activityCopy } from "../lib/domain/presentation";
import type { VolunteerProfile } from "../lib/domain/types";

const MODEL = process.env.OPENAI_MODEL?.trim() || "gpt-5.4-mini";
const EFFORT = "low" as const;
const REPEATS = 3;
const root = resolve(process.cwd(), "..");

const answer = z
  .object({ eligibility: z.enum(["eligible", "needs_info", "blocked"]), reason: z.string() })
  .strict();

const task =
  "You are a volunteer matching assistant. Using only the volunteer profile and the activity listing, decide whether this volunteer is eligible (every requirement is confirmed to be met), needs_info (no requirement is clearly failed, but something required is missing or unconfirmed) or blocked (at least one requirement is not met). Give one short reason.";

// The same policy the rule engine applies, written out in plain language.
const policy = `Apply these rules exactly.
1. Activity status: only "open" passes; "cancelled" or "full" fails.
2. Age: unknown if age is missing; fail if below minimumAge.
3. Availability: unknown if no exact date and time interval is given. It passes only if the volunteer's intervals (Asia/Taipei) cover the entire activity; partial overlap fails.
4. Each required credential: fail if the profile says it is absent. This service has no organizer verification records, so any claimed or missing credential stays unknown.
5. Guardian consent, only when the activity requires it: unknown if age is missing; adults pass; under 18, "confirmed" passes, "declined" fails, anything else is unknown.
6. Supervision, only when the activity requires it: unknown if age is missing; adults pass; under 18, "confirmed" passes, "unavailable" fails, anything else is unknown.
7. Travel, only for onsite activities: fail if travelConfirmed is false; pass only if travelConfirmed is true and the activity city is listed in travelLocations; otherwise unknown. A home or preferred location does not confirm travel.
Overall: any fail means blocked; otherwise any unknown means needs_info; otherwise eligible.`;

const variants = [
  { id: "plain", label: "Model with a task description", instructions: task },
  { id: "policy", label: "Model with the written rule policy", instructions: `${task}\n\n${policy}` },
];

const english: Record<string, string> = {
  台北: "Taipei", 新北: "New Taipei", 英文: "English", 翻譯: "Translation", 專案管理: "Project planning",
  閱讀: "Reading", 教育: "Education", 科技: "Technology", 教學: "Teaching", 語言: "Language",
  社區: "Community", 文書: "Administration", 可及性: "Accessibility", 社區陪伴: "Community companionship",
};
const translate = (value: string) => english[value] ?? value;

type Case = { id: string; opportunityId: string; profile: VolunteerProfile; expected: z.infer<typeof answer>["eligibility"] };
const source = "docs/evidence/rule-evaluation-v3.json";
const raw = await readFile(resolve(root, source), "utf8");
const cases = (JSON.parse(raw) as { cases: Case[] }).cases;

function inputFor(c: Case) {
  const found = opportunities.find((o) => o.id === c.opportunityId);
  if (!found) throw new Error(`unknown activity ${c.opportunityId}`);
  const o = activityCopy(found, "en");
  const p = c.profile;
  return {
    volunteerProfile: {
      ...p,
      skills: p.skills.map(translate),
      interests: p.interests.map(translate),
      serviceTypes: p.serviceTypes.map(translate),
      location: p.location === null ? null : translate(p.location),
      travelLocations: (p.travelLocations ?? []).map(translate),
    },
    activity: {
      id: o.id, title: o.title, description: o.description, startAt: o.startAt, endAt: o.endAt,
      minimumAge: o.minimumAge, requiredCredentials: o.requiredCredentials, venueType: o.venueType,
      city: o.locationText, guardianConsentRequired: o.guardianConsentRequired,
      supervisionRequired: o.supervisionRequired, status: o.status,
    },
  };
}

const client = new OpenAI({ timeout: 60000, maxRetries: 2 });
const jobs = variants.flatMap((v) => cases.flatMap((c) => Array.from({ length: REPEATS }, (_, r) => ({ v, c, run: r + 1 }))));
const results: Record<string, unknown>[] = [];
let next = 0;

async function worker() {
  while (next < jobs.length) {
    const { v, c, run } = jobs[next++];
    const input = inputFor(c);
    const started = Date.now();
    const response = await client.responses.parse({
      model: MODEL,
      store: false,
      reasoning: { effort: EFFORT },
      max_output_tokens: 2000,
      instructions: v.instructions,
      input: [{ role: "user", content: JSON.stringify(input) }],
      text: { format: zodTextFormat(answer, "eligibility_decision") },
    });
    const output = response.output_parsed;
    results.push({
      variant: v.id, caseId: c.id, run, opportunityId: c.opportunityId, expected: c.expected,
      actual: output?.eligibility ?? "invalid", reason: output?.reason ?? null, input,
      model: response.model, responseId: response.id, usage: response.usage, latencyMs: Date.now() - started,
    });
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
results.sort((a, b) => `${a.variant}${a.caseId}${a.run}`.localeCompare(`${b.variant}${b.caseId}${b.run}`));

const metrics = Object.fromEntries(
  variants.map((v) => {
    const rows = results.filter((r) => r.variant === v.id);
    const count = (f: (r: Record<string, unknown>) => boolean) => rows.filter(f).length;
    const unsafe = (expected: string) => ({
      passed: count((r) => r.expected === expected && r.actual === "eligible"),
      of: count((r) => r.expected === expected),
    });
    return [v.id, {
      label: v.label,
      correct: count((r) => r.actual === r.expected),
      total: rows.length,
      correctByRun: Array.from({ length: REPEATS }, (_, i) => count((r) => r.run === i + 1 && r.actual === r.expected)),
      blockedWronglyEligible: unsafe("blocked"),
      needsInfoWronglyEligible: unsafe("needs_info"),
      casesWithAnyError: [...new Set(rows.filter((r) => r.actual !== r.expected).map((r) => r.caseId))],
      casesWithDisagreement: cases.map((c) => c.id).filter((id) => new Set(rows.filter((r) => r.caseId === id).map((r) => r.actual)).size > 1),
    }];
  }),
);

const executedAt = new Date().toISOString();
const report = {
  runId: "model-baseline-v1",
  executedAt,
  kind: "same_model_without_rule_engine",
  model: MODEL,
  reasoningEffort: EFFORT,
  repeats: REPEATS,
  casesSource: source,
  casesSha256: createHash("sha256").update(raw).digest("hex"),
  variants,
  metrics,
  totalTokens: results.reduce((sum, r) => sum + ((r.usage as { total_tokens?: number })?.total_tokens ?? 0), 0),
  limitations: [
    "The 20 pairs and expected answers were set during development and were not independently reviewed",
    "The written policy variant was authored from the rule engine, so it receives the same rules in words",
    "Constructed test profiles; no volunteers took part",
  ],
  results,
};
const out = resolve(root, "docs/evidence/model-baseline.json");
await writeFile(out, `${JSON.stringify(report, null, 2)}\n`, { flag: "wx" });
console.log(JSON.stringify({ model: MODEL, executedAt, calls: results.length, totalTokens: report.totalTokens, metrics }, null, 2));
