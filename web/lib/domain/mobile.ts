import type { MatchCandidate, Opportunity, VolunteerProfile } from "./types";

export type MobileLocale = "en" | "zh";
export type Localized<T> = Record<MobileLocale, T>;

export type MobileDemo = {
  fixtureVersion: string;
  emptyProfile: VolunteerProfile;
  opportunities: Localized<Opportunity[]>;
  personas: {
    id: string;
    name: Localized<string>;
    profile: Localized<VolunteerProfile>;
  }[];
  credentials: { code: string; name: Localized<string> }[];
};

export type MobileMatch = Omit<MatchCandidate, "checks"> & {
  checks: (MatchCandidate["checks"][number] & { displayReason: Localized<string> })[];
};

export type MobileMatches = {
  matches: MobileMatch[];
  fixtureVersion: string;
  ruleVersion: string;
};
