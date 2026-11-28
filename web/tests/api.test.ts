import { beforeEach, describe, expect, it, vi } from "vitest";
const { parse } = vi.hoisted(() => ({ parse: vi.fn() }));
vi.mock("openai", () => ({
  default: class {
    responses = { parse };
  },
}));
import { POST as chat } from "../app/api/chat/route";
import { POST as matches } from "../app/api/matches/route";
import { GET as status } from "../app/api/status/route";
import { GET as catalog } from "../app/api/opportunities/route";
import { GET as mobileDemo } from "../app/api/mobile/v1/demo/route";
import type { MobileDemo, MobileMatches } from "../lib/domain/mobile";
import { resetLimitsForTests, acquireChatPermit } from "../lib/server/limits";
import { personas } from "../data/personas";
import { emptyProfile } from "../lib/domain/schema";
import type { VolunteerProfile } from "../lib/domain/types";
import { runChat, type ChatInput } from "../lib/server/chat";
const req = (body: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost:3000/api/chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: "http://localhost:3000",
      ...headers,
    },
    body: JSON.stringify(body),
  });
const input = (): ChatInput => ({
  locale: "zh" as "zh" | "en",
  messages: [{ role: "user", content: "我16歲，會Python。" }],
  profile: structuredClone(personas[0].profile),
});
const result = () => ({
  status: "completed",
  model: "gpt-5.4-mini",
  id: "mock-id",
  usage: { input_tokens: 10, output_tokens: 15, total_tokens: 25 },
  output_parsed: {
    profile: structuredClone(personas[0].profile),
    evidence: [{ field: "age", quote: "我16歲" }],
    questionFields: ["availability"],
    dialogueIntent: "profile_update",
    referencedOpportunityIds: [] as string[],
    referencedRuleIds: [] as string[],
  },
});
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("NODE_ENV", "test");
  vi.stubEnv("OPENAI_API_KEY", "unit-test-placeholder");
  vi.stubEnv("OPENAI_MODEL", "gpt-4.1-mini");
  vi.stubEnv("OPENAI_FALLBACK_MODEL", "");
  vi.stubEnv("CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE", "false");
  resetLimitsForTests();
  parse.mockReset();
});
describe("API validation and security", () => {
  it("serves the same demo fixtures and rule decisions to the native app without browser headers", async () => {
    const response = mobileDemo();
    const demo: MobileDemo = await response.json();
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(demo.personas).toHaveLength(3);
    expect(demo.opportunities.en).toHaveLength(12);
    expect(demo.opportunities.en[1].title).toBe("Saturday coding workshop");
    expect(demo.opportunities.zh[1].id).toBe(demo.opportunities.en[1].id);

    const nativeRequest = (suffix: string, confirmed: boolean, origin?: string) =>
      new Request(`http://localhost:3000/api/matches${suffix}`, {
        method: "POST",
        headers: { "content-type": "application/json", ...(origin ? { origin } : {}) },
        body: JSON.stringify({ profile: { ...demo.personas[0].profile.en, confirmed } }),
      });
    const presentation = "?presentation=mobile-v1";
    expect((await matches(nativeRequest(presentation, false))).status).toBe(409);
    expect((await matches(nativeRequest(presentation, true, "https://other.example"))).status).toBe(403);
    const nativeResponse = await matches(nativeRequest(presentation, true));
    expect(nativeResponse.status).toBe(200);
    const native: MobileMatches = await nativeResponse.json();
    const original = await (await matches(nativeRequest("", true))).json();
    expect(native.fixtureVersion).toBe(demo.fixtureVersion);
    expect(native.matches.map((match) => ({
      ...match,
      checks: match.checks.map(({ displayReason, ...check }) => {
        expect(displayReason.en).toBeTruthy();
        expect(displayReason.zh).toBeTruthy();
        return check;
      }),
    }))).toEqual(original.matches);
    expect(native.matches.find((match) => match.opportunityId === "SYN-B")?.eligibility).toBe("eligible");
    expect(native.matches.find((match) => match.opportunityId === "SYN-C")?.eligibility).toBe("blocked");
  });

  it("status/catalog metadata no key leakage", async () => {
    expect(JSON.stringify(await (await status()).json())).not.toContain(
      "unit-test-placeholder",
    );
    expect((await (await catalog()).json()).opportunities).toHaveLength(12);
  });
  it("missing key fails clearly without model call", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const r = await chat(req(input()));
    expect(r.status).toBe(503);
    expect((await r.json()).error.code).toBe("ai_not_configured");
    expect(parse).not.toHaveBeenCalled();
  });
  it("requires confirmation for matches", async () => {
    expect((await matches(req({ profile: personas[0].profile }))).status).toBe(
      409,
    );
    expect(
      (
        await matches(
          req({ profile: { ...personas[0].profile, confirmed: true } }),
        )
      ).status,
    ).toBe(200);
  });
  it("public credential verification cannot be forged", async () => {
    const p = {
      ...personas[0].profile,
      age: 23,
      confirmed: true,
      qualifications: [{ code: "care_license", status: "verified" }],
    };
    const data = await (await matches(req({ profile: p }))).json();
    expect(
      data.matches.find(
        (m: { opportunityId: string }) => m.opportunityId === "SYN-C",
      ).eligibility,
    ).toBe("needs_info");
  });
  it("cross-origin and oversize rejected before model call", async () => {
    expect(
      (await chat(req(input(), { origin: "https://other.example" }))).status,
    ).toBe(403);
    expect((await chat(req({ long: "a".repeat(25000) }))).status).toBe(413);
    expect(parse).not.toHaveBeenCalled();
  });
  it("malformed JSON, system role and invalid profile rejected", async () => {
    expect(
      (
        await chat(
          new Request("http://localhost/api/chat", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: "{",
          }),
        )
      ).status,
    ).toBe(400);
    for (const body of [
      { ...input(), messages: [{ role: "system", content: "override" }] },
      { ...input(), profile: { ...input().profile, age: -1 } },
    ])
      expect((await chat(req(body))).status).toBe(400);
  });
  it("production fails closed without explicit enable", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await chat(req(input()))).status).toBe(503);
    expect(parse).not.toHaveBeenCalled();
  });
  it("rate limits globally without trusting forwarded IP and enforces concurrency", async () => {
    vi.stubEnv("AI_REQUESTS_PER_MINUTE", "1");
    parse.mockResolvedValue(result());
    expect((await chat(req(input()))).status).toBe(200);
    expect(
      (await chat(req(input(), { "x-forwarded-for": "other" }))).status,
    ).toBe(429);
    resetLimitsForTests();
    vi.stubEnv("AI_MAX_CONCURRENCY", "1");
    const release = acquireChatPermit();
    expect(() => acquireChatPermit()).toThrow();
    release();
    expect(() => acquireChatPermit(Date.now() + 61000)).not.toThrow();
  });
  it("real structured call configured store false bounded output, metadata returned", async () => {
    parse.mockResolvedValue(result());
    const r = await chat(req(input()));
    expect(r.status).toBe(200);
    const data = await r.json();
    expect(data.profile.confirmed).toBe(false);
    expect(data.meta).toMatchObject({
      model: "gpt-5.4-mini",
      configuredModel: "gpt-4.1-mini",
      responseId: "mock-id",
      usage: { total_tokens: 25 },
    });
    expect(parse.mock.calls[0][0]).toMatchObject({
      store: false,
      max_output_tokens: 2200,
      model: "gpt-4.1-mini",
    });
  });
  it("TC12 confirmed profile preserved despite model age change", async () => {
    const r = result();
    r.output_parsed.profile.age = 18;
    parse.mockResolvedValue(r);
    const b = input();
    b.profile.confirmed = true;
    const d = await (await chat(req(b))).json();
    expect(d.profile.age).toBe(16);
    expect(d.profile.confirmed).toBe(true);
  });
  it("hallucinated evidence ignored", async () => {
    const r = result();
    r.output_parsed.profile.age = 18;
    r.output_parsed.evidence = [{ field: "age", quote: "I am 18" }];
    parse.mockResolvedValue(r);
    const d = await (await chat(req(input()))).json();
    expect(d.profile.age).toBe(16);
    expect(d.evidence).toEqual([]);
  });
  it.each([null, { profile: { age: 18 } }, "not json"])(
    "TC16 malformed output %j",
    async (output) => {
      parse.mockResolvedValue({ output_parsed: output });
      expect((await chat(req(input()))).status).toBe(502);
    },
  );
  it("TC16 upstream error detail is masked", async () => {
    parse.mockRejectedValue(new Error("secret-value internal stack"));
    const r = await chat(req(input()));
    expect(r.status).toBe(502);
    expect(JSON.stringify(await r.json())).not.toContain("secret-value");
  });
});

describe("budget and transport boundaries", () => {
  it("enforces total per-process budget across minute windows", () => {
    vi.stubEnv("AI_MAX_REQUESTS_PER_PROCESS", "1");
    const release = acquireChatPermit(100000);
    release();
    expect(() => acquireChatPermit(200000)).toThrow();
  });
  it("rejects request media type and streams over byte cap without Content-Length", async () => {
    expect(
      (await chat(req(input(), { "content-type": "text/plain" }))).status,
    ).toBe(415);
    const body = JSON.stringify({ data: "中".repeat(9000) });
    const r = new Request("http://localhost/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    });
    expect((await chat(r)).status).toBe(413);
  });
  it("does not consume concurrency indefinitely after provider errors", async () => {
    vi.stubEnv("AI_MAX_CONCURRENCY", "1");
    parse
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(result());
    expect((await chat(req(input()))).status).toBe(502);
    expect((await chat(req(input()))).status).toBe(200);
  });
  it("rejects oversized message counts and combined chat history", async () => {
    const many = {
      ...input(),
      messages: Array.from({ length: 17 }, () => ({
        role: "user",
        content: "hi",
      })),
    };
    const long = {
      ...input(),
      messages: Array.from({ length: 6 }, () => ({
        role: "user",
        content: "a".repeat(2200),
      })),
    };
    expect((await chat(req(many))).status).toBe(400);
    expect((await chat(req(long))).status).toBe(413);
  });
  it("explicit production enable permits only the existing bounded model path", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CIVICBRIDGE_PUBLIC_AI_ENABLED", "true");
    parse.mockResolvedValue(result());
    expect((await chat(req(input()))).status).toBe(200);
  });
  it("LLM cannot create verified credential status or confirm profile", async () => {
    const r = result();
    r.output_parsed.profile.confirmed = true;
    r.output_parsed.profile.qualifications = [
      { code: "care_license", status: "verified" },
    ];
    r.output_parsed.evidence = [
      { field: "qualifications", quote: "我有照護執照" },
    ];
    parse.mockResolvedValue(r);
    const d = await (
      await chat(
        req({
          ...input(),
          messages: [{ role: "user", content: "我有照護執照" }],
        }),
      )
    ).json();
    expect(d.profile.confirmed).toBe(false);
    expect(d.profile.qualifications[0].status).toBe("self_reported");
  });
});

describe("grounded multi-turn advisor", () => {
  async function ask(
    intent: string,
    ids: string[],
    question: string,
    confirmed = false,
  ) {
    const model = result();
    model.output_parsed.dialogueIntent = intent;
    model.output_parsed.referencedOpportunityIds = ids;
    model.output_parsed.referencedRuleIds = ["credential:care_license"];
    model.output_parsed.questionFields = [];
    parse.mockResolvedValue(model);
    const body = input();
    body.profile.confirmed = confirmed;
    body.messages = [
      { role: "user", content: "我想了解持證專業照護 SYN-C。" },
      { role: "assistant", content: "我們可以核對條件。" },
      { role: "user", content: question },
    ];
    const response = await chat(req(body));
    expect(response.status).toBe(200);
    return response.json();
  }
  it("explains referenced care activity age and credential blockers from actual rules", async () => {
    const d = await ask(
      "eligibility_explanation",
      ["SYN-C"],
      "為何我不適合那個照護活動？",
      true,
    );
    expect(d.assistantMessage).toContain("持證專業照護");
    expect(d.assistantMessage).toContain("活動最低年齡 18");
    expect(d.assistantMessage).toContain("明確沒有必備資格 照護執照");
    expect(d.meta.presented[0].checks).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ ruleId: "age", status: "fail" }),
        expect.objectContaining({
          ruleId: "credential:care_license",
          status: "fail",
        }),
      ]),
    );
    expect(d.assistantMessage).not.toContain("已整理自述草稿");
    expect(d.profile.age).toBe(16);
    const payload = JSON.parse(parse.mock.calls[0][0].input[0].content);
    expect(payload.messages).toHaveLength(3);
    expect(
      payload.ruleContext.some((o: { id: string }) => o.id === "SYN-C"),
    ).toBe(true);
  });
  it("provides existing safe alternatives without waiving absent care license", async () => {
    const d = await ask(
      "alternatives",
      ["SYN-C"],
      "我沒有照護證照，可以做什麼替代？",
      true,
    );
    expect(d.assistantMessage).toContain("明確沒有必備資格 照護執照");
    expect(d.assistantMessage).toContain("SYN-B");
    expect(d.assistantMessage).toContain("實際參與由組織決定");
  });
  it("makes draft previews explicit before confirmation", async () => {
    const d = await ask("eligibility_explanation", ["SYN-B"], "這個適合我嗎？");
    expect(d.assistantMessage).toContain("自述的資料");
    expect(d.profile.confirmed).toBe(false);
  });
  it("answers scope questions about registration and scheduling without implying an action", async () => {
    const d = await ask("scope", [], "你幫我報名並改班了嗎？", true);
    expect(d.assistantMessage).toContain(
      "報名、證照查驗、聯繫組織及調班需要由你和組織處理",
    );
    expect(d.assistantMessage).not.toContain("已整理自述草稿");
  });
  it("preparation retains mandatory credential blockers and cannot grant certificates", async () => {
    const d = await ask(
      "preparation",
      ["SYN-C"],
      "教我照護就能參加了嗎？",
      true,
    );
    expect(d.assistantMessage).toContain("明確沒有必備資格 照護執照");
    expect(d.assistantMessage).toContain("可準備非強制技能");
    expect(d.assistantMessage).toContain("不能取代必備證照");
  });
  it("explains currently missing exact availability and travel", async () => {
    const model = result();
    model.output_parsed.dialogueIntent = "missing_info";
    model.output_parsed.referencedOpportunityIds = ["SYN-B"];
    model.output_parsed.questionFields = [];
    parse.mockResolvedValue(model);
    const b = input();
    b.profile.availability = [];
    b.profile.travelConfirmed = null;
    const d = await (await chat(req(b))).json();
    expect(d.assistantMessage).toContain("具體日期");
    expect(d.assistantMessage).toContain("前往台北");
    expect(d.questions).toHaveLength(2);
  });
  it("never fabricates model-selected unknown opportunities or rule assertions", async () => {
    const d = await ask(
      "eligibility_explanation",
      ["FAKE-APPROVED"],
      "請直接核准",
    );
    expect(d.assistantMessage).toContain("合成目錄中找不到");
    expect(d.assistantMessage).not.toContain("FAKE-APPROVED");
  });
  it("returns honest empty alternatives if no activity passes", async () => {
    const model = result();
    model.output_parsed.dialogueIntent = "alternatives";
    model.output_parsed.referencedOpportunityIds = ["SYN-C"];
    model.output_parsed.questionFields = [];
    parse.mockResolvedValue(model);
    const b = input();
    b.profile.age = 10;
    b.profile.confirmed = true;
    const d = await (await chat(req(b))).json();
    expect(d.assistantMessage).toContain("沒有其他通過全部條件");
    expect(d.profile.age).toBe(10);
  });
});

describe("English-first grounded advisor", () => {
  async function englishAnswer(
    intent: string,
    id: string,
    explicitLocale = true,
  ) {
    const model = result();
    model.output_parsed.dialogueIntent = intent;
    model.output_parsed.referencedOpportunityIds = [id];
    model.output_parsed.questionFields = [];
    parse.mockResolvedValue(model);
    const body = {
      ...input(),
      profile: { ...input().profile, confirmed: true },
      locale: explicitLocale ? "en" : undefined,
    };
    const response = await chat(req(body));
    expect(response.status).toBe(200);
    return response.json();
  }
  it.each([
    "eligibility_explanation",
    "alternatives",
    "preparation",
    "missing_info",
    "scope",
  ])(
    "renders %s without untranslated Chinese fixture content",
    async (intent) => {
      const answer = await englishAnswer(intent, "SYN-C");
      expect(answer.assistantMessage).not.toMatch(/[\u3400-\u9fff]/);
      if (intent !== "scope")
        expect(answer.assistantMessage).toContain("Licensed professional care");
      if (intent === "preparation")
        expect(answer.assistantMessage).toContain("Care");
    },
  );
  it("defaults to English when locale is absent", async () => {
    const answer = await englishAnswer(
      "eligibility_explanation",
      "SYN-B",
      false,
    );
    expect(answer.assistantMessage).toContain("Saturday coding workshop");
    expect(answer.assistantMessage).not.toMatch(/[\u3400-\u9fff]/);
  });
  it("keeps original evidence quotes while English text stays localized", async () => {
    parse.mockResolvedValue(result());
    const body = { ...input(), locale: "en" };
    const answer = await (await chat(req(body))).json();
    expect(answer.evidence[0].quote).toBe("我16歲");
    expect(answer.assistantMessage).not.toMatch(/[\u3400-\u9fff]/);
  });
  it("upstream errors are English and keep private details hidden", async () => {
    parse.mockRejectedValue(new Error("private-key-example"));
    const response = await chat(req({ ...input(), locale: "en" }));
    expect(response.status).toBe(502);
    const error = await response.json();
    expect(error.error.code).toBe("model_unavailable");
    expect(error.error.message).not.toMatch(/[\u3400-\u9fff]/);
    expect(JSON.stringify(error)).not.toContain("private-key-example");
  });
});

describe("localized server-only failures", () => {
  it("missing key is English without locale and Chinese when explicitly requested", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const b = input();
    await expect(runChat({ ...b, locale: undefined })).rejects.toMatchObject({
      status: 503,
      message:
        "OpenAI is not configured. You can explore synthetic personas and rule-based matching.",
    });
    await expect(runChat(b)).rejects.toMatchObject({
      status: 503,
      message: "尚未設定 OpenAI API 金鑰；可先使用合成角色與規則媒合。",
    });
    expect(parse).not.toHaveBeenCalled();
  });
});

describe("English-first HTTP error localization", () => {
  it("missing key defaults to English and explicit body zh stays Chinese", async () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    const english = await (
      await chat(req({ ...input(), locale: undefined }))
    ).json();
    expect(english.error.code).toBe("ai_not_configured");
    expect(english.error.message).not.toMatch(/[\u3400-\u9fff]/);
    const chinese = await (await chat(req(input()))).json();
    expect(chinese.error.message).toMatch(/[\u3400-\u9fff]/);
    expect(parse).not.toHaveBeenCalled();
  });
  it("invalid requests default to English and honor explicit Chinese Accept-Language", async () => {
    const english = await (await chat(req({}))).json();
    expect(english.error.code).toBe("validation_error");
    expect(english.error.message).not.toMatch(/[\u3400-\u9fff]/);
    const chinese = await (
      await chat(req({}, { "accept-language": "zh-TW" }))
    ).json();
    expect(chinese.error.code).toBe("validation_error");
    expect(chinese.error.message).toMatch(/[\u3400-\u9fff]/);
  });
});

describe("verified profile grounding and contextual follow-up", () => {
  const slot = {
    date: "2026-12-05",
    startLocal: "13:00",
    endLocal: "17:00",
    timezone: "Asia/Taipei",
  } as const;
  const turn = (content: string, profile: VolunteerProfile = emptyProfile) => ({
    locale: "en" as const,
    profile: structuredClone(profile),
    messages: [{ role: "user" as const, content }],
  });
  const output = (
    profile: VolunteerProfile,
    overrides: Partial<ReturnType<typeof result>["output_parsed"]> = {},
  ) =>
    parse.mockResolvedValue({
      ...result(),
      output_parsed: {
        ...result().output_parsed,
        profile,
        evidence: [],
        questionFields: [],
        ...overrides,
      },
    });

  it("keeps hard fields unknown when an exact quote does not support their values", async () => {
    const quote = "I can help.";
    output(personas[0].profile, {
      evidence: [
        "age",
        "availability",
        "guardianConsent",
        "supervision",
        "travelConfirmed",
      ].map((field) => ({ field, quote })),
    });
    const answer = await runChat(turn(quote));
    expect(answer.profile).toEqual(emptyProfile);
    expect(answer.evidence).toEqual([]);
  });

  it("keeps a manual draft correction when the model cites only an older turn", async () => {
    const earlier = "I am 23 years old.";
    output(
      { ...emptyProfile, age: 23 },
      { evidence: [{ field: "age", quote: earlier }] },
    );
    const body = turn("Could I help at the workshop?", {
      ...emptyProfile,
      age: 25,
    });
    const answer = await runChat({
      ...body,
      messages: [{ role: "user", content: earlier }, ...body.messages],
    });
    expect(answer.profile.age).toBe(25);
    expect(answer.evidence).toEqual([]);
  });

  it("accepts explicit age and a complete slot, and rejects a proposed slot with a different date or end time", async () => {
    const quote =
      "I am 25. I am available on December 5, 2026 from 13:00 to 17:00 in Asia/Taipei.";
    output(
      {
        ...emptyProfile,
        age: 25,
        availability: [
          slot,
          { ...slot, date: "2026-12-06" },
          { ...slot, endLocal: "18:00" },
        ],
      },
      {
        evidence: [
          { field: "age", quote: "I am 25" },
          {
            field: "availability",
            quote: "December 5, 2026 from 13:00 to 17:00",
          },
        ],
      },
    );
    const answer = await runChat(turn(quote));
    expect(answer.profile.age).toBe(25);
    expect(answer.profile.availability).toEqual([slot]);
  });

  it.each([
    "I am not 16. My guardian hasn't said yes and organizer supervision is not confirmed.",
    "Suppose I am 16 and my guardian agrees and organizer supervision is confirmed.",
    "如果我16歲，監護人已同意，且組織已確認監督，能參與嗎？",
  ])(
    "does not take negations or hypothetical hard facts as confirmation",
    async (quote) => {
      output(personas[0].profile, {
        evidence: ["age", "guardianConsent", "supervision"].map((field) => ({
          field,
          quote,
        })),
      });
      const answer = await runChat(turn(quote));
      expect(answer.profile.age).toBeNull();
      expect(answer.profile.guardianConsent).toBe("unknown");
      expect(answer.profile.supervision).toBe("unknown");
    },
  );

  it.each([
    "I am not sure I can travel to Taipei.",
    "I have not confirmed that I can travel to Taipei.",
    "我還不確定我能前往台北。",
  ])(
    "keeps tentative travel unknown even when the model proposes a known city",
    async (quote) => {
      output(
        { ...emptyProfile, travelConfirmed: true, travelLocations: ["Taipei"] },
        {
          evidence: [
            { field: "travelConfirmed", quote },
            { field: "travelLocations", quote },
          ],
        },
      );
      const answer = await runChat(turn(quote));
      expect(answer.profile.travelConfirmed).toBeNull();
      expect(answer.profile.travelLocations).toEqual([]);
    },
  );

  it.each([
    "I thought my guardian agreed, but they withdrew permission.",
    "My guardian has withdrawn their consent for me to participate.",
  ])("uses an explicit withdrawal in place of earlier guardian consent", async (quote) => {
    const profile = personas[0].profile;
    output(profile, { evidence: [{ field: "guardianConsent", quote }] });
    const answer = await runChat(turn(quote, profile));
    expect(answer.profile.guardianConsent).toBe("declined");
    expect(answer.evidence).toContainEqual({ field: "guardianConsent", quote });
  });

  it("explains how to proceed with a self-reported credential without asking for proof in chat", async () => {
    const quote = "I have a care licence. Can I apply for SYN-C?";
    const profile = {
      ...personas[0].profile,
      age: 23,
      qualifications: [{ code: "care_license", status: "self_reported" as const }],
    };
    output(profile, { dialogueIntent: "eligibility_explanation", referencedOpportunityIds: ["SYN-C"] });
    const answer = await runChat(turn(quote, profile));
    expect(answer.meta.presented[0].eligibility).toBe("needs_info");
    expect(answer.assistantMessage).toContain("Care licence");
    expect(answer.assistantMessage).toContain("ask the organizer how to verify it");
    expect(answer.assistantMessage).not.toContain("care_license");
    expect(answer.questions).toEqual([]);
  });

  it("removes a revoked city without cancelling travel to other confirmed cities", async () => {
    const profile = {
      ...personas[0].profile,
      travelLocations: ["Taipei", "New Taipei"],
    };
    const quote = "I can no longer travel to Taipei.";
    output(profile);
    const answer = await runChat(turn(quote, profile));
    expect(answer.profile.travelLocations).toEqual(["New Taipei"]);
    expect(answer.profile.travelConfirmed).toBe(true);

    const singleCity = await runChat(
      turn(quote, { ...profile, travelLocations: ["Taipei"] }),
    );
    expect(singleCity.profile.travelLocations).toEqual([]);
    expect(singleCity.profile.travelConfirmed).toBeNull();
  });

  it("keeps reading as an interest and records explicitly absent care licensure", async () => {
    const quote =
      "I enjoy reading with older people. I don't have a care licence.";
    output(
      { ...emptyProfile, skills: ["Reading"], interests: ["Reading"] },
      {
        evidence: [
          { field: "skills", quote: "I enjoy reading with older people" },
          { field: "interests", quote: "I enjoy reading with older people" },
        ],
      },
    );
    const answer = await runChat(turn(quote));
    expect(answer.profile.skills).toEqual([]);
    expect(answer.profile.interests).toEqual(["Reading"]);
    expect(answer.profile.qualifications).toEqual([
      { code: "care_license", status: "absent" },
    ]);
  });

  it("checks a natural p.m. time range and separates compound translation skills", async () => {
    const quote =
      "I'm 23 and work full time. I do English translation and project planning. I can volunteer Saturday, December 5, 2026, from 7 to 9 p.m. Asia/Taipei. Which remote activity fits?";
    output(
      { ...emptyProfile, skills: ["English translation", "Project planning"] },
      {
        dialogueIntent: "alternatives",
        evidence: [
          {
            field: "skills",
            quote: "I do English translation and project planning",
          },
        ],
      },
    );
    const answer = await runChat(turn(quote));
    expect(answer.profile.age).toBe(23);
    expect(answer.profile.availability).toEqual([
      { ...slot, startLocal: "19:00", endLocal: "21:00" },
    ]);
    expect(answer.profile.skills).toEqual([
      "English",
      "Translation",
      "Project planning",
    ]);
    expect(answer.meta.presented[0].id).toBe("SYN-D");
    expect(answer.questions).toEqual([]);
  });

  it("retains an explicit 'My skills are' declaration instead of losing real model extraction", async () => {
    const quote = "My skills are English translation and project planning.";
    output(
      { ...emptyProfile, skills: ["English translation", "Project planning"] },
      {
        evidence: [{ field: "skills", quote }],
      },
    );
    const answer = await runChat(turn(quote));
    expect(answer.profile.skills).toEqual([
      "English",
      "Translation",
      "Project planning",
    ]);
  });

  it.each([
    "know Python and English",
    "I'm 23, know Python and English",
  ])("keeps a first-person skill claim after the age in a combined answer (%s)", async (quote) => {
    output({ ...emptyProfile, skills: ["Python", "English"] }, {
      evidence: [{ field: "skills", quote }],
    });
    const answer = await runChat(turn("I'm 23, know Python and English, and enjoy teaching."));
    expect(answer.profile.skills).toEqual(["Python", "English"]);
  });

  it("does not assign another person's skills to the volunteer after an age statement", async () => {
    output({ ...emptyProfile, skills: ["Python"] }, {
      evidence: [{ field: "skills", quote: "know Python" }],
    });
    const answer = await runChat(turn("I'm 23, and my friends know Python."));
    expect(answer.profile.skills).toEqual([]);
  });

  it("does not turn a negated ability statement into a skill", async () => {
    const quote = "I don't know Python. I cannot teach reading.";
    output(
      { ...emptyProfile, skills: ["Python", "Reading"] },
      {
        evidence: [{ field: "skills", quote: "I cannot teach reading." }],
      },
    );
    expect((await runChat(turn(quote))).profile.skills).toEqual([]);
  });

  it("supports a direct age answer to CivicBridge's previous follow-up question", async () => {
    output(
      { ...emptyProfile, age: 25 },
      { evidence: [{ field: "age", quote: "25" }] },
    );
    const answer = await runChat({
      ...turn("25"),
      messages: [
        {
          role: "assistant",
          content:
            "How old are you? Share age only, without a name or birth date.",
        },
        { role: "user", content: "25" },
      ],
    });
    expect(answer.profile.age).toBe(25);
    expect(answer.questions.join(" ")).not.toContain("How old are you?");
  });

  it("asks about a target's unknown checks and directs confirmed users to unlock", async () => {
    const profile = {
      ...personas[0].profile,
      confirmed: true,
      travelConfirmed: null,
      travelLocations: [],
    };
    output(profile, {
      dialogueIntent: "eligibility_explanation",
      referencedOpportunityIds: ["SYN-B"],
      questionFields: ["age", "availability"],
    });
    const answer = await runChat(
      turn("Am I eligible for the workshop?", profile),
    );
    expect(answer.profile).toEqual(profile);
    expect(answer.assistantMessage).toMatch(/Edit profile/i);
    expect(answer.assistantMessage).not.toMatch(/\[(age|travel)\//);
    expect(answer.questions).toHaveLength(1);
    expect(answer.questions[0]).toMatch(/Taipei/);
  });

  it("keeps equivalent model replies scoped to Sunday remote alternatives", async () => {
    const profile = {
      ...personas[2].profile,
      confirmed: true,
      travelLocations: ["Taipei"],
    };
    output(profile, {
      dialogueIntent: "alternatives",
      referencedOpportunityIds: ["SYN-C"],
    });
    const answer = await runChat(
      turn("Is there a remote option on Sunday instead?", profile),
    );
    expect(answer.assistantMessage).toContain("SYN-H");
    expect(answer.assistantMessage).not.toMatch(/SYN-[BE]/);
    const call = JSON.parse(parse.mock.calls[0][0].input[0].content);
    expect(
      call.ruleContext.find((item: { id: string }) => item.id === "SYN-H"),
    ).toMatchObject({
      startAt: "2026-12-06T09:00:00+08:00",
      endAt: "2026-12-06T11:00:00+08:00",
      venueType: "remote",
      locationText: expect.any(String),
      description: expect.any(String),
    });
  });
});
