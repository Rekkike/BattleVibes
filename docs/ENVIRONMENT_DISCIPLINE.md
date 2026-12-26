# Environment Discipline (Standing Rules)

These are the standing working rules for the BattleVibes repository. Every controller and builder session is bound by them. Amended 2026-12-25 by user decision: batch directive release and controller document commits. Amended 2026-12-26 by user decision: the checkpoint discipline, added after a builder session died and lost its work. Amended 2026-12-26 by user decision: the purpose of the application stated, showcasing the maneuvers, as the standing priority of every pass. Amended 2026-12-26 by user decision: showcase amplification, the deliberate overstatement of a maneuver authorized wherever it makes the tactic clearer. Amended 2026-12-26 by user decision: the flow of battle stated, deployment through the opening, the stroke, and the victory, as the shape of every doctrine.

## Purpose

- The purpose of the whole application (added 2026-12-26 by user decision): showcasing the maneuvers. Everything else in the application, the unit blocks, their movements, the rosters, the anchor battles, the maps, the contracts, the suites, and the passes that build them, is a tool in service of that purpose, never the deliverable itself.
- Every pass is graded against the showcase first: a change is correct when the rendered animation shows the tactic so that a viewer can understand and copy it; the metrics and the suites exist as evidence of the showcase, not as a substitute for it.
- Wherever the letter of a rule and the clarity of the tactic as rendered conflict, the showcase wins, within the frozen ground truths and the stop conditions. A rule whose letter defeats the showcase is amended; the showcase is not.
- Showcase amplification (added 2026-12-26 by user decision): a maneuver may be drawn larger than strict realism demands. Exaggerated sweeps, longer and bolder charge strokes, and unambiguous landings are correct wherever the overstatement makes the purpose and effect of the tactic clearer to the viewer; strict scale fidelity yields to legibility. A stroke that satisfies a contract's measured gaps while the rendered picture shows the maneuver stalling, sliding sideways inside the enemy formation, or jammed between enemy bodies, fails the showcase no matter what the metrics say.
- The flow of battle (added 2026-12-26 by user decision): a doctrine is shown as the flow of a battle, from the deployment, through the opening in which the enemy's recorded aggression or error creates the opportunity, through the stroke that exploits it, to the victory that concludes it. An animation that ends in a frozen mid-battle stalemate fails the showcase however well its contracts hold, and an enemy that never creates the opportunity the tactic exploits shows the viewer nothing of why the tactic works.

## Conduct

- All user-facing text is in formal English: complete sentences, no contractions, no slang, no emojis, no em dashes.
- The user makes the decisions. Whenever a scope, priority, or naming question arises that materially changes the result, the session asks the user rather than assuming.
- Directives are released one at a time or as an ordered batch. The released list lives in docs/directives/. A builder session implements exactly one directive per merge, grades its own work against the directive's close conditions, merges only on a self-graded PASS, and stops on trouble as defined in the directive list. It does not preload features beyond the released list.

## Roles

- Controller session: verifies the repository at source through the GitHub tools, never trusting chat claims; maintains the state of record and the append-only ledger; drafts and releases directives; grades gate reports; in batch mode, audits every merge afterwards and may issue a stop.
- Builder session: works on the repository; implements the released directives in order, one pass per merge; self-grades against the close conditions and merges only on a self-graded PASS; produces a gate report as the merge pull request; performs the merge exactly as specified; stops on trouble.

## Git discipline

- Work happens on a branch per pass, named after the pass.
- Checkpoint discipline (added 2026-12-26 by user decision): during a pass, the builder pushes work-in-progress commits to the pass branch at every meaningful milestone: immediately after the branch is created and the base verified, after each doctrine, component, or suite is authored and passing, and before any long or risky step. Checkpoint commit messages carry a WIP marker (for example, "WIP checkpoint: Gaugamela and Cannae rosters authored"). Intermediate WIP commits may have red checks; only the final branch state must be green. If a session dies, the next session resumes from the latest checkpoint on the pass branch, re-verifies the base commit and the frozen ground truths before continuing, and re-runs the full suite before grading. The merge discipline is unchanged: one squash commit onto main per pass, so checkpoints never alter main's history.
- The close condition of every pass is continuous integration green on the pass branch.
- Merge is a single squash commit directly above the main branch. The commit message format is: "<pass summary> vX.Y.Z (squash of the <pass name> pass)".
- No force pushes to main. Direct commits to main are allowed only for the founding seed and for controller process documents (the directive list under docs/directives/ and amendments to this file); every such commit is recorded in the worksuite ledger.

## Version ritual

- Every released pass updates SPECIFICATION.md: the current version line at the top and one append-only changelog row.
- Versioning: v0.X for bootstrap and infrastructure passes, v2.0 for the first game-aware release line and v2.X for its successors.

## Test discipline

- Ground truths are pinned by tests and never re-baselined silently. The GIF library's pinned truths are: the specification example code stream packs to bytes 8C 2D with 22 data bytes; byte-exact encode and decode roundtrips; the multi-frame container roundtrip; the preset layout geometry (no unit overlap at any interpolated frame, all units within bounds).
- A defect is fixed by changing the code, not the test, unless the test itself is proven wrong and the change is stated in the gate report.
- Where practical, observe a new test fail before observing it pass.

## Stack

- Node 22, Vite, React, Vitest. Deployment via GitHub Pages. No runtime dependencies beyond React; the GIF encoder is in-repository and dependency-free.
