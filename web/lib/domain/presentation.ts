import type {
  ConstraintCheck,
  Opportunity,
  VolunteerProfile,
} from "@/lib/domain/types";
type Locale = "zh" | "en";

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
  教育: "Education",
  科技: "Technology",
  教學: "Teaching",
  語言: "Language",
  社區: "Community",
  可及性: "Accessibility",
  社區陪伴: "Community companionship",
  環保: "Environment",
  長者: "Older people",
  兒童: "Children",
  遠距: "Remote",
  食物: "Food",
  健康: "Health",
  藝術: "Art",
  物資整理: "Supply sorting",
  醫療支援: "Medical support",
};
export const activityWords = (values: string[], locale: Locale) =>
  values.map((v) => (locale === "en" ? (words[v] ?? v) : v));

const credentialLabels: Record<string, Record<Locale, string>> = {
  care_license: { en: "Care licence", zh: "照護執照" },
  first_aid: { en: "First-aid credential", zh: "急救資格" },
};

export const credentialLabel = (code: string, locale: Locale) =>
  credentialLabels[code]?.[locale] ?? code.replaceAll("_", " ");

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
  if (c.ruleId.startsWith("credential:")) {
    const code = c.ruleId.slice("credential:".length);
    const label = credentialLabel(code, locale);
    if (locale === "zh") return c.reason.replace(code, label);
    const reasons = {
      fail: "you reported that you do not hold this required credential",
      unknown: "the organizer still needs to verify this credential",
      pass: "independent trusted verification is present",
    };
    return `${label}: ${reasons[c.status]}.`;
  }
  if (locale === "zh") return c.reason;
  const state = c.status;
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
      pass: "You report being able to travel to the activity’s city. Check the specific venue before attending.",
      fail: "You report being unable to attend in person.",
      unknown: "Confirm you can travel to this activity’s city for the full session.",
    },
  };
  return reasons[c.ruleId]?.[state] ?? `${c.ruleId}: ${state}`;
}

export function profileCopy(
  profile: VolunteerProfile,
  locale: Locale,
): VolunteerProfile {
  if (locale === "zh") return structuredClone(profile);
  return {
    ...structuredClone(profile),
    skills: activityWords(profile.skills, locale),
    interests: activityWords(profile.interests, locale),
    serviceTypes: activityWords(profile.serviceTypes, locale),
    travelLocations: activityWords(profile.travelLocations, locale),
    location: profile.location
      ? (words[profile.location] ?? profile.location)
      : null,
  };
}
const englishPrompts: Record<string, string> = {
  student:
    "I am a fictional 16-year-old volunteer. I know Python and English, enjoy education and technology, and would like to teach. I am available on December 5, 2026 from 13:00 to 17:00 in Asia/Taipei. I can travel to Taipei. Guardian consent and organizer supervision are confirmed in this synthetic scenario. I do not hold a care license. Please organize my profile for review.",
  professional:
    "I am a fictional 23-year-old volunteer with English, translation and project planning skills. I am interested in language and community work, especially remote administration. I am available on December 5, 2026 from 19:00 to 21:00 in Asia/Taipei and prefer Taipei. Please organize my profile and ask about missing information.",
  senior:
    "I am a fictional 62-year-old volunteer with reading and administration skills. I enjoy reading, community and accessibility work, and prefer community companionship. I am available on December 5, 2026 from 13:00 to 17:00 and December 6 from 09:00 to 11:00 in Asia/Taipei. I can travel to Taipei. I do not hold a care license or a first-aid credential. Please organize my profile.",
};
export const personaPrompt = (id: string, fallback: string, locale: Locale) =>
  locale === "en" ? (englishPrompts[id] ?? fallback) : fallback;
