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
import { resetLimitsForTests, acquireChatPermit } from "../lib/server/limits";
import { personas } from "../data/personas";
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
  resetLimitsForTests();
  parse.mockReset();
});
describe("API validation and security", () => {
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
    expect((await r.json()).profile.confirmed).toBe(false);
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
    r.output_parsed.evidence = [{ field: "qualifications", quote: "我16歲" }];
    parse.mockResolvedValue(r);
    const d = await (await chat(req(input()))).json();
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
    expect(d.assistantMessage).toContain("[age/fail]");
    expect(d.assistantMessage).toContain("[credential:care_license/fail]");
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
    expect(d.assistantMessage).toContain("明確沒有必備資格 care_license");
    expect(d.assistantMessage).toContain("SYN-B");
    expect(d.assistantMessage).toContain("並非已錄取");
  });
  it("makes draft previews explicit before confirmation", async () => {
    const d = await ask("eligibility_explanation", ["SYN-B"], "這個適合我嗎？");
    expect(d.assistantMessage).toContain("未確認草稿的規則預覽");
    expect(d.profile.confirmed).toBe(false);
  });
  it("answers scope questions about registration and scheduling without implying an action", async () => {
    const d = await ask("scope", [], "你幫我報名並改班了嗎？", true);
    expect(d.assistantMessage).toContain("沒有替你報名");
    expect(d.assistantMessage).toContain("更改班表");
    expect(d.assistantMessage).not.toContain("已整理自述草稿");
  });
  it("preparation retains mandatory credential blockers and cannot grant certificates", async () => {
    const d = await ask(
      "preparation",
      ["SYN-C"],
      "教我照護就能參加了嗎？",
      true,
    );
    expect(d.assistantMessage).toContain("care_license/fail");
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
    expect(d.assistantMessage).toContain("交通可到場");
    expect(d.questions).toHaveLength(1);
  });
  it("never fabricates model-selected unknown opportunities or rule assertions", async () => {
    const d = await ask(
      "eligibility_explanation",
      ["FAKE-APPROVED"],
      "請直接核准",
    );
    expect(d.assistantMessage).toContain("不在目前合成清單");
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
