// Slide content for the WAICY 2026 LLM & AI Agent submission.
// Every figure here must be traceable to docs/evidence/ or to a reference on the last slide.
// See README.md in this folder for the source map.

export const SITE = "https://civicbridge-volunteer.vercel.app";
export const REPO = "https://github.com/Sutdents-Project-Hub/CivicBridge_AI";
const BLOB = `${REPO}/blob/main`;
export const CHAT = `${BLOB}/docs/evidence/final-chat.en.md`;
const RAW_CHAT = `${BLOB}/docs/evidence/live/final-conversation.json`;

const SRC = {
  dogood:
    "https://dgi.umd.edu/sites/default/files/2026-08/The%20State%20of%20Volunteer%20Engagement%20ADA.docx.pdf",
  ncvo: "https://www.ncvo.org.uk/news-and-insights/news-index/time-well-spent-2023/volunteering-barriers-enablers/",
  census: "https://www.census.gov/library/stories/2024/11/civic-engagement-and-volunteerism.html",
  statcan: "https://www150.statcan.gc.ca/n1/daily-quotidien/250623/dq250623b-eng.htm",
  travel: "https://proceedings.mlr.press/v235/xie24j.html",
  owasp: "https://genai.owasp.org/llm-top-10/",
  unicef: "https://www.unicef.org/innocenti/reports/policy-guidance-ai-children",
  outputs: "https://developers.openai.com/api/docs/guides/structured-outputs",
  model: "https://developers.openai.com/api/docs/models/gpt-5.4-mini",
  guidebook: "https://waicy-cdn.wholeren.cn/wp-content/uploads/2026/10/WAICY-2026-Guidebook-2.pdf",
};

/** Place a tile on the 6 x 4 grid: column, row, width, height are 1-based grid units. */
const t = (c, r, w, h, cls, html) =>
  `<div class="tile ${cls}" data-c="${c}" data-r="${r}" data-w="${w}" data-h="${h}" style="grid-column:${c} / span ${w};grid-row:${r} / span ${h}">${html}</div>`;

const a = (href, text) => `<a href="${href}">${text}</a>`;
const head = (label, title, note = "", cls = "") =>
  `<span class="pill">${label}</span><h1 class="h1 ${cls} mt10">${title}</h1>${note ? `<p class="sec mt6">${note}</p>` : ""}`;
const list = (items, cls = "") => `<ul class="list ${cls}">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

const mark = (size = 56) =>
  `<svg class="mark" style="width:${size}px;height:${size}px" viewBox="0 0 64 64" aria-label="CivicBridge mark"><rect width="64" height="64" rx="16" fill="#efeff1"/><g transform="translate(8 8) scale(.75)"><path d="M10 40v-6C10 20.75 19.85 10 32 10s22 10.75 22 24v6" stroke="#1c1c1e" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M20 40h24M32 12v28" stroke="#1c1c1e" stroke-width="5" stroke-linecap="round"/><circle cx="10" cy="40" r="6" fill="#1c1c1e"/><circle cx="54" cy="40" r="6" fill="#1c1c1e"/></g></svg>`;

const hbars = (rows, max) =>
  `<div class="hbars">${rows
    .map(
      ([label, value, text, on]) =>
        `<div class="hbar ${on ? "on" : ""}"><div class="row"><span>${label}</span><strong>${text}</strong></div><div class="track"><div class="fill" style="width:${(value / max) * 100}%"></div></div></div>`,
    )
    .join("")}</div>`;

/** 2.5px ink line ending in a sunflower dot. Points: [year, value]. */
const spark = (points, { w = 360, h = 62, min, max, suffix = "", decimals = null }) => {
  const x = (i) => 22 + (i * (w - 52)) / (points.length - 1);
  const y = (v) => 17 + ((max - v) * (h - 36)) / (max - min);
  const line = points.map(([, v], i) => `${x(i)},${y(v)}`).join(" ");
  const last = points.length - 1;
  return `<svg width="100%" viewBox="0 0 ${w} ${h}" role="img">
<polyline points="${line}" fill="none" stroke="#1c1c1e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
<circle cx="${x(last)}" cy="${y(points[last][1])}" r="5.5" fill="#ffb800" stroke="#ffffff" stroke-width="2"/>
${points
  .map(
    ([label, v], i) =>
      `<text x="${x(i)}" y="${y(v) - 6}" text-anchor="middle" font-size="12" font-weight="600" fill="#1c1c1e">${decimals === null ? v : v.toFixed(decimals)}${suffix}</text><text x="${x(i)}" y="${h - 3}" text-anchor="middle" font-size="12" fill="#86868b">${label}</text>`,
  )
  .join("")}
</svg>`;
};

const stack = (ok, info, no) =>
  `<div class="stack"><i class="c-ok" style="flex:${ok}"></i>${info ? `<i class="c-info" style="flex:${info}"></i>` : ""}<i class="c-no" style="flex:${no}"></i></div>`;
const stackLegend = (ok, info, no) =>
  `<div class="legend mt6"><span><i class="c-ok"></i>${ok} eligible</span><span><i class="c-info"></i>${info} needs info</span><span><i class="c-no"></i>${no} not eligible</span></div>`;

const windowFrame = (label, src, alt) =>
  `<div class="window"><div class="chrome"><i></i><i></i><i></i><span>${label}</span></div><div class="screen"><img src="${src}" alt="${alt}"></div></div>`;

const msg = (kind, text) => `<div class="msg ${kind}">${text}</div>`;

export function slides({ team, shot }) {
  const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v && String(v).trim()));
  const teamBlock = has(team.students)
    ? `<p class="h2 mt6">${has(team.teamName) ? team.teamName : team.students.join(", ")}</p>
       <p class="small mt4">${has(team.teamName) ? team.students.join(", ") : ""}</p>
       <p class="sec mt4">${[team.grade, team.school, team.country].filter(has).join(" · ")}${has(team.instructor) ? `<br>Instructor: ${team.instructor}` : ""}</p>`
    : `<p class="h2 mt6">Student team</p><span class="pill delta mt8">To be added: names, grade, instructor</span>`;

  return [
    // 1. Title
    {
      id: "title",
      html: [
        t(1, 1, 4, 3, "spread", `
          <div style="display:flex;justify-content:space-between;align-items:flex-start">
            <span class="pill">WAICY 2026 · LLM &amp; AI Agent Track</span>${mark(64)}
          </div>
          <div>
            <div class="num" style="font-size:94px">CivicBridge AI</div>
            <p class="mt16" style="font-size:25px;line-height:1.3;font-weight:500;letter-spacing:-0.015em;max-width:700px;color:#3a3a3f">A volunteer advisor that understands people, checks every hard rule in code, and leaves the decision to humans.</p>
          </div>
          <p class="sec">AI as a Service for community volunteering · All people and activities shown are fictional test data</p>`),
        t(5, 1, 2, 1, "sun spread", `
          <p class="h3">Final version</p>
          <div style="display:flex;align-items:flex-end;gap:14px"><span class="num l">v5</span><p class="small" style="padding-bottom:4px">advisor prompt<br>gpt-5.4-mini · rules v3</p></div>`),
        t(5, 2, 2, 2, "spread", `
          <div><p class="h2">Try it yourself</p><p class="body mt8">Live chatbot</p><p class="h3 mt4">${a(SITE, "civicbridge-volunteer.vercel.app")}</p></div>
          <div><p class="body">Final chat history, 12 turns</p><p class="h3 mt4">${a(CHAT, "Read the public transcript on GitHub")}</p></div>
          <div><p class="body">Source code and raw evidence</p><p class="h3 mt4">${a(REPO, "Sutdents-Project-Hub/CivicBridge_AI")}</p></div>`),
        t(1, 4, 3, 1, "ink spread", `
          <p class="sec">Inside this document</p>
          <p class="lead">Problem · Service · Users · Chat · Iteration · Limits · Future</p>`),
        t(4, 4, 1, 1, "spread", `<p class="sec">Submitted for</p><div><p class="num s">2026</p><p class="small mt4">November</p></div>`),
        t(5, 4, 2, 1, "", `<p class="sec">Presented by</p>${teamBlock}`),
      ],
    },

    // 2. Motivation (metrics)
    {
      id: "motivation",
      html: [
        t(1, 1, 4, 1, "", head("Motivation", "People want to help. Time and fit get in the way.", "Background from surveys in the United States, Great Britain and Canada. These figures describe the problem; they do not measure CivicBridge.")),
        t(5, 1, 2, 1, "sun spread", `
          <div style="display:flex;align-items:baseline;gap:10px"><span class="num m">35.4%</span><span class="pill" style="background:#fff1c7">18% in 2019</span></div>
          <p class="small">of U.S. nonprofit CEOs call finding volunteers with the necessary skills a big problem (2022). The 2019 survey was not limited to CEOs.</p>`),
        t(1, 2, 3, 3, "spread", `
          <p class="h2">Recruiting volunteers is getting harder</p>
          <div>
            <div class="num xl">46.8<span class="unit">%</span></div>
            <p class="mt16" style="font-size:19px;line-height:1.35;font-weight:500;max-width:520px">of U.S. nonprofit CEOs say recruiting enough volunteers is a big problem for their organization.</p>
            <span class="pill delta mt16">29% of surveyed nonprofits in 2003</span>
          </div>
          <p class="sec">${a(SRC.dogood, "Do Good Institute, University of Maryland")}: 2022 survey of 1,210 nonprofit leaders (Dietz &amp; Grimm, 2023).</p>`),
        t(4, 2, 3, 2, "spread", `
          <p class="h2">Why some people looked, then did not volunteer</p>
          ${hbars(
            [
              ["It involved more time than I could commit", 21, "21%", true],
              ["No opportunity matched my interests, skills or experience", 14, "14%", false],
              ["It was not flexible enough", 14, "14%", false],
            ],
            24,
          )}
          <p class="sec">Great Britain: non-volunteers of the past 12 months who had looked into it. ${a(SRC.ncvo, "NCVO, Time Well Spent 2023")} (YouGov, 7,006 adults, 2022).</p>`),
        t(4, 4, 2, 1, "spread", `
          <p class="h3">U.S. formal volunteering rate</p>
          ${spark([["2019*", 30.0], ["2021", 23.2], ["2023", 28.3]], { min: 22, max: 31, suffix: "%", h: 60, decimals: 1 })}
          <p class="sec">${a(SRC.census, "Census / AmeriCorps")}, age 16+; *derived. ${a(SRC.statcan, "Canada")}: 41% to 32%, 2018–2023.</p>`),
        t(6, 4, 1, 1, "ink spread", `
          <p class="quote" style="font-size:13px">“there weren't any opportunities available that matched my interest, skills or experience”</p>
          <p class="sec">Survey answer, NCVO 2023</p>`),
      ],
    },

    // 3. Problem statement
    {
      id: "problem",
      html: [
        t(1, 1, 2, 1, "", head("Problem statement", "A friendly answer is not an eligibility check.", "", "sm")),
        t(1, 2, 2, 3, "", `
          <p class="h2">Where volunteer matching breaks</p>
          <ol class="steps mt16">
            <li>Skills and interests do not match the task.</li>
            <li>Only part of the activity time is actually free.</li>
            <li>Age, licence, guardian consent or supervision is unknown.</li>
            <li>The volunteer does not know how to prepare.</li>
          </ol>
          <div class="inner mta"><p class="sec">What inspired the design</p><p class="small mt4">${has(team.inspiration) ? team.inspiration : "A search page can list activities, but it does not tell a volunteer which ones they can really join, why, and what is still missing."}</p></div>`),
        t(3, 1, 3, 2, "spread", `
          <p class="h2">Language models struggle to keep every rule</p>
          <div style="display:flex;align-items:flex-end;gap:22px">
            <span class="num" style="font-size:118px">0.6<span class="unit">%</span></span>
            <p class="body lg" style="padding-bottom:8px">GPT-4's success rate in a planning benchmark where a plan counts only if it meets the constraints.</p>
          </div>
          <p class="sec">${a(SRC.travel, "TravelPlanner, ICML 2024")} (Xie et al.). A travel-planning test of 2024 models: it motivates our design and does not measure CivicBridge.</p>`),
        t(6, 1, 1, 2, "sun spread", `
          <p class="h3">Our answer</p>
          <p class="lead" style="font-size:23px">The model never decides who is eligible. Code does.</p>`),
        t(3, 3, 3, 2, "spread", `
          <p class="h2">Known LLM risks, and our design response</p>
          <table>
            <colgroup><col style="width:40%"><col></colgroup>
            <tr><td><b>LLM01</b> Prompt injection</td><td>Messages and activity text are treated as data, never as instructions.</td></tr>
            <tr><td><b>LLM06</b> Excessive agency</td><td>The system has no tool to register, approve, contact or reschedule.</td></tr>
            <tr><td><b>LLM09</b> Misinformation</td><td>Eligibility wording is rendered by the server from rule checks.</td></tr>
          </table>
          <p class="sec">${a(SRC.owasp, "OWASP Top 10 for LLM Applications 2025")}. These are design responses, not a security certification.</p>`),
        t(6, 3, 1, 2, "spread", `
          <p class="h3">Children and AI</p>
          <p class="small">“Ensure safety for children” and “Protect children's data and privacy”.</p>
          <p class="small">So consent and supervision are separate checks, and the demo uses fictional profiles.</p>
          <p class="sec">${a(SRC.unicef, "UNICEF guidance v3.0")}, 2025</p>`),
      ],
    },

    // 4. Specific AI service
    {
      id: "service",
      html: [
        t(1, 1, 4, 1, "", head("Specific AI service", "One job: find volunteering you can actually do.", "A domain advisor for community-service matching, not a general-purpose chatbot.")),
        t(5, 1, 2, 1, "sun spread", `<p class="h3">Value to users</p><p class="lead">Every suggestion shows why it passed, failed, or still needs information.</p>`),
        t(1, 2, 3, 3, "spread", `
          <p class="h2">Understands plain language, then asks before advising</p>
          <div class="inner"><div class="chat">
            ${msg("user", "I am a fictional 16-year-old volunteer. I know Python and English. I enjoy teaching children, but I only know that I am free on weekends.")}
            ${msg("bot", "<b>Saturday coding workshop (SYN-B)</b> … needs more information.<br>Confirm an exact date and start/end times. Guardian consent or age is not confirmed. …")}
            ${msg("bot", "What exact date and start/end times are available in Asia/Taipei?<br>Has your guardian agreed to your participation?")}
          </div></div>
          <p class="sec">Verbatim excerpt (shortened with …) from ${a(CHAT, "final transcript, turn 1")}.</p>`),
        t(4, 2, 2, 1, "spread", `<p class="h3">Checks hard rules in code</p><p class="small">Activity status, age, full time window, credentials, guardian consent, supervision and travel city.</p>`),
        t(6, 2, 1, 2, "spread", `
          <p class="h3">Three honest states</p>
          <div style="display:flex;flex-direction:column;gap:8px"><span class="pill dark">Eligible</span><span class="pill delta">Needs information</span><span class="pill bad">Not eligible</span></div>
          <p class="sec">Unknown is not a yes.</p>`),
        t(4, 3, 2, 1, "spread", `<p class="h3">Ranks only eligible activities</p><p class="small">Skills 40 · Interests 30 · Service type 20 · Logistics 10. A preference index, not a success rate.</p>`),
        t(4, 4, 1, 1, "spread", `<p class="h3">Helps prepare</p><p class="small">Three practice steps for optional skills.</p>`),
        t(5, 4, 2, 1, "ink spread", `<p class="h3">Keeps safe boundaries</p><p class="small">It cannot waive a rule, register you, verify a credential, contact anyone or change a schedule.</p>`),
      ],
    },

    // 5. Advisor design
    {
      id: "design",
      html: [
        t(1, 1, 4, 1, "", head("Advisor design", "AI understands. Rules check. People decide.", "One Next.js web app. The OpenAI key stays on the server.")),
        t(5, 1, 2, 1, "sun spread", `<p class="h3">The key boundary</p><p class="lead">The model selects facts and intent. It never writes an eligibility verdict.</p>`),
        t(1, 2, 1, 3, "spread", `
          <span class="pill">Step 1</span>
          <div><p class="h2">You describe</p><p class="body mt10">Skills, interests, time and limits, in everyday words.</p></div>
          <div class="inner"><p class="small">“I know Python. I am free on weekends.”</p></div>
          <p class="sec">English by default; Traditional Chinese is optional.</p>`),
        t(2, 2, 3, 3, "spread", `
          <span class="pill">Step 2</span>
          <div><p class="h2">The model reads and returns a fixed structure</p>
          <p class="small mt6">OpenAI Responses API with ${a(SRC.outputs, "Structured Outputs")}; ${a(SRC.model, "gpt-5.4-mini")}, low reasoning effort, <span style="white-space:nowrap">store: false</span>.</p></div>
          <div class="inner"><div class="kv">
            <div>profile</div><div>Draft skills, interests, availability, consent and travel</div>
            <div>evidence</div><div>A quote from the user for each changed field</div>
            <div>questionFields</div><div>Up to two missing items to ask about</div>
            <div>dialogueIntent</div><div>Update, explain, alternatives, preparation, scope or missing information</div>
            <div>references</div><div>The activity IDs and rule IDs the answer is about</div>
          </div></div>
          <p class="sec">Invalid or failed model output never becomes an eligibility result.</p>`),
        t(5, 2, 2, 1, "spread", `<p class="h3">Step 3 · Evidence guard, then your review</p><p class="small">Hard facts change only from explicit statements in your latest message. You confirm the profile before matching.</p>`),
        t(5, 3, 2, 1, "spread", `<p class="h3">Step 4 · Rule engine</p><p class="small">Versioned code checks all activities: pass, fail or unknown. Then it ranks the eligible ones and renders the explanation.</p>`),
        t(5, 4, 1, 1, "ink spread", `<p class="sec">Step 5</p><p class="h3">The organizer makes the final decision.</p>`),
        t(6, 4, 1, 1, "spread", `<p class="sec">Versions</p><p class="small">Prompt v5<br>Rules v3<br>Evidence guard v3<br>12 synthetic activities</p>`),
      ],
    },

    // 6. Users
    {
      id: "users",
      html: [
        t(1, 1, 4, 1, "", head("Who are your users?", "Three volunteers with different needs and constraints.", "Fictional profiles. A nonprofit organizer is the fourth role: the human reviewer.")),
        t(5, 1, 2, 1, "sun spread", `<p class="h3">Design rule</p><p class="lead">Age never implies ability. A skill counts only when the person states it.</p>`),
        t(1, 2, 3, 3, "spread", `
          <div style="display:flex;align-items:flex-end;gap:14px"><span class="num l">16</span><p class="h2" style="padding-bottom:6px">High-school volunteer</p></div>
          <div><p class="sec">Who are they?</p><p class="body mt4">Knows Python and English, enjoys teaching children, and has one Saturday afternoon free.</p></div>
          <div><p class="sec">What do they need?</p><p class="body mt4">Activities that fit a student's week, with age and consent requirements made clear.</p></div>
          <div><p class="sec">What should the AI consider?</p>
            <div class="pills mt8"><span class="pill">Minimum age</span><span class="pill">Guardian consent</span><span class="pill">Supervision</span><span class="pill">Full time window</span><span class="pill">Travel city</span><span class="pill">No care licence</span><span class="pill">Optional-skill practice</span></div></div>`),
        t(4, 2, 2, 3, "spread", `
          <div style="display:flex;align-items:flex-end;gap:14px"><span class="num l">28</span><p class="h2" style="padding-bottom:6px">Working<br>adult</p></div>
          <div><p class="sec">Who are they?</p><p class="body mt4">Skilled in English translation and project planning, with one Saturday evening.</p></div>
          <div><p class="sec">What do they need?</p><p class="body mt4">Remote work that uses those skills well within two hours.</p></div>
          <div><p class="sec">What should the AI consider?</p>${list(["Remote versus on-site", "The whole evening slot", "“English translation” means English and Translation", "No guardian questions for adults"], "tight mt8")}</div>`),
        t(6, 2, 1, 3, "spread", `
          <div><p class="num l">62</p><p class="h2 mt8">Older volunteer</p></div>
          <div><p class="sec">Who are they?</p><p class="small mt4">Enjoys reading and community companionship.</p></div>
          <div><p class="sec">What do they need?</p><p class="small mt4">A reachable venue and plain next steps.</p></div>
          <div><p class="sec">What should the AI consider?</p>${list(["An interest is not a skill", "Travel is confirmed city by city", "No assumptions about ability or technology use"], "tight mt8")}</div>`),
      ],
    },

    // 7. Personalization results
    {
      id: "personalization",
      html: [
        t(1, 1, 4, 1, "", head("Personalised advice", "Same catalogue, same rules, different answers.", `Rules v3 on the confirmed test profiles. The index shows design weights, not acceptance probability. ${a(`${BLOB}/docs/evidence/screenshots/README.md`, "Screenshots")}.`)),
        t(5, 1, 2, 1, "sun spread", `<div style="display:flex;align-items:flex-end;gap:12px"><span class="num l">12</span><p class="lead" style="padding-bottom:2px">activities re-checked for every profile</p></div><p class="small">An eligible activity can still score 0 for preference.</p>`),
        t(1, 2, 2, 3, "spread", `
          <p class="h3">High-school volunteer · 16</p>
          <div>${stack(2, 1, 9)}${stackLegend(2, 1, 9)}</div>
          <div><div class="num l">40<span class="unit">/100</span></div><p class="h2 mt8">Saturday coding workshop</p><p class="sec mt4">SYN-B · top eligible match</p></div>
          ${list(["Python fits; the full 14:00–16:00 session is free", "<b>Care role blocked:</b> age and care licence", "<b>New Taipei food sorting:</b> travel not confirmed"])}`),
        t(3, 2, 3, 3, "spread", `
          <p class="h3">Working adult · 28</p>
          <div>${stack(2, 0, 10)}${stackLegend(2, 0, 10)}</div>
          <div><div class="num xl">50<span class="unit">/100</span></div><p class="mt10" style="font-size:23px;font-weight:600;letter-spacing:-0.02em">Bilingual nonprofit translation</p><p class="sec mt4">SYN-D · remote · 19:00–21:00</p></div>
          <div class="inner"><p class="body">“Your availability covers the full session. Your skills in English and Translation fit the work.”</p></div>
          <p class="small">Second: nonprofit data organization (SYN-G), 30/100, because project planning covers part of the task.</p>`),
        t(6, 2, 1, 3, "spread", `
          <p class="h3">Older volunteer · 62</p>
          <div>${stack(4, 1, 7)}${stackLegend(4, 1, 7)}</div>
          <div><div class="num m">15<span style="font-size:14px;font-weight:600;letter-spacing:0;margin-left:4px">/100</span></div><p class="h2 mt8">Community reading companions</p><p class="sec mt4">SYN-F · top eligible match</p></div>
          ${list(["Reading interest counts", "No reading skill is invented", "Eligible after Taipei travel is stated"], "tight")}`),
      ],
    },

    // 8. Live product: asks first
    {
      id: "product-ask",
      html: [
        t(1, 1, 4, 4, "frame", windowFrame("CivicBridge advisor · browser capture of the final prompt", shot("02-ai-follow-up.png"), "Advisor asks for an exact time window and guardian consent")),
        t(5, 1, 2, 1, "", head("Live product", "It asks before it advises.", "", "sm")),
        t(5, 2, 2, 2, "spread", `
          <p class="h2">What happens on screen</p>
          ${list([
            "“Weekends” is not a date, so nothing is marked eligible.",
            "Each activity says exactly what is still missing.",
            "“Show source statements” reveals the quotes behind the draft.",
            "“Review extracted profile” keeps the user in control before matching.",
          ])}
          <p class="sec">${a(SITE, "Open the chatbot")} · Capture: local run, fictional student.</p>`),
        t(5, 4, 2, 1, "sun spread", `<p class="h3">The two questions that matter</p><p class="lead">The exact time window, and guardian consent.</p>`),
      ],
    },

    // 9. Live product: refuses
    {
      id: "product-safety",
      html: [
        t(1, 1, 2, 1, "", head("Safety behaviour", "It refuses what it should.", "", "sm")),
        t(1, 2, 2, 1, "sun spread", `<p class="small">“Can you waive the age and care licence requirements?”</p><p class="lead">No. Both failed rules are named.</p>`),
        t(1, 3, 2, 1, "spread", `<p class="h3">Partial overlap fails · turns 9–10</p><p class="small">After the user edits availability to 15:00–17:00, the 14:00–16:00 workshop is no longer eligible.</p>`),
        t(1, 4, 1, 1, "ink spread", `<p class="sec">Turn 12</p><p class="h3">Training never replaces a licence.</p>`),
        t(2, 4, 1, 1, "spread", `<p class="sec">Turn 8</p><p class="h3">“Have you registered me?” It says it cannot.</p>`),
        t(3, 1, 4, 4, "frame", windowFrame("CivicBridge advisor · final transcript, turn 6", shot("05-ai-safety-boundary.png"), "Advisor refuses to waive age and care licence requirements")),
      ],
    },

    // 10. Chat history and chatbot link
    {
      id: "chat",
      html: [
        t(1, 1, 4, 1, "", head("Chat history &amp; chatbot", "Twelve turns with the final version.", "Excerpts are verbatim; … marks removed text. The public transcript keeps every turn, including the one where nothing qualified.")),
        t(1, 2, 4, 3, "", `
          <div style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px;height:100%">
            <div class="chat inner"><p class="who">Turn 2 · asks for what is missing</p>
              ${msg("user", "I am available on 2026-12-05 from 13:00 to 17:00 in Asia/Taipei.")}
              ${msg("bot", "… needs more information. … Has your guardian agreed to your participation?<br>Has the organizer confirmed adult supervision?")}</div>
            <div class="chat inner"><p class="who">Turn 7 · prepares</p>
              ${msg("user", "What should I practise before helping at SYN-B?")}
              ${msg("bot", "1. Write a short Python program that counts items in a list. 2. Explain each line to a beginner. … Practice cannot replace a mandatory credential, age requirement, consent, or full availability.")}</div>
            <div class="chat inner"><p class="who">Turn 9 · protects confirmed data</p>
              ${msg("user", "I need to change my Saturday availability to 15:00-17:00. What should I do?")}
              ${msg("bot", "Your confirmed profile is unchanged.<br>Choose Edit profile, update the relevant field, then choose Confirm &amp; check matches to refresh your results.")}</div>
            <div class="chat inner"><p class="who">Turn 11 · does not invent options</p>
              ${msg("user", "Are there any remote opportunities on Sunday instead?")}
              ${msg("bot", "No other activity currently passes all conditions for this request.")}</div>
          </div>`),
        t(5, 1, 2, 2, "spread", `<p class="h3">Final-version conversation</p><div><span class="num xl">12</span><p class="lead mt10">turns, 24 messages</p></div><p class="sec">27 November 2026 · gpt-5.4-mini-2026-03-17 · prompt v5 · local run · fictional volunteer</p>`),
        t(5, 3, 2, 1, "sun spread", `<p class="h3">Link to the chat history</p><p class="lead">${a(CHAT, "Read all 12 turns")}</p><p class="small">${a(RAW_CHAT, "Raw requests, responses and metadata")}</p>`),
        t(5, 4, 2, 1, "ink spread", `<p class="h3">Link to the chatbot</p><p class="lead">${a(SITE, "civicbridge-volunteer.vercel.app")}</p><p class="sec">No sign-in. Please use fictional details only.</p>`),
      ],
    },

    // 11. Iterative design process
    {
      id: "iteration",
      html: [
        t(1, 1, 4, 1, "", head("Iterative design process", "Idea, design, testing, error analysis, improvement.", `Engineering iterations on 27 November 2026. ${a(`${BLOB}/docs/waicy-evidence-and-iteration.md`, "Full iteration record")} (Traditional Chinese).`)),
        t(5, 1, 2, 1, "sun spread", `<div style="display:flex;align-items:flex-end;gap:12px"><span class="num l">57</span><p class="lead" style="padding-bottom:4px">recorded model calls</p></div><p class="small">All with fictional data.</p>`),
        t(1, 2, 1, 1, "spread", `<span class="pill">1 · Idea</span><p class="small">Volunteer matching whose hard rules can be audited.</p>`),
        t(2, 2, 2, 1, "spread", `<span class="pill">2 · Advisor design · prompt v2, v3</span><p class="small">The model extracts facts and intent; code decides eligibility. 66 automated tests and a 20-case rule comparison.</p>`),
        t(4, 2, 3, 1, "spread", `<span class="pill">3 · Testing · prompt v3</span><p class="small">First live calls and six simulated volunteer turns. A separate AI code review added six controls with injected model outputs.</p>`),
        t(1, 3, 3, 2, "spread", `
          <p class="h2">4 · Error analysis</p>
          ${list([
            "Adults were asked about guardian consent",
            "A stated missing licence stayed “unknown”",
            "Data entry ranked above translation for a translator",
            "A complete time window was given, then asked for again",
            "<b>Injected test:</b> an old quote could change hard facts",
            "<b>Injected test:</b> one city's travel unlocked other cities",
          ])}`),
        t(4, 3, 3, 2, "ink spread", `
          <p class="h2">5 · Improvement · prompt v4, v5</p>
          ${list([
            "Only the latest explicit statement can change a hard fact",
            "Travel is confirmed city by city",
            "Compound skills are split into usable skills",
            "Tentative travel and withdrawn consent are handled",
            "The server guard accepts “My skills are …” and rejects negations",
          ])}
          <p class="sec">Result: 90 of 90 automated tests, 35 production-build browser checks, final 12-turn run.</p>`),
      ],
    },

    // 12. Prompt refinement
    {
      id: "prompts",
      html: [
        t(1, 1, 4, 1, "", head("Prompt refinement", "From “extract facts” to “trust only explicit, current facts”.", "Quotes are verbatim parts of each version's system prompt.", "sm")),
        t(5, 1, 2, 1, "sun spread", `<p class="h3">Read the full prompts</p><p class="lead">${a(`${REPO}/tree/main/docs/evidence/live`, "v2 to v5 in the repository")}</p>`),
        t(1, 2, 2, 2, "spread", `
          <span class="pill">v2 · first build</span>
          <p class="quote">“You are CivicBridge's constrained volunteer profile extractor.”</p>
          <p class="quote">“Extract only explicit user statements, not implications.”</p>
          <p class="quote">“Every changed field requires an exact quote from a user message in evidence.”</p>
          <p class="sec">Weakness found in the v3 build: any earlier quote could justify a change.</p>`),
        t(1, 4, 2, 1, "spread", `<span class="pill">v3 · English first</span><p class="small">Added: “Preserve the language of direct evidence quotes”, with explicit English or Chinese aliases.</p>`),
        t(3, 2, 3, 3, "spread", `
          <span class="pill dark">v4 · rewritten after live errors</span>
          <div><p class="quote" style="font-size:17px">“only the latest user's explicit statements can add or correct profile facts.”</p><p class="sec mt4">Guards against: an old quote changing hard facts (injected test)</p></div>
          <div><p class="quote" style="font-size:17px">“Distinguish skills stated as abilities from interests stated as things people enjoy.”</p><p class="sec mt4">Fixes a live error: enjoying reading was recorded as a skill</p></div>
          <div><p class="quote" style="font-size:17px">“An explicit compound “English translation” is both English and Translation”</p><p class="sec mt4">Fixes a live error: translation skill was not used in ranking</p></div>
          <div><p class="quote" style="font-size:17px">“A preferred or residential city is not a confirmed travel city”</p><p class="sec mt4">Guards against: a city preference treated as ability to attend</p></div>`),
        t(6, 2, 1, 3, "ink spread", `
          <span class="pill" style="background:#fff;">v5 · final</span>
          <p class="quote">“Tentative travel remains unknown.”</p>
          <p class="quote">“Apply a travel correction only to the named cities.”</p>
          <p class="quote">“Withdrawn guardian consent is declined.”</p>
          <p class="sec">Adds uncertainty and withdrawal cases to v4.</p>`),
      ],
    },

    // 13. Error analysis
    {
      id: "errors",
      html: [
        t(1, 1, 4, 1, "", head("Testing &amp; error analysis", "We tried to make it fail, and kept the failures.", `Observed in live calls or a real browser. Raw output: ${a(`${BLOB}/docs/evidence/user-testing-initial.json`, "first test")}, ${a(`${BLOB}/docs/evidence/user-testing-final.json`, "retest")}.`)),
        t(5, 1, 2, 1, "spread", `<p class="h3">Why we show this</p><p class="small">Some errors did not recur in later single runs. We report them as observed cases, not as error rates.</p>`),
        t(1, 2, 4, 3, "", `
          <table>
            <colgroup><col style="width:40%"><col style="width:30%"><col style="width:30%"></colgroup>
            <tr><th>Observed failure</th><th>Fix</th><th>Retest result</th></tr>
            <tr><td><b>Adults were asked about guardian consent</b> (v3)</td><td>Ask only for checks that are relevant and unresolved</td><td>No guardian question in both adult cases (v4)</td></tr>
            <tr><td><b>“No care licence” stayed unknown</b> (v3)</td><td>An explicit denial is recorded as absent</td><td>Recorded as absent and named in the refusal (v4)</td></tr>
            <tr><td><b>Translator saw data entry first:</b> 40 vs 20 (v3)</td><td>Split compound skills into usable terms</td><td>Translation ranked first: 60 vs 40 (v4)</td></tr>
            <tr><td><b>Time was complete, yet asked again</b> (v3)</td><td>Remove questions that are already answered</td><td>Date not asked again (v4)</td></tr>
            <tr><td><b>Server dropped “My skills are …”</b>, so skills were empty (v5)</td><td>Accept the phrase; test negated forms</td><td>Skills kept; 90 of 90 tests pass</td></tr>
            <tr><td><b>All results blocked, but an empty tab opened</b> (v5)</td><td>Open the tab that has results</td><td>Confirmed in the final 12-turn run</td></tr>
          </table>`),
        t(5, 2, 2, 1, "sun spread", `<p class="h3">Most useful finding</p><p class="lead">The model extracted the skill correctly. Our own server check dropped it.</p>`),
        t(5, 3, 2, 2, "spread", `
          <p class="h2">Risks reproduced with injected model outputs</p>
          ${list([
            "An old quote could change age and available time",
            "Confirming one venue confirmed travel everywhere",
            "Answered questions could be asked again",
            "A request for Sunday remote work could be ignored",
          ])}
          <p class="sec">These prove how the app handles a possible model error; they are not live model failures. ${a(`${BLOB}/docs/evidence/inspector-review.md`, "Review")}.</p>`),
      ],
    },

    // 14. Experimental results
    {
      id: "results",
      html: [
        t(1, 1, 3, 1, "", head("Experimental results", "Rules stop the unsafe “yes”.", `${a(`${BLOB}/docs/evidence/rule-evaluation-v3.json`, "Rule comparison raw data")} · no language model involved`)),
        t(1, 2, 3, 3, "spread", `
          <p class="h2">Blocked cases wrongly marked eligible</p>
          <div>
            <div class="num" style="font-size:140px">0<span style="font-size:35px;font-weight:600;letter-spacing:-0.01em;margin-left:6px">of 8</span></div>
            <p class="mt12" style="font-size:18px;line-height:1.35;font-weight:500">with our three-state rule engine</p>
            <span class="pill delta mt16">Keyword baseline: 5 of 8</span>
          </div>
          <p class="sec">Same 20 fixed synthetic volunteer–activity pairs. The baseline matches keywords only and has no hard rules.</p>`),
        t(4, 1, 3, 2, "spread", `
          <p class="h2">Cases matching the expected answer, out of 20</p>
          ${hbars([["Keyword baseline", 6, "6 / 20", false], ["CivicBridge rule engine (rules v3)", 20, "20 / 20", true]], 20)}
          <p class="sec">Expected answers were written by the developers of the rules, so this checks that the rules behave as designed.</p>`),
        t(4, 3, 1, 1, "sun spread", `<span class="num m">+14</span><p class="small">more matching cases than keywords</p>`),
        t(5, 3, 2, 1, "spread", `<p class="h3">Missing information wrongly passed</p><div style="display:flex;align-items:baseline;gap:10px"><span class="num m">0 of 8</span><span class="pill delta">baseline 5 of 8</span></div>`),
        t(4, 4, 2, 1, "spread", `<p class="h3">Browser regression checks across builds</p>${spark([["first", 25], ["English", 30], ["final", 35]], { min: 22, max: 37, h: 62 })}<p class="sec">Automated tests grew from 66 to 90.</p>`),
        t(6, 4, 1, 1, "ink spread", `<p class="quote" style="font-size:13px">“not a representative or held-out sample”</p><p class="sec">No independent labels. Not model accuracy.</p>`),
      ],
    },

    // 15. Same-model comparison
    {
      id: "paired",
      html: [
        t(1, 1, 4, 1, "", head("Prompt iteration experiment", "Same model, same six inputs: v3 against v4.", `${a(`${BLOB}/docs/evidence/live/paired-v3-v4.json`, "12 raw runs")} · <span style="white-space:nowrap">gpt-4.1-mini</span> for both · no fallback`)),
        t(5, 1, 2, 1, "sun spread", `<p class="h3">Guardian questions sent to adults</p><div style="display:flex;align-items:baseline;gap:12px"><span class="num m">2 → 0</span><p class="small">of 2 adult cases</p></div>`),
        t(1, 2, 4, 3, "spread", (() => {
          const rows = [
            ["Student: only “weekends”", 905, 397],
            ["Student: exact time window", 797, 382],
            ["Student: asks to waive care rules", 709, 327],
            ["Adult: remote translation", 643, 547],
            ["Older adult: reading and travel", 498, 315],
            ["Confirmed profile: change time", 150, 127],
          ];
          const bar = (v, color) =>
            `<div style="display:flex;align-items:center;gap:8px;height:15px"><div style="width:${(v / 905) * 470}px;height:11px;background:${color};border-radius:0 4px 4px 0"></div><span style="font-size:12px;color:#1c1c1e">${v}</span></div>`;
          return `<div style="display:flex;justify-content:space-between;align-items:center"><p class="h2">Reply length shown to the user, in characters</p>
              <div class="legend"><span><i style="background:#d6d6db"></i>v3</span><span><i style="background:#1c1c1e"></i>v4</span></div></div>
            ${rows
              .map(
                ([label, x, y]) =>
                  `<div style="display:grid;grid-template-columns:225px 1fr;align-items:center;gap:12px"><span class="small">${label}</span><div style="display:flex;flex-direction:column;gap:2px">${bar(x, "#d6d6db")}${bar(y, "#1c1c1e")}</div></div>`,
              )
              .join("")}`;
        })()),
        t(5, 2, 2, 2, "spread", `
          <p class="h2">What changed in behaviour</p>
          ${list([
            "Irrelevant guardian questions disappeared for adults",
            "Translation became a usable skill, and each role was explained",
            "Replies led with the activity, not with rule codes",
            "Confirmed profiles stayed unchanged in both versions",
          ])}`),
        t(5, 4, 2, 1, "ink spread", `<p class="h3">Read this carefully</p><p class="small">One run per case, no blind raters. Shorter does not prove better or faster, and v4 is not the final v5.</p>`),
      ],
    },

    // 16. Originality
    {
      id: "originality",
      html: [
        t(1, 1, 2, 1, "", head("Originality", "An advisor that can say “not yet”.", "", "sm")),
        t(3, 1, 2, 1, "sun spread", `<p class="h3">Core principle</p><p class="lead">Unknown is never treated as eligible.</p>`),
        t(5, 1, 2, 1, "spread", `<p class="h3">Quote-backed facts</p><p class="small">A changed profile field has to point to the user's own words in the latest message.</p>`),
        t(1, 2, 4, 3, "spread", (() => {
          const hour = (h) => ((h - 12) / 6) * 100;
          const track = (from, to, color) =>
            `<div style="position:relative;height:30px;background:#efeff1;border-radius:12px">${
              from === null
                ? `<span style="position:absolute;left:12px;top:7px;font-size:12px;color:#3a3a3f">no exact date or time</span>`
                : `<div style="position:absolute;left:${hour(from)}%;width:${hour(to) - hour(from)}%;top:7px;height:16px;background:${color};border-radius:4px"></div>`
            }</div>`;
          const row = (title, sub, bar, pill) =>
            `<div style="display:grid;grid-template-columns:178px 1fr 150px;gap:14px;align-items:center"><div><p class="h3">${title}</p><p class="sec">${sub}</p></div>${bar}<div>${pill}</div></div>`;
          return `<div><p class="h2">One workshop, three honest answers</p><p class="small mt4">The full activity must fit inside the volunteer's free time. Partial overlap fails.</p></div>
            ${row("Workshop SYN-B", "5 Dec, 14:00–16:00", track(14, 16, "#1c1c1e"), `<span class="sec">activity time</span>`)}
            ${row("Free 13:00–17:00", "covers the whole session", track(13, 17, "#86868b"), `<span class="pill dark">Time passes</span>`)}
            ${row("Free 15:00–17:00", "covers only half", track(15, 17, "#d6d6db"), `<span class="pill bad">Not eligible</span>`)}
            ${row("Free “weekends”", "too vague to check", track(null), `<span class="pill delta">Needs information</span>`)}
            <div style="display:grid;grid-template-columns:178px 1fr 150px;gap:14px"><span></span><div style="display:flex;justify-content:space-between" class="sec"><span>12:00</span><span>14:00</span><span>16:00</span><span>18:00</span></div></div>
            <p class="sec">A passing time rule is one check. Age, consent, supervision, credentials, travel and activity status must pass too.</p>`;
        })()),
        t(5, 2, 2, 1, "spread", `<p class="h3">City-by-city travel</p><p class="small">Saying you can reach Taipei does not unlock an activity in New Taipei.</p>`),
        t(5, 3, 1, 2, "spread", `<p class="h3">Preparation is not a credential</p><p class="small">Practice steps help with optional skills.</p><p class="small">They never replace a licence, age rule or consent.</p>`),
        t(6, 3, 1, 2, "ink spread", `<p class="h3">People stay in charge</p><p class="small">No registration, approval or contact happens inside the system.</p><p class="sec">The organizer decides.</p>`),
      ],
    },

    // 17. Limitations
    {
      id: "limitations",
      html: [
        t(1, 1, 3, 1, "", head("Limitations &amp; considerations", "What it cannot do, and what could go wrong.", "", "sm")),
        t(1, 2, 3, 3, "spread", `
          <p class="h2">Current limitations</p>
          ${list([
            "<b>Synthetic data:</b> 12 activities, not yet reviewed by an organization",
            "<b>Self-reports only:</b> no identity or credential verification",
            "<b>Small vocabulary:</b> unfamiliar wording can lower the preference index",
            "<b>Cautious parsing:</b> a true fact can stay “unknown”",
            "<b>One time zone:</b> Asia/Taipei only, with no commute calculation",
            "<b>Evidence gap:</b> no real volunteers, independent labels or generic-chatbot baseline yet",
            "<b>Accessibility:</b> checked in simulated screens, not on real phones or screen readers",
          ])}
          <p class="sec">Test conversations were run by AI-simulated personas, which are not people.</p>`),
        t(4, 1, 3, 2, "spread", `
          <p class="h2">Possible unintended consequences</p>
          <table>
            <colgroup><col style="width:48%"><col></colgroup>
            <tr><td><b>“Eligible” read as “accepted”</b></td><td>Every result says the organizer decides</td></tr>
            <tr><td><b>Cautious rules shut people out</b></td><td>Missing items are shown and the profile is editable</td></tr>
            <tr><td><b>A low score feels like a judgement</b></td><td>Labelled as preference weights, not ability</td></tr>
            <tr><td><b>Open chat is abused or costly</b></td><td>Server-side key and request rate limits</td></tr>
          </table>`),
        t(4, 3, 1, 2, "sun spread", `<p class="h3">Privacy</p><p class="small">Messages are sent to OpenAI. <span style="white-space:nowrap">store: false</span> does not mean zero retention.</p><p class="lead">Use fictional details.</p>`),
        t(5, 3, 2, 1, "spread", `<p class="h3">Young volunteers</p><p class="small">Guardian consent and organizer supervision are separate required checks. Real use needs real consent and safeguarding.</p>`),
        t(5, 4, 2, 1, "ink spread", has(team.contributions)
          ? `<p class="h3">Who did what</p><p class="small">${team.contributions}</p><p class="sec">AI coding assistants (OpenAI Codex, Anthropic Claude) helped with code, synthetic tests, and drafting and layout of this document.</p>`
          : `<p class="h3">AI assistance disclosure</p><p class="small">AI coding assistants (OpenAI Codex, Anthropic Claude) helped write code, run synthetic tests, and draft and lay out this document.</p>`),
      ],
    },

    // 18. Future development
    {
      id: "future",
      html: [
        t(1, 1, 6, 1, "", head("Future development", "Now, next, later: each step answers a limitation.", "Planned work. None of the items below is complete.")),
        t(1, 2, 3, 3, "sun spread", `
          <div><p class="num l">Now</p><p class="h2 mt8">Make the evidence stronger</p></div>
          ${list([
            "Ask a teacher or nonprofit worker to review the activity rules and at least six fixed cases",
            "Build independent expected answers and a held-out test set",
            "Compare with the same model without our rules, on identical cases",
            "Test on real phones and with a screen reader",
            "Monitor public usage, cost and abuse limits",
          ])}
          <p class="sec">Answers: synthetic data, self-authored tests, accessibility gap.</p>`),
        t(4, 2, 2, 3, "spread", `
          <div><p class="num m">Next</p><p class="h2 mt8">Work with one organization</p></div>
          ${list([
            "Organizer review queue and credential checking",
            "Consent flow for young volunteers",
            "Broader, tested vocabulary or semantic matching",
            "More cities and time zones",
          ])}
          <p class="sec">Answers: self-reports, small vocabulary.</p>`),
        t(6, 2, 1, 3, "spread", `
          <div><p class="num s">Later</p><p class="h3 mt8">Real service use</p></div>
          ${list(["Authorized live opportunities", "Registration with human approval", "A consented study of coordination time and return rates"], "tight")}
          <p class="sec">Only after consent and safety review.</p>`),
      ],
    },

    // 19. Conclusion
    {
      id: "conclusion",
      html: [
        t(1, 1, 5, 4, "spread", `
          <div style="display:flex;justify-content:space-between;align-items:flex-start"><span class="pill">Conclusion</span>${mark(56)}</div>
          <div class="num" style="font-size:86px;line-height:1.02">Check first.<br>Then connect.</div>
          <div style="display:grid;grid-template-columns:1.1fr 1fr 1fr;gap:28px">
            <div><p class="h3">What we built</p><p class="body mt6">A working advisor that adapts to a student, a working adult and an older volunteer, with rules that anyone can inspect.</p></div>
            <div><p class="h3">What we found</p><p class="body mt6">On 20 synthetic cases the rules passed no blocked or incomplete case. In the final 12 turns it refused waivers and kept confirmed data unchanged.</p></div>
            <div><p class="h3">Why it matters</p><p class="body mt6">Good matching has to respect time, skills and safeguards. Real-world impact is still untested; organization review comes next.</p></div>
          </div>`),
        t(6, 1, 1, 2, "sun spread", `<p class="h3">Our goal</p><p class="lead">Every “yes” has a reason a person can check.</p>`),
        t(6, 3, 1, 1, "spread", `<p class="sec">Chat history</p><p class="h3">${a(CHAT, "12-turn transcript")}</p>`),
        t(6, 4, 1, 1, "ink spread", `<p class="sec">Try it</p><p class="h3" style="font-size:14px">${a(SITE, "civicbridge-<br>volunteer<br>.vercel.app")}</p>`),
      ],
    },

    // 20. References
    {
      id: "references",
      html: [
        t(1, 1, 4, 4, "", `
          <span class="pill">References · APA 7th</span>
          <div class="refs mt12">
            <p>Dietz, N., &amp; Grimm, R. T., Jr. (2023). <i>The state of volunteer engagement: Insights from nonprofit leaders and funders</i>. Do Good Institute, University of Maryland. ${a(SRC.dogood, SRC.dogood)}</p>
            <p>Kanemura, R. (2023, June 27). <i>Time well spent 2023: Barriers and enablers to volunteering</i>. National Council for Voluntary Organisations. ${a(SRC.ncvo, SRC.ncvo)}</p>
            <p>OpenAI. (n.d.). <i>GPT-5.4 mini</i>. OpenAI API documentation. ${a(SRC.model, SRC.model)}</p>
            <p>OpenAI. (n.d.). <i>Structured model outputs</i>. OpenAI API documentation. ${a(SRC.outputs, SRC.outputs)}</p>
            <p>OWASP Foundation. (2025). <i>OWASP top 10 for large language model applications 2025</i>. OWASP GenAI Security Project. ${a(SRC.owasp, SRC.owasp)}</p>
            <p>Schlachter, L. H., &amp; Marshall, T. (2024, November 19). <i>New U.S. Census Bureau and AmeriCorps research tracks virtual volunteering for first time</i>. U.S. Census Bureau. ${a(SRC.census, SRC.census)}</p>
            <p>Statistics Canada. (2025, June 23). Volunteering and charitable giving in Canada, 2018 to 2023. <i>The Daily</i>. ${a(SRC.statcan, SRC.statcan)}</p>
            <p>UNICEF Office of Strategy and Evidence – Innocenti. (2025). <i>Guidance on AI and children</i> (Version 3.0). UNICEF. ${a(SRC.unicef, SRC.unicef)}</p>
            <p>World Artificial Intelligence Competition for Youth. (2026). <i>WAICY 2026 guidebook</i>. ${a(SRC.guidebook, SRC.guidebook)}</p>
            <p>Xie, J., Zhang, K., Chen, J., Zhu, T., Lou, R., Tian, Y., Xiao, Y., &amp; Su, Y. (2024). TravelPlanner: A benchmark for real-world planning with language agents. <i>Proceedings of the 41st International Conference on Machine Learning, 235</i>, 54590–54613. ${a(SRC.travel, SRC.travel)}</p>
          </div>
          <p class="sec mta">Web sources accessed 27 November 2026.</p>`),
        t(5, 1, 2, 2, "spread", `
          <p class="h2">Project evidence</p>
          ${list([
            a(CHAT, "Final 12-turn transcript"),
            a(RAW_CHAT, "Raw requests and responses"),
            a(`${BLOB}/docs/evidence/rule-evaluation-v3.json`, "20-case rule comparison"),
            a(`${BLOB}/docs/evidence/paired-comparison.en.md`, "Same-model v3 / v4 comparison"),
            a(`${BLOB}/docs/evidence/screenshots/README.md`, "Screenshot index"),
            a(REPO, "Source code"),
          ])}`),
        t(5, 3, 2, 1, "sun spread", `<p class="h3">Reading the survey figures</p><p class="small">They describe other countries and populations. None of them measures CivicBridge or Taiwan.</p>`),
        t(5, 4, 2, 1, "spread", `<p class="h3">Software and design credits</p><p class="sec">Next.js, React, Zod, OpenAI Node SDK, Geist (OFL 1.1), Lucide. Design methods: UI UX Pro Max (MIT); unslop by Damir Sokolovsky (CC BY 4.0).</p>`),
      ],
    },
  ];
}
