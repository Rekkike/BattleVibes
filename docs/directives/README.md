# BattleVibes Directive List

Ordered release of passes, created and maintained by the controller session. Passes 3 to 6 were released as a batch on 2026-12-25 by decision of the user; passes 7 and 8 were released singly on 2026-12-25, pass 8 by scope delegated from the user to the controller's judgment; pass 9 was released singly on 2026-12-25 by user request, with the doctrine selection delegated to the controller; passes 10 and 11 were released singly on 2026-12-25 by user decision, for a complete interface review and a battlefield enlargement with deliberate re-baselining; pass 12 was released singly on 2026-12-26 by user decision, to list all eight doctrines in the preset selector; pass 13 was released singly on 2026-12-26 by user decision, for two-sided doctrine choreography with the enemy moving to engage, with a second one-time re-baselining; pass 14 was released singly on 2026-12-26 by user decision, so the enemy stays active without defeating the featured maneuver, with a third one-time re-baselining; pass 15 was released singly on 2026-12-26 by user decision, to focus each doctrine on the units that directly showcase its maneuver and ground the enemy's end behavior in the historical record, with a fourth one-time re-baselining. Pass 15 merged on 2026-12-26; its audit found the rosters, research, floors, and re-baselining correct but the enemy staging failed true engagement (the enemy drifts and hovers instead of closing into frontal contact), and pass 16 was released singly on 2026-12-26 by user decision as the corrective pass, with the controller dictating the choreography, the ancient tactics as the authoritative source, and a fifth one-time re-baselining. By user decision of 2026-12-25, passes run one at a time in single-pass mode. Pass 16 merged on 2026-12-26 and its audit graded PASS: all eight doctrines now close into real frontal, flank, or rear contact and stay locked through the final frame. Pass 17 was released singly on 2026-12-26 by user decision: the original app is better than the controller's guide PDF battle maps, which the user judged a waste of picture generation, so the app is updated instead, in the atlas art style for the blocks themselves, with the game options removed since the Three Kingdoms option does nothing anyway; the builder is forbidden from using the moves of the controller's most recent guide renderings, which the user judged useless nonsense that show nothing. Passes 1 to 16 are merged and audited; pass 17 awaits the builder. The worksuite ledger records every change to this list.

## Execution rules

1. One pass per merge: implement exactly one directive, on its branch, and squash merge it before starting the next.
2. Self-grading: before each merge, grade the work against that directive's close conditions and merge only on a self-graded PASS; state the grade in the gate report, which is the merge pull request body.
3. Stop on trouble: stop the run before merging and report to the controller if a close condition cannot be met; a pinned ground truth would require re-baselining; CI is red on the pass branch without an in-scope cause; a scope question arises that the directive and its delegations cannot answer; or a needed deviation exceeds the delegated judgment. Do not begin the next pass until the stop is resolved. A controller-issued stop also halts the run. (Passes 11, 13, 14, 15, and 16 carry explicit user-authorized re-baselining; each authorization applies only to its own pass.)
4. Disclose every delegated choice (drawing approach, library contents, factions, rosters, unit geometries, doctrines, map catalog, tint colors, authoring shapes, doctrine layouts, interaction design, removals, enlargement dimensions) in the gate report of the pass that exercised it.
5. After each merge, report the merge SHA and proceed to the next directive. After the final pass, report and stop.

## The list

1. [Pass 3, v2.0.0, "Battle maps"](pass-3-battle-maps.md) (merged and audited)
2. [Pass 4, v2.1.0, "Faction armies"](pass-4-faction-armies.md) (merged and audited)
3. [Pass 5, v2.2.0, "Enemy placement and generic cards"](pass-5-enemy-placement-and-generic-cards.md) (merged and audited)
4. [Pass 6, v2.3.0, "Doctrine library"](pass-6-doctrine-library.md) (merged and audited)
5. [Pass 7, v2.4.0, "Historical maps and faction tints"](pass-7-historical-maps-and-faction-tints.md) (merged and audited)
6. [Pass 8, v2.5.0, "Map authoring tool"](pass-8-map-authoring-tool.md) (merged and audited)
7. [Pass 9, v2.6.0, "Doctrine expansion"](pass-9-doctrine-expansion.md) (merged and audited)
8. [Pass 10, v2.7.0, "Interface review"](pass-10-interface-review.md) (merged and audited)
9. [Pass 11, v3.0.0, "Battlefield enlargement"](pass-11-battlefield-enlargement.md) (merged and audited)
10. [Pass 12, v3.1.0, "Preset expansion"](pass-12-preset-expansion.md) (merged and audited)
11. [Pass 13, v3.2.0, "Active engagements"](pass-13-active-engagements.md) (merged and audited)
12. [Pass 14, v3.3.0, "Successful maneuver choreography"](pass-14-successful-maneuver-choreography.md) (merged and audited)
13. [Pass 15, v3.4.0, "Focused historical doctrines"](pass-15-focused-historical-doctrines.md) (merged; audited: scope, floors, and re-baselining delivered, enemy engagement failed; corrective pass 16 directed)
14. [Pass 16, v3.5.0, "True engagement choreography"](pass-16-true-engagement-choreography.md) (merged and audited)
15. [Pass 17, v3.6.0, "Atlas art style and single game"](pass-17-atlas-art-style-and-single-game.md) (released, awaiting the builder)

Passes 1 (v0.1.0, project bootstrap) and 2 (v0.2.0, game registry and selector) were released before this list and are merged; their directives remain in the worksuite archive. This list is created and maintained by the controller; the worksuite ledger records every change to it. Any pass beyond this list is a new user decision.
