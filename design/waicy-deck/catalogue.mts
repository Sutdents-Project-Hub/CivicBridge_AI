// Prints the activity catalogue exactly as the app shows it in English. Used by build.mjs.
//   cd web && ./node_modules/.bin/tsx ../design/waicy-deck/catalogue.mts
import { opportunities } from "../../web/data/opportunities";
import { activityCopy, activityWords } from "../../web/lib/domain/presentation";

console.log(
  JSON.stringify(
    opportunities.map((o) => ({ ...activityCopy(o, "en"), skills: activityWords(o.optionalSkills, "en") })),
  ),
);
