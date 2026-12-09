#!/usr/bin/env bash
# Byte inventory of a git repo's tracked text, measured from git objects (line-ending neutral).
# Usage: bash inventory.sh [repo-dir] [ref]   (defaults: current dir, HEAD)
# Prints: text bytes per top-level area, agent instruction text, the 25 largest text files,
# and the largest untracked/ignored entries. Read-only.
set -u
repo="${1:-.}"
ref="${2:-HEAD}"
cd "$repo" || { echo "no such directory: $repo" >&2; exit 2; }
git rev-parse --verify -q "$ref^{commit}" >/dev/null || { echo "not a git repo with commit $ref: $repo" >&2; exit 2; }

TEXT_RE='[.](md|mdx|mdc|txt|rst|adoc|ya?ml|json|toml)$|(^|/)[.](cursorrules|windsurfrules|clinerules)$'
# One line per tracked file: "<bytes>\t<path>", unquoted paths (spaces and non-ASCII kept).
files() { git -c core.quotePath=false ls-tree -r -l "$ref" -- "$@" 2>/dev/null | awk -F'\t' '{ split($1, m, " "); if (m[4] ~ /^[0-9]+$/) print m[4] "\t" $2 }'; }
text_files() { files "$@" | awk -F'\t' -v re="$TEXT_RE" '$2 ~ re'; }
fmt() { awk -F'\t' '{ b=$1; u="B "; if (b>=1048576) {b=b/1048576; u="MB"} else if (b>=1024) {b=b/1024; u="KB"}; printf "%8.1f %s  %s\n", b, u, $2 }'; }
top() { awk -v n="$1" 'NR<=n'; }   # like head, without SIGPIPE on the writer

echo "== $(basename "$(pwd)") @ $(git rev-parse --short "$ref")"
echo
echo "-- text bytes per top-level area"
text_files . | awk -F'\t' '{ i = index($2, "/"); a = (i ? substr($2, 1, i-1) : "(root files)"); s[a] += $1 } END { for (k in s) print s[k] "\t" k }' \
  | sort -rn | top 20 | fmt

echo
echo "-- agent instruction text (text files only)"
for p in AGENTS.md CLAUDE.md GEMINI.md .cursorrules .windsurfrules .clinerules .github/copilot-instructions.md \
         .github/instructions .claude .cursor .codex .gemini .windsurf .junie docs/agents; do
  n=$(text_files "$p" | awk -F'\t' '{s+=$1} END {print s+0}')
  if [ "$n" -gt 0 ]; then printf '%s\t%s\n' "$n" "$p"; fi
done | sort -rn | fmt
echo "   nested instruction files:"
git -c core.quotePath=false ls-tree -r -l "$ref" 2>/dev/null \
  | awk -F'\t' '$2 ~ /\/(AGENTS|CLAUDE|GEMINI)\.md$/ { split($1, m, " "); print m[4] "\t" $2 }' \
  | sort -rn | fmt | sed 's/^/   /'

echo
echo "-- 25 largest tracked text files"
text_files . | sort -rn | top 25 | fmt

echo
echo "-- untracked and ignored entries (working copy; dependency/build folders skipped)"
git -c core.quotePath=false ls-files --others --ignored --exclude-standard --directory 2>/dev/null \
  | grep -vE '(^|/)(node_modules|\.venv|venv|target|dist|build|\.next)/' > "${TMPDIR:-/tmp}/inv.$$" || true
total=$(wc -l < "${TMPDIR:-/tmp}/inv.$$" | tr -d ' ')
top 30 < "${TMPDIR:-/tmp}/inv.$$" | while IFS= read -r d; do du -sh "$d" 2>/dev/null; done
[ "$total" -gt 30 ] && echo "   … +$((total - 30)) more (git ls-files --others --ignored --exclude-standard --directory)"
rm -f "${TMPDIR:-/tmp}/inv.$$"
echo "   Ignored files can hold secrets or local config (.env*, *.local.*): never treat them as litter."
