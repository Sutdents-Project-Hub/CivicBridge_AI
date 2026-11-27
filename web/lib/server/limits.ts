import "server-only";
import { SafeError } from "./http";
const positive = (name: string, fallback: number) => {
  const v = Number(process.env[name]);
  return Number.isInteger(v) && v > 0 ? v : fallback;
};
// Process-local only; no IP/proxy trust, no claim of distributed cost protection.
let minuteStart = 0,
  minuteCalls = 0,
  totalCalls = 0,
  active = 0;
export function acquireChatPermit(now = Date.now()): () => void {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.CIVICBRIDGE_PUBLIC_AI_ENABLED !== "true"
  )
    throw new SafeError(
      503,
      "public_ai_disabled",
      "公開 AI 尚未啟用；需先完成公開部署的成本與濫用保護。",
    );
  if (now - minuteStart >= 60000) {
    minuteStart = now;
    minuteCalls = 0;
  }
  if (
    active >= positive("AI_MAX_CONCURRENCY", 2) ||
    minuteCalls >= positive("AI_REQUESTS_PER_MINUTE", 10) ||
    totalCalls >= positive("AI_MAX_REQUESTS_PER_PROCESS", 100)
  )
    throw new SafeError(
      429,
      "rate_limited",
      "本機示範額度或同時請求已達上限，請稍後再試。",
    );
  minuteCalls++;
  totalCalls++;
  active++;
  let released = false;
  return () => {
    if (!released) {
      active--;
      released = true;
    }
  };
}
export function resetLimitsForTests() {
  minuteStart = 0;
  minuteCalls = 0;
  totalCalls = 0;
  active = 0;
}
