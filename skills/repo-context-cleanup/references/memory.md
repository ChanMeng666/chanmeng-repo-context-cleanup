# Agent memory compression

Many agents keep a persistent memory: an index file loaded into every session plus one file per memory
(Claude Code: `~/.claude/projects/<project>/memory/MEMORY.md`; others vary). The index is an every-task
cost, often with a hard load cap.

## Procedure

1. **Back up first.** Copy the current index to `archive/MEMORY-index-<date>.md`.
2. **Classify each entry.**
   - Keep: standing owner rules, feedback on how to work, owner-only decisions, live programmes,
     references still used.
   - Archive (move the file into `archive/`, drop the index line): shipped releases, closed
     programmes, used-up one-off delegations, superseded rulings, dated status snapshots.
   - Fix: entries whose pointer moved (a doc section moved to another repo, a newer handoff exists).
3. **Re-read before writing.** Check each memory that names a file, flag or section still exists; fix or
   archive the ones that don't.
4. **Shorten hooks.** One line per entry, at most ~150 characters, saying when it matters.
5. **Never delete** a memory file; archive it. Never put memory content in the index.
6. **Touch no git repo** while doing this; memory lives outside the repos.
7. Re-measure the index size and report before/after.

## Also

- Conversation transcripts of long-deleted worktrees cost no context; deleting them is irreversible.
  Ask before removing them.
- At the end of a cleanup programme, record it as done with a pointer to its record, so the next
  session does not try to resume it.
