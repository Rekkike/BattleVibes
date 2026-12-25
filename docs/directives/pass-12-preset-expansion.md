# BattleVibes Pass 12 Directive (Preset Expansion, v3.1.0)

Released singly on 2026-12-26 by the controller session, by decision of the user: the preset selector lists all eight doctrines as starting scenarios. Execution rules are in [the directive list](README.md). Execute after pass 11; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 12, target version v3.1.0, pass name "Preset expansion".

Goal: every doctrine in the library is also available as a starting scenario from the preset selector, loaded from the same shared factories.

Scope (implement exactly this, nothing more):

1. Preset selector contents: the Scenario tab preset selector lists all eight doctrines alongside Blank canvas. The three existing option labels and values ("hammer", "double", "blank") are unchanged so no existing assertion breaks; the six remaining doctrines are added with values matching their registry keys and labels matching the doctrine library display names. The ordering and exact label wording are delegated to the builder's judgment and disclosed in the gate report.
2. Shared factories: loading any doctrine preset must use the exact same deep-scenario factory as the corresponding doctrine library entry; no layout is duplicated or redefined. A preset and its doctrine entry must produce identical scenario objects.
3. Behavior unchanged: preset loading stays explicit and replaces the scenario only on user action; the "Custom scenario" marker convention is preserved; no coordinate, layout, rendering, export, or scenario model change; no re-baselining of any pinned ground truth.
4. Tests: pin the selector contents (all entries, values, and labels) and the preset-to-doctrine equivalence (identical factory output under both games); all existing behavioral tests remain green; the suite performs no network access.
5. Version ritual: update SPECIFICATION.md to v3.1.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/preset-expansion-v3100 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (option labels and ordering) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Preset expansion: all eight doctrines as starting scenarios v3.1.0 (squash of the preset expansion pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: all previously pinned ground truths remain unchanged; this pass touches no layout, coordinate, or output.

Out of scope: new doctrines, layout changes, a saved-scenarios library, interface redesign beyond the selector contents, and any feature beyond the scope above.
