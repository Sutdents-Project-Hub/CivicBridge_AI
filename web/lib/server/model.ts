import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { ResponseInput } from "openai/resources/responses/responses";
import type { ZodType } from "zod";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

export const modelName = () =>
  process.env.OPENAI_MODEL?.trim() || "gpt-5.4-mini";
export const reasoningEffort = () => {
  const value = process.env.OPENAI_REASONING_EFFORT || "low";
  return (
    (["none", "low", "medium", "high"] as const).find((v) => v === value) ||
    "low"
  );
};
type Payload = { instructions: string; input: ResponseInput };
export async function requestExtraction(
  schema: ZodType,
  payload: Payload,
): Promise<{ parsed: unknown; meta: Record<string, unknown> }> {
  const primary = modelName();
  const fallback = process.env.OPENAI_FALLBACK_MODEL?.trim();
  const models = [...new Set([primary, ...(fallback ? [fallback] : [])])];
  const attempts: {
    model: string;
    status: string;
    latencyMs: number;
    code?: string;
  }[] = [];
  const promptHash = createHash("sha256")
    .update(payload.instructions)
    .digest("hex");
  for (const [index, model] of models.entries()) {
    const start = Date.now();
    const attemptId = randomUUID();
    try {
      const client = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        timeout: 30000,
        maxRetries: 0,
      });
      const response = await client.responses.parse({
        model,
        store: false,
        max_output_tokens: /^gpt-[56]/.test(model) ? 4096 : 2200,
        ...(/^gpt-[56]/.test(model)
          ? { reasoning: { effort: reasoningEffort() } }
          : {}),
        instructions: payload.instructions,
        input: payload.input,
        text: { format: zodTextFormat(schema, "volunteer_extraction") },
      });
      const latencyMs = Date.now() - start;
      const success =
        response.status === "completed" && response.output_parsed !== null;
      attempts.push({
        model,
        status: success ? "completed" : response.status || "invalid_output",
        latencyMs,
      });
      const meta = {
        model: response.model || model,
        configuredModel: primary,
        responseId: response.id,
        promptHash,
        reasoningEffort: /^gpt-[56]/.test(model)
          ? reasoningEffort()
          : "not_applicable",
        usage: response.usage,
        latencyMs,
        attempts: [...attempts],
        fallbackUsed: index > 0,
      };
      await capture({
        executedAt: new Date().toISOString(),
        syntheticTestOnly: true,
        attemptId,
        instructions: payload.instructions,
        input: payload.input,
        outputParsed: response.output_parsed,
        ...meta,
      });
      if (success) return { parsed: response.output_parsed, meta };
      if (index === models.length - 1) throw new Error("invalid_model_output");
    } catch (error) {
      const details =
        error && typeof error === "object"
          ? (error as { status?: number; code?: string })
          : {};
      const status = details.status;
      const code = details.code || "model_unavailable";
      if (attempts.length === index)
        attempts.push({
          model,
          status: String(status || "failed"),
          code,
          latencyMs: Date.now() - start,
        });
      await capture({
        executedAt: new Date().toISOString(),
        syntheticTestOnly: true,
        attemptId,
        instructions: payload.instructions,
        input: payload.input,
        promptHash,
        attempts: [...attempts],
        error: { status: status ?? null, code },
      });
      // Authentication, quota and invalid requests are not repaired by a stronger model.
      if (
        index === models.length - 1 ||
        status === 401 ||
        status === 403 ||
        status === 429 ||
        status === 400
      )
        throw error;
    }
  }
  throw new Error("model_unavailable");
}

async function capture(record: unknown) {
  if (
    process.env.CIVICBRIDGE_CAPTURE_SYNTHETIC_EVIDENCE !== "true" ||
    process.env.NODE_ENV === "production"
  )
    return;
  const directory = resolve(process.cwd(), "../docs/evidence/live/provider");
  await mkdir(directory, { recursive: true });
  await writeFile(
    resolve(
      directory,
      `${new Date().toISOString().replace(/[:.]/g, "-")}-${randomUUID()}.json`,
    ),
    JSON.stringify(record, null, 2) + "\n",
  );
}
