#!/usr/bin/env node
// Scan agent-facing text for history and machine-specific content, and flag files over a size cap.
// Usage: node history-scan.mjs [--cap BYTES] [--comments] <file-or-dir>...
//   default     treat files as prose (agent docs); every line is scanned; size cap applies.
//   --comments  treat files as source; only comment text is scanned (heuristic: `//`, block-comment
//               lines starting with `*` or `/*`, and `#` comments in .py/.sh/.rb/.yaml/.toml/.ps1).
// Exit codes: 0 clean, 1 findings, 2 usage or I/O error. Files named explicitly are always scanned;
// directories are walked for known text extensions, without following symlinks.
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

const args = process.argv.slice(2);
let cap = 20000;
let comments = false;
const roots = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--cap") {
    cap = Number(args[++i]);
    if (!Number.isFinite(cap) || cap <= 0) fail(`--cap needs a positive number, got ${args[i]}`);
  } else if (args[i] === "--comments") comments = true;
  else roots.push(args[i]);
}
if (roots.length === 0) fail("usage: history-scan.mjs [--cap BYTES] [--comments] <file-or-dir>...");

function fail(msg) {
  console.error(msg);
  process.exit(2);
}

const PATTERNS = {
  "local path": /(?<![A-Za-z0-9])[A-Za-z]:[\\/](?![\\/])|(?:^|[\s"'`(=])(?:\/Users|\/home)\/[^/\s]+\/|(?:^|[\s"'`(=])~\/[A-Za-z]/,
  // #123..#999999 not followed by more hex (rules out colours like #111827, #000, #fafafa).
  "PR/issue number": /(?:^|[^&\w])#\d{3,6}(?![0-9A-Fa-f])|\bPR\s?#?\d{2,6}\b|\/pull\/\d+|\bpull\/\d+/,
  "dated line": /\b20\d\d-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?\b/,
};
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "target", ".venv", "venv"]);
const TEXT = /\.(md|mdx|mdc|txt|ya?ml|json|toml|[cm]?[jt]sx?|py|rs|go|rb|java|kt|swift|c|h|cpp|cs|sh|ps1)$/;
const HASH_COMMENT = new Set([".py", ".sh", ".rb", ".yaml", ".yml", ".toml", ".ps1"]);

function* walk(p, explicit) {
  let st;
  try {
    st = lstatSync(p);
  } catch {
    fail(`cannot read ${p}`);
  }
  if (st.isSymbolicLink()) return;
  if (st.isFile()) {
    if (explicit || TEXT.test(p)) yield p;
    return;
  }
  if (!st.isDirectory()) return;
  for (const e of readdirSync(p)) if (!SKIP_DIRS.has(e)) yield* walk(join(p, e), false);
}

function commentText(line, ext) {
  const t = line.trim();
  if (t.startsWith("*") || t.startsWith("/*") || t.startsWith("<!--")) return t;
  if (HASH_COMMENT.has(ext)) {
    const h = /(^|\s)#(?!!)(.*)$/.exec(line);
    if (h) return h[2];
  }
  const block = /\/\*(.*?)(\*\/|$)/.exec(line);
  const slash = /(^|[^:])\/\/(.*)$/.exec(line); // `//` not preceded by `:` (skips https://)
  return [block?.[1], slash?.[2]].filter(Boolean).join(" ");
}

// `#123` and `#123456` are ambiguous (PR number or all-digit hex colour). On a line that talks about
// colour, count only 4/5-digit refs and explicit `PR 123` / `pull/123` forms.
const COLOUR_CONTEXT = /colou?r|fill|stroke|background|border|#[0-9a-fA-F]*[a-fA-F][0-9a-fA-F]*\b/i;
function looksLikeColourOnly(line) {
  if (!COLOUR_CONTEXT.test(line)) return false;
  return !/(?:^|[^&\w])#\d{4,5}(?![0-9A-Fa-f])|\bPR\s?#?\d{2,6}\b|\bpull\/\d+/.test(line);
}

let hits = 0;
for (const root of roots) {
  for (const f of walk(root, true)) {
    let text;
    try {
      text = readFileSync(f, "utf8").replace(/\r\n/g, "\n");
    } catch {
      fail(`cannot read ${f}`);
    }
    const size = Buffer.byteLength(text);
    if (!comments && size > cap) {
      console.log(`${f}: ${size} B (over cap ${cap})`);
      hits++;
    }
    const ext = extname(f).toLowerCase();
    text.split("\n").forEach((line, i) => {
      const scan = comments ? commentText(line, ext) : line;
      if (!scan) return;
      for (const [kind, re] of Object.entries(PATTERNS)) {
        if (kind === "PR/issue number" && looksLikeColourOnly(scan)) continue;
        if (re.test(scan)) {
          console.log(`${f}:${i + 1}: ${kind}: ${line.trim().slice(0, 140)}`);
          hits++;
        }
      }
    });
  }
}
console.log(hits ? `\n${hits} finding(s)` : "clean");
process.exit(hits ? 1 : 0);
