# BattleVibes Pass 11 Directive (Battlefield Enlargement, v3.0.0)

Released singly on 2026-12-25 by the controller session, by decision of the user: the battlefield itself is enlarged and all eight doctrines are re-authored at greater depth. Execution rules are in [the directive list](README.md). Execute after pass 10 merges.

---

DIRECTIVE: BattleVibes, pass 11, target version v3.0.0, pass name "Battlefield enlargement".

Goal: enlarge the battlefield to a larger coordinate space and re-author every preset and doctrine to full depth in it. By user decision of 2026-12-25 (both space approaches, all eight doctrines fleshed out), this pass performs one deliberate, total re-baselining of the layout pins, the only re-baselining authorized in the project's history; the changelog row records it.

Scope (implement exactly this, nothing more):

1. New dimensions: the battlefield coordinates enlarge. The exact dimensions are delegated to the builder's judgment within these constraints: at least 1.5 times the current 680x360 in both axes; the twelve-color palette, the GIF encoder, and the encoder's specification suite unchanged; rendering and export performance kept reasonable. The choice is disclosed in the gate report.
2. Re-author everything: the three v0 presets and all eight doctrines are re-authored for the new space. Every doctrine is fleshed out to at least 12 units and at least 3 phases, with substantive maneuver arrows. Exact layouts are delegated to the builder's judgment and fully disclosed in the gate report; the name and tactical intent of each doctrine are preserved, and the corrected doctrine logic of Hammer and Anvil and Double Envelopment is preserved in spirit.
3. Backgrounds and maps: the procedural maps, the online map rendering and scaling, and the customMap terrain authoring bounds are adapted to the new battlefield; terrain normalization uses the new bounds.
4. Legacy scenarios: JSON saves record the new battlefield dimensions; loading a scenario file saved at the legacy 680x360 dimensions scales its coordinates proportionally into the new space (detection and scaling mechanics delegated to the builder's judgment and disclosed); loaded scenarios otherwise behave as before.
5. Re-baselining ritual: all layout pins are re-pinned to the new layouts; the continuous interpolated geometry validation (no interpolated overlap, all units in bounds) is enforced for every new layout; the GIF encoder suite and its specification example are not re-baselined.
6. Tests: pin the new dimensions, every new preset and doctrine layout, the legacy scaling, the adapted backgrounds and authoring bounds, and feature parity. All existing non-layout tests remain green; the test suite performs no network access.
7. Version ritual: update SPECIFICATION.md to v3.0.0 with one append-only changelog row recording the enlargement and the re-baselining.

Working discipline:

- Branch: vibe/battlefield-enlargement-v3000 from main after pass 10 merges (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (dimensions, layouts, legacy scaling mechanics) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Battlefield enlargement: larger canvas, all presets and doctrines re-authored at depth v3.0.0 (squash of the battlefield enlargement pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines all layout pins by explicit user authorization (2026-12-25); the GIF encoder and its specification suite are not re-baselined.

Out of scope: interface redesign (pass 10 covers it), new unit types, new games, new doctrines beyond the eight, simulation behavior, online catalog changes beyond rendering adaptation, and any feature beyond the scope above.
