#!/usr/bin/env bash
# Read-only report of local litter in a git repo: worktrees (dirty state, commits not on the default
# branch, links inside), local branches already merged into the default branch, and the rest.
# Usage: bash stale-local.sh [repo-dir] [--fetch]
#   --fetch  first run `git fetch --prune origin` (updates remote-tracking refs; needs network).
# Deletes nothing. Ancestry is the only "merged" test: squash-merged branches show as NOT merged;
# check those with your host's PR state (e.g. `gh pr list --head <branch> --state merged`) or ask.
set -u
repo=.
fetch=0
for a in "$@"; do case "$a" in --fetch) fetch=1;; *) repo="$a";; esac; done
cd "$repo" || { echo "no such directory: $repo" >&2; exit 2; }
git rev-parse --git-dir >/dev/null 2>&1 || { echo "not a git repo: $repo" >&2; exit 2; }
if [ "$fetch" = 1 ]; then GIT_TERMINAL_PROMPT=0 git fetch -q --prune origin || echo "(fetch failed; using local refs)"; fi

def=""
for c in "$(git symbolic-ref -q --short refs/remotes/origin/HEAD 2>/dev/null)" origin/main origin/master main master; do
  if [ -n "$c" ] && git rev-parse --verify -q "$c^{commit}" >/dev/null; then def="$c"; break; fi
done
[ -n "$def" ] || { echo "cannot find a default branch (origin/HEAD, main, master)" >&2; exit 2; }
echo "default branch used: $def"
echo

top=$(git rev-parse --show-toplevel)
echo "== worktrees"
git worktree list --porcelain | sed -n 's/^worktree //p' | while IFS= read -r wt; do
  [ "$wt" = "$top" ] && continue
  dirty=$(git -C "$wt" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  br=$(git -C "$wt" rev-parse --abbrev-ref HEAD 2>/dev/null)
  ahead=$(git -C "$wt" rev-list --count "$def"..HEAD 2>/dev/null || echo "?")
  links=$(find "$wt" -maxdepth 3 -type l 2>/dev/null | wc -l | tr -d ' ')
  echo "$wt  branch=$br  dirty=$dirty  commits-not-on-default=$ahead  symlinks=$links"
done
echo "   (Windows junctions are not found by 'find -type l'; check ReparsePoint in PowerShell before deleting.)"

inuse=$(git worktree list --porcelain | sed -n 's#^branch refs/heads/##p')
deftip=$(git rev-parse "$def")
echo
echo "== local branches merged into $def (candidates to delete locally)"
echo "   skipped: branches checked out in a worktree, and branches with no commits of their own"
git for-each-ref refs/heads --format='%(refname:short)' | while IFS= read -r b; do
  case "$b" in main|master|develop) continue;; esac
  printf '%s\n' "$inuse" | grep -qxF "$b" && continue
  git merge-base --is-ancestor "$b" "$def" 2>/dev/null || continue
  [ "$(git rev-parse "$b")" = "$deftip" ] && continue
  echo "$b"
done

echo
echo "== local branches NOT merged by ancestry (inspect before touching)"
git for-each-ref refs/heads --format='%(refname:short)|%(upstream:short)|%(upstream:track)' | while IFS='|' read -r b up track; do
  git merge-base --is-ancestor "$b" "$def" 2>/dev/null && continue
  echo "$b  upstream=${up:-none} ${track}"
done
