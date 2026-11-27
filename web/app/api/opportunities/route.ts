import { opportunities, FIXTURE_VERSION } from "../../../data/opportunities";
import { json } from "../../../lib/server/http";
export async function GET() {
  return json({ opportunities, fixtureVersion: FIXTURE_VERSION });
}
