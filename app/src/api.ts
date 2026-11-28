import { Platform } from "react-native";
import type { MobileDemo, MobileLocale, MobileMatches } from "../../web/lib/domain/mobile";
import type { VolunteerProfile } from "../../web/lib/domain/types";
import type { Turn } from "./history";

type ChatReply = {
  assistantMessage: string;
  profile: VolunteerProfile;
  evidence: { field: string; quote: string }[];
};
type ServiceStatus = { aiConfigured: boolean; publicAiEnabled: boolean };

const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const emulatorUrl = Platform.OS === "android" ? "http://10.0.2.2:3014" : "http://127.0.0.1:3014";

class ApiError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, locale: MobileLocale, body?: unknown): Promise<T> {
  const base = new URL(configuredUrl || (__DEV__ ? emulatorUrl : ""));
  if (base.username || base.password || base.pathname !== "/" || base.search || base.hash ||
      (base.protocol !== "https:" && (!__DEV__ || base.protocol !== "http:"))) {
    throw new Error("Invalid API URL");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), path === "/api/chat" ? 80_000 : 12_000);
  try {
    const response = await fetch(new URL(path, base).href, {
      method: body === undefined ? "GET" : "POST",
      headers: {
        Accept: "application/json",
        "Accept-Language": locale === "en" ? "en" : "zh-TW",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) throw new ApiError(response.status, data?.error?.message ?? "");
    if (data === null) throw new Error("Invalid API response");
    return data as T;
  } finally {
    clearTimeout(timer);
  }
}

export function readableError(error: unknown, fallback: string, rateLimit: string) {
  if (!(error instanceof ApiError)) return fallback;
  return error.message || (error.status === 429 ? rateLimit : fallback);
}

export const api = {
  demo: () => request<MobileDemo>("/api/mobile/v1/demo", "en"),
  status: () => request<ServiceStatus>("/api/status", "en"),
  async match(locale: MobileLocale, profile: VolunteerProfile) {
    const result = await request<MobileMatches>("/api/matches?presentation=mobile-v1", locale, { profile });
    if (result.matches.some((match) => match.checks.some((check) => !check.displayReason))) {
      throw new Error("Mobile presentation unavailable");
    }
    return result;
  },
  chat: (locale: MobileLocale, profile: VolunteerProfile, messages: Turn[]) =>
    request<ChatReply>("/api/chat", locale, { messages, profile, locale }),
};
