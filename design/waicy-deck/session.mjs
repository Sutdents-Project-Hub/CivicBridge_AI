// Convert a participant's app export to a local transcript for review.
//   node design/waicy-deck/session.mjs <exported.json> --participant
// After reviewing and sharing it, run again with --link <reviewer-url>.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export function writeSession(folder, session) {
  const directory = join(root, "docs/evidence", folder);
  mkdirSync(directory, { recursive: true });
  const link = `docs/evidence/${folder}/transcript.en.md`;
  writeFileSync(join(directory, "session.json"), `${JSON.stringify({ ...session, link: session.link ?? link }, null, 2)}\n`);
  const speaker = session.kind === "team" ? "Participant (using a fictional profile)" : "Automated test input";
  const turns = session.turns.map((t, i) => [
    `## Turn ${i + 1}`, t.at, `**${speaker}**`, t.user,
    "**CivicBridge AI guidance**", t.assistant.split("\n").join("\n\n"),
    t.after ? `*Interface action: ${t.after}*` : "",
  ].filter(Boolean).join("\n\n")).join("\n\n");
  writeFileSync(join(root, link), [
    "# CivicBridge AI — Conversation with the final version",
    session.description,
    `Model: \`${session.model}\`. Prompt: \`${session.promptVersion}\`. Rules: \`${session.ruleVersion}\`.` +
      (session.profileEvidenceVersion ? ` Profile evidence: \`${session.profileEvidenceVersion}\`.` : "") + ` Site: ${session.site}`,
    turns, "",
  ].join("\n\n"));
  return link;
}

/** Use live assistant responses only. Demo entries do not form exchanges. */
export function fromExport(data) {
  const turns = [];
  let user = null;
  for (const message of data.messages ?? []) {
    if (message.role === "user" && message.source === "user") user = message;
    if (message.role === "assistant" && message.source === "openai" && user) {
      turns.push({
        at: user.createdAt,
        user: user.content,
        assistant: message.content,
        model: message.meta?.model,
        promptVersion: message.meta?.promptVersion,
        ruleVersion: message.meta?.ruleVersion,
        profileEvidenceVersion: message.meta?.profileEvidenceVersion,
      });
      user = null;
    }
  }
  return turns;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, participant, linkFlag, shareUrl, ...extra] = process.argv.slice(2);
  if (!file || participant !== "--participant" || extra.length || (linkFlag && (linkFlag !== "--link" || !shareUrl))) {
    throw new Error("Usage: node design/waicy-deck/session.mjs <participant-export.json> --participant [--link <reviewer-url>]");
  }
  const link = shareUrl ? new URL(shareUrl) : null;
  if (link && (link.protocol !== "https:" || link.username || link.password)) throw new Error("Use an HTTPS viewer URL.");
  const data = JSON.parse(readFileSync(resolve(file), "utf8"));
  const turns = fromExport(data);
  if (data.project !== "CivicBridge AI" || turns.length < 5) {
    throw new Error("Use a CivicBridge export containing at least five complete live exchanges (ten messages).");
  }
  const { promptVersion, ruleVersion, profileEvidenceVersion } = data.versions ?? {};
  if (!promptVersion || !ruleVersion || !profileEvidenceVersion || turns.some((turn) =>
    !turn.at || !turn.user?.trim() || !turn.assistant?.trim() || !turn.model ||
    turn.promptVersion !== promptVersion || turn.ruleVersion !== ruleVersion ||
    turn.profileEvidenceVersion !== profileEvidenceVersion)) {
    throw new Error("All live exchanges must carry the same prompt, rule and profile-evidence versions. Export from the updated public demo.");
  }
  const models = [...new Set(turns.map((turn) => turn.model))];
  const transcript = writeSession("team-session", {
    kind: "team",
    description: "A competition participant operated the public final assistant with a fictional volunteer profile and exported the conversation.",
    date: String(turns[0].at).slice(0, 10),
    model: models.join(", "),
    promptVersion,
    ruleVersion,
    profileEvidenceVersion,
    site: "https://civicbridge-volunteer.vercel.app",
    link: link?.href,
    turns: turns.map(({ at, user, assistant }) => ({ at, user, assistant })),
  });
  console.log(`${turns.length} live exchanges written to ${transcript}.`);
  console.log(link ? "Build with --desktop after verifying the link without signing in." :
    "Review the transcript, share it with the judges, then rerun with --link before building --desktop.");
}
