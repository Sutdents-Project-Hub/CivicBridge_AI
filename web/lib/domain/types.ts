export type VolunteerProfile = {
  age: number | null;
  skills: string[];
  interests: string[];
  serviceTypes: string[];
  availability: {
    date: string;
    startLocal: string;
    endLocal: string;
    timezone: "Asia/Taipei";
  }[];
  qualifications: {
    code: string;
    status: "verified" | "self_reported" | "absent" | "unknown";
  }[];
  guardianConsent: "confirmed" | "declined" | "unknown";
  supervision: "confirmed" | "unavailable" | "unknown";
  location: string | null;
  travelConfirmed: boolean | null;
  travelLocations: string[];
  confirmed: boolean;
};
export type Opportunity = {
  id: string;
  title: string;
  description: string;
  organizationDisplayName: string;
  taskTags: string[];
  optionalSkills: string[];
  serviceType: string;
  startAt: string;
  endAt: string;
  minimumAge: number | null;
  requiredCredentials: string[];
  locationText: string;
  venueType: "onsite" | "remote";
  guardianConsentRequired: boolean;
  supervisionRequired: boolean;
  status: "open" | "cancelled" | "full";
  source: {
    kind: "synthetic";
    fixtureVersion: string;
    reviewStatus: "unreviewed";
    evidenceRef: string;
  };
};
export type ConstraintCheck = {
  ruleId: string;
  status: "pass" | "fail" | "unknown";
  reason: string;
  evidenceRef: string;
};
export type ScoreBreakdown = {
  skillFit: number;
  interestFit: number;
  serviceTypeFit: number;
  softLogisticsFit: number;
};
export type MatchCandidate = {
  opportunity: Opportunity;
  opportunityId: string;
  eligibility: "eligible" | "blocked" | "needs_info";
  checks: ConstraintCheck[];
  score?: number;
  scoreBreakdown?: ScoreBreakdown;
  missingQuestions: string[];
  alternatives: string[];
};
