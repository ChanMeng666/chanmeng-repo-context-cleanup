#!/usr/bin/env node
// Structural checks for the chanmeng-repo-context-cleanup skill. Zero dependencies (Node 18+).
// - SKILL.md has YAML frontmatter whose `name` matches the folder and a `description` (<= 1024 chars)
// - SKILL.md stays under 500 lines (progressive disclosure)
// - every references/, scripts/ and templates/ file SKILL.md names exists, and every file on disk is named
// - the scripts parse (node --check for .mjs, bash -n for .sh when bash is available)
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const NAME = "chanmeng-repo-context-cleanup";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const skillDir = join(root, "skills", NAME);
const errors = [];
const fail = (msg) => errors.push(msg);

const skill = readFileSync(join(skillDir, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
const fm = skill.match(/^---\n([\s\S]*?)\n---\n/);
if (!fm) fail("SKILL.md: missing YAML frontmatter");
else {
  const name = fm[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  if (name !== NAME) fail(`SKILL.md: name should be "${NAME}", got "${name}"`);
  const desc = fm[1].match(/^description:\s*(.+)$/m)?.[1]?.trim();
  if (!desc) fail("SKILL.md: missing description");
  else if (desc.length > 1024) fail(`SKILL.md: description is ${desc.length} chars (max 1024)`);
}
const lines = skill.split("\n").length;
if (lines > 500) fail(`SKILL.md: ${lines} lines (keep under 500)`);

for (const sub of ["references", "scripts", "templates"]) {
  const onDisk = readdirSync(join(skillDir, sub));
  const named = new Set([...skill.matchAll(new RegExp(`${sub}/([\\w.-]+\\.\\w+)`, "g"))].map((m) => m[1]));
  // the files list may name templates together: `templates/plan.md`, `templates/executor-brief.md`
  for (const f of named) if (!onDisk.includes(f)) fail(`SKILL.md names ${sub}/${f}, which does not exist`);
  for (const f of onDisk) if (!named.has(f)) fail(`${sub}/${f} is never named in SKILL.md (orphan)`);
}

for (const f of readdirSync(join(skillDir, "scripts"))) {
  const p = join(skillDir, "scripts", f);
  try {
    if (f.endsWith(".mjs")) execFileSync(process.execPath, ["--check", p], { stdio: "pipe" });
    if (f.endsWith(".sh") && hasBash()) execFileSync("bash", ["-n", p], { stdio: "pipe" });
  } catch (e) {
    fail(`scripts/${f}: does not parse: ${String(e.stderr || e.message).trim()}`);
  }
}

function hasBash() {
  try {
    execFileSync("bash", ["-c", "true"], { stdio: "pipe" });
    return true;
  } catch {
    return false;
  }
}

for (const f of [".claude-plugin/plugin.json", ".claude-plugin/marketplace.json"]) {
  if (!existsSync(join(root, f))) fail(`${f} is missing`);
  else {
    const j = JSON.parse(readFileSync(join(root, f), "utf8"));
    if (j.name !== NAME) fail(`${f}: name should be "${NAME}", got "${j.name}"`);
  }
}

if (errors.length) {
  console.error(errors.map((e) => `- ${e}`).join("\n"));
  process.exit(1);
}
console.log(`${NAME}: skill structure OK`);
