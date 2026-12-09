# Execution

## Roles

- **Coordinator** (the main session): owns the plan, writes briefs, reviews diffs, decides, merges, and
  keeps the user informed. It does not do the edits for cards it delegated, and it never works in a
  checkout someone else may be using.
- **Executors**: one card (or a tight group on the same files) each, in an isolated worktree, branch
  from the latest default branch. They follow the brief, prove the card with the local gate and the
  guard's planted-violation proof, push, open the PR, and report.
- **Reviewers**: fresh context, read-only, given the diff and the card, not the coordinator's opinion.
  They return findings with file:line and a verdict (merge / merge-after-fixes / block) for a named
  commit.

## Scheduling

- Cards that touch the same file run serially; the rest in parallel, as many as the machine holds.
- Cards in other repos in scope run alongside, unless one waits for another's move.
- A card that moves text out of a public repo into a private one lands the private side first, so the
  pointer never dangles.

## Brief

Use `templates/executor-brief.md`. It must state: the repo and base branch, the card verbatim, files in
scope (and out of scope), the allowed local checks (only those), the guard and its proof, the commit
and PR format, what must stay verbatim, and the state-file path. Executors that wait (for CI, for
another PR) write their state file first; long waits lose context.

## Review and merge

- Tier each PR by what it touches (agent permissions, CI, merge machinery and hard rules are high; docs
  low). Low merges on green CI. Medium/high: one fresh review, fixes in new commits, then a second
  review only if the first found a blocker. Max two rounds; the rest becomes cards.
- Pin what was reviewed: approve a full commit SHA; if the branch moves (sync with main, a merge
  train), re-check the delta between the reviewed SHA and the new head.
- A clean merge is not proof: when one PR moved a function and another edited it, diff the moved body.
- Merge only with the authority the user granted. Where pushing the default branch deploys: merge one PR at a time, wait for the deploy, verify the
  live site (status code, a known string), then merge the next.
- Scope creep is a finding: a docs card that deletes example assets or changes code gets sent back.

## Coordinator hygiene

- Don't idle on CI: pin, then start the next item.
- Verify executor claims with raw git (`git diff --stat`, `git show`), not their summary.
- Keep the user informed in short updates: what merged, what is in flight, what needs them.
