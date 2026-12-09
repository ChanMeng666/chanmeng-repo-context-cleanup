# Guards

A cleanup without a guard is temporary. Each card names the guard that fails when its cleanup regresses,
and the executor proves the guard is red on the old content (or a planted violation) before it lands.

## Catalogue

| Guard | Stops | Shape |
|---|---|---|
| Size cap per file | Agent docs regrowing | Test reads each listed file, fails above N bytes. Measure LF-normalised text (strip `\r`), not raw bytes. |
| Total cap for the root instruction set | Root file creep | One number for root file + always-loaded rules, checked in CI. |
| Agent-text hygiene | History and machine-specific text in agent docs | Test fails on local drive paths, PR/issue numbers, dated lines in the listed files. |
| Comment-history ratchet | Dates / PR numbers / private citations in source comments | Count matches; fail only if a count rises above its baseline (`<=`), lower the baseline when you clean. |
| Archive rule | Finished items piling up in backlog/plans | Test: a done item older than the window must live in the archive file. |
| Plan index | Orphan or dead plans | Test: every plan folder has a row in the index, every row resolves, finished plans are marked archived/moved. |
| Search-ignore sync | Generated text polluting search | Test: every generated artefact is matched by the ignore file, every ignore line matches something, and nothing hand-written is hidden. |
| Doc-vs-code counts | Hand-written numbers going stale | Test extracts the sentence (whitespace-collapsed) and compares the number with the code's count. |
| Generated docs | Tables that must equal code | Move the table into a generator; a drift check (`regenerate && git diff --exit-code`) in CI. |
| Data file as source | Prose tables restating config | Put the table in JSON/TS that the code or test reads; the doc points at it. |
| Lint rule | A code pattern the prose forbade | Replace the prose rule with a lint rule and delete the prose. |
| CI warning | Soft signals you do not want to block on | Annotate instead of failing, e.g. history words in changed comments. |

## Pitfalls seen in practice

- **Equality ratchets break merge trains.** If the ratchet fails when a count *falls* without the
  baseline being lowered, two PRs that each delete a different comment both set the baseline to N-1,
  merge cleanly, and the combined tree counts N-2: red. Use `count <= baseline`.
- **A new test can change which tests the local gate picks.** Some projects select "nearest tests" or
  budget tree-scanning tests by file count. A test that lists directories may be classified as a
  scanner and push a required test out of the local selection. Check how the project selects tests and
  simulate the selection before and after.
- **Regex false positives.** `#\d{3,}` matches hex colours (`#000`, `#111827`); `//` inside `https://`
  is not a comment start; ISO dates appear in legitimate examples. Test the patterns against the whole
  current tree and list every hit before you pin a baseline.
- **Regex false negatives.** Drive paths come as `D:\`, `D:/` and `d:\`; PR references as `#1234`,
  `PR 1234`, `pull/1234`; private citations as the repo name *or* as bare filenames that only exist in
  the private repo. Check the private repo's file list for the bare names.
- **Shipped strings are not comments.** A citation inside a string that the program outputs changes
  output bytes when edited. Treat it as a code change with its own tests, or leave it and card it.
- **Registering a hand-edited file as generated** can make a "do not edit generated files" hook refuse
  every legitimate edit. Check what the hook reads before registering.
- **Guards over working-copy bytes** fail only on Windows checkouts with CRLF. Normalise.
- **Do not loosen a guard to land a change.** Fix the text. If the cap itself is wrong, that is the
  owner's decision, recorded with its reason.

## Proof a guard works

In the PR body: the guard's output on the old content (red, naming the offending file and line), on a
planted violation (red), and on the new content (green). Without the red, the guard may be decoration.
