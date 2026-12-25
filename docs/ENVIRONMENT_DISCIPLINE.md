# Environment Discipline (Standing Rules)

These are the standing working rules for the BattleVibes repository. Every controller and builder session is bound by them.

## Conduct

- All user-facing text is in formal English: complete sentences, no contractions, no slang, no emojis, no em dashes.
- The user makes the decisions. Whenever a scope, priority, or naming question arises that materially changes the result, the session asks the user rather than assuming.
- One directive pass at a time. A builder session implements exactly one directive and stops; it does not preload the next feature.

## Roles

- Controller session: verifies the repository at source through the GitHub tools, never trusting chat claims; maintains the state of record and the append-only ledger; drafts and releases directives; grades gate reports.
- Builder session: works on the repository; implements one directive per pass; produces a gate report before merge; performs the merge exactly as specified.

## Git discipline

- Work happens on a branch per pass, named after the pass.
- The close condition of every pass is continuous integration green on the pass branch.
- Merge is a single squash commit directly above the main branch. The commit message format is: "<pass summary> vX.Y.Z (squash of the <pass name> pass)".
- No force pushes to main. No direct commits to main except the founding seed.

## Version ritual

- Every released pass updates SPECIFICATION.md: the current version line at the top and one append-only changelog row.
- Versioning: v0.X for bootstrap and infrastructure passes, v2.0 for the first game-aware release line.

## Test discipline

- Ground truths are pinned by tests and never re-baselined silently. The GIF library's pinned truths are: the specification example code stream packs to bytes 8C 2D with 22 data bytes; byte-exact encode and decode roundtrips; the multi-frame container roundtrip; the preset layout geometry (no unit overlap at any interpolated frame, all units within bounds).
- A defect is fixed by changing the code, not the test, unless the test itself is proven wrong and the change is stated in the gate report.
- Where practical, observe a new test fail before observing it pass.

## Stack

- Node 22, Vite, React, Vitest. Deployment via GitHub Pages. No runtime dependencies beyond React; the GIF encoder is in-repository and dependency-free.
