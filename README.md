# chanmeng-repo-context-cleanup — a Claude Code skill for cleaning up projects for AI agents

An agent skill for **periodic cleanup of software projects so AI coding agents waste no context.**

Over months, a repo that agents work in fills up with text: oversized `AGENTS.md` / `CLAUDE.md` files,
rules that restate the code, finished plans, handoffs nobody reads, changelog narrative in docs, dates
and PR numbers in comments, logs pasted into file headers, a bloated agent memory, stale worktrees and
branches. Every byte an agent loads is paid on every task, and stale text is worse than none, because
the agent believes it.

This skill runs a structured cleanup across one or many projects:

1. **Measure** tracked text per area from git, and write a baseline table.
2. **Audit** in parallel, read-only. Every passage is classified as *restates code* (delete),
   *enforceable* (turn into a test, then delete), *judgment* (keep, concise), *history* (archive),
   *misplaced* (move with a pointer), *duplicate* (one source) or *litter* (delete after checking).
3. **Decide** once with you: only the calls that are yours (whether the agent may merge, deleting your
   own records, raising caps, public or paid actions). By default the agent opens PRs and you merge.
4. **Execute** card by card, with isolated worktrees, one PR per card, risk-tiered review, and
   one-at-a-time merges where a merge deploys.
5. **Guard** every cleanup: size caps, a hygiene test against dates, PR numbers and local paths in
   agent text, comment-history ratchets, archive rules, and doc-vs-code count tests. Without guards a
   cleanup grows back: one real cleanup regrew 55% in eleven days before guards were added.
6. **Compress** the agent's memory index, archiving rather than deleting, and clean local litter
   safely (junctions, unpushed work, shared checkouts).
7. **Record** before/after, the guards added and leftover cards, then hand you the list of scratch
   files to delete, archive or keep.

Distilled from a real multi-repo cleanup. In that run, a plans folder went from 2.1 MB to 1.4 MB,
hand-written agent instruction text from 299 KB to 202 KB, and a test-file header from 179 KB to
7 KB, each with a guard that keeps it there.

## Install

**Claude Code (plugin):**

```
/plugin marketplace add ChanMeng666/chanmeng-repo-context-cleanup
/plugin install chanmeng-repo-context-cleanup@chanmeng-repo-context-cleanup
```

**Claude Code (plain skill):** copy `skills/chanmeng-repo-context-cleanup/` into `~/.claude/skills/` (all
projects) or `<project>/.claude/skills/` (one project).

**Other agents** (Codex, Cursor, Gemini CLI, …): the skill is plain Markdown plus three small scripts.
Point your agent at `skills/chanmeng-repo-context-cleanup/SKILL.md`, or copy the folder to wherever your agent
loads skills from.

## Use

Ask your agent, for example:

- "Clean up this repo so agents waste less context."
- "Run a cleanup across the projects in `~/code`: docs, agent instructions, plans, memory, local litter."
- "Our AGENTS.md and rules have grown again. Audit them and add guards so they stay small."

The agent measures and audits first, then shows you a plan of cards and asks only the questions that are
yours to answer before it changes anything.

## What's inside

```
skills/chanmeng-repo-context-cleanup/
  SKILL.md                 the workflow (phases 1–7) and the hard safety rules
  references/
    audit.md               audit areas, auditor brief, what to look for, how to measure
    guards.md              guard catalogue and the pitfalls each one hit in practice
    execution.md           coordinator/executor protocol, review tiers, merge and deploy order
    memory.md              agent memory index compression
    safety.md              rules before deleting anything (links, unpushed work, shared checkouts, public repos)
  scripts/
    inventory.sh           bytes per area, agent text, largest files, measured from git objects
    history-scan.mjs       finds local drive paths, PR numbers, dates and over-cap files (CI-ready, exit 1)
    stale-local.sh         read-only report of worktrees, merged and unmerged local branches
  templates/
    plan.md  executor-brief.md  record.md
```

The scripts need `git`, `bash` and Node 18+. They only read; `stale-local.sh --fetch` also updates
remote-tracking refs. `history-scan.mjs` is a heuristic: review its hits before pinning a baseline.

```bash
bash skills/chanmeng-repo-context-cleanup/scripts/inventory.sh path/to/repo
node skills/chanmeng-repo-context-cleanup/scripts/history-scan.mjs AGENTS.md .claude/rules docs/agents
node skills/chanmeng-repo-context-cleanup/scripts/history-scan.mjs --comments src
bash skills/chanmeng-repo-context-cleanup/scripts/stale-local.sh path/to/repo [--fetch]
```

## Principles

- Unstructured text is a liability. Make things obvious in code; turn rules into tests; keep only judgment.
- Every cleanup ships with a guard, proven red on the old content.
- Move before delete; owner decisions move verbatim; never delete unpushed work.
- The project's own local checks only; CI is the merge evidence.
- Fix the text, never loosen a guard to pass.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md); changes are listed in [CHANGELOG.md](CHANGELOG.md). Run
`node scripts/validate.mjs` before a pull request.

## License

MIT
