# Pass 21 Directive: Battle Flow (v4.0.0)

Released by the controller on 2026-12-26 by user decision, replacing pass 20, which is superseded before execution. The user judged the iterative choreography fixes structurally incapable of showing battles: the enemy stands in a fortress-like static formation, so the tactical opportunity never opens (in the merged Hammer and Anvil, 13 of the 17 Persian blocks never move at all); the Double Envelopment reads as an orderly parade into the pocket, with the Roman horse inert on both flanks and the Numidian wing riding nowhere; and no doctrine shows the flow of battle from deployment to victory, which the user judged to say little. The user directed a full rethink from a clean canvas with the existing tools: stop iterating, use the real rosters, let the battle map take up the whole screen, and deliver two versions of each doctrine, a Minimal version that showcases only the maneuver itself, and an Anchor version that shows how the tactic was actually used. It is imperative that the result is clear and showcases the tactics clearly, and the maneuvers may be exaggerated where clarity gains.

## Goal

The doctrines are re-founded as battle flows. A fullscreen presentation mode lets the battle map fill the device screen. Every doctrine gains two versions, Minimal and Anchor. The battle-flow contract replaces station holding: each version runs four visible beats, the deployment, the opening in which the enemy's recorded behavior creates the opportunity, the stroke that exploits it with full amplification, and the victory that concludes it. This pass delivers the framework, the fullscreen mode, and the Hammer and Anvil pilot in both versions; the remaining seven doctrines follow in the next pass, released only after the user's eye has approved the pilot.

## Priority

The core purpose is to showcase the tactic as the flow of a battle, and the showcase may be overstated to do it. Every rule of this directive exists to keep the showcase honest, not as an end in itself. Wherever a choice can serve either the letter of a rule or the clarity of the tactic as rendered, the showcase wins, within the frozen items and the stop conditions; if the letter of a rule defeats the showcase, the builder stops and reports, and the controller amends the rule, never the showcase. This priority binds the controller audit as well.

## Scope

1. Fullscreen presentation. A fullscreen mode in which the battle map fills the entire viewport of the device, phone portrait, phone landscape, or computer screen, with responsive aspect-preserving scaling of the 1020x540 battlefield, parchment letterboxing where the aspect differs, playback controls available without leaving the fullscreen, and an explicit exit. In the normal layout the battle map takes the dominant share of the screen. This item is rendering and interface work: the scenario model, the coordinate system, the serialization, the GIF encoder, and the exports are unchanged, and the GIF export stays at the native model resolution. The responsive values and the control placement are delegated and disclosed.

2. Two versions of each doctrine, Minimal and Anchor. The library presents both versions for each doctrine; the naming, the entries, and the structure are delegated and disclosed. This pass delivers the structure and the Hammer and Anvil pilot in both versions; the other seven doctrines keep their current single scenarios until the next pass, clearly marked as the legacy versions.
   a. Minimal: the maneuver itself, exaggerated for clarity. A minimal roster of only the blocks that perform and receive the stroke, the cleanest possible field, and the flow deployment, opening, stroke, victory compressed to its essence.
   b. Anchor: the real roster and the recorded course of the anchor battle, the full four-beat flow, honest to the record in what happened, amplified in how it is drawn.

3. The battle-flow contract, which replaces station holding, the no-break rule, and the rear bound.
   a. Four beats, each visible in every version: the Deployment, the armies drawn up as the record shows; the Opening, the enemy's recorded aggression or error that creates the opportunity the tactic exploits, drawn with intent so the viewer sees the door open (the Persian left cavalry surging out and overextending, the Roman press into the yielding bow, the fyrd chasing down off the ridge); the Stroke, the featured maneuver delivered with full amplification, the decisive stroke dominant in its phase; and the Victory, the recorded end state actually shown, flight, rout, collapse, annihilation, or withdrawal as the record prescribes, so the final frame reads as a finished battle and not a stalemate.
   b. The enemy is free to behave as the historical record prescribes through the victory, including advancing, overextending, breaking, fleeing, and collapsing where the record shows it. Lockstep parade movement is a review failure: bodies that move must move with intent, and an army walking in identical steps into a trap shows nothing of why the trap works.
   c. Physical honesty is retained: no unit overlaps at any interpolated frame, contact means real contact with the established gap bounds, formation bodies move in step when they move together, arrows derive from actual unit waypoints, and the movement floors hold (no static phase, enough movers per phase for the flow to read).
   d. The engagement, coherence, protected-lane, and geometry suites are re-authored to this contract for the delivered scenarios; assertions that pinned station holding or forbidden breaks are replaced by assertions that pin the four beats, the opening, and the victory end state of each delivered version.

4. The Hammer and Anvil pilot, both versions dictated in shape, exact coordinates delegated.
   a. Minimal: one own anvil infantry, one own hammer cavalry, one enemy infantry. The enemy advances aggressively on the anvil (the opening), the anvil receives and pins it frontally, the hammer rides a wide unmistakable sweep around the enemy and charges straight in from the back (the stroke, amplified), and the enemy block breaks and flees (the victory).
   b. Anchor, Gaugamela: the pass 18 roster. The armies deploy facing each other, Alexander and the Companions on the Macedonian wing, the Persian cavalry opposite them. The opening: the Persian line advances, and the Persian cavalry wing surges out toward Alexander and overextends chasing him, opening the gap between itself and the Persian center; the anvil engages and pins the Persian front. The stroke: the wedge forms, rides, and drives diagonally through the opened gap into the Persian center toward Darius, amplified. The victory: the Persian center collapses under the charge, Darius flees, and the army breaks, the final frame showing the rout. The wedge never travels inside the enemy formation before the stroke lands.

5. Fresh visual evidence. A new private Drive folder holding the final-frame sheet, the phase-sequence sheet, and a compact reel for each pilot version, plus screenshots of the fullscreen mode in phone portrait, phone landscape, and a computer viewport; no visual from any previous pass is reused. The gate report carries a per-version review log and a final-frame viewer sentence for each version.

6. Render-review loop (standing, binding): each delivered version is rendered through the real drawScene path and reviewed against the dictated shape and the question of whether it properly showcases the doctrine as a battle flow, and retouched until it does; the version's WIP checkpoint is pushed only after that review; a version that fails its own review is a stop condition.

7. Pre-implementation work plan (standing, binding): the working order, the per-component loop, the suite and ritual milestones, and the full checkpoint schedule are planned in writing and pushed with the initial WIP checkpoint.

8. Version ritual. SPECIFICATION.md moves to v4.0.0 with exactly one append-only changelog row.

9. Re-baselining. A one-time re-baselining of the layout pins and the choreography suites is authorized for pass 21 only, covering the delivered pilot versions and the restructured suites; the pass 20 authorization lapsed with its supersession. The GIF specification ground truth is never re-baselined.

## Frozen

The GIF encoder and its specification suite; everything under seed/; the atlas style, the palette, the crossed swords marker with its shared ENGAGED_GAP constant, the nameplate rules, the arrow semantics, the unit geometries, and the 1020x540 battlefield and its legacy scaling; the anchor rosters' declarations (ids, names, types, sides, order) for the Anchor versions; the serialization format. The Minimal rosters are new and delegated, disclosed in the gate report.

## Working discipline

Single-pass mode on branch vibe/battle-flow-v4000 (the builder suffixes the branch per convention), created from main at the release commit. The checkpoint discipline of the directive list applies. The gate report is the merge pull request body. Squash merge on a self-graded PASS with the message: "Battle flow: fullscreen battle map, two versions per doctrine, the four-beat flow from deployment to victory, Hammer and Anvil pilot v4.0.0 (squash of the battle flow pass)". Report the merge SHA and stop; the controller audits at source; the user's eye judges the pilot before the next pass is released.

## Stop conditions

The standing stop conditions of the directive list apply. Additionally: if the fullscreen mode cannot be delivered without touching the scenario model, the serialization, or the GIF paths, the builder stops and reports. If a pilot version cannot be made to show its battle flow honestly after retouch, that is a stop condition.

## Out of scope

The seven remaining doctrines in their two-version form (the next pass, released after the user's verdict on the pilot), unit block rotation, guide-PDF map work, uploaded image backgrounds, saved-scenario libraries, undo and redo, text annotations, any GIF encoder or serialization change, and any change to the legacy scenarios of the seven doctrines beyond their clear marking.
