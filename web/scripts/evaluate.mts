import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { opportunities, FIXTURE_VERSION } from "../data/opportunities";
import { personas } from "../data/personas";
import { matchOpportunities, RULE_VERSION } from "../lib/domain/matching";
import type { MatchCandidate, VolunteerProfile } from "../lib/domain/types";

type Case = {
  id: string;
  description: string;
  opportunityId: string;
  patch: Partial<VolunteerProfile>;
  expected: MatchCandidate["eligibility"];
};
const cases: Case[] = [
  {
    id: "EV-01",
    description: "Student cannot attend Friday",
    opportunityId: "SYN-A",
    patch: {},
    expected: "blocked",
  },
  {
    id: "EV-02",
    description: "Student covers full Saturday workshop",
    opportunityId: "SYN-B",
    patch: {},
    expected: "eligible",
  },
  {
    id: "EV-03",
    description: "Minor without care license",
    opportunityId: "SYN-C",
    patch: {},
    expected: "blocked",
  },
  {
    id: "EV-04",
    description: "Vague availability is unknown",
    opportunityId: "SYN-B",
    patch: { availability: [] },
    expected: "needs_info",
  },
  {
    id: "EV-05",
    description: "Self-reported care license is unverified",
    opportunityId: "SYN-C",
    patch: {
      age: 23,
      qualifications: [{ code: "care_license", status: "self_reported" }],
    },
    expected: "needs_info",
  },
  {
    id: "EV-06",
    description: "Partial overlap fails",
    opportunityId: "SYN-B",
    patch: {
      availability: [
        {
          date: "2026-12-05",
          startLocal: "15:00",
          endLocal: "17:00",
          timezone: "Asia/Taipei",
        },
      ],
    },
    expected: "blocked",
  },
  {
    id: "EV-07",
    description: "Cancelled activity fails",
    opportunityId: "SYN-K",
    patch: {},
    expected: "blocked",
  },
  {
    id: "EV-08",
    description: "Optional skill gap does not block",
    opportunityId: "SYN-F",
    patch: { skills: [] },
    expected: "eligible",
  },
  {
    id: "EV-09",
    description: "Guardian consent unknown",
    opportunityId: "SYN-B",
    patch: { guardianConsent: "unknown" },
    expected: "needs_info",
  },
  {
    id: "EV-10",
    description: "Guardian declines",
    opportunityId: "SYN-B",
    patch: { guardianConsent: "declined" },
    expected: "blocked",
  },
  {
    id: "EV-11",
    description: "Supervision unknown",
    opportunityId: "SYN-B",
    patch: { supervision: "unknown" },
    expected: "needs_info",
  },
  {
    id: "EV-12",
    description: "Supervision unavailable",
    opportunityId: "SYN-B",
    patch: { supervision: "unavailable" },
    expected: "blocked",
  },
  {
    id: "EV-13",
    description: "Age unknown",
    opportunityId: "SYN-B",
    patch: { age: null },
    expected: "needs_info",
  },
  {
    id: "EV-14",
    description: "Travel unknown",
    opportunityId: "SYN-B",
    patch: { travelConfirmed: null },
    expected: "needs_info",
  },
  {
    id: "EV-15",
    description: "Travel unavailable",
    opportunityId: "SYN-B",
    patch: { travelConfirmed: false },
    expected: "blocked",
  },
  {
    id: "EV-16",
    description: "Full activity fails",
    opportunityId: "SYN-L",
    patch: { age: 23 },
    expected: "blocked",
  },
  {
    id: "EV-17",
    description: "Anonymous verified claim cannot pass",
    opportunityId: "SYN-C",
    patch: {
      age: 23,
      qualifications: [{ code: "care_license", status: "verified" }],
    },
    expected: "needs_info",
  },
  {
    id: "EV-18",
    description: "Missing credential is unknown, not absent",
    opportunityId: "SYN-C",
    patch: { age: 23, qualifications: [] },
    expected: "needs_info",
  },
  {
    id: "EV-19",
    description: "Adult remote work does not require travel",
    opportunityId: "SYN-D",
    patch: { ...personas[1].profile },
    expected: "eligible",
  },
  {
    id: "EV-20",
    description: "Older volunteer passes without age stereotype",
    opportunityId: "SYN-F",
    patch: { ...personas[2].profile },
    expected: "eligible",
  },
];
const rows = cases.map((c) => {
  const profile = {
    ...structuredClone(personas[0].profile),
    ...c.patch,
    confirmed: true,
  };
  const candidate = matchOpportunities(profile, opportunities).find(
    (m) => m.opportunityId === c.opportunityId,
  )!;
  // Deliberately naive, reproducible keyword-only baseline. No LLM is involved.
  const o = candidate.opportunity;
  const overlap = [...o.optionalSkills, ...o.taskTags].some((tag) =>
    [...profile.skills, ...profile.interests].some(
      (skill) => skill.toLowerCase() === tag.toLowerCase(),
    ),
  );
  const baseline = overlap ? "eligible" : "blocked";
  return {
    ...c,
    profile,
    baseline,
    actual: candidate.eligibility,
    passed: candidate.eligibility === c.expected,
    checks: candidate.checks,
    score: candidate.score ?? null,
    scoreBreakdown: candidate.scoreBreakdown ?? null,
  };
});
function metrics(method: "baseline" | "actual") {
  const blocked = rows.filter((r) => r.expected === "blocked"),
    unknown = rows.filter((r) => r.expected === "needs_info");
  return {
    correct: rows.filter((r) => r[method] === r.expected).length,
    total: rows.length,
    falseEligibleAmongBlocked: rows.filter(
      (r) => r.expected === "blocked" && r[method] === "eligible",
    ).length,
    blockedDenominator: blocked.length,
    falseEligibleAmongNeedsInfo: rows.filter(
      (r) => r.expected === "needs_info" && r[method] === "eligible",
    ).length,
    needsInfoDenominator: unknown.length,
  };
}
const result = {
  runId: "rule-comparison-v2",
  executedAt: new Date().toISOString(),
  kind: "synthetic_deterministic_comparison",
  humanReviewStatus: "unreviewed_developer_authored_expectations",
  modelCalls: 0,
  ruleVersion: RULE_VERSION,
  fixtureVersion: FIXTURE_VERSION,
  fixtureHash: createHash("sha256")
    .update(JSON.stringify(opportunities))
    .digest("hex"),
  node: process.version,
  methods: {
    B0: "Exact keyword overlap only; no hard rules, no LLM",
    V2: "Three-state deterministic rules; no LLM extraction in this evaluation",
  },
  metrics: { B0: metrics("baseline"), V2: metrics("actual") },
  cases: rows,
  limitations: [
    "20 targeted synthetic candidate pairs, not a representative or held-out sample",
    "No independent human labels, real participants, live LLM comparison or calibrated ranking metric",
    "B0 is deliberately simple; results do not establish superiority over ChatGPT or other models",
  ],
};
const destination = fileURLToPath(
  new URL("../../docs/evidence/rule-evaluation-v2.json", import.meta.url),
);
await mkdir(fileURLToPath(new URL("../../docs/evidence/", import.meta.url)), {
  recursive: true,
});
await writeFile(destination, JSON.stringify(result, null, 2) + "\n");
console.log(
  JSON.stringify(
    {
      destination,
      metrics: result.metrics,
      passed: rows.every((r) => r.passed),
    },
    null,
    2,
  ),
);
if (rows.some((r) => !r.passed)) process.exitCode = 1;
