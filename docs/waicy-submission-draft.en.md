# CivicBridge AI | Submission Draft (English)

> Prepared on 27 November 2026. Nothing has been submitted. All test profiles and opportunities are synthetic.

## Project description (under 200 words)

CivicBridge AI is an advisor that helps volunteers find community opportunities they can actually join. A student, a working adult or an older volunteer describes skills, interests, free time and limits in everyday language. An OpenAI model extracts stated facts and asks follow-up questions. A separate rule engine checks age, full time coverage, credentials, guardian consent, supervision, travel city and activity status. Each activity is labelled eligible, needs information or not eligible, and unknown information is never treated as a yes. Only eligible activities are ranked, with reasons shown. The advisor can suggest preparation steps, but it never waives requirements, registers anyone or replaces the organizer's decision.

We refined the system prompt from version 2 to version 5, kept the failures we found in live tests, compared two versions using the same model, and recorded a final 12-turn conversation. On 20 synthetic cases, the rule engine wrongly passed none of the blocked or incomplete cases, while a simple keyword baseline passed five of eight in each group. All people and activities are fictional, and real-world impact has not yet been tested.

## Links for the submission

- PDF: [submission/LLM_High_CivicBridgeAI.pdf](submission/LLM_High_CivicBridgeAI.pdf)
- Chatbot: https://civicbridge-volunteer.vercel.app (status reports the AI as configured at 13:22 on 27 November; a real conversation on the public site is still to be verified)
- Chat history: https://github.com/Sutdents-Project-Hub/CivicBridge_AI/blob/main/docs/evidence/final-chat.en.md

## Information the team still has to supply

| Item | Where it goes |
|---|---|
| Competition group: Elementary, Middle or High School | Form, folder and file name (currently assumes High) |
| Team members (1–5): certificate names, grades, optional emails | Form; PDF cover if consented |
| Contact phone and email, country | Form only |
| Instructor name and email (optional) | Form; PDF cover if consented |
| Country organizer, if registered through one | Form; may replace self-submission |
| Participation: virtual or onsite | Form |
| Real personal inspiration for the project | PDF slide 3 |
| Each member's actual contribution and the AI assistance used | PDF slide 17 and Q&A |
| A new 10+ turn conversation run by the students on the final public chatbot | Chat history link and PDF slide 10 |
| Public Google Drive folder link containing the PDF | Form |
| Optional: teacher or nonprofit review of rules and cases | PDF limitations and results; never invent it |

## Official requirement to PDF slide

| Guidebook section | Slides |
|---|---|
| Specific AI service | 4, 5 |
| Users (three profiles) | 6, 7 |
| Motivation | 2, 3 |
| Chat history and chatbot links | 1, 10, 19 |
| Iterative design process | 11–15 |
| Limitation | 17 |
| Future development | 18 |
| Conclusion | 19 |
| Reference | 20 |

## Evidence

- [Final 12-turn transcript](evidence/final-chat.en.md), with [raw requests/responses](evidence/live/final-conversation.json).
- [Screenshot index and captions](evidence/screenshots/README.md).
- [Six-case same-model comparison](evidence/paired-comparison.en.md) and [raw V3/V4 runs](evidence/live/paired-v3-v4.json). V4 was an intermediate candidate, not the final V5 system.
- [Complete iteration record](waicy-evidence-and-iteration.md), [original audit](evidence/inspector-review.md), and [engineering checks](evidence/final-verification.json).
- [Sources and attribution](sources-and-licenses.md).

The final explanation should distinguish the team's own work from teacher, Codex, Claude and other AI assistance. Screenshots are captured prior results; do not describe them as a live stream during a presentation.
