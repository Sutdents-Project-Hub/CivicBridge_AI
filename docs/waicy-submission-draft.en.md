# CivicBridge AI | Submission Draft (English)

> Draft only. This is source material, not a submitted PDF. Insert the actual students' contributions and verified public links. All test profiles and opportunities are synthetic.

## Project description (under 200 words)

CivicBridge AI helps volunteers find community opportunities that fit their skills, interests and full availability. It supports students, working adults and older community volunteers without assuming abilities from age.

An OpenAI model interprets descriptions, extracts supported profile facts and selects conversational intent. A separate rule engine checks age, complete time coverage, mandatory credentials, city-specific travel and safeguards for minors. Missing evidence remains unconfirmed. Users review their profile before matching; nonprofit organizers retain final authority.

We tested a keyword baseline against deterministic rules on 20 targeted synthetic candidate pairs. We also ran six saved inputs through two implementations using the same language model, retained failures, and recorded a final 12-turn browser conversation. These are engineering tests, not research with real volunteers or proof of real-world impact.

Iteration addressed irrelevant guardian questions, compound skills, unsupported hard facts, overly broad travel confirmation and a server guard that dropped an explicit skills declaration. Current guidance combines model understanding with server-rendered explanations. The prototype does not register volunteers, verify real credentials or contact organizations. Future work starts with authorized data, independent review and public deployment safeguards.

## Evidence ready to reuse

- [Final 12-turn transcript](evidence/final-chat.en.md), with [raw requests/responses](evidence/live/final-conversation.json).
- [Screenshot index and captions](evidence/screenshots/README.md), including actual AI responses, safety refusals, preparation, three profiles and mobile layout.
- [Six-case same-model comparison](evidence/paired-comparison.en.md) and [raw V3/V4 runs](evidence/live/paired-v3-v4.json). V4 was an intermediate candidate, not the final V5 system.
- [Complete iteration record](waicy-evidence-and-iteration.md), [original audit](evidence/inspector-review.md), and [engineering checks](evidence/final-verification.json).
- [Sources and attribution](sources-and-licenses.md). Motivation uses NCVO's UK volunteering research as background, not evidence about Taiwan or our product's impact.

## Report outline and remaining fields

1. Project title, actual student names and contributions: **to be supplied by the team**.
2. Motivation and local context: cite NCVO background; add real local interviews only if authorized and actually completed.
3. Specific AI service: model interpretation → evidence guard → human profile review → deterministic checks → explainable ranking.
4. Three profiles: synthetic student, professional and older volunteer; show the saved actual responses.
5. Working chatbot URL: **not deployed; no verified public URL**.
6. Final transcript: source files above are ready; public read-only link and permissions still need checking.
7. Iteration: distinguish prompt, server evidence, rules and UI fixes; preserve original failures.
8. Evaluation: report exact denominators and methodological limits; no human gold labels or statistical claims.
9. Ethics: synthetic data, minor safeguards, unverified credentials, consent, retention and human authority.
10. Future development and references: authorized data, independent evaluation, public safeguards, then organization workflows.
11. English PDF, presentation, shared folder and official receipt: **not yet created/submitted**.

The final explanation should distinguish the team's own work from teacher, Codex and other AI assistance. Screenshots are captured prior results; do not describe them as a live stream during a presentation.
