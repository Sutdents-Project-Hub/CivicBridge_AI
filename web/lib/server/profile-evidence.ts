import { canonical } from "../domain/matching";
import { availabilitySchema } from "../domain/schema";
import type { VolunteerProfile } from "../domain/types";

export const profileFields = [
  "age",
  "skills",
  "interests",
  "serviceTypes",
  "availability",
  "qualifications",
  "guardianConsent",
  "supervision",
  "location",
  "travelConfirmed",
  "travelLocations",
] as const;

export type ProfileField = (typeof profileFields)[number];
export const PROFILE_EVIDENCE_VERSION = "evidence-2026-11-28-v4";
type Evidence = { field: ProfileField; quote: string };
type Slot = VolunteerProfile["availability"][number];
type Message = { role: "assistant" | "user"; content: string };

const sentences = (value: string) =>
  value
    .split(
      /(?<=[!?。！？；;])\s*|(?<!\b[ap]\.m\.)(?<=\.)\s+|(?<=\b[ap]\.m\.)\s+(?=(?:Would|Could|Can|Should|Is|Do)\b)|\n+/i,
    )
    .map((sentence) => sentence.trim())
    .filter(Boolean);
const normalized = (value: string) =>
  value.replace(/[’‘]/g, "'").replace(/\b([ap])\.m\./gi, "$1m");
const nonFactual =
  /(?:\b(?:if|would|could|might|maybe|pretend|imagine|assume|suppose|hypothetically|ignore|guess|fictional example)\b|如果|若是|假設|假裝|假如|也許|可能|請忽略|請猜)/i;
const conflict =
  /(?:\b(?:not|can't|cannot|don't|doesn't|couldn't|won't|never|unavailable|haven't|hasn't|unsure|no longer)\b|無法|不能|沒辦法|不確定|未確認|不再|沒有|沒能)/i;
const uncertainty =
  /\b(?:not sure|don't think|not confirmed|haven't confirmed|hasn't confirmed|thought|used to)\b|不確定|沒確認|未確認|以為|本來/i;
const correction =
  /\b(?:instead|actually|changed|replace|new schedule|only)\b|改為|改成|改到|更正|只有|只剩/i;
const explicitSkill =
  /\b(?:i (?:know|use|do|teach|speak|work with|can|have experience|am skilled|am proficient)|(?:my )?skills (?:are|in|include)|i'm (?:skilled|proficient))\b|(?:我)?(?:會|擅長|熟悉|能使用|曾經|有.+經驗)/i;
const ageIntroduction = /^(?:i am|i'm)\s+\d{1,3}(?:\s+years? old)?,\s*(?:and\s+)?/i;
const coordinatedSkill = /^(?:know|use|teach|speak|work with)\s/i;

function supportsSkill(quote: string, factualSentences: string[]) {
  const text = normalized(quote);
  if (conflict.test(text)) return false;
  if (explicitSkill.test(text)) return true;
  if (coordinatedSkill.test(text.replace(ageIntroduction, "")) && ageIntroduction.test(text)) return true;
  // A short model quote can omit the subject when it begins immediately after the first-person age clause.
  return coordinatedSkill.test(text) && factualSentences.some((sentence) => {
    const source = normalized(sentence);
    return ageIntroduction.test(source) && source.replace(ageIntroduction, "").startsWith(text);
  });
}

const month =
  "January|February|March|April|May|June|July|August|September|October|November|December".split(
    "|",
  );
const dates = new RegExp(
  String.raw`\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b|(?:(20\d{2})\s*年\s*)?(\d{1,2})\s*月\s*(\d{1,2})\s*[日號]|\b(${month.join("|")}|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(20\d{2}))?\b`,
  "gi",
);
const range =
  /(?<![\d:])(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:–|—|-|to\b|until\b|到|至|～)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?![\d:])/gi;

function asTime(
  hour: string,
  minute: string | undefined,
  period: string | undefined,
) {
  const h = Number(hour);
  if (period && (h < 1 || h > 12)) return "";
  return `${String(period ? (h % 12) + (period.toLowerCase() === "pm" ? 12 : 0) : h).padStart(2, "0")}:${minute ?? "00"}`;
}

function datedSlots(sentence: string, answeringAvailability: boolean): Slot[] {
  const text = normalized(sentence);
  if (
    nonFactual.test(text) ||
    conflict.test(text) ||
    /\b(?:UTC|GMT|[EPCMP][SD]T)\b/i.test(text)
  )
    return [];
  const mentions = [...text.matchAll(dates)];
  if (!mentions.length) return [];
  const availability =
    /\b(?:available|free|can (?:volunteer|do|attend|help|make it)|works for me)\b|有空|可服務|可參加|能服務|能參加/i;
  if (
    !answeringAvailability &&
    !availability.test(text) &&
    mentions[0].index !== 0
  )
    return [];
  const slots: Slot[] = [];
  let year: string | undefined;
  for (const [i, match] of mentions.entries()) {
    const [
      ,
      isoYear,
      isoMonth,
      isoDay,
      zhYear,
      zhMonth,
      zhDay,
      enMonth,
      enDay,
      enYear,
    ] = match;
    year = isoYear ?? zhYear ?? enYear ?? year;
    if (!year) continue;
    const monthNumber =
      isoMonth ??
      zhMonth ??
      String(
        month.findIndex((m) =>
          m.toLowerCase().startsWith(enMonth.toLowerCase()),
        ) + 1,
      );
    const day = isoDay ?? zhDay ?? enDay;
    const date = `${year}-${monthNumber.padStart(2, "0")}-${day.padStart(2, "0")}`;
    for (const time of text
      .slice(match.index + match[0].length, mentions[i + 1]?.index)
      .matchAll(range)) {
      const [, from, fromMinute, fromPeriod, until, untilMinute, untilPeriod] =
        time;
      if (!fromPeriod && !untilPeriod && (!fromMinute || !untilMinute))
        continue;
      const startLocal = asTime(from, fromMinute, fromPeriod ?? untilPeriod);
      const endLocal = asTime(until, untilMinute, untilPeriod ?? fromPeriod);
      const result = availabilitySchema.safeParse({
        date,
        startLocal,
        endLocal,
        timezone: "Asia/Taipei",
      });
      if (result.success) slots.push(result.data);
    }
  }
  return slots;
}

const credentialNames: Record<string, RegExp> = {
  care_license:
    /\bcare(?:giver|giving)? licen[cs]e\b|\bcare_license\b|照[護顧](?:證照|執照)|照服員證照/i,
  first_aid:
    /\bfirst[- ]aid (?:credential|certificate|certification|licen[cs]e)\b|\bfirst_aid\b|急救(?:證照|執照|證書)/i,
};

function explicitCredential(sentence: string, name: RegExp) {
  if (!name.test(sentence)) return undefined;
  if (
    /\b(?:i (?:do not|don't) (?:have|hold)|i (?:have|hold) (?:no|neither)|i lack|without a)\b|(?:我)?(?:並未持有|未持有|沒有|沒取得|不具備)/i.test(
      sentence,
    )
  )
    return "absent" as const;
  if (
    !conflict.test(sentence) &&
    /\b(?:i (?:have|hold|earned|received)|i've (?:earned|received))\b|我(?:有|已持有|持有|已取得)/i.test(
      sentence,
    )
  )
    return "self_reported" as const;
  return undefined;
}

const cityNames =
  /\b(?:New Taipei(?: City)?|Taipei(?: City)?)\b|新北(?:市)?|[台臺]北(?:市)?/gi;
const knownCities = (text: string) =>
  [...text.matchAll(cityNames)].map(([city]) => canonical(city));

function travelCities(sentence: string) {
  const travel =
    /\b(?:i can|i am able to|i'm able to)\s+(?:commute|travel|get|go)\s+to\s+([^.!?;,]+)|\b(?:i can|i am able to|i'm able to)\s+(?:attend|volunteer|be there)\b[^.!?;]*?\bin\s+([^.!?;,]+)|(?:我)?(?:可以|能夠|能|已確認可)(?:前往|到達|到|去)\s*([^，。！？；;]+)/i;
  const match = travel.exec(sentence);
  if (
    !match ||
    conflict.test(sentence.slice(0, match.index)) ||
    uncertainty.test(sentence.slice(0, match.index))
  )
    return [];
  const places = (match[1] ?? match[2] ?? match[3] ?? "").split(
    /\bbut\b|但/i,
  )[0];
  if (!places || conflict.test(places)) return [];
  return knownCities(places);
}

function expandSkills(skills: string[], locale: "en" | "zh") {
  const aliases =
    /^(?:english[- ](?:language[- ])?translat(?:ion|ing|or)|英文翻譯|英語翻譯)$/i;
  return skills.flatMap((skill) =>
    aliases.test(skill)
      ? locale === "en"
        ? ["English", "Translation"]
        : ["英文", "翻譯"]
      : [skill],
  );
}

export function applyProfileEvidence(
  current: VolunteerProfile,
  proposed: VolunteerProfile,
  suggested: Evidence[],
  messages: Message[],
  locale: "en" | "zh",
) {
  const profile = structuredClone(current);
  const evidence: Evidence[] = [];
  if (current.confirmed) return { profile, evidence };
  const latest = messages.at(-1)?.content ?? "";
  const previous =
    messages.at(-2)?.role === "assistant"
      ? (messages.at(-2)?.content ?? "")
      : "";
  const factualSentences = sentences(latest).filter(
    (sentence) =>
      !sentence.endsWith("?") &&
      !sentence.endsWith("？") &&
      !nonFactual.test(normalized(sentence)),
  );
  const support = (field: ProfileField) =>
    suggested.filter(
      (entry) =>
        entry.field === field &&
        factualSentences.some((sentence) => sentence.includes(entry.quote)),
    );
  const record = (field: ProfileField, sentence: string) => {
    const quote =
      support(field).find((entry) => sentence.includes(entry.quote))?.quote ??
      sentence.slice(0, 400);
    if (
      quote.length &&
      !evidence.some((entry) => entry.field === field && entry.quote === quote)
    )
      evidence.push({ field, quote });
  };
  const slots: Slot[] = [];
  let replaceSlots = false;

  for (const quote of factualSentences) {
    const text = normalized(quote);
    const age =
      /\b(?:i am|i'm)\s+(?:a fictional\s+)?(\d{1,3})(?=(?:\s|-)*years?(?:\s|-)old\b|\s*(?:[.!?,;]|\b(?:and|but|with)\b|$))/i.exec(
        text,
      )?.[1] ??
      /(?:我(?:今年|目前|已滿|是)?|年齡\s*[:：]?)\s*(\d{1,3})\s*歲/.exec(
        text,
      )?.[1] ??
      (/How old are you\?|你幾歲？/.test(previous)
        ? /^(\d{1,3})(?:\s*(?:years old|歲))?$/.exec(text)?.[1]
        : undefined);
    if (
      age &&
      Number(age) >= 1 &&
      Number(age) <= 120 &&
      !uncertainty.test(text)
    ) {
      if (
        profile.age !== Number(age) ||
        support("age").some((entry) => quote.includes(entry.quote))
      )
        record("age", quote);
      profile.age = Number(age);
    }

    const windows = datedSlots(
      text,
      /What exact date|請提供確切日期/.test(previous),
    );
    if (windows.length) {
      slots.push(...windows);
      replaceSlots ||= correction.test(text);
      record("availability", quote);
    }

    for (const [code, name] of Object.entries(credentialNames)) {
      const status = explicitCredential(text, name);
      if (!status) continue;
      profile.qualifications = [
        ...profile.qualifications.filter((item) => item.code !== code),
        { code, status },
      ].slice(0, 20);
      record("qualifications", quote);
    }

    if (
      /\b(?:guardian|parent|mum|mom|mother|dad|father)\b|監護人|家長|父母/i.test(
        text,
      )
    ) {
      if (
        /\b(?:declined|refused|said no|will not allow|(?:withdrew|(?:has|have) withdrawn) (?:their )?(?:consent|permission)|(?:consent|permission) (?:was |has been )?withdrawn)\b|拒絕|不同意|不允許|撤回同意/i.test(
          text,
        )
      ) {
        profile.guardianConsent = "declined";
        record("guardianConsent", quote);
      } else if (
        !conflict.test(text) &&
        !uncertainty.test(text) &&
        /\b(?:consent (?:is |has been )?confirmed|consent and organizer supervision are confirmed|gave (?:their )?(?:consent|permission)|(?:agreed|consented|said yes) to (?:my participation|this activity|me (?:volunteering|attending)|let me (?:volunteer|attend|participate)))\b|(?<!不)(?:已經?同意|已確認同意|確定同意|已許可)/i.test(
          text,
        )
      ) {
        profile.guardianConsent = "confirmed";
        record("guardianConsent", quote);
      } else if (
        !conflict.test(text) &&
        /Has your guardian agreed to your participation\?|監護人同意你參與嗎？/.test(
          previous,
        ) &&
        /\b(?:agreed|consented|said yes)\b|同意/i.test(text)
      ) {
        profile.guardianConsent = "confirmed";
        record("guardianConsent", quote);
      }
    }
    if (
      /\b(?:organizer|organiser|adult|supervision|supervisor)\b|組織|主辦|成人|監督/i.test(
        text,
      )
    ) {
      if (
        /\b(?:no (?:adult|organizer) (?:will |can )?supervise|supervision is unavailable)\b|無法(?:提供)?監督|沒有(?:人|成人|專人)?監督/i.test(
          text,
        )
      ) {
        profile.supervision = "unavailable";
        record("supervision", quote);
      } else if (
        !conflict.test(text) &&
        !uncertainty.test(text) &&
        /\b(?:supervision (?:is |has been )?confirmed|supervision (?:is |has been )?arranged|supervision are confirmed|will supervise|confirmed (?:an? )?(?:adult )?supervisor)\b|監督已(?:在示例)?確認|已(?:經)?確認(?:組織|主辦|成人)?監督/i.test(
          text,
        )
      ) {
        profile.supervision = "confirmed";
        record("supervision", quote);
      }
    }

    if (
      /\bi (?:can't|cannot|am unable to) (?:travel|attend in person|travel to any venue)\s*[.!]?$/i.test(
        text,
      ) ||
      /^(?:我)?(?:無法|不能)(?:外出|參加實體活動|到任何場地)[。！]?$/.test(text)
    ) {
      profile.travelConfirmed = false;
      profile.travelLocations = [];
      record("travelConfirmed", quote);
    }
    const revocation =
      /\bi (?:can no longer|can't|cannot|am no longer able to)\s+(?:commute|travel|get|go)\s+to\s+([^.!?;,]+)|(?:我)?(?:不再能|不能|無法)(?:前往|到達|到|去)\s*([^，。！？；;]+)/i.exec(
        text,
      );
    if (revocation) {
      const cities = new Set(
        knownCities((revocation[1] ?? revocation[2]).split(/\bbut\b|但/i)[0]),
      );
      const remaining = profile.travelLocations.filter(
        (city) => !cities.has(canonical(city)),
      );
      if (remaining.length !== profile.travelLocations.length) {
        profile.travelLocations = remaining;
        if (!remaining.length) profile.travelConfirmed = null;
        record("travelLocations", quote);
      }
    }
    const cities = travelCities(text);
    if (cities.length) {
      profile.travelConfirmed = true;
      profile.travelLocations = [
        ...new Set([
          ...(correction.test(text) ? [] : profile.travelLocations),
          ...cities,
        ]),
      ].slice(0, 10);
      record("travelConfirmed", quote);
      record("travelLocations", quote);
    }
  }

  if (slots.length) {
    const retained = replaceSlots
      ? current.availability.filter(
          (slot) => !slots.some((item) => item.date === slot.date),
        )
      : current.availability;
    const slotKey = (slot: Slot) =>
      `${slot.date}/${slot.startLocal}/${slot.endLocal}`;
    profile.availability = [
      ...new Map(
        [...slots, ...retained].map((slot) => [slotKey(slot), slot]),
      ).values(),
    ].slice(0, 20);
  }
  // The model still interprets open-ended preferences. A capability clause is
  // required for skills, so an interest alone does not become a capability.
  for (const field of [
    "skills",
    "interests",
    "serviceTypes",
    "location",
  ] as const) {
    const supported = support(field).filter(
      ({ quote }) =>
        field !== "skills" || supportsSkill(quote, factualSentences),
    );
    if (!supported.length) continue;
    if (field === "skills")
      profile.skills = [
        ...new Set(expandSkills(proposed.skills, locale)),
      ].slice(0, 20);
    else Object.assign(profile, { [field]: proposed[field] });
    evidence.push(...supported);
  }
  return { profile, evidence };
}
