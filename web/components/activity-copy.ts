import type { ConstraintCheck, Opportunity } from "@/lib/domain/types";
import type { Locale } from "./copy";

const english: Record<string, [string, string]> = {
  "SYN-A": [
    "After-school English reading",
    "Support children with English and reading after school.",
  ],
  "SYN-B": [
    "Saturday coding workshop",
    "Introduce basic programming with Python. No mandatory professional credential.",
  ],
  "SYN-C": [
    "Licensed professional care",
    "The organizer must verify a care license. Preparation cannot replace credentials.",
  ],
  "SYN-D": [
    "Bilingual nonprofit translation",
    "Translate community service introductions remotely.",
  ],
  "SYN-E": [
    "Weekend riverside cleanup",
    "Sort riverside litter with organizer supervision.",
  ],
  "SYN-F": [
    "Community reading companions",
    "Read and share stories with community members.",
  ],
  "SYN-G": [
    "Nonprofit data organization",
    "Organize synthetic activity spreadsheets remotely.",
  ],
  "SYN-H": [
    "Accessible information review",
    "Review the readability of example information.",
  ],
  "SYN-I": [
    "Community food sorting",
    "Sort packaged supplies. No professional catering tasks.",
  ],
  "SYN-J": [
    "First-aid station support",
    "First-aid credentials must be verified by the organizer.",
  ],
  "SYN-K": [
    "Cancelled tree-planting activity",
    "Cancelled activities cannot be recommended.",
  ],
  "SYN-L": [
    "Community photography",
    "Photograph synthetic objects without collecting real participant images.",
  ],
};
const words: Record<string, string> = {
  台北: "Taipei",
  新北: "New Taipei",
  線上: "Online",
  照護: "Care",
  閱讀: "Reading",
  英文: "English",
  翻譯: "Translation",
  文書: "Administration",
  專案管理: "Project planning",
  攝影: "Photography",
  急救: "First aid",
};
export const activityWords = (values: string[], locale: Locale) =>
  values.map((v) => (locale === "en" ? (words[v] ?? v) : v));
export function activityCopy(o: Opportunity, locale: Locale): Opportunity {
  if (locale === "zh") return o;
  return {
    ...o,
    title: english[o.id]?.[0] ?? o.title,
    description: english[o.id]?.[1] ?? o.description,
    organizationDisplayName: "Synthetic community organization",
    locationText: words[o.locationText] ?? o.locationText,
  };
}
export function checkCopy(c: ConstraintCheck, locale: Locale): string {
  if (locale === "zh") return c.reason;
  const state = c.status;
  if (c.ruleId.startsWith("credential:"))
    return `${c.ruleId.split(":")[1]}: ${state === "fail" ? "you explicitly reported not holding this required credential" : state === "unknown" ? "organizer verification is missing; a self-report is not verification" : "independent trusted verification is present"}.`;
  const reasons: Record<string, Record<ConstraintCheck["status"], string>> = {
    activity_status: {
      pass: "The synthetic activity is open.",
      fail: "The activity is cancelled or full.",
      unknown: "Activity status is unknown.",
    },
    age: {
      pass: "Reported age meets the activity minimum.",
      fail: "Reported age is below the minimum.",
      unknown: "Provide age to check the minimum and minor protections.",
    },
    availability: {
      pass: "Your exact availability covers the entire activity.",
      fail: "Dates differ or availability does not cover the full activity. Partial overlap fails.",
      unknown: "Confirm an exact date and start/end times.",
    },
    guardian_consent: {
      pass: "Guardian consent is self-reported, or not applicable to this adult. The organizer must verify real participation.",
      fail: "Guardian consent has been declined.",
      unknown: "Guardian consent or age is not confirmed.",
    },
    supervision: {
      pass: "Supervision is self-reported, or this minor-specific rule does not apply. No real approval has occurred.",
      fail: "Organizer supervision is unavailable.",
      unknown: "Organizer supervision or age is not confirmed.",
    },
    travel: {
      pass: "You report being able to attend the venue for the full activity.",
      fail: "You report being unable to reach the venue.",
      unknown: "Confirm that you can reach this venue for the full activity.",
    },
  };
  return reasons[c.ruleId]?.[state] ?? `${c.ruleId}: ${state}`;
}
