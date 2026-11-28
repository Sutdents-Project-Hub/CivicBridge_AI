import { z } from "zod";
import { profileSchema, publicProfile } from "../../../lib/domain/schema";
import { matchOpportunities, RULE_VERSION } from "../../../lib/domain/matching";
import { checkCopy } from "../../../lib/domain/presentation";
import type { MobileMatch } from "../../../lib/domain/mobile";
import { opportunities, FIXTURE_VERSION } from "../../../data/opportunities";
import {
  errorResponse,
  json,
  readBody,
  requestLocale,
  SafeError,
} from "../../../lib/server/http";
const schema = z.object({ profile: profileSchema }).strict();
export async function POST(request: Request) {
  try {
    const parsed = schema.safeParse(await readBody(request));
    if (!parsed.success)
      throw new SafeError(
        400,
        "validation_error",
        "資料格式無效，請檢查日期、時段與欄位。",
      );
    if (!parsed.data.profile.confirmed)
      throw new SafeError(
        409,
        "needs_confirmation",
        "請先核對並確認自述資料。",
      );
    const matches = matchOpportunities(publicProfile(parsed.data.profile), opportunities);
    const localized = new URL(request.url).searchParams.get("presentation") === "mobile-v1";
    return json({
      matches: localized ? matches.map((match): MobileMatch => ({
        ...match,
        checks: match.checks.map((check) => ({
          ...check,
          displayReason: { en: checkCopy(check, "en"), zh: checkCopy(check, "zh") },
        })),
      })) : matches,
      fixtureVersion: FIXTURE_VERSION,
      ruleVersion: RULE_VERSION,
    });
  } catch (error) {
    return errorResponse(error, requestLocale(request));
  }
}
