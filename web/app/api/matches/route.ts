import { z } from "zod";
import { profileSchema, publicProfile } from "../../../lib/domain/schema";
import { matchOpportunities, RULE_VERSION } from "../../../lib/domain/matching";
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
    return json({
      matches: matchOpportunities(
        publicProfile(parsed.data.profile),
        opportunities,
      ),
      fixtureVersion: FIXTURE_VERSION,
      ruleVersion: RULE_VERSION,
    });
  } catch (error) {
    return errorResponse(error, requestLocale(request));
  }
}
