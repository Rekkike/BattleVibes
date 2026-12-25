# BattleVibes Pass 4 Directive (Faction Armies, v2.1.0)

Released in the batch of 2026-12-25. Batch execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 4, target version v2.1.0, pass name "Faction armies".

Goal: let the user load a custom army based on faction for Total War: Three Kingdoms and place its units on the battle map; Custom battle gets faction-free army building.

Scope (implement exactly this, nothing more):

1. Three Kingdoms factions: a set of historically grounded Three Kingdoms factions, each with a roster of the units it offers, is delegated to the builder's judgment within these constraints: rosters draw on the existing unit types (sword infantry, spearmen, archers, cavalry, general); the faction list and rosters must be disclosed in the gate report and become pinned by tests.
2. Custom battle: the army panel draws on the existing unit types without factions.
3. Army panel and load: for the active game, the user can load an army (choose a faction for Three Kingdoms) and open an army panel showing the faction's roster or the unit types, and add units from it to the battlefield as own (blue) units. Loading a faction never corrupts the current scenario; adding units appends to it.
4. Placement: units added from the army panel are ordinary units: draggable, with phases, arrows, animation, and export unchanged. Enemy placement is not in this pass.
5. Tests: pin the faction and roster contents (Three Kingdoms); pin panel behavior (army load, roster display, unit addition); pin placement integration (added units behave as ordinary units); pin the Custom battle panel parity. All existing tests remain green and no pinned ground truth is re-baselined.
6. Version ritual: update SPECIFICATION.md to v2.1.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/faction-armies-v2100 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Faction armies: faction rosters, army panel, and unit placement v2.1.0 (squash of the faction armies pass)".
- After merging, report the merge SHA and proceed to pass 5 per the directive list. Stop on trouble as defined there.

Pinned ground truths: all previously pinned ground truths remain unchanged; the chosen factions and rosters become pinned by the new tests.

Out of scope: enemy placement, generic unit cards beyond the existing types, new unit types, the doctrine library, map library changes, and any feature beyond the scope above.
