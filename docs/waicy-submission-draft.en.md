# CivicBridge AI | Submission Draft (English)

> Prepared on 27 November 2026. Nothing has been submitted. All test profiles and opportunities are synthetic.

## Project description (under 200 words)

CivicBridge AI is an advisor that helps volunteers find community opportunities they can actually join. A student, a working adult or an older volunteer describes skills, interests, free time and limits in everyday language. An OpenAI model extracts stated facts and asks follow-up questions. A separate rule engine checks age, full time coverage, credentials, guardian consent, supervision, travel city and activity status. Each activity is labelled eligible, needs information or not eligible, and unknown information is never treated as a yes. Only eligible activities are ranked, with reasons shown. The advisor suggests preparation steps, but it never waives requirements, registers anyone or replaces the organizer's decision.

We refined the system prompt from version 2 to version 5 and kept the failures found in testing. On 20 fixed test cases run three times, the same model with only a task description passed 12 of 48 blocked or incomplete cases as eligible; our rule engine passed none. The activity catalogue is a demonstration sample, and real-world impact has not yet been tested.

## Links for the submission

- PDF: [submission/LLM_High_CivicBridgeAI.pdf](submission/LLM_High_CivicBridgeAI.pdf)
- Chatbot: https://civicbridge-volunteer.vercel.app
- Chat history: https://github.com/Sutdents-Project-Hub/CivicBridge_AI/blob/main/docs/evidence/walkthrough/transcript.en.md (replace with the team's own conversation)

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
| Each member's actual contribution | PDF slide 21 and Q&A |
| A new 10+ turn conversation run by the students on the final public chatbot (export file) | Chat history link and PDF slide 13 |
| Separate statement on AI assistance and automated testing (the team writes it) | Submit with the folder |
| Public Google Drive folder link containing the PDF | Form |
| Optional: teacher or nonprofit review of rules and cases | PDF limitations and results; never invent it |

## Official requirement to PDF slide

| Guidebook section | Slides |
|---|---|
| Specific AI service | 4, 5 |
| Users (three profiles) | 6, 7 |
| Motivation | 2, 3 |
| User walkthrough | 8–12 |
| Chat history and chatbot links | 1, 13, 23 |
| Iterative design process | 14–19 |
| Limitation | 21 |
| Future development | 22 |
| Conclusion | 23 |
| Reference | 24 |

## Evidence

- [10-turn public-site session](evidence/walkthrough/transcript.en.md) and [raw traffic](evidence/walkthrough/raw.json); earlier [12-turn local transcript](evidence/final-chat.en.md).
- [Same model with and without the rules](evidence/model-baseline.json).
- [Screenshot index and captions](evidence/screenshots/README.md).
- [Six-case same-model comparison](evidence/paired-comparison.en.md) and [raw V3/V4 runs](evidence/live/paired-v3-v4.json). V4 was an intermediate candidate, not the final V5 system.
- [Complete iteration record](waicy-evidence-and-iteration.md), [original audit](evidence/inspector-review.md), and [engineering checks](evidence/final-verification.json).
- [Sources and attribution](sources-and-licenses.md).

The final explanation should distinguish the team's own work from teacher, Codex, Claude and other AI assistance. Screenshots are captured prior results; do not describe them as a live stream during a presentation.
