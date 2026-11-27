import { beforeEach, expect, it, vi } from "vitest";
import { z } from "zod";
const { parse } = vi.hoisted(() => ({ parse: vi.fn() }));
vi.mock("openai", () => ({
  default: class {
    responses = { parse };
  },
}));
import { requestExtraction } from "../lib/server/model";
const schema = z.object({ ready: z.boolean() });
const payload = {
  instructions: "Synthetic test",
  input: [{ role: "user" as const, content: "Ready?" }],
};
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("OPENAI_MODEL", "gpt-5.4-mini");
  vi.stubEnv("OPENAI_FALLBACK_MODEL", "gpt-5.4");
  vi.stubEnv("CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE", "false");
  parse.mockReset();
});
it("records actual provider model and usage with bounded low effort", async () => {
  parse.mockResolvedValue({
    status: "completed",
    output_parsed: { ready: true },
    model: "gpt-5.4-mini-2026-03-17",
    id: "test-response",
    usage: { input_tokens: 30, output_tokens: 10 },
  });
  const result = await requestExtraction(schema, payload);
  expect(result.meta.model).toBe("gpt-5.4-mini-2026-03-17");
  expect(result.meta.fallbackUsed).toBe(false);
  expect(parse.mock.calls[0][0]).toMatchObject({
    store: false,
    max_output_tokens: 4096,
    reasoning: { effort: "low" },
  });
});
it("records a transient failure and performs at most one stronger fallback", async () => {
  parse.mockRejectedValueOnce(
    Object.assign(new Error("private provider detail"), { status: 503 }),
  );
  parse.mockResolvedValueOnce({
    status: "completed",
    output_parsed: { ready: true },
    model: "gpt-5.4",
    id: "fallback",
  });
  const result = await requestExtraction(schema, payload);
  expect(parse).toHaveBeenCalledTimes(2);
  expect(result.meta.fallbackUsed).toBe(true);
  expect(JSON.stringify(result.meta)).not.toContain("private provider detail");
});
it("does not spend another call when quota or authentication prevents service", async () => {
  parse.mockRejectedValue(Object.assign(new Error("quota"), { status: 429 }));
  await expect(requestExtraction(schema, payload)).rejects.toThrow("quota");
  expect(parse).toHaveBeenCalledTimes(1);
});
it("legacy models are not sent unsupported reasoning parameters", async () => {
  vi.stubEnv("OPENAI_MODEL", "gpt-4.1-mini");
  parse.mockResolvedValue({
    status: "completed",
    output_parsed: { ready: true },
    model: "gpt-4.1-mini",
    id: "legacy",
  });
  await requestExtraction(schema, payload);
  expect(parse.mock.calls[0][0].reasoning).toBeUndefined();
  expect(parse.mock.calls[0][0].max_output_tokens).toBe(2200);
});
