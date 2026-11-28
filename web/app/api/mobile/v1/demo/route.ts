import { opportunities, FIXTURE_VERSION } from "../../../../../data/opportunities";
import { personas } from "../../../../../data/personas";
import { emptyProfile } from "../../../../../lib/domain/schema";
import { activityCopy, credentialLabel, profileCopy } from "../../../../../lib/domain/presentation";
import type { MobileDemo } from "../../../../../lib/domain/mobile";
import { json } from "../../../../../lib/server/http";

const englishNames: Record<string, string> = {
  student: "High-school volunteer",
  professional: "Skilled professional",
  senior: "Community elder",
};

export function GET() {
  const codes = [...new Set(opportunities.flatMap((activity) => activity.requiredCredentials))];
  const demo: MobileDemo = {
    fixtureVersion: FIXTURE_VERSION,
    emptyProfile,
    opportunities: { en: opportunities.map((activity) => activityCopy(activity, "en")), zh: opportunities },
    personas: personas.map((persona) => ({
      id: persona.id,
      name: { en: englishNames[persona.id] ?? persona.label, zh: persona.label },
      profile: { en: profileCopy(persona.profile, "en"), zh: persona.profile },
    })),
    credentials: codes.map((code) => ({
      code,
      name: { en: credentialLabel(code, "en"), zh: credentialLabel(code, "zh") },
    })),
  };
  return json(demo);
}
