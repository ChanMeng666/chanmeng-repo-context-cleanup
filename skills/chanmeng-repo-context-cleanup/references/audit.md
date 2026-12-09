# Audit

Read-only. The output is findings files and a plan, never edits.

## Areas (one auditor each, in parallel)

Split by area so auditors never overlap. A typical split for one project:

1. **Agent instruction text**: root `AGENTS.md` / `CLAUDE.md` / `GEMINI.md` /
   `.github/copilot-instructions.md`, nested ones in subfolders, `.claude/` (rules, commands, agents,
   skills), `.cursor/rules`, `docs/agents/` or wherever the project keeps agent docs.
2. **Plans and backlog**: `docs/plans/`, roadmaps, handoffs, TODO/backlog files, ADRs.
3. **Docs and layout**: `docs/`, READMEs at every level, root files, generated docs, the search-ignore
   file (`.ignore`, `.rgignore`), what ships to a docs site.
4. **Code comments**: history in comments (dates, PR numbers, "was X before"), citations to private or
   deleted files, very long header comments that are really logs.
5. **Local machine**: untracked files, ignored-but-large folders, crash logs, old build artefacts,
   worktrees, merged branches, agent memory.

For several projects, one auditor per project per area is fine; cap concurrency to what the machine can
hold.

## Auditor brief (fill in)

```
Read-only audit of <repo> area <area>. Do not edit, stage, or run test suites; write only
<findings path>. Measure bytes from git (`git ls-tree -r -l HEAD -- <path>` or
`git cat-file -s HEAD:<file>`), not the working copy.

For every file in the area: size, who reads it (an agent on every task? a generator? a test? a site?
nobody?), and each passage's class: restates-code / enforceable / judgment / history / misplaced /
duplicate / litter. Quote file:line and the passage for every finding; no finding without a quote.

Also report: contradictions between files; rules that are already enforced elsewhere (name the
enforcer); pointers that resolve to nothing; anything that must stay verbatim (owner rulings, legal
text); what would break if the file vanished (grep for its path in code, tests, generators, CI, site
config).

Return: a table of proposed changes (file, class, action, bytes saved, guard that would stop regrowth,
risk), and a list of things you recommend NOT touching, with why.
```

## What to look for

- **Every-task cost.** Files an agent loads on every task (root instruction file, always-on rules,
  memory index, the docs a brief says to read first). These are worth the most per byte saved.
- **Size outliers.** A doc several times larger than its peers is usually a log or a history.
- **Finished work in live folders.** Plans whose cards are all done, benchmarks already reported,
  handoffs superseded by a newer handoff.
- **Changelog creep.** Version numbers, dates, PR numbers, "as of", "now", "new:" in docs that are not
  the changelog. Versions belong to the package registry and tags.
- **Prose that a test enforces anyway.** If a test already fails on the violation, the prose is a
  duplicate; keep at most a pointer to the test.
- **Prose that a test could enforce.** Lists that must match code (counts, tables of commands, lists of
  generated files, selector tables): make the code or a data file the source and test the doc against
  it, or generate the doc.
- **Audience mix-ups.** Contributor guides full of agent procedure; public docs with internal ops;
  agent docs with marketing.
- **Duplicated indexes.** Two files that each list the docs, two "how to run tests" sections.
- **Search noise.** Generated files, lockfiles, changelogs, vendored code that the agent's search tool
  still returns. Fix with the search-ignore file (and a test that keeps it in sync, see guards).
- **Private references in a public repo.** Paths into private repos, local drive paths, internal URLs.

## Measuring

Use `scripts/inventory.sh`. Always measure from git objects so CRLF working copies on Windows do not
inflate numbers. Report bytes, not lines. Keep the exact row definitions so the end-of-round
re-measure is comparable.
