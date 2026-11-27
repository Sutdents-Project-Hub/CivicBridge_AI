import "server-only";
export class SafeError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
export function requestLocale(request: Request): "zh" | "en" {
  return request.headers.get("accept-language")?.toLowerCase().startsWith("zh")
    ? "zh"
    : "en";
}
const englishErrors: Record<string, string> = {
  validation_error:
    "Check the message, profile fields, dates and full time intervals.",
  origin_not_allowed: "Only requests from this website are allowed.",
  unsupported_media_type: "Send the request as JSON.",
  input_too_large:
    "The input is too long. Shorten it or start a new conversation.",
  needs_confirmation:
    "Review and confirm your self-reported profile before matching.",
  ai_not_configured:
    "OpenAI is not configured. You can still try fictional profiles and rule-based matching.",
  public_ai_disabled:
    "Public AI is not enabled. Deployment spending and abuse controls must be verified first.",
  rate_limited:
    "This demo has reached its request or concurrency limit. Please try again later.",
  model_unavailable:
    "AI could not respond. Your existing information has been kept. Please retry later.",
  invalid_model_output:
    "AI returned an invalid profile. Your information has been kept. Please retry with explicit details.",
  internal_error:
    "The service could not complete this request. Please try again later.",
};
export function errorResponse(error: unknown, locale: "zh" | "en" = "en") {
  return error instanceof SafeError
    ? json(
        {
          error: {
            code: error.code,
            message:
              locale === "en"
                ? (englishErrors[error.code] ?? englishErrors.internal_error)
                : error.message,
          },
        },
        error.status,
      )
    : json(
        {
          error: {
            code: "internal_error",
            message:
              locale === "en"
                ? englishErrors.internal_error
                : "服務暫時無法處理，請稍後再試。",
          },
        },
        500,
      );
}
export async function readBody(
  request: Request,
  maxBytes = 24000,
): Promise<unknown> {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    throw new SafeError(403, "origin_not_allowed", "僅允許同來源請求。");
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new SafeError(403, "origin_not_allowed", "僅允許同來源請求。");
  if (
    !request.headers
      .get("content-type")
      ?.toLowerCase()
      .startsWith("application/json")
  )
    throw new SafeError(415, "unsupported_media_type", "請使用 JSON。");
  if (Number(request.headers.get("content-length")) > maxBytes)
    throw new SafeError(413, "input_too_large", "輸入過長，請縮短內容。");
  const reader = request.body?.getReader();
  if (!reader) throw new SafeError(400, "validation_error", "缺少輸入。");
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        throw new SafeError(413, "input_too_large", "輸入過長，請縮短內容。");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const buffer = new Uint8Array(bytes);
  let offset = 0;
  for (const c of chunks) {
    buffer.set(c, offset);
    offset += c.length;
  }
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer));
  } catch {
    throw new SafeError(400, "validation_error", "JSON 格式無效。");
  }
}
