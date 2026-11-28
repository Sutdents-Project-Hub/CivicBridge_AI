# CivicBridge AI | Activity catalogue

The twelve sample activities the advisor can recommend, as shown in the English interface. They are demonstration entries that no organization has reviewed, and none is a real vacancy. Times are Asia/Taipei, December 2026.

| ID | Activity | Date and time | Place | Minimum age | Required credential | Guardian consent (under 18) | Supervision (under 18) | Status |
|---|---|---|---|---:|---|---|---|---|
| SYN-A | After-school English reading | 2026-12-04 15:00–17:00 | Taipei | 15 | – | Required | Required | Open |
| SYN-B | Saturday coding workshop | 2026-12-05 14:00–16:00 | Taipei | 15 | – | Required | Required | Open |
| SYN-C | Licensed professional care | 2026-12-05 14:00–16:00 | Taipei | 18 | Care licence | – | – | Open |
| SYN-D | Bilingual nonprofit translation | 2026-12-05 19:00–21:00 | Online | 18 | – | – | – | Open |
| SYN-E | Weekend riverside cleanup | 2026-12-06 09:00–11:00 | Taipei | 15 | – | Required | Required | Open |
| SYN-F | Community reading companions | 2026-12-05 14:00–16:00 | Taipei | 15 | – | Required | Required | Open |
| SYN-G | Nonprofit data organization | 2026-12-05 19:00–20:00 | Online | 16 | – | Required | Required | Open |
| SYN-H | Accessible information review | 2026-12-06 09:00–11:00 | Online | 18 | – | – | – | Open |
| SYN-I | Community food sorting | 2026-12-05 13:00–17:00 | New Taipei | 16 | – | Required | Required | Open |
| SYN-J | First-aid station support | 2026-12-06 09:00–11:00 | Taipei | 18 | First-aid proof | – | – | Open |
| SYN-K | Cancelled tree-planting activity | 2026-12-05 14:00–16:00 | Taipei | 15 | – | Required | Required | Cancelled |
| SYN-L | Community photography | 2026-12-05 14:00–16:00 | Taipei | 18 | – | – | – | Full |

## How a result is decided

The [rule engine](../../web/lib/domain/matching.ts) checks activity status, minimum age, availability for the whole session, each required credential, guardian consent, supervision and travel to the city. Any failed check makes an activity not eligible. Otherwise any unknown check means more information is needed. Only eligible activities are ranked (skills 40, interests 30, service type 20, logistics 10). The organizer verifies the facts and makes the participation decision.

Source data: [opportunities.ts](../../web/data/opportunities.ts) and the English wording in [presentation.ts](../../web/lib/domain/presentation.ts).
