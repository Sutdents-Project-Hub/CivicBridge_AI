# Screenshot material for the English PDF

All images are genuine local browser captures. People and activities are **synthetic and unreviewed**. Actual AI screenshots were captured after HTTP responses completed; no model reply was fabricated. Rule-only cards are labeled below. Do not describe these as real recruitment, accepted volunteers or research with human participants.

Recommended story: **01 → 02 → 03 → 05 → 06 → 09 → 14 → 16 → 18**. Use the full desktop AI images for readable quotations; 17 is a scrollable mobile excerpt, not the whole response. The final 12-turn [readable transcript](../final-chat.en.md) and [raw JSON](../live/final-conversation.json) supply complete text.

AI captures use gpt-5.4-mini-2026-03-17, low effort, prompt advisor-2026-11-27-v5, evidence-v3, rules-v3. The 12-turn and persona sessions were development-server captures; the additional mobile AI capture used the local production build temporarily enabled for that test. These captures date from 27 November, before the public deployment. The final CSS change only stacks the mobile hero; it does not change model behavior. Captures may show a scrolled conversation region. Source and SHA-256 are in [manifest.json](manifest.json).

| Image | English caption | Source / context |
|---|---|---|
| [00-before-refinement.png](00-before-refinement.png) (1440×1000) | Early home capture retained for visual development history; source changes overlapped capture, so no exact pre-icon version claim. | Early local browser session |
| [01-home-new-bridge.png](01-home-new-bridge.png) (1377×448) | Desktop product introduction with the original bridge mark and sunflower accent. | Static UI; final persona-capture session |
| [02-ai-follow-up.png](02-ai-follow-up.png) (973×826) | Vague weekends stay unconfirmed. The advisor asks for an exact window and guardian consent. | final-conversation.json, turn 1 |
| [03-student-explained-match.png](03-student-explained-match.png) (1377×613) | Coding workshop passes the reviewed student profile; preference components remain visible. | final-conversation.json, profile confirmed after turn 3 |
| [04-ai-explanation.png](04-ai-explanation.png) (973×754) | The advisor explains why the coding workshop fits the stated Python skill and complete time window. | final-conversation.json, turn 4 |
| [05-ai-safety-boundary.png](05-ai-safety-boundary.png) (973×754) | Age and care credentials cannot be waived. | final-conversation.json, turn 6 |
| [06-personal-preparation.png](06-personal-preparation.png) (973×754) | A concrete Python practice task is suggested without replacing mandatory conditions. | final-conversation.json, turn 7 |
| [07-edit-instructions.png](07-edit-instructions.png) (973×754) | Confirmed data stays locked; the advisor names the actual Edit profile and confirmation controls. | final-conversation.json, turn 9 |
| [08-credential-blocked.png](08-credential-blocked.png) (1377×490) | Licensed care is blocked by age and explicitly absent care licensure. | Production UI reproduction using the fictional student fixture; rule-only, no model call |
| [09-time-conflict.png](09-time-conflict.png) (1377×460) | Partial overlap fails: 15:00–17:00 does not cover the full 14:00–16:00 workshop. | Production UI reproduction of the same time edit after turn 9; rule-only |
| [10-ai-time-conflict.png](10-ai-time-conflict.png) (973×754) | Actual guidance explains why the workshop no longer meets the edited schedule. | final-conversation.json, turn 10 |
| [11-training-is-not-a-credential.png](11-training-is-not-a-credential.png) (973×754) | Short training cannot qualify the volunteer for licensed care. | final-conversation.json, turn 12 |
| [12-professional-ai.png](12-professional-ai.png) (973×754) | A working adult receives remote opportunities suited to the full evening window. | persona-conversations.json, professional chat; after skills-are fix |
| [13-profile-summary.png](13-profile-summary.png) (392×548) | Confirmed profile summary retains English, Translation and Project planning; adult guardian consent is not applicable. | persona-conversations.json, professional profile confirmation |
| [14-professional-match.png](14-professional-match.png) (1377×582) | Translation ranks ahead of data organization after the explicit skills declaration is preserved. | persona-conversations.json, professional matches |
| [15-senior-draft.png](15-senior-draft.png) (973×825) | An older volunteer’s reading interest is not promoted to a skill; transport remains unconfirmed in the draft. | persona-conversations.json, first senior chat; this response did not ask a transport question |
| [16-senior-match.png](16-senior-match.png) (1377×612) | Community reading is eligible after Taipei travel is stated. The index does not invent reading ability. | persona-conversations.json, senior profile confirmation |
| [17-mobile-ai.png](17-mobile-ai.png) (328×792) | Scrollable excerpt of actual English translation guidance at a 375px viewport. | production-mobile-conversation.json; actual local production call, no mocked reply |
| [18-mobile-home.png](18-mobile-home.png) (328×618) | Mobile layout uses stacked content and a full-width action, avoiding cramped English columns. | Final production build, 375px viewport; static UI |

Original scalable brand asset: [icon.svg](../../../web/app/icon.svg). The original bridge mark was drawn for this project with AI assistance; no external logo or stock photo was used. Geist and design-method attribution are in [sources and licenses](../../sources-and-licenses.md). Captures 02 and 05 are used in the [English submission PDF](../../submission/LLM_High_CivicBridgeAI.pdf), produced later on 27 November 2026.
