---
name: chanmeng-repo-context-cleanup
description: Periodic cleanup of a software project (or several) so AI coding agents waste no context. Finds redundant, duplicated, outdated or misplaced docs, oversized agent instruction files (AGENTS.md, CLAUDE.md, rules, commands, skills), finished plans, history-laden comments, bloated agent memory and local litter; then slims, moves, archives and deletes them, and pairs every cleanup with a test or CI guard so the text cannot grow back. Use when the user asks to clean up, slim down, declutter, reorganise or "make AI-friendly" a repo, its docs or its agent instructions, or to run a periodic cleanup across their projects.
---

# Repo context cleanup

Goal: every folder is lean, its structure obvious, and an agent that opens it reads only what is true,
current and not derivable from the code. Text an agent loads is a cost paid on every task; stale text is
worse, because the agent believes it.

The one rule that makes this stick: **every cleanup ships with a guard.** Without one the text grows back
(a real cleanup without guards regrew 55% in eleven days). A guard is a test, lint rule, size cap or CI
check that fails when the cleaned thing regresses.

## Phases

Run them in order. Phases 1–2 are read-only. Ask the user once, after phase 2, then execute.

### 1. Inventory and measure (read-only)

1. List the projects in scope and, for each: default branch, whether pushing it deploys, whether it is
   public, who else may be working in it (other agent sessions, other worktrees), and its local gate
   (the cheap check the project allows before push).
2. Run `bash scripts/inventory.sh <repo>` in each repo. It measures tracked bytes per area (from git, so
   line endings do not skew it) and lists the largest text files.
3. Record a **baseline table**: one row per area that matters (plans folder, agent instruction text,
   the files every task must read, the largest doc, agent memory index…), with bytes now and a target.
   Re-measure the same rows at the end; the before/after table is the report.
4. If the user has a previous cleanup record, compare: what regrew since, and why no guard caught it.

### 2. Audit and classify (read-only, parallel)

Split the audit into independent areas and run one read-only auditor per area in parallel (see
`references/audit.md` for the areas, the brief template and what each auditor must return). Each auditor
writes a findings file; every finding quotes its source (file:line and the text). Never report a finding
you did not observe.

Classify every piece of text into exactly one class:

| Class | Test | Action |
|---|---|---|
| Restates code | The code, its types, `--help` or a test already says it | Agent-loaded text: delete, point at the code. Human docs (README, docs site): keep, but generate it or test it against the code |
| Enforceable | It is a rule a machine could check | Turn it into a test/lint/hook, then delete the prose |
| Judgment | A decision, a why, a trap the code cannot show | Keep, concise, in the one right place |
| History | Dates, PR numbers, "we used to", changelog-like narrative | Move to an archive or the git log; delete from live text |
| Misplaced | True and needed, but in the wrong place or audience | Move it, leave a one-line pointer |
| Duplicate | Said in two places | Keep one source, link to it from the other |
| Litter | Not part of the project (crash logs, old build zips, stale worktrees, merged branches) | Delete after checking it holds nothing unique |

Then write the **plan** (`templates/plan.md`): one card per change, each with files, action, guard,
definition of done (measurable), risk tier, and which cards touch the same files (those run serially).

### 3. Decide with the user (one round)

Present the plan as cards. The user decides only what is theirs:

- **Merge authority**: may you push branches, open PRs and merge them (and on which repos, especially
  where a merge deploys)? Default if unanswered: you open PRs, the user merges.
- Deleting or moving anything they wrote by hand as a record of their own decisions.
- Raising a budget or cap; changing a project's hard rules.
- Anything public-facing or paid (e.g. an evaluation run).

Recommend an option for each. Everything else, decide yourself and proceed. Record the decisions in the
plan file and, if the agent has persistent memory, there; never by adding to the instruction files you
are trying to shrink.

### 4. Execute

**Small or solo repo, or an agent without subagents/worktrees:** one branch, cards in order, one PR (or
one commit per card if the repo has no PR workflow), the user merges. Without CI, run the project's own
tests before asking for the merge and say which ones ran.

Otherwise see `references/execution.md`. In short:

- One branch and one PR per card (or per tight group of cards on the same files). Cards that touch
  the same file run one after another, never in parallel.
- Parallel executors in isolated worktrees, each with a written brief (`templates/executor-brief.md`)
  and a state file it updates before any long wait.
- Each executor proves its card with the project's local gate only, plus a **planted-violation proof**
  for every new guard: show the guard fails on the old content (or a planted violation) and passes on
  the new.
- Review by risk: low-risk docs merge on green CI; medium/high get one fresh independent review, at
  most two rounds; whatever a review leaves becomes a new card, not a third round.
- Merge only with the authority granted in phase 3. Merge one at a time where a merge deploys, and
  verify the deploy is live before the next.

### 5. Guards

Pick from `references/guards.md`. Every cleanup card names its guard. Typical ones: size caps per agent
file, a hygiene test that rejects drive paths / PR numbers / dates in agent text, a ratchet that lets
history-in-comments counts only go down, an archive rule for backlogs and plans, a test that keeps the
search-ignore file in sync with generated files, tests that hold hand-written counts in docs to the code.

### 6. Agent memory and local machine

- Compress the agent's persistent memory index (`references/memory.md`): archive, don't delete.
- Clean local litter and stale worktrees/branches (`references/safety.md` first: junctions/symlinks,
  unpushed work, shared checkouts).

### 7. Close

1. Re-measure the baseline table.
2. Write the implementation record (`templates/record.md`: before/after, PR list, guards added,
   deviations, leftover cards). Put it in the project's private planning space if it has one (a private
   repo, an internal wiki); otherwise in the scratch folder, and ask the user where it should live. Not
   in a public repo's agent docs.
3. Update agent memory: mark the programme done, point at the record.
4. List every scratch file you created and ask the user: delete, archive or keep. Never leave them.

## Hard safety rules

Read `references/safety.md` before deleting anything. The short version:

- Move before delete. Text a human wrote as a record of their decisions is moved (with a pointer),
  never deleted, and quoted owner rulings stay verbatim.
- Never delete unpushed or uncommitted work; preserve it first without committing ignored files or
  secrets, and never push rescued work to a public remote (`references/safety.md`).
- Ignored files (`.env*`, `*.local.*`, credentials) are never litter.
- Unlink junctions/symlinks before any recursive delete (a worktree's `node_modules` link points into
  the main checkout).
- Never move, pull, check out or stash in a checkout another session may be using; work in your own
  worktree.
- A public repo gets no local paths, no private-repo links and no secrets in anything you move or write.
- Run only the project's allowed local checks; CI is the merge evidence.
- Do not loosen a guard to make a change pass; fix the text. Raising a cap is the owner's call.

## Files in this skill

- `references/audit.md` — audit areas, auditor brief, finding format, what to look for
- `references/guards.md` — guard catalogue with pitfalls
- `references/execution.md` — coordinator/executor protocol, review and merge
- `references/memory.md` — agent memory index compression
- `references/safety.md` — deletion and repo-safety rules
- `bash scripts/inventory.sh [repo]` — byte inventory per area from git
- `node scripts/history-scan.mjs [--comments] <paths>` — local paths, PR numbers, dates, over-cap files
- `bash scripts/stale-local.sh [repo] [--fetch]` — worktrees, merged and unmerged local branches

All three are read-only (`--fetch` updates remote-tracking refs). The scanner is a heuristic; review
its hits before pinning a baseline.
- `templates/plan.md`, `templates/executor-brief.md`, `templates/record.md`
