# CivicBridge AI | From idea to final advisor

The project explores how volunteers can tell whether a role fits their schedule and skills, what information is missing, and whom to ask next. Volunteers and organizers retain the decisions. All experiments below use fictional profiles and activities.

| Stage | What changed | Evidence |
|---|---|---|
| Idea | Build a domain-specific volunteer advisor. Verify full-session availability, age, credentials, consent, supervision, travel and activity status before ranking. | [Design and sourcing for three profiles](../waicy-presentation-handoff.md) |
| Advisor design | v2 separated profile interpretation from hard-rule decisions. v3 added language and quotation guidance for the English-first advisor. | [v2 instructions](live/prompt-advisor-v2.txt) · [v3 instructions](live/prompt-advisor-v3.txt) |
| Testing | Six early live inputs revealed irrelevant adult guardian questions, repeated time questions, translation ranked below generic data work, and an explicit credential denial remaining unknown. | [Initial run](user-testing-initial.json) · [Same-model v3/v4 comparison](paired-comparison.en.md) |
| Error analysis | Injected output exposed stale quotes and one city's travel being reused for another. A separate live run showed that an ability parsed correctly by the model could be discarded by the server. | [Injected-output controls](inspector-review.md) · [Live skill regression](live/persona-before-final-skill-guard.json) |
| Improvement | v4 tightened latest-turn provenance and compound skills. v5 clarified tentative travel, city-specific corrections and withdrawn consent. The server added explicit handling for “has withdrawn their consent,” first-person ability stated after an age, and clearer credential verification guidance on November 28. | [v4](live/prompt-advisor-v4.txt) · [v5](live/prompt-advisor-v5.txt) · [Server regressions](../../web/tests/api.test.ts) |
| Measured prompt retest | Fixed model, structured output contract and 20 questions. All checks passed on 12, 13, 14 and 15 cases across v2 to v5. All four confused unconfirmed supervision with unavailability in the draft. | [Methods and results](prompt-comparison.en.md) |
| Rule and browser checks | The rule engine passed 20/20 authored cases; browser checks exercised the public flow with live chat, an edited profile and rule explanations. | [Rules vs. baseline](rule-evaluation-v3.json) · [Browser evidence](production-acceptance/README.md) |

The experiments are engineering evidence with developer-authored expectations, one run per prompt-case pair, and no held-out or independently labelled sample. A browser test does not establish impact with volunteers. The participant conversation required by WAICY is collected separately.
