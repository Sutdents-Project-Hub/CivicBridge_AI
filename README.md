# CivicBridge AI

A volunteer-matching assistant that helps people find community service opportunities and understand the requirements before they apply.

[繁體中文](README.zh-TW.md) · [Live demo](https://civicbridge-volunteer.vercel.app/) · [WAICY presentation (PDF)](docs/submission/LLM_High_CivicBridgeAI.pdf)

## Overview

Finding an interesting activity is only one part of volunteering. A volunteer also needs to know whether their schedule, qualifications, and other requirements fit. CivicBridge AI helps users turn a conversation into a profile they can review, then shows which activities match and why. The public web app is the WAICY 2026 demonstration. It includes three fictional volunteer profiles and twelve synthetic activities.

## Try the demo

1. Open the [volunteer advisor](https://civicbridge-volunteer.vercel.app/) and choose the fictional high-school student, skilled professional, or older community volunteer.
2. Ask for help or edit the profile, then review and confirm the details.
3. Open the matches and compare the reasons in each category. Try changing a time slot or qualification, then reconfirm to see how the result changes.

The website opens in English and offers a Traditional Chinese switch. The opportunity catalog and its rules can be explored independently of the chat. [Demo walkthrough](docs/demo-script.md)

![CivicBridge home screen with the volunteer-matching entry point](docs/evidence/screenshots/01-home-new-bridge.png)

## Features

| Capability | What it provides |
| --- | --- |
| **Volunteer advisor** | Extracts profile details from text, cites supporting statements, asks follow-ups, and explains practical alternatives or preparations. |
| **Profile confirmation** | Users can review and correct their details. The assistant keeps confirmed details under the user's control. |
| **Eligibility checks** | Checks age, the full time window, qualifications, guardian consent, supervision, reachable cities, and activity status. Results are `eligible`, `needs_info`, or `blocked`. |
| **Preference ranking** | Ranks eligible activities with a breakdown of the preference score. Organization verification and participation decisions remain with people. |
| **Catalog and export** | Lets users inspect synthetic activities and rules and download the web conversation as JSON. |

## How it works

The OpenAI pipeline extracts profile facts and identifies what guidance the user needs. After user confirmation, a deterministic rule engine computes eligibility. Missing facts stay in `needs_info`, and only eligible results are ranked by preference. The Next.js web app and Expo mobile client share the API. The iOS and Android client is available for local development. Store release is pending. [Architecture](docs/architecture.md) · [Data and API contract](docs/data-and-api-contracts.md)

The app uses session memory for the profile and conversation. Submitted chat text is processed by OpenAI. Use fictional details, and review exports for personal data before sharing. The demo has no accounts, database, or live recruitment.

## Quick start

Use Node.js 24 LTS and pnpm 11.16.0. Run the following commands to start the web app.

```sh
cd web
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

Open [http://localhost:3014](http://localhost:3014/). Synthetic profiles, manual editing, and rule-based matching work without a key. For chat, set the server-side `OPENAI_API_KEY` in `web/.env.local` and restart. The default model is `gpt-5.4-mini` with low reasoning effort. [Web setup and checks](web/README.md) · [Production configuration](docs/deployment.md)

For mobile development, keep the web server running and open a second terminal from the repository root.

```sh
cd app
pnpm install --frozen-lockfile
pnpm ios --localhost
```

Use `pnpm android --localhost` for the Android emulator. The app guide covers physical devices, the public API origin, and platform build requirements. [App setup](app/README.md)

## Verification and limitations

- The [production acceptance report](docs/evidence/production-acceptance/README.en.md) documents signed-out browser checks of live AI, profile confirmation, export, reset, mobile viewport layout, and throttling. The [sample conversation](docs/evidence/final-chat.en.md) uses fictional volunteers.
- The [evaluation log](docs/waicy-evidence-and-iteration.md) records automated tests and live model runs. The [prompt comparison](docs/evidence/prompt-comparison.en.md) documents 80 calls across four prompt variants and 20 synthetic cases. The [rule evaluation](docs/evidence/rule-evaluation-v3.json) and [model baseline](docs/evidence/model-baseline.json) use author-labeled cases.
- The preference score expresses fit to the stated profile. Activities still await human review, and independent scoring or testing with real volunteers remains open. The prototype does not enroll, approve, contact, or reschedule volunteers.

## Documentation

| Resource | Contents |
| --- | --- |
| [Documentation index](docs/README.md) · [Requirements](docs/requirements.md) · [Handoff](docs/handoff-to-agents.md) | Product scope, implementation, and maintenance |
| [Presentation handoff](docs/waicy-presentation-handoff.md) · [Slide source](design/waicy-deck/README.md) | Public slide deck, rebuilding instructions, and submission resources |
| [Evidence and readiness](docs/waicy-readiness-review.md) · [WAICY checklist](docs/waicy-rubric-and-submission.md) | Validation, limitations, and competition requirements |
| [Design system](docs/design-system.md) · [Sources and licenses](docs/sources-and-licenses.md) | Design rationale and third-party attribution, including unslop by Damir Sokolovsky (CC BY 4.0) |
