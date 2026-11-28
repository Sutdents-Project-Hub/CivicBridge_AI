import type { MobileLocale } from "../../web/lib/domain/mobile";
import type { VolunteerProfile } from "../../web/lib/domain/types";

export type Turn = { role: "user" | "assistant"; content: string };
export type Message = Turn & { evidence?: string[] };

function utf8Length(value: string) {
  let bytes = 0;
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0;
    bytes += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
  }
  return bytes;
}

export function sessionHistory(messages: Message[], content: string, profile: VolunteerProfile, locale: MobileLocale): Turn[] {
  const history: Turn[] = [{ role: "user", content }];
  let remainingChars = 12_000 - content.length;
  let remainingBytes = 24_000 - utf8Length(JSON.stringify({ messages: history, profile, locale }));
  for (const message of messages.slice(-15).reverse()) {
    const turn = { role: message.role, content: message.content.slice(0, 2500) };
    const bytes = utf8Length(JSON.stringify(turn)) + 1;
    if (turn.content.length > remainingChars || bytes > remainingBytes) break;
    remainingChars -= turn.content.length;
    remainingBytes -= bytes;
    history.unshift(turn);
  }
  return history;
}
