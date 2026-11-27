import { FIXTURE_VERSION } from "../../../data/opportunities";
import { RULE_VERSION } from "../../../lib/domain/matching";
import { PROMPT_VERSION, modelName } from "../../../lib/server/chat";
import { json } from "../../../lib/server/http";
export async function GET() {
  const configured = !!process.env.OPENAI_API_KEY?.trim();
  return json({
    aiConfigured: configured,
    model: configured ? modelName() : null,
    promptVersion: PROMPT_VERSION,
    ruleVersion: RULE_VERSION,
    fixtureVersion: FIXTURE_VERSION,
    publicAiEnabled:
      process.env.NODE_ENV !== "production" ||
      process.env.CIVICBRIDGE_PUBLIC_AI_ENABLED === "true",
  });
}
