import type {
  ConstraintCheck,
  MatchCandidate,
  Opportunity,
  ScoreBreakdown,
  VolunteerProfile,
} from "./types";
export const RULE_VERSION = "rules-2026-11-27-v3";
const normalize = (s: string) => s.trim().toLocaleLowerCase();
// Explicit aliases only: auditable vocabulary mapping, not unverified embedding claims.
const aliases: Record<string, string> = {
  python: "python",
  程式設計: "python",
  english: "英文",
  translation: "翻譯",
  reading: "閱讀",
  education: "教育",
  technology: "科技",
  environment: "環保",
  community: "社區",
  "project planning": "專案管理",
  teaching: "教學",
  language: "語言",
  administration: "文書",
  accessibility: "可及性",
  "community companionship": "社區陪伴",
  taipei: "台北",
  "taipei city": "台北",
  台北市: "台北",
  臺北: "台北",
  臺北市: "台北",
  "new taipei": "新北",
  "new taipei city": "新北",
  新北市: "新北",
  remote: "遠距",
  online: "線上",
  care: "照護",
  photography: "攝影",
  "first aid": "急救",
  "older people": "長者",
  children: "兒童",
  food: "食物",
  health: "健康",
  art: "藝術",
  "supply sorting": "物資整理",
  "medical support": "醫療支援",
};
export const canonical = (s: string) => aliases[normalize(s)] ?? normalize(s);
const fit = (wanted: string[], actual: string[]) =>
  wanted.length
    ? wanted.filter((w) => actual.some((a) => canonical(a) === canonical(w)))
        .length / wanted.length
    : 0;
export type TrustedEvidence = { credentialCodes: ReadonlySet<string> };
export function evaluateOpportunity(
  profile: VolunteerProfile,
  o: Opportunity,
  trusted?: TrustedEvidence,
): MatchCandidate {
  const checks: ConstraintCheck[] = [];
  const add = (
    ruleId: string,
    status: ConstraintCheck["status"],
    reason: string,
    ref = `profile:${ruleId}|${o.source.evidenceRef}`,
  ) => checks.push({ ruleId, status, reason, evidenceRef: ref });
  add(
    "activity_status",
    o.status === "open" ? "pass" : "fail",
    o.status === "open" ? "合成活動狀態為開放" : "活動已取消或額滿",
  );
  add(
    "age",
    profile.age === null
      ? "unknown"
      : o.minimumAge !== null && profile.age < o.minimumAge
        ? "fail"
        : "pass",
    profile.age === null
      ? "請提供年齡以檢查最低年齡與未成年保護"
      : `自述年齡 ${profile.age}；活動最低年齡 ${o.minimumAge ?? "未限制"}`,
  );
  const start = Date.parse(o.startAt),
    end = Date.parse(o.endAt);
  const slots = profile.availability
    .map((s) => ({
      start: Date.parse(`${s.date}T${s.startLocal}:00+08:00`),
      end: Date.parse(`${s.date}T${s.endLocal}:00+08:00`),
    }))
    .sort((a, b) => a.start - b.start);
  let covered = start;
  for (const slot of slots) {
    if (slot.start <= covered && slot.end > covered) covered = slot.end;
  }
  add(
    "availability",
    !slots.length ? "unknown" : covered >= end ? "pass" : "fail",
    !slots.length
      ? "請確認具體日期、開始及結束時刻"
      : covered >= end
        ? "已確認時段完整覆蓋活動"
        : "日期不符或無法完整覆蓋活動時段（部分重疊不通過）",
  );
  for (const code of o.requiredCredentials) {
    const q = profile.qualifications.find((q) => q.code === code);
    const status =
      q?.status === "absent"
        ? "fail"
        : trusted?.credentialCodes.has(code) && q?.status === "verified"
          ? "pass"
          : "unknown";
    add(
      `credential:${code}`,
      status,
      status === "fail"
        ? `明確沒有必備資格 ${code}`
        : status === "pass"
          ? `可信任查驗證據確認 ${code}`
          : `必備資格 ${code} 尚待組織查驗；自述不等於驗證`,
      `${status === "pass" ? "trusted:" : "profile:"}${code}|${o.source.evidenceRef}`,
    );
  }
  const minor = profile.age !== null && profile.age < 18;
  if (o.guardianConsentRequired)
    add(
      "guardian_consent",
      profile.age === null
        ? "unknown"
        : !minor
          ? "pass"
          : profile.guardianConsent === "confirmed"
            ? "pass"
            : profile.guardianConsent === "declined"
              ? "fail"
              : "unknown",
      !minor && profile.age !== null
        ? "成年，不適用未成年同意條件"
        : profile.guardianConsent === "confirmed"
          ? "合成自述已確認監護人同意；實際參與仍需組織核實"
          : "未成年監護人同意尚未確認或已拒絕",
    );
  if (o.supervisionRequired)
    add(
      "supervision",
      profile.age === null
        ? "unknown"
        : !minor
          ? "pass"
          : profile.supervision === "confirmed"
            ? "pass"
            : profile.supervision === "unavailable"
              ? "fail"
              : "unknown",
      !minor && profile.age !== null
        ? "成年，不適用本示例的未成年監督條件"
        : profile.supervision === "confirmed"
          ? "合成情境自述有組織監督；非真實核准"
          : "未成年組織監督尚未確認或無法提供",
    );
  if (o.venueType === "onsite") {
    const cityConfirmed =
      profile.travelConfirmed === true &&
      profile.travelLocations.some(
        (city) => canonical(city) === canonical(o.locationText),
      );
    add(
      "travel",
      profile.travelConfirmed === false
        ? "fail"
        : cityConfirmed
          ? "pass"
          : "unknown",
      profile.travelConfirmed === false
        ? "自述無法參加實體活動"
        : cityConfirmed
          ? `自述可前往${o.locationText}，仍需本人核對個別場地`
          : `請確認是否可在完整活動時段前往${o.locationText}的場地`,
    );
  }
  const eligibility = checks.some((c) => c.status === "fail")
    ? "blocked"
    : checks.some((c) => c.status === "unknown")
      ? "needs_info"
      : "eligible";
  const candidate: MatchCandidate = {
    opportunity: o,
    opportunityId: o.id,
    eligibility,
    checks,
    missingQuestions: checks
      .filter((c) => c.status === "unknown")
      .map((c) => c.reason),
    alternatives:
      eligibility === "eligible"
        ? ["尚未報名或錄取；請由本人與組織核實合成條件。"]
        : [
            "先補齊待確認資訊，或查看其他已符合條件的合成活動；不可略過必備資格或自行調班。",
          ],
  };
  if (eligibility === "eligible") {
    const scoreBreakdown: ScoreBreakdown = {
      skillFit: fit(o.optionalSkills, profile.skills),
      interestFit: fit(o.taskTags, profile.interests),
      serviceTypeFit: fit([o.serviceType], profile.serviceTypes),
      softLogisticsFit:
        o.venueType === "remote"
          ? profile.serviceTypes.some((s) => canonical(s) === canonical("遠距"))
            ? 1
            : 0
          : profile.location !== null &&
              canonical(profile.location) === canonical(o.locationText)
            ? 1
            : 0,
    };
    candidate.scoreBreakdown = scoreBreakdown;
    candidate.score = Math.round(
      100 *
        (0.4 * scoreBreakdown.skillFit +
          0.3 * scoreBreakdown.interestFit +
          0.2 * scoreBreakdown.serviceTypeFit +
          0.1 * scoreBreakdown.softLogisticsFit),
    );
  }
  return candidate;
}
export function matchOpportunities(
  profile: VolunteerProfile,
  opportunities: Opportunity[],
): MatchCandidate[] {
  const order = { eligible: 0, needs_info: 1, blocked: 2 };
  return opportunities
    .map((o) => evaluateOpportunity(profile, o))
    .sort(
      (a, b) =>
        order[a.eligibility] - order[b.eligibility] ||
        (b.score ?? -1) - (a.score ?? -1) ||
        a.opportunityId.localeCompare(b.opportunityId),
    );
}
