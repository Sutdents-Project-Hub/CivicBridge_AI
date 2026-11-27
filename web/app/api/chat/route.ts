import { chatRequestSchema } from "../../../lib/domain/schema";
import { runChat } from "../../../lib/server/chat";
import {
  errorResponse,
  json,
  readBody,
  requestLocale,
  SafeError,
} from "../../../lib/server/http";
import { acquireChatPermit } from "../../../lib/server/limits";
export const runtime = "nodejs";
// 主要模型與備援各有 30 秒逾時，另保留處理回應的時間。
export const maxDuration = 75;

export async function POST(request: Request) {
  let locale = requestLocale(request);
  let release: (() => void) | undefined;
  try {
    const parsed = chatRequestSchema.safeParse(await readBody(request));
    if (!parsed.success)
      throw new SafeError(
        400,
        "validation_error",
        "請檢查訊息、日期、時段及個人資料格式。",
      );
    locale = parsed.data.locale ?? locale;
    if (parsed.data.messages.reduce((n, m) => n + m.content.length, 0) > 12000)
      throw new SafeError(
        413,
        "input_too_large",
        "對話過長，請重新開始一段對話。",
      );
    if (!process.env.OPENAI_API_KEY?.trim())
      throw new SafeError(
        503,
        "ai_not_configured",
        "尚未設定 OpenAI API 金鑰；可先使用合成角色與規則媒合。",
      );
    release = acquireChatPermit();
    return json(await runChat({ ...parsed.data, locale }));
  } catch (error) {
    return errorResponse(error, locale);
  } finally {
    release?.();
  }
}
