// Turns chat records into the transcript and the data shown on the chat history slide.
//
// Convert a conversation exported from the app ("Export conversation") by the team:
//   node design/waicy-deck/session.mjs <civicbridge-conversation-*.json>
// The export is then used by build.mjs instead of the automated test session.
// Review the file for personal data first; the repository is public.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export function writeSession(folder, session) {
  const directory = join(root, "docs/evidence", folder);
  mkdirSync(directory, { recursive: true });
  const link = `docs/evidence/${folder}/transcript.en.md`;
  writeFileSync(join(directory, "session.json"), `${JSON.stringify({ ...session, link }, null, 2)}\n`);
  const turns = session.turns
    .map((t, i) => `## Turn ${i + 1}\n\n${t.at}\n\n**Volunteer**\n\n${t.user}\n\n**CivicBridge — AI-assisted guidance**\n\n${t.assistant.split("\n").join("\n\n")}\n${t.after ? `\n*Interface action: ${t.after}*\n` : ""}`)
    .join("\n");
  writeFileSync(
    join(root, link),
    `# CivicBridge AI — Conversation with the final version\n\n${session.description}\n\nModel: \`${session.model}\`. Prompt: \`${session.promptVersion}\`. Rules: \`${session.ruleVersion}\`. Site: ${session.site}\n\n${turns}`,
  );
  return link;
}

/** Pairs each user message with the model reply that followed it. Interface notices are skipped. */
export function fromExport(data) {
  const turns = [];
  let user = null;
  for (const message of data.messages ?? []) {
    if (message.source === "demo") continue;
    if (message.role === "user") user = message;
    else if (user) {
      turns.push({ at: user.createdAt, user: user.content, assistant: message.content, model: message.meta?.model });
      user = null;
    }
  }
  return turns;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2];
  if (!file) throw new Error("Usage: node design/waicy-deck/session.mjs <exported.json>");
  const data = JSON.parse(readFileSync(resolve(file), "utf8"));
  const turns = fromExport(data);
  if (turns.length < 10) console.warn(`Only ${turns.length} exchanges. WAICY asks for at least 10.`);
  const link = writeSession("team-session", {
    kind: "team",
    description: "Conversation held by the team with the final version and exported from the app.",
    date: String(turns[0]?.at ?? data.exportedAt).slice(0, 10),
    model: turns.at(-1)?.model ?? data.versions?.model,
    promptVersion: data.versions?.promptVersion,
    ruleVersion: data.versions?.ruleVersion,
    site: "https://civicbridge-volunteer.vercel.app",
    turns: turns.map(({ model, ...turn }) => turn),
  });
  console.log(`${turns.length} turns written to ${link}. Now run: node design/waicy-deck/build.mjs --desktop`);
}
