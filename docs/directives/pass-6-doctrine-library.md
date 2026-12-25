# BattleVibes Pass 6 Directive (Doctrine Library, v2.3.0)

Released in the batch of 2026-12-25. Batch execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 6, target version v2.3.0, pass name "Doctrine library".

Goal: turn the corrected presets into a browsable per-game library of animated doctrine examples with export presets.

Scope (implement exactly this, nothing more):

1. Doctrine library: browsable per game entry; each entry opens an animated doctrine example as a scenario. The library contains the corrected Hammer and Anvil and Double Envelopment with their order of operations preserved exactly (Hammer and Anvil: cavalry starts on the own flanks, maneuvers behind the enemy infantry line, then charges into the enemy rear, with numbered badges 1 and 2; Double Envelopment: the wings swing around both flanks with cavalry on the outer lanes), plus additional doctrines delegated to the builder's judgment, at least two per game entry, disclosed in the gate report.
2. Every doctrine in the library must pass the geometry validation: no unit overlap at any interpolated frame, all units in bounds, including labels and arrow endpoints.
3. Export presets: from the library, each doctrine can be loaded as a scenario and exported with the existing export features through a direct export action; loading a doctrine replaces the current scenario only by explicit user action.
4. Tests: pin the library contents per game (ids, names, doctrine count); pin geometry validation for every doctrine; pin load behavior (loading a doctrine is explicit and replaces the scenario only then). All existing tests remain green and no pinned ground truth is re-baselined.
5. Version ritual: update SPECIFICATION.md to v2.3.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/doctrine-library-v2300 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Doctrine library: browsable per-game doctrine examples with export presets v2.3.0 (squash of the doctrine library pass)".
- This is the final pass in the released list: after merging, report the merge SHA and stop. Stop on trouble as defined in the directive list.

Pinned ground truths: all previously pinned ground truths remain unchanged; the Hammer and Anvil and Double Envelopment orders of operations remain pinned exactly as validated in the founding session; the additional doctrines' layouts are pinned by the new geometry tests.

Out of scope: new animation or export features, faction or map library changes, enemy automation, and any feature beyond the scope above.
