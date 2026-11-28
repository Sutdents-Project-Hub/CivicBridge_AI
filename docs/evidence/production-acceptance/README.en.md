# CivicBridge AI | Public site checks

- Date: 28 November 2026 (Asia/Taipei).
- Site: [civicbridge-volunteer.vercel.app](https://civicbridge-volunteer.vercel.app).
- Deployed build at the time: commit `f87bb7a`.
- Method: automated checks in a new anonymous Chromium session, at a 1440 px desktop width and at simulated 390 px and 320 px phone widths. Simulated widths are not tests on real phones.

## Results

| Check | Result |
|---|---|
| `GET /api/status` | HTTP 200, AI configured, model `gpt-5.4-mini`, prompt v5, rules v3 |
| Five chat requests with fictional data | All HTTP 200. Natural-language details were read, an age correction was applied, the profile was confirmed, edited and confirmed again, requests to waive a requirement or to register were refused, and export and reset worked |
| Two match confirmations | Both HTTP 200. Result cards showed eligible, needs information and not eligible counts, each missing rule, and the requirement view |
| Skill extraction | **Failure found:** for an English sentence stating Python and English after an age, the returned skill list was empty in both replies. Age and time were read. The server check was corrected afterwards and covered by an [API regression test](../../../web/tests/api.test.ts) |
| Phone widths | Traditional Chinese layout at 390 px and 320 px, and the desktop layout, showed no horizontal overflow |
| Rate limiting | After five chats, six malformed requests were sent in turn: five returned HTTP 400 and the sixth HTTP 429, then testing stopped. The 429 is inferred to come from the edge firewall rule, which was not inspected directly |

## Evidence and limits

- [production-qa.json](production-qa.json) keeps the fictional inputs, cleaned reply summaries, status codes and layout measurements. It holds no cookie, key or full export.
- [390 px capture](mobile-390-zh.png) and [320 px capture](mobile-320-zh.png).
- These checks measure the deployed software. They are not a study with volunteers or organizations.

The original record in Traditional Chinese, with reproduction steps, is [README.md](README.md).
