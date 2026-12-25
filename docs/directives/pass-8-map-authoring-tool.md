# BattleVibes Pass 8 Directive (Map Authoring Tool, v2.5.0)

Released singly on 2026-12-25 by the controller session. The user chose single-pass mode for passes 8 onward and delegated the pass 8 scope to the controller's judgment; the controller selected the map authoring tool, the oldest open item, per its recommendation. Execution rules are in [the directive list](README.md). Execute after pass 7 is merged; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 8, target version v2.5.0, pass name "Map authoring tool".

Goal: let the user author a custom battle map inside the app, use it as the battle background, and carry it in the scenario through save, load, animation, and export. This resolves the parking-lot question deferred since pass 3: the fixed map library stays and is joined by in-app authoring.

Scope (implement exactly this, nothing more):

1. Authoring: the user can create and edit a custom map for the active scenario: place, move, resize, restyle, and delete terrain shapes on the battlefield. The shape vocabulary (for example water, field, road, forest, and hill shapes) and the exact geometry model are delegated to the builder's judgment within these constraints: shapes render only in the existing twelve-color palette and the flat procedural style established in pass 3; the shape set is disclosed in the gate report and becomes pinned by tests.
2. Scenario integration: the authored map is stored in the scenario (a custom map field), used as the battle background beneath the existing grid, and preserved by the existing Save JSON and Load JSON round trip; scenarios without an authored map behave exactly as before. The authored map is cosmetic only: it changes rendering, never unit behavior or movement, per the standing user decision.
3. Authoring workflow: authoring happens in a distinct editor mode or panel so that unit placement and playback are not disturbed; the user can switch between authoring and animating without losing the scenario. The interaction design is delegated to the builder's judgment and disclosed in the gate report.
4. Map selection: an authored map is selectable alongside the fixed library entries for the active game (for example a "Custom map" entry that appears when the scenario carries one); the fixed maps of pass 3 and the online maps of pass 7 remain available and unchanged.
5. Export: GIF and PNG export render the authored background exactly as the canvas shows it, quantized in the existing fixed palette; the GIF encoder and its pinned ground truths are untouched.
6. Tests: pin the authoring operations (create, move, resize, restyle, delete); pin palette compliance of every authored shape; pin the scenario round trip (save and load preserve the authored map); pin background rendering and the export path; pin parity when no authored map exists. All existing tests remain green and no pinned ground truth is re-baselined; the test suite performs no network access.
7. Version ritual: update SPECIFICATION.md to v2.5.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/map-authoring-v2500 from main after pass 7 merges (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (shape vocabulary, geometry model, interaction design) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Map authoring tool: in-app custom terrain maps saved with the scenario v2.5.0 (squash of the map authoring tool pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: all previously pinned ground truths remain unchanged, including the GIF encoder suite.

Out of scope: uploaded image backgrounds (parked), a shared or persistent map library beyond the scenario, terrain effects on movement or any behavior change, new unit types, faction or doctrine changes, and any feature beyond the scope above.
