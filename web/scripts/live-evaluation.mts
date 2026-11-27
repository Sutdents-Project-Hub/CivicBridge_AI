import { readFile, writeFile, mkdir, symlink } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { emptyProfile, profileSchema } from "../lib/domain/schema";
import { runChat, PROMPT_VERSION, type ChatInput } from "../lib/server/chat";
import { matchOpportunities } from "../lib/domain/matching";
import { opportunities } from "../data/opportunities";

// Run only on synthetic inputs with the project's ignored local environment.
// Both versions use the same model, effort, fixtures and request text.
const root = resolve(process.cwd(), "..");
const snapshot = "c6382baf07c191e9614a4cef64e0f580027d98f7";
const frozenRoot = resolve(".evidence-cache/v3");
const files = execFileSync(
  "git",
  ["ls-tree", "-r", "--name-only", snapshot, "web/lib", "web/data"],
  { cwd: root, encoding: "utf8" },
)
  .trim()
  .split("\n");
for (const name of files) {
  const destination = resolve(frozenRoot, name);
  await mkdir(resolve(destination, ".."), { recursive: true });
  await writeFile(
    destination,
    execFileSync("git", ["show", `${snapshot}:${name}`], { cwd: root }),
  );
}
try {
  await symlink(
    resolve("node_modules"),
    resolve(frozenRoot, "web/node_modules"),
    "dir",
  );
} catch (e) {
  if ((e as { code?: string }).code !== "EEXIST") throw e;
}
const previous = await import(
  pathToFileURL(resolve(frozenRoot, "web/lib/server/chat.ts")).href
);
const initial = JSON.parse(
  await readFile(
    resolve(root, "docs/evidence/user-testing-initial.json"),
    "utf8",
  ),
);
const checks = initial.cases.flatMap(
  (entry: { id: string; calls: { endpoint: string; request: unknown }[] }) =>
    entry.calls
      .filter((call) => call.endpoint === "/api/chat")
      .map((call) => ({ ...call, caseId: entry.id })),
);
const result: Record<string, unknown>[] = [];
process.env.OPENAI_MODEL = "gpt-4.1-mini";
delete process.env.OPENAI_FALLBACK_MODEL;
for (const [index, row] of checks.entries()) {
  const oldInput = row.request as ChatInput | null;
  if (!oldInput?.messages) continue;
  for (const [version, fn] of [
    ["v3", previous.runChat],
    [PROMPT_VERSION, runChat],
  ] as const) {
    const input =
      version === "v3"
        ? oldInput
        : {
            ...oldInput,
            profile: profileSchema.parse({
              ...emptyProfile,
              ...oldInput.profile,
            }),
          };
    const start = Date.now();
    try {
      const output = await fn(input);
      const matches =
        version !== "v3"
          ? matchOpportunities(output.profile, opportunities)
          : null;
      result.push({
        caseId: row.caseId ?? `case-${index + 1}`,
        version,
        input,
        output,
        matches,
        latencyMs: Date.now() - start,
        status: "completed",
      });
    } catch {
      result.push({
        caseId: row.caseId ?? `case-${index + 1}`,
        version,
        input,
        latencyMs: Date.now() - start,
        status: "failed",
      });
    }
    console.log(
      JSON.stringify({
        case: index + 1,
        version,
        status: result.at(-1)?.status,
      }),
    );
  }
}
await writeFile(
  resolve(root, `docs/evidence/live/paired-v3-current-${new Date().toISOString().replace(/[:.]/g, "-")}.json`),
  JSON.stringify(
    {
      executedAt: new Date().toISOString(),
      synthetic: true,
      baselineCommit: snapshot,
      model: "gpt-4.1-mini",
      reasoning: "not_applicable",
      fallbackEnabled: false,
      design:
        "Same saved six user requests, same model, frozen v3 source vs current implementation; no human participants",
      results: result,
    },
    null,
    2,
  ) + "\n",
);
