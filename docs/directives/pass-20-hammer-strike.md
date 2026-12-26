# Pass 20 Directive: Hammer Strike (v3.9.0)

Released by the controller on 2026-12-26 by user decision, as the corrective pass for the user's verdict on the pass 19 Hammer and Anvil visuals. The user judged the hammer not to be hammering: the Companion wedge slides sideways inside the corridor between the Greek mercenaries and the Apple Bearers and ends jammed between them, a position from which cavalry would be destroyed, instead of riding around the formation and charging straight into the enemy rear. The user also decided, as a standing principle now recorded in docs/ENVIRONMENT_DISCIPLINE.md, that the showcase may overdraw the maneuvers: it is correct to express a maneuver in an over-the-top manner, such as cavalry going around and charging heavily straight in from the back, so that the purpose and effect of the tactic are clear.

## Goal

The Hammer and Anvil hammer stroke is re-authored so the rendered animation unmistakably shows the hammer and anvil: the phalanx anvil pins the Persian front, the Companion wedge rides visibly around the Persian formation, and one heavy straight charge comes in directly from the back into the rear of the Greek mercenary line, which is itself pinned against the anvil, so the final frame reads as the sandwich. The other seven doctrines are re-reviewed under the same amplification lens and retouched only where their rendered decisive stroke fails that review.

## Priority

The core purpose is to showcase the tactic, and the showcase may be overstated to do it. The unit blocks and their movements are tools that show the tactic in action, not the deliverable itself. Every rule of this directive exists to keep the showcase honest, not as an end in itself. Wherever a choice can serve either the letter of a rule or the clarity of the tactic as rendered, the showcase wins, within the frozen items and the stop conditions. Amplification is authorized and encouraged: longer sweeps, bolder and heavier charge strokes, and unambiguous landings are correct wherever they make the maneuver clearer, even beyond strict realism. If the letter of a rule defeats the showcase in any doctrine, the builder stops and reports, and the controller amends the rule, never the showcase. This priority binds the controller audit as well.

## Scope

1. Frozen ground truths. The pass 18 rosters are frozen: all 225 unit declarations remain identical in id, name, type, side, and order. The crossed swords marker with its shared ENGAGED_GAP constant, the nameplate rules, the atlas values, the palette, the arrow semantics, the unit geometries, and the 1020x540 battlefield are unchanged. Nothing under seed/ is touched, nothing under src/gif/ is touched, and no renderer, marker-module, serialization, interface, or map file changes; the GIF encoder and its specification suite are untouched.

2. Dictated staging, Hammer and Anvil. The exact coordinates are delegated to the builder, subject to the render-review loop, the engagement contract, and the coherence contract; the shape is dictated:
   a. The anvil is unchanged in role: the phalanx fixes the Persian front and holds through the final frame.
   b. The enemy staging of pass 19 is retained in role: the Persian left is drawn and locked away, the satraps press toward the center, and station holding and the rear bound hold for every enemy unit except the named Gaugamela exception in item f.
   c. The Greek mercenary line advances to the front and enters frontal contact with the anvil before the charge lands (an x overlap of at least 8 and a gap of 2 to 13), and holds; its recorded behavior at Gaugamela is fighting the Macedonian phalanx frontally in the center.
   d. The hammer, the Companions and Alexander, never occupies the interior corridor between the Greek mercenary line and the Apple Bearer row, except as the landing of the charge itself; the wedge must not slide along any corridor inside the enemy formation at any interpolated frame.
   e. The sweep: the wedge rides up the east flank past the Persian right and loops visibly behind the Persian army, north of the Darius row, a wide and unmistakable ride around the formation; the north lane stays clear of enemy units at every interpolated frame; the drawn Bactrian left stays drawn and locked away from the lane.
   f. The charge: one heavy straight stroke, straight downfield from directly behind into the rear of the Greek mercenary line, landing in rear contact (an x overlap of at least 8 and a y gap of 2 to 13) and staying coupled through the final frame; the charge arrows are the longest bold strokes of the strike phase. In the same strike phase Darius and the Apple Bearers recoil northward away from the landing, the recorded flight of Darius at Gaugamela, which is the disclosed recorded exception to station holding for these named units, granted by this directive; the collapse of the enemy head is part of the dictated picture, and the coherence suite's station-holding assertion is amended for these named units accordingly.
   g. The final frame reads as the sandwich and its effect: the Persian front pinned by the phalanx, the mercenary line smashed in the rear by the wedge with its backs to the charge, and the enemy head recoiling; no enemy corridor opens around the wedge.

3. Amplification re-review, the other seven doctrines. The builder renders each complete animation through the real drawScene path and grades its decisive stroke under the amplification lens: the stroke must land as a heavy, unmistakable blow that shows the tactic so a viewer can understand and copy it. A stroke that satisfies its measured gaps while the rendered picture shows it sliding, stalling, or landing without weight fails the review. Retouch only where the review fails. The controller's source audit names two candidates: the Crescent Wing closing stroke (four cavalry blocks slide 62 units laterally instead of charging) and the Bayreuth dragoon countercharge (a 62-unit diagonal, short of weight); the builder's own review may pass these or find others. Every retouch is disclosed in the gate report with before-and-after coordinates and its reason; a doctrine that passes its own review is left unchanged, and its review log states why.

4. Contracts and floors retained and re-pinned where layouts change: the formation coherence contract (station holding, the rear bound with its three recorded exceptions plus the Gaugamela flight exception of item 2f, formation-body strokes, front integrity, the lateral cap, decisive-stroke dominance), the engagement contract with its coupling bounds, the protected lanes, and the movement floors (at least three enemy movements per doctrine, at least two friendly movers per post-deployment phase, no static phase).

5. Suites. The coherence, protectedLanes, engagement, engagementContract, geometry, engagements, and registry suites are re-pinned as needed. The hammer staging is pinned by new tests: the wedge never occupies the interior corridor except at the charge's landing; the charge direction is from directly behind into the mercenary rear; rear contact is established at the dictated receivers and held through the final frame; the mercenary frontal contact with the anvil precedes the landing; the Gaugamela flight exception covers exactly the named units.

6. Legibility gate. Fresh visual evidence in a new private Drive folder: the final-frame sheet, the phase-sequence sheet, and the compact reel, no previous pass visual reused. The gate report carries a per-doctrine review log including the amplification verdict for all eight doctrines, and a final-frame viewer sentence per doctrine.

7. Render-review loop (standing from pass 19, binding): after authoring each doctrine the builder renders its complete animation through the real drawScene path, inspects it against the dictated staging and against the question of whether it properly showcases the doctrine, and retouches until it does; every unit the staging says should be moving must be visibly moving; a doctrine is complete only when its rendered animation shows the tactic, and the WIP checkpoint is pushed only after that review.

8. Pre-implementation work plan (standing from pass 19, binding): before any implementation work beyond the base-verification checkpoint, the builder plans the pass in writing, the working order, the per-doctrine loop, the suite and ritual milestones, and the checkpoint schedule naming every planned WIP checkpoint, and pushes the plan as part of the initial WIP checkpoint message.

9. Version ritual. SPECIFICATION.md moves to v3.9.0 with exactly one append-only changelog row.

10. Re-baselining. An eighth one-time re-baselining of the layout pins is authorized for pass 20 only. The GIF specification ground truth is never re-baselined.

## Working discipline

Single-pass mode on branch vibe/hammer-strike-v3900 (the builder suffixes the branch per convention), created from main at the release commit. The checkpoint discipline of the directive list applies. The gate report is the merge pull request body. Squash merge on a self-graded PASS with the message: "Hammer strike: the wedge rides around and charges straight into the enemy rear, decisive strokes amplified v3.9.0 (squash of the hammer strike pass)". Report the merge SHA and stop; the controller audits at source.

## Stop conditions

The standing stop conditions of the directive list apply. Additionally: if the wedge cannot reach the mercenary rear without breaking a frozen ground truth or the engagement contract, the builder stops before merging and reports; the controller amends the rule, never the showcase. If the amplification review cannot make a doctrine showcase its tactic after honest retouch, that doctrine is a stop condition.

## Out of scope

Unit block rotation, guide-PDF map work, uploaded image backgrounds, redrawn historical maps, saved-scenario libraries, undo and redo, text annotations, any renderer, serialization, interface, map, palette, or GIF change, any roster change, and any change to a doctrine that passes its own amplification review.
