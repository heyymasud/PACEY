// Hook PostToolUse Claude Code (arsitektur § 3.5): lint file .ts/.tsx yang baru ditulis; exit 2 → keluaran diumpankan ke AI.
import { spawnSync } from "node:child_process";
import { relative } from "node:path";

let input = "";
for await (const chunk of process.stdin) input += chunk;
const file = JSON.parse(input).tool_input?.file_path ?? "";
const rel = relative(process.cwd(), file).replaceAll("\\", "/");

if (/\.(ts|tsx)$/.test(rel) && !rel.startsWith("..") && !rel.startsWith("node_modules/")) {
  const run = (cmd) => spawnSync(cmd, { shell: true, encoding: "utf8" });
  const checks = [run(`npx eslint --no-warn-ignored --max-warnings 0 "${rel}"`)];
  if (rel.startsWith("src/")) checks.push(run("npx steiger ./src"));
  const failed = checks.filter((r) => r.status !== 0);
  if (failed.length > 0) {
    process.stderr.write(failed.map((r) => r.stdout + r.stderr).join("\n"));
    process.exit(2);
  }
}
