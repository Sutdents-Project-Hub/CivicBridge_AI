# CivicBridge AI | Submission Draft (English)

> Updated 28 November 2026. All test profiles and opportunities are synthetic. Participant chat and submission are pending.

## Project description (under 200 words)

CivicBridge AI is a volunteer advisor that helps people understand suitable opportunities, missing information and preparation steps. It supports different needs, including a student with limited free time, a working adult seeking remote translation and an older community volunteer.

An OpenAI model extracts stated facts with supporting quotations and selects conversational intent. The server presents follow-up questions and explanations. A separate rule engine checks age, full-session availability, credentials, guardian consent, supervision, travel and activity status. Missing information stays unresolved, and only eligible opportunities enter the preference ranking. The index is not an acceptance probability.

Our contribution combines conversational clarification, inspectable checks and human decision boundaries. The prototype never waives requirements, registers volunteers or approves participation. We document prompt iterations, errors and synthetic evaluations. All demonstration people and activities are fictional; no volunteer or organization pilot has established real-world impact. Future work will begin with organization review and consent-based evaluation.

## Links for the submission

- PDF to submit: the 31-page Desktop export (`node design/waicy-deck/build.mjs --desktop`). The [repository copy](submission/LLM_High_CivicBridgeAI.pdf) leaves out member details.
- Chatbot: https://civicbridge-volunteer.vercel.app
- Chat history: the PDF currently links to the [28 November session on the final build](evidence/walkthrough/transcript.en.md), run by a browser script. Replace it with a participant conversation through the [export workflow](evidence/walkthrough/README.md) before submitting.

## Information the team still has to supply

Supplied on 27 November 2026: team name The Bridge Builders, project display name, track, two members with grades and photos. Member details are kept in Git-ignored local files, not in this repository.

| Item | Where it goes |
|---|---|
| Competition group: confirm with the organizer (mixed grades; the folder and file name assume High) | Form, folder and file name |
| Contact phone and email, country | Form only |
| Instructor name and email (optional) | Form |
| Consent of both members and a guardian for names and photos in the submitted PDF | Keep with the team |
| Country organizer, if registered through one | Form; may replace self-submission |
| Participation: virtual or onsite | Form |
| Real personal inspiration for the project | PDF slide 3 |
| Confirmation that the roles on the team slide are right, and rehearsal of each part | PDF slide 30, finalist presentation and Q&A |
| A participant conversation on the final public chatbot (official minimum 10 exchanged messages; suggested 10 turns) | Chat history link and PDF slide 16 |
| Separate statement on AI assistance and automated testing (the team writes it) | Submit with the folder |
| Public Google Drive folder link containing the PDF | Form |
| Optional: teacher or nonprofit review of rules and cases | PDF limitations and results; never invent it |

## Official requirement to PDF slide

| Guidebook section | Slides |
|---|---|
| Overview | 2 |
| Specific AI service | 5–8 |
| Users (three profiles) | 9, 10 |
| Motivation | 3, 4 |
| User walkthrough | 11–15 |
| Chat history and chatbot links | 1, 2, 16, 29 |
| Iterative design process | 17–24 |
| Original contribution and attribution | 25, 26 |
| Limitation | 27 |
| Future development | 28 |
| Conclusion | 29 |
| Team and roles (Desktop only) | 30 |
| Reference | 31 (30 in the repository copy) |

## Evidence

- [10-turn public-site session](evidence/walkthrough/transcript.en.md) and [raw traffic](evidence/walkthrough/raw.json); earlier [12-turn local transcript](evidence/final-chat.en.md).
- [Four prompts on 20 cases](evidence/prompt-comparison.en.md), [English iteration summary](evidence/iteration-summary.en.md), [activity catalogue](evidence/catalogue.en.md), and [public site checks](evidence/production-acceptance/README.en.md).
- [Same model with and without the rules](evidence/model-baseline.json).
- [Screenshot index and captions](evidence/screenshots/README.md).
- [Six-case same-model comparison](evidence/paired-comparison.en.md) and [raw V3/V4 runs](evidence/live/paired-v3-v4.json). V4 was an intermediate candidate, not the final V5 system.
- [Complete iteration record](waicy-evidence-and-iteration.md), [original audit](evidence/inspector-review.md), and [engineering checks](evidence/final-verification.json).
- [Sources and attribution](sources-and-licenses.md).

The final explanation should distinguish the team's own work from teacher, Codex, Claude and other AI assistance. Screenshots are captured prior results; do not describe them as a live stream during a presentation.
