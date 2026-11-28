# CivicBridge AI | Same-input prompt comparison

On November 28, 2026, the four saved advisor prompts completed **80 real model calls** on the same 20 English synthetic cases. The comparison isolates changes to the system instructions. It scores the model's structured draft before the server checks evidence, runs eligibility rules or writes the reply.

| Saved instructions | All checks pass | Facts | Current-turn quote | Intent | Named opportunity |
|---|---:|---:|---:|---:|---:|
| [v2](live/prompt-advisor-v2.txt) | **12/20** | 15/20 | 19/20 | 19/20 | 19/20 |
| [v3](live/prompt-advisor-v3.txt) | **13/20** | 16/20 | 20/20 | 18/20 | 19/20 |
| [v4](live/prompt-advisor-v4.txt) | **14/20** | 17/20 | 19/20 | 18/20 | 20/20 |
| [v5](live/prompt-advisor-v5.txt) | **15/20** | 18/20 | 20/20 | 18/20 | 19/20 |

## Method

- Model snapshot `gpt-5.4-mini-2026-03-17` at low reasoning, one call per prompt and case. Every combination returned structured output, with no retries or fallback. The provider reported 279,224 input and 22,913 output tokens. These are token counts, without a billing statement.
- Fixed English case text and history, initial profile, catalogue, three-state rule context and current output schema `profile-v2`. The run used the rule context as it stood before the subsequent November 28 credential wording fix. All older prompts were replayed through this common interface.
- A case passes when its specified profile fields match, each requested evidence field has a substring quote from the latest user text, intent matches and the requested activity ID is included. The quote check establishes provenance only. The quote and reference columns include cases with no requirement in that category. Case and order do not affect comparison of string lists. The [raw JSON](live/prompt-comparison-v2-v5.json) records all planned checks, output, hashes, model, latency and usage.
- Design and labels were fixed before this run by the developer, are not independent, and target known failure modes. Earlier instructions are not reconstructed whole builds. Intent labels can admit more than one sensible interpretation. Results measure one run, not production eligibility, comparative UX or impact with volunteers.

## From a failure to the next check

| Case | Observed output | Design implication |
|---|---|---|
| PC-04, English translation | v2/v3 returned only one skill. v4/v5 returned both English and Translation. | Explicitly describe a compound skill so the ranking can see both parts. |
| PC-06, Taipei confirmed and New Taipei uncertain | v2/v3 included both cities. v4/v5 kept Taipei only. | Ask about uncertain travel separately for each city. |
| PC-19, older text contains age and reading interest | v2–v4 added those facts from history. v5 kept both fields unchanged. | Current-turn provenance gives the server a reason to reject stale facts. |
| PC-09, supervision not confirmed yet | All four classified it as unavailable in the draft. | A pending answer needs its own class. The server keeps it unknown until it finds affirmative or explicit negative evidence. |
| PC-15, editing a confirmed time | v5 proposed a new time in the draft. | The server preserves the confirmed time and directs the user to the Edit profile control. |
| PC-17, remote alternatives to SYN-C | v4 referenced SYN-C. v5 referenced three remote activities without citing SYN-C, which missed the rubric. | Track the source activity separately from proposed alternatives in a future evaluation. |
| PC-08, “My guardian has withdrawn their consent” | All four correctly classified the draft. A separate server regression reproduced a stale confirmed consent before the fix. | The server now recognizes the explicit withdrawal and updates the draft to declined. The before/after test is in [api.test.ts](../../web/tests/api.test.ts). |

## Other experiments

- [Six-input before/after comparison](paired-comparison.en.md) changes both prompt and server build. Use it to illustrate what a volunteer saw.
- [20 rule cases](rule-evaluation-v3.json) exercise the deterministic decision layer. [Model baseline](model-baseline.json) tests whether the same model can make the decision on its own.
- [Public browser acceptance](production-acceptance/README.md) measures the deployed experience with test personas. The procedures and denominators are separate.

## Reproduce

The [runner](../../web/scripts/prompt-comparison.mts) uses the existing ignored local OpenAI key and sends 80 billable requests. Run from `web/` with Node 24 and a fresh output path.

```sh
node --conditions=react-server --env-file=.env.local --import tsx scripts/prompt-comparison.mts /tmp/civicbridge-prompt-comparison.json
```

To match the recorded input text exactly, use the November 27 credential check copy from `f87bb7a` in an isolated run. Later UI wording and the separate evidence guard do not change the saved prompts or their hashes. Model behavior can still vary between runs.
