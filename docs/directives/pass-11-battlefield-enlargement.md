# BattleVibes Pass 11 Directive (Battlefield Enlargement, v3.0.0)

Released singly on 2026-12-25 by the controller session, by decision of the user: the battlefield itself is enlarged and all eight doctrines are re-authored at greater depth, with deliberate re-baselining. Execute after pass 10 merges.

---

DIRECTIVE: BattleVibes, pass 11, target version v3.0.0, pass name "Battlefield enlargement".

Goal: enlarge the battlefield to a larger coordinate space and re-author every preset and all eight doctrines to full depth in it.

Background: the user decided on 2026-12-25 to enlarge the battlefield itself and to flesh out all eight doctrines. This pass performs one deliberate, total re-baselining of the layout pins, the only re-baselining authorized in the project's history; the GIF encoder and its specification suite are not re-baselined.

Scope (implement exactly this, nothing more):

1. New dimensions: the battlefield coordinates enlarge. The exact dimensions are delegated to the builder's judgment within these constraints: at least one and a half times in both axes; the twelve-color palette and the GIF encoder and its specification suite unchanged; rendering and export performance kept reasonable. The choice is disclosed in the gate report.
2. Re-author everything: the three v0 presets and all eight doctrines are re-authored for the new space. Every doctrine is fleshed out to at least 12 units and at least 3 phases, with substantive maneuver arrows; the exact layouts are delegated to the builder's judgment and fully disclosed in the gate report. The doctrine names, descriptions, and tactical intents are preserved; the corrected Hammer and Anvil and Double Envelopment doctrine logic is preserved in spirit on the larger field.
3. Backgrounds and maps: procedural maps, online map rendering, and the customMap terrain authoring are rescaled or re-bounded for the new battlefield, with the palette discipline and the pass 7 license metadata unchanged.
4. Legacy scenarios: save writes the new battlefield version; load scales files saved at the legacy 680x360 dimensions proportionally into the new space. The detection and scaling mechanism is delegated to the builder's judgment within that constraint and disclosed in the gate report.
5. Re-baselining ritual: all layout pins are re-pinned to the new layouts; the continuous interpolated geometry validation (no interpolated overlap, all units in bounds) applies to every new layout; the changelog row records the enlargement and the re-baselining.
6. Tests: pin the new dimensions, every new layout, the legacy scaling, the rescaled backgrounds, and feature parity. The suite performs no network access.
7. Version ritual: update SPECIFICATION.md to v3.0.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/battlefield-enlargement-v3000 from main after pass 10 merges (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (dimensions, layouts, scaling) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Battlefield enlargement: larger canvas, all presets and doctrines re-authored at depth v3.0.0 (squash of the battlefield enlargement pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines all layout pins by explicit user authorization (2026-12-25); the GIF encoder and its specification example are not re-baselined.

Out of scope: interface redesign (pass 10 covers it), new unit types, new games, simulation behavior, online catalog changes beyond rescaling, and any feature beyond the scope above.
