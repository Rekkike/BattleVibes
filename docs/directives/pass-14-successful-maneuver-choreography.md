# BattleVibes Pass 14 Directive (Successful Maneuver Choreography, v3.3.0)

Released singly on 2026-12-26 by the controller session, by decision of the user: the enemy stays active but never defeats the featured maneuver. Execution rules are in [the directive list](README.md). Execute after pass 13; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 14, target version v3.3.0, pass name "Successful maneuver choreography".

Goal: every doctrine depicts its featured maneuver succeeding against an active enemy: the enemy advances, presses, and responds throughout, but never surrounds, blocks, or withdraws in a way that defeats the featured maneuver.

Background: after pass 13, the builder observed and the controller verified at source that the enemy responses, while meeting the movement floors, in places probe the featured maneuver's routes, shift into its approach corridors, or withdraw from its target. Verified examples: in Hammer and Anvil the enemy spear unit probes to (900, 190) toward the cavalry outflank route and enemy units slide into the cavalry charge landing lanes at (380, 160) and (600, 160); in Double Envelopment the far enemy units move into (220, 150) and (800, 150) beside the wing corridors and the enemy line pulls away from the closing pincer; in Oblique Order the enemy right withdraws to (730, 190) as the echelon rolls toward it. This pass re-authors the enemy choreography so the diagrams read as successful maneuvers.

Scope (implement exactly this, nothing more):

1. Enemy-first re-choreography: re-author the enemy waypoints and arrows so the enemy remains fully active while keeping every featured maneuver's routes and objectives clear. No enemy unit occupies, crosses, or probes a featured maneuver's protected lane in a way that reads as countering it, and no enemy movement reads as escaping or defeating the maneuver. The pass 13 both-sides floors are preserved: at least one enemy and two friendly movers in every post-deployment phase, enemy arrows at least 30 coordinate units long, and final opposing rectangle gaps of at most 20 units.
2. Protected lanes, pinned per doctrine: Hammer and Anvil rear approach; Double Envelopment outer lanes; Reserve Countercharge rear route; Crescent Wing closing lanes; Feigned Retreat encirclement; Oblique Order rolling lane; Ambush kill zone; Fire Attack assault lanes. Each doctrine gains an objective protected-lane test asserting that the featured maneuver's route stays clear of enemy counter-movement and that the maneuver completes its objective (for example, the rear charge lands behind the enemy line, the pincer closes, the roll catches its target). The exact test formulation is delegated to the builder's judgment and disclosed in the gate report.
3. Friendly waypoints preserved by default: all current friendly waypoints remain unchanged, except where a protected lane cannot be cleared by enemy re-choreography alone, in which case the builder may make minimal friendly adjustments, each one disclosed in the gate report with its reason (user decision of 2026-12-26).
4. Floors and constraints preserved: every doctrine keeps at least 12 units and at least 3 phases; the 1020x540 battlefield and its legacy scaling, the twelve-color palette, unit geometries, the GIF encoder and its specification suite, the online catalog, license metadata, the preset selector, and the interface are unchanged. The shared preset factories serve the new layouts automatically.
5. Re-baselining ritual: this pass deliberately re-baselines the layout pins once again, by explicit user authorization of 2026-12-26, for this pass only; the GIF encoder and its specification suite are not re-baselined. All layout pins are re-pinned, continuous interpolated geometry validation and sampled checks apply to every layout under both games, and the changelog row records the re-baselining.
6. Disclosure: the gate report carries the complete unit, waypoint, and arrow appendix as in pass 13, plus a per-doctrine protected-lane statement naming the protected route and how the test pins it.
7. Tests: the protected-lane tests, the movement floors, the engagement metrics, and the geometry validation all remain in force; all existing behavioral, loading, export, and model tests remain green; the suite performs no network access.
8. Version ritual: update SPECIFICATION.md to v3.3.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/successful-maneuvers-v3300 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice and every friendly adjustment with its reason, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Successful maneuver choreography: active enemy that does not defeat the featured maneuver v3.3.0 (squash of the successful maneuvers pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines the doctrine and preset layout pins by explicit user authorization (2026-12-26), for pass 14 only; the GIF encoder and its specification example are not re-baselined. All non-layout ground truths remain unchanged.

Out of scope: interface changes, new doctrines or unit types, simulation or combat behavior, dimension changes, and any feature beyond the scope above.
