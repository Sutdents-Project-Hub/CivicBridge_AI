import { z } from "zod";
import type { VolunteerProfile } from "./types";
const text = z.string().trim().min(1).max(80);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((v) => {
    const d = new Date(v + "T00:00:00Z");
    return Number.isFinite(+d) && d.toISOString().slice(0, 10) === v;
  }, "無效日期");
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const availabilitySchema = z
  .object({
    date,
    startLocal: time,
    endLocal: time,
    timezone: z.literal("Asia/Taipei"),
  })
  .strict()
  .refine((v) => v.startLocal < v.endLocal, "結束時刻必須晚於開始時刻");
export const profileOutputSchema = z
  .object({
    age: z.number().int().min(1).max(120).nullable(),
    skills: z.array(text).max(20),
    interests: z.array(text).max(20),
    serviceTypes: z.array(text).max(20),
    availability: z.array(availabilitySchema).max(20),
    qualifications: z
      .array(
        z
          .object({
            code: text,
            status: z.enum(["verified", "self_reported", "absent", "unknown"]),
          })
          .strict(),
      )
      .max(20)
      .refine(
        (v) => new Set(v.map((q) => q.code)).size === v.length,
        "資格代碼不可重複",
      ),
    guardianConsent: z.enum(["confirmed", "declined", "unknown"]),
    supervision: z.enum(["confirmed", "unavailable", "unknown"]),
    location: text.nullable(),
    travelConfirmed: z.boolean().nullable(),
    travelLocations: z.array(text).max(10),
    confirmed: z.boolean(),
  })
  .strict();
export const profileSchema = profileOutputSchema.extend({
  travelLocations: profileOutputSchema.shape.travelLocations.default([]),
});
export const emptyProfile: VolunteerProfile = {
  age: null,
  skills: [],
  interests: [],
  serviceTypes: [],
  availability: [],
  qualifications: [],
  guardianConsent: "unknown",
  supervision: "unknown",
  location: null,
  travelConfirmed: null,
  travelLocations: [],
  confirmed: false,
};
const instant = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d:00\+08:00$/)
  .refine(
    (v) =>
      date.safeParse(v.slice(0, 10)).success && Number.isFinite(Date.parse(v)),
    "無效時刻",
  );
export const opportunitySchema = z
  .object({
    id: text,
    title: z.string().min(1).max(200),
    description: z.string().min(1).max(1000),
    organizationDisplayName: text,
    taskTags: z.array(text),
    optionalSkills: z.array(text),
    serviceType: text,
    startAt: instant,
    endAt: instant,
    minimumAge: z.number().int().min(1).max(120).nullable(),
    requiredCredentials: z.array(text),
    locationText: text,
    venueType: z.enum(["onsite", "remote"]),
    guardianConsentRequired: z.boolean(),
    supervisionRequired: z.boolean(),
    status: z.enum(["open", "cancelled", "full"]),
    source: z
      .object({
        kind: z.literal("synthetic"),
        fixtureVersion: text,
        reviewStatus: z.literal("unreviewed"),
        evidenceRef: text,
      })
      .strict(),
  })
  .strict()
  .refine(
    (v) => Date.parse(v.endAt) > Date.parse(v.startAt),
    "活動結束必須晚於開始",
  );
export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z
          .object({
            role: z.enum(["user", "assistant"]),
            content: z.string().trim().min(1).max(2500),
          })
          .strict(),
      )
      .min(1)
      .max(16),
    profile: profileSchema,
    locale: z.enum(["zh", "en"]).optional(),
  })
  .strict()
  .refine(
    (v) => v.messages.at(-1)?.role === "user",
    "最後一則必須是使用者訊息",
  );
// Anonymous requests cannot assert organization verification.
export function publicProfile(profile: VolunteerProfile): VolunteerProfile {
  return {
    ...profile,
    qualifications: profile.qualifications.map((q) => ({
      ...q,
      status: q.status === "verified" ? "self_reported" : q.status,
    })),
  };
}
