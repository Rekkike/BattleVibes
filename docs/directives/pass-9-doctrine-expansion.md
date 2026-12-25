# BattleVibes Pass 9 Directive (Doctrine Expansion, v2.6.0)

Released singly on 2026-12-25 by the controller session, by decision of the user: four new doctrines, with the selection delegated to the controller's judgment. Execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 9, target version v2.6.0, pass name "Doctrine expansion".

Goal: add four new preset doctrines to the doctrine library of both games: Feigned Retreat, Oblique Order, Ambush, and Fire Attack. The controller selected them as a mix of historical classics and Three Kingdoms flavor, all expressible in the existing phases-and-arrows model.

Scope (implement exactly this, nothing more):

1. Four new doctrines, available in both games' libraries under the established per-game registry pattern (id, name, description, make factory):
   - Feigned Retreat: a simulated withdrawal draws the enemy line forward, then the wings and cavalry close on the overextended enemy.
   - Oblique Order: one flank refuses and holds while the weighted wing advances in echelon and rolls up the enemy line.
   - Ambush: a thin forward line lures the enemy into a kill zone where concealed flanks reveal and strike.
   - Fire Attack: fire assault breaks the enemy formation, then the main line assaults the disordered enemy (a diagram of a maneuver, not a simulation).
   The exact unit layouts, phase counts, and arrows of each are delegated to the builder's judgment within these constraints: only the existing unit types and the existing palette; every layout passes the continuous interpolated geometry validation established in pass 6 (no interpolated overlap, all units in bounds); unit counts stay within the scale of the existing doctrines. Every layout choice is disclosed in the gate report and becomes pinned by tests.
2. Integration: each new doctrine loads explicitly and exports directly through the existing exporter, exactly as the existing four do; loading replaces the scenario only on user action, as established.
3. Preservation: the existing four doctrines and their corrected presets remain exactly unchanged; no pinned ground truth is re-baselined; no behavior or engine change (the standing cosmetic rule applies: doctrines are diagrams, not simulations).
4. Tests: pin the four new entries per game (ids, names, descriptions, distinct factories); pin loading and export parity with the existing doctrines; pin geometry validation for every new layout. All existing tests remain green; the test suite performs no network access.
5. Version ritual: update SPECIFICATION.md to v2.6.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/doctrine-expansion-v2600 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (layouts, phases, arrows, unit counts) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Doctrine expansion: four new preset doctrines (feigned retreat, oblique order, ambush, fire attack) v2.6.0 (squash of the doctrine expansion pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: all previously pinned ground truths remain unchanged, including the existing four doctrine layouts.

Out of scope: changes to the existing four doctrines, new unit types, new games, faction or map changes, simulation of fire or combat effects, undo and redo, text annotations, and any feature beyond the scope above.
