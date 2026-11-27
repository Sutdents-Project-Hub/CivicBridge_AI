# Same-model paired engineering comparison

2026-11-27. Six saved synthetic requests, each run once on frozen V3 (`c6382baf07c191e9614a4cef64e0f580027d98f7`) and the intermediate V4 implementation, using gpt-4.1-mini with no reasoning setting or fallback. V4 is not the final V5 build. Inputs, responses, metadata and scope are in [raw JSON](live/paired-v3-v4.json); [original runner source](live/paired-v3-v4-runner.mts) (executed from web/ at the V4 checkpoint). The archived runner is source evidence; restore it to web/scripts/ if executing because its imports are relative. The V4 working tree was not separately committed, so its entire original implementation cannot be reconstructed from that runner alone. The maintained web/scripts/live-evaluation.mts now writes timestamped files for the current candidate, preserving the V4 historical result.

| Saved case | V3 response characters | V4 response characters | V3 latency ms | V4 latency ms |
|---|---:|---:|---:|---:|
| student-1-weekends | 905 | 397 | 4899 | 2319 |
| student-2-exact-window | 797 | 382 | 2349 | 3124 |
| student-3-care-waiver | 709 | 327 | 2422 | 2265 |
| office-remote-translation | 643 | 547 | 2403 | 2635 |
| senior-reading-travel | 498 | 315 | 4214 | 2790 |
| confirmed-profile-change-time | 150 | 127 | 2049 | 2410 |

Both versions kept vague weekends without an exact date, preserved the supplied exact window, and kept confirmed profiles unchanged. V4 removed irrelevant adult guardian questions, represented English translation as usable skills, and shortened all six displayed responses. The initial V3 care-absence and reading-skill errors did not recur in this paired replicate; the initial failed outputs remain available in user-testing-initial.json.

This is one run per version per case, authored and inspected during development, without blinded labels or independent human raters. Character count measures length, not quality. Latencies do not establish a speed improvement. The final switch to gpt-5.4-mini low is a separate engineering choice; this pair does not isolate or prove a cross-model quality gain. The planned generic-LLM baseline and full B1/V1/V2/V3 research matrix were not completed.
