# Safety

## Before deleting anything

- **Look at the target.** List it, check `git status`, check for unpushed commits
  (`git log @{u}..`), check whether anything references it (`git grep <path>` in code, tests, CI, site
  config, generators).
- **Uncommitted or unpushed work is never deleted.** Preserve it first, without leaking anything:
  - Commit only tracked changes and untracked files you have read and judged safe; never commit
    ignored files. Run a secret scanner (e.g. `gitleaks detect --no-git --source <dir>`) on what you
    are about to commit.
  - In a private repo, push it to a clearly named branch (e.g. `rescue/<topic>`) and report the name.
  - In a public repo, do not push it: save it locally (`git bundle create <file> <branch>`, or
    `git diff > <file>.patch` in the scratch folder) and ask the user.
- **Ignored files are never litter.** `.env*`, `*.local.*`, credentials, keys and local settings stay
  untouched, even when an inventory lists them. Deleting them breaks the user's setup; committing them
  leaks them.
- **A branch whose remote has extra commits** is not "merged". Delete only the local branch, and only if
  every local commit is an ancestor of the default branch. Ancestry is the only automatic test:
  squash-merged branches fail it, so confirm those with the host's PR state or ask the user.
- **Moving beats deleting.** Finished plans, logs and records go to an archive (a private repo, an
  `archive/` folder) with a one-line pointer left behind. Owner rulings move verbatim.

## Links and worktrees

- Worktrees often hold a `node_modules` (or similar) junction/symlink into the main checkout. A
  recursive delete follows it and destroys the main checkout's dependencies. Find and unlink links
  first, then delete:
  - Windows: `Get-ChildItem <wt> -Recurse -Force -Depth 3 | ? { $_.Attributes -band 'ReparsePoint' }`,
    then `[System.IO.Directory]::Delete(<link>, $false)` (non-recursive) for each.
  - Unix: `find <wt> -maxdepth 3 -type l`, then `rm <link>` (no `-r`).
- Then `git worktree remove <wt>` and `git worktree prune`.

## Git locks

A read-only command such as `git status` still writes `.git/index.lock` to refresh the index. If it
hangs or is killed (a tool timeout), the lock stays and every later git operation in that checkout
fails ("Unable to create index.lock: File exists"), including the user's GUI client.

- Run agent git commands with `GIT_OPTIONAL_LOCKS=0` (set it once in the agent's environment), so
  read-only commands never take the lock.
- Never run `git status --ignored` or `ls-files --others --ignored` over a tree that may contain
  orphaned worktree folders: a `node_modules` link back to the repo root makes git walk in circles.
  Clean orphaned worktree folders (folders under the worktrees directory that `git worktree list`
  does not show) as part of the cleanup, links first.
- Recovering a stale lock: confirm no git process is running for that repo, check the lock is empty
  and older than any running git process, stop only the hung process you started, then delete the lock.

## Shared checkouts

- Another agent session may be using the main checkout. Never `pull`, `checkout`, `reset` or `stash`
  there. Work in your own worktree branched from `origin/<default>`.
- Never `git stash` at all in automated work; it is easy to lose.

## Public repos

- No local paths, no private-repo links (plain names only), no internal URLs, no secrets, in anything
  you write or move. A citation to a private file is not a usable reference for a public reader; rewrite
  it as plain text.
- Before publishing anything, grep it for the user's name, email, drive paths and private repo names.

## Checks

- Run only the project's allowed local checks; heavy suites are CI's. CI green is the merge evidence.
- If a guard or hook blocks you, it is usually right. Find the safe way it names; do not bypass it.

## Scratch files

- Keep intermediate files in one dated scratch folder per task. At the end, list them and ask the user:
  delete, archive or keep.
