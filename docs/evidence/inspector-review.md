# Independent AI review of the volunteer advisor

Review date 2026-11-27. The review covers source snapshot `c6382baf07c191e9614a4cef64e0f580027d98f7`, with prompt `advisor-2026-11-27-v3`, rules `rules-2026-11-27-v2`, and fixture `synthetic-2026-11-27-v1`. Findings refer to that snapshot. Any later repair needs its own retest.

An AI reviewer inspected the requirements, advisor UI, parser, deterministic rules, and existing evidence. `pnpm test` on Node.js 24.16.0 passed all 66 tests in two files. Six additional controls invoked the real local `runChat` and SDK response decoding with `globalThis.fetch` replaced by an in-process fixture. The controls use invented volunteer data and injected model outputs to verify how the application handles a plausible model error. They establish server and rule behavior under those outputs. They contain no provider calls, observed model error rates, participant feedback, or human judging.

## 1. Evidence quotes can authorize unsupported profile changes

The evidence gate accepts a quote anywhere in the user message history and then assigns the entire model-proposed value for that field. Exact substring matching establishes where the quoted text appeared. The gate currently uses this check alone when accepting a field replacement. See [chat.ts](../../web/lib/server/chat.ts#L176) and [matching.ts](../../web/lib/domain/matching.ts#L66).

- Starting from an empty profile, the synthetic user says “I can help.” The provider fixture assigns that quote to age, availability, and travel. The accepted draft contains age 23, two time slots, and `travelConfirmed: true`. The deterministic preview then marks Saturday coding workshop (`SYN-B`) eligible through those invented values. The draft still requires user confirmation.
- A volunteer enters age 25 in an unlocked draft after previously saying “I am 23 years old.” When a later unrelated workshop question receives a model draft that cites the old age quote, the new draft goes back to 23.

Check that each hard-condition value is explicitly supported by the current turn and preserve existing edits when evidence is ambiguous. Validate values and qualifiers together for age, dates, time intervals, consent, supervision, and travel. For cases that cannot be validated locally, keep the field unknown and ask a targeted question or direct the user to the existing editor. Retest both controls, plus an explicit correction and a valid date/time answer.

## 2. Attendance at one activity is applied to other venues

The travel rule uses one profile-wide boolean for every on-site activity. For a user with time on December 5 from 13:00 to 17:00, the statement “Yes, I can attend the Saturday coding workshop in Taipei for the entire session” was accepted as `travelConfirmed: true` in the control. It also made `SYN-I` in New Taipei pass its travel check and become eligible. The single statement names only `SYN-B` in Taipei. See [matching.ts](../../web/lib/domain/matching.ts#L154) and [opportunity fixtures](../../web/data/opportunities.ts).

For the demo, use the existing global field only when the user explicitly confirms its catalogue-wide scope. Keep travel unknown for other activities when a statement names a single venue. If activity-specific confirmation is implemented, verify that it only affects the named activity and preserves remote behavior.

## 3. Follow-up questions can repeat known answers or omit the unresolved check

For a draft that already has age and exact time slots, a provider fixture proposing `age` and `availability` causes both questions to be asked again. For a locked profile answering a workshop question with `[travel/unknown]`, an `eligibility_explanation` response produces zero follow-up questions. The chat duplicates returned questions below its transcript, and a manual profile edit can leave those prompts visible. See [chat.ts](../../web/lib/server/chat.ts#L200) and [civic-bridge.tsx](../../web/components/civic-bridge.tsx#L550).

Prioritize the referenced activity’s current unknown checks and discard resolved questions. Where a confirmed user must supply a correction, keep the check visible and give the existing unlock action as the next step. Check the sequence from a natural-language answer through confirmation, a correction, and a fresh match.

## 4. Alternatives ignore constraints expressed as a question

A confirmed adult profile has Sunday 09:00–11:00 and Saturday 13:00–17:00 free. For “I cannot use that care role. Is there a remote option on Sunday instead?”, the provider fixture correctly selects `alternatives` and the care role `SYN-C`. The app suggests Saturday coding workshop (`SYN-B`) and Sunday on-site riverside cleanup (`SYN-E`), while Sunday remote accessibility proofreading (`SYN-H`) passes all checks and meets both requested filters. The provider receives titles and rule results, while the alternative renderer selects from eligible activities using rank and excluded IDs. The structured intent has no day or venue filter. See [chat.ts context](../../web/lib/server/chat.ts#L133), [alternatives renderer](../../web/lib/server/chat.ts#L265) and [opportunity fixtures](../../web/data/opportunities.ts).

Supply verified schedule and venue metadata to the model, capture explicit day and venue restrictions for the current question, and filter the deterministic candidates before choosing alternatives. Reuse activity facts for any explanation. The preparation renderer also reuses the same practice steps for every optional skill; an activity-specific example and an observable self-check would give reviewers concrete evidence of personalization while preserving mandatory conditions.

## Evidence for the competition package

Use a separate final conversation artifact with at least ten full turns per the project target. Identify synthetic persona turns, actual provider-backed decisions, and server-rendered eligibility checks. A dialogue can be provider-backed while the displayed prose and safety statements are assembled locally. Record fixed cases, model and prompt versions, rule and fixture versions, expected results, observed failures, and reruns. The rule-only comparison and this AI review can support an engineering narrative. Report human review and public access status based on their own evidence. See [requirements](../requirements.md), [competition checklist](../waicy-rubric-and-submission.md), and [iteration record](../waicy-evidence-and-iteration.md).
