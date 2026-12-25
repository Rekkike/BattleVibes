# BattleVibes Pass 13 Directive (Active Engagements, v3.2.0)

Released singly on 2026-12-26 by the controller session, by decision of the user: the doctrine animations become two-sided, with the enemy actively moving to engage. Execution rules are in [the directive list](README.md). Execute after pass 12 merges; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 13, target version v3.2.0, pass name "Active engagements".

Goal: every doctrine depicts a living engagement in which the enemy actively moves to engage and responds to the friendly maneuver, instead of a one-sided parade against static enemy blocks.

Background: the user reported on 2026-12-26 that the doctrine animations look static and one-sided on the enlarged field and that most maneuvers presume active engagements with the enemy moving in to engage. The controller verified from the audited pass 11 layouts that the enemy never moves in five of eight doctrines (Hammer and Anvil, Double Envelopment, Reserve Countercharge, Crescent Wing, Oblique Order), moves in exactly one phase in the other three (Feigned Retreat, Ambush, Fire Attack), and that several phases move only two of twelve units. This pass re-authors all eight doctrines with two-sided choreography.

Scope (implement exactly this, nothing more):

1. Two-sided choreography: every doctrine is re-authored so the enemy has an active posture throughout: enemy units advance to engage, press the contact line, respond to the friendly maneuver, and their formation shifts as the engagement develops. Every non-deployment phase must show movement on both sides: at least one enemy unit and at least two friendly units take a new waypoint in every phase after deployment, and no phase leaves the battlefield effectively static. The friendly choreography of each doctrine is preserved in spirit (the hammer and anvil rear charge, the double envelopment pincer, the reserve countercharge, the crescent closing, the feigned withdrawal, the oblique echelon roll, the ambush reveal, the fire assault), and the diagrams must read as engagements: opposing units close to contact where the tactic presumes fighting.
2. Floors preserved: every doctrine keeps at least 12 units and at least 3 phases; the twelve-color palette, unit geometries, the 1020x540 battlefield and its legacy scaling, the GIF encoder, the online catalog, and license metadata are unchanged. Because the presets load from the same shared factories, the preset selector serves the new layouts automatically.
3. Re-baselining ritual: this pass deliberately re-baselines the layout pins once again, by explicit user authorization of 2026-12-26, for this pass only; the GIF encoder and its specification suite are not re-baselined. All layout pins are re-pinned to the new layouts, the continuous interpolated geometry validation and the sampled checks apply to every layout under both games, and the changelog row records the re-baselining.
4. Disclosure: the exact enemy and friendly choreography per doctrine is delegated to the builder's judgment and fully disclosed in the gate report with the complete unit, waypoint, and arrow appendix, as in pass 11.
5. Tests: pin the new layouts, the both-sides movement floors, and the enemy engagement behavior; all existing behavioral, loading, export, and model tests remain green; the suite performs no network access.
6. Version ritual: update SPECIFICATION.md to v3.2.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/active-engagements-v3200 from main after pass 12 merges (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Active engagements: two-sided doctrine choreography with the enemy moving to engage v3.2.0 (squash of the active engagements pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines the doctrine and preset layout pins by explicit user authorization (2026-12-26), for pass 13 only; the GIF encoder and its specification example are not re-baselined. All non-layout ground truths remain unchanged.

Out of scope: new unit types, new doctrines, simulation or combat behavior, dimension changes, interface changes, and any feature beyond the scope above.
