# BattleVibes Pass 5 Directive (Enemy Placement and Generic Cards, v2.2.0)

Released in the batch of 2026-12-25. Batch execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 5, target version v2.2.0, pass name "Enemy placement and generic cards".

Goal: allow optional enemy unit placement, and make generic unit cards available in every mode.

Scope (implement exactly this, nothing more):

1. Enemy placement: when adding a unit (from the army panel or the unit palette), the user can choose the side; enemy (red) units are fully supported in authoring, animation, and export. Placing enemy units is optional; a scenario authored against an implied enemy remains valid.
2. Generic unit cards: available in every mode, independent of any faction roster: spear infantry, axe infantry, at least one further infantry type beyond sword and spear, cavalry, and general. New unit types follow the established rendering pattern (rectangular blocks with a per-type fill pattern) within the flat palette; their exact geometry and fill patterns are delegated to the builder's judgment and must be disclosed in the gate report.
3. The existing unit palette and the army panel continue to work unchanged.
4. Tests: pin enemy-side placement and parity (enemy units behave as ordinary units in every feature); pin generic card availability in all modes; pin the new unit type rendering and geometry. All existing tests remain green and no pinned ground truth is re-baselined; the preset layout geometry keeps its own units unchanged.
5. Version ritual: update SPECIFICATION.md to v2.2.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/enemy-cards-v2200 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Enemy placement and generic cards: optional enemy units and universal generic cards v2.2.0 (squash of the enemy placement and generic cards pass)".
- After merging, report the merge SHA and proceed to pass 6 per the directive list. Stop on trouble as defined there.

Pinned ground truths: all previously pinned ground truths remain unchanged; the generic card set and the new unit geometries become pinned by the new tests.

Out of scope: the doctrine library, faction roster changes, map library changes, enemy behavior automation or simulation of any kind, and any feature beyond the scope above.
