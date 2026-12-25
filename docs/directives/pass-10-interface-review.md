# BattleVibes Pass 10 Directive (Interface Review, v2.7.0)

Released singly on 2026-12-25 by the controller session, by decision of the user: a complete interface review so that every element is useful, with the battle map visually dominant. Execution rules are in [the directive list](README.md). Execute after the pass 9 merge; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 10, target version v2.7.0, pass name "Interface review".

Goal: make every interface element useful and the battle map the visually dominant element, with no behavior, coordinate, or output change. The user chose layout-only space gains in this pass; the battlefield enlargement follows as pass 11.

Scope (implement exactly this, nothing more):

1. Dominant map: the side panels are reorganized into tabs, an accordion, or a collapsible column, and a focus mode expands the battle map (for example a near-fullscreen view with the playback controls reachable). The exact interaction design is delegated to the builder's judgment and disclosed in the gate report.
2. Element audit: review every interface element for usefulness. By user decision, the builder may reorganize, group, or remove elements it judges not useful, with every removal disclosed in the gate report. Every existing feature must remain reachable in some form: phases, arrows, the unit list, the army and generic card panels, the doctrine library, map selection and authoring, playback, GIF and PNG export, and JSON save and load.
3. Hard constraints: battlefield dimensions and coordinates unchanged; the scenario model, rendering, and GIF and PNG output unchanged; doctrine layouts unchanged; no re-baselining of any pinned test. DOM structure may change where the reorganization requires it, and test assertions must be preserved or strengthened, never weakened.
4. Tests: pin the new structure (the reorganized panels and the focus mode functioning); all existing behavioral tests remain green; the test suite performs no network access.
5. Version ritual: update SPECIFICATION.md to v2.7.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/ui-review-v2700 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (interaction design) and every removal, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Interface review: dominant battle map, useful elements, tabbed panels and focus mode v2.7.0 (squash of the interface review pass)".
- After merging, report the merge SHA and proceed to pass 11 per the directive list. Stop on trouble as defined there.

Pinned ground truths: all previously pinned ground truths remain unchanged; this pass touches no layout and no output.

Out of scope: battlefield enlargement (pass 11), doctrine changes, new features, and any behavior change.
