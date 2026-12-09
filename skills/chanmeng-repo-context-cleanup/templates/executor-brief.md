# Executor brief: card <Id>

**Repo / base:** <repo>, branch from latest `origin/<default>` (`git fetch && git checkout -b <branch> origin/<default>`).
Your worktree may start elsewhere; re-point it first.

**Card (verbatim):** <copy the card row>

**In scope:** <files>. **Out of scope:** everything else; anything you find outside scope goes in your
report, not your diff.

**Must stay verbatim:** <owner quotes, legal text, ids other files cite>.

**Moves:** text leaving this repo goes to <private repo/path> first (its PR merged or open), then the
pointer here is plain text, no local paths or private links.

**Guard:** <guard>. Prove it: red on the old content or a planted violation (paste output), green on
the new.

**Local checks allowed:** <exact commands>. Nothing else locally; CI runs the rest.

**Rules:** new commits only (no force-push, no rebase of pushed work, no stash); never touch the main
checkout; write your state to <state file> before any wait.

**Done means:** PR open titled <format>, body with what moved where, measured before/after bytes, guard
proof, and the check output. Report PR URL, full head SHA, risk tier, DoD evidence. Do not merge.
