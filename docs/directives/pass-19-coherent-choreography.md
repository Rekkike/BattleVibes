# BattleVibes Pass 19 Directive (Coherent choreography, v3.8.0)

Released singly on 2026-12-26 by the controller session, by decision of the user, as the corrective pass for the pass 18 visuals: the user judged the pass 18 frames not to quite make sense, and the controller's inspection traced the failure to structure, not to sloppiness. The pass 13 movement floors, re-stated unchanged at anchor scale, force enemy units to keep marching downfield in every phase, so formations take absurd full-field tours (the Persian flank cavalry ends deep in the Macedonian rear; the whole English wall abandons the ridge; the Austrian reserves slide 400 units along the line), and the minimized-mover waypoint design leaves large masses frozen while single blocks make long solo rides (two of the ten oblique-mass blocks march; the other eight never move). The metrics passed; the picture failed. Execute after pass 18; branch from the then-current main.

---

DIRECTIVE: BattleVibes, pass 19, target version v3.8.0, pass name "Coherent choreography".

Goal: every doctrine's final frame reads as formations executing a tactic: two coherent sides in recognizable formations, a clear front where the record shows one, the decisive stroke visibly delivered by the historically recorded body of units, and no unit wandering where the history does not send it. The anchor rosters of pass 18 are correct and stay exactly as fielded; only the choreography moves.

The priority of this pass, stated by user amendment of 2026-12-26: the core purpose is to showcase the tactic. The unit blocks and their movements are tools that show the tactic in action, not the deliverable itself. Every rule of this directive, the coherence contract, the movement floors, the engagement contract, and the checkpoint and review discipline, exists to keep that showcase honest, not as an end in itself. Wherever a choice can serve either the letter of a rule or the clarity of the tactic as rendered, the showcase wins, within the frozen items and the stop conditions. If the letter of a rule defeats the showcase in any doctrine, stop and report; the controller amends the rule, never the showcase.

Background: the pass 18 audit verified the rosters, the marker, the contracts, and the letter of the legibility gate, and that grade stands on its terms. The user verdict on the standing legibility principle (a viewer must be able to understand and copy the maneuver) is the authority this pass serves. The root causes to eliminate, verified from the pass 18 waypoint tables: the per-phase enemy-mover floor plus enemy y nondecreasing forces monotone full-field advance; and per-doctrine minimized-mover staging guts formation-body strokes.

Scope (implement exactly this, nothing more):

1. Formation coherence contract (binding on all eight doctrines, pinned by a new suite, src/model/coherence.test.js):

   a. Station holding. Once an enemy unit enters contract contact or reaches its historically recorded station, it holds that station through the final frame; it may adjust within the pass 16 coupling bounds (gap changes of at most 4 per phase, never above 13) but it does not leave its station row or file. The pass 15 commitment principle stands unchanged in spirit: an engaged unit never breaks contact, never turns away, never retreats upfield unless the record shows that failure. The mechanical rule "enemy y nondecreasing" is replaced, for this pass, by station holding plus the rear bound of item b, because at anchor scale nondecreasing y forces units to march through the opposing army.

   b. Rear bound. No enemy unit may end any phase with its center beyond the own side's deployment row (the rearmost own block center at deployment) unless the historical record shows that advance; every exception is disclosed in the gate report with its source. The recorded exceptions granted here: the pursuing fyrd at Hastings, and the Roman column marching into the Trasimene trap. No other enemy unit crosses into the opponent's rear area.

   c. Formation-body strokes. Every named decisive stroke is executed by the historically recorded body of units, moving as a formation in step: each moving body keeps its mutual spacing (adjacent blocks of the body stay within 80 units center to center, in a shared row or a stepped echelon) across the whole move. A decisive stroke executed by one or two lone blocks while the rest of the body stands at deployment is a failure of this contract. The bodies: the Companion wedge (Alexander and the Companions, a two-block body, already correct), the Bayreuth dragoon pair, the Carthaginian wings (Crescent Wing), the full oblique mass (all eight marching blocks in echelon), the hillside ambush line (charging as a body), the fireship pair with the marines following.

   d. Front integrity. Each doctrine's holding line stays in line formation (a shared row or file within 20 units of drift) through the animation, bending only where the record shows it bending (the Cannae crescent). The lines: the Macedonian phalanx, the Roman mass, the Prussian and Austrian lines, the English shield wall, the Austrian stretched line, the Roman column, the lashed fleet.

   e. Lateral cap. No enemy unit moves laterally more than 80 units across the whole animation unless the record shows it; each exception disclosed with source.

   f. Decisive-stroke dominance. In the strike phase, the decisive stroke's charge arrows are the longest bold strokes on the field: no other arrow in that phase is longer than the stroke's longest arrow.

   g. Movement floors re-stated for this pass: every doctrine still shows an active enemy across its animation (at least three enemy movements across the post-deployment phases, each arrow at least 30 units), and every post-deployment phase moves at least two friendly units; the per-phase enemy-mover floor is removed. No phase in which nothing moves at all.

2. Per-doctrine staging (controller-dictated; the ancient tactics remain the authoritative source; exact coordinates, phase counts of four or five, timings, and waypoint design are the builder's under the geometry validation, the contract, and item 1, disclosed in the gate report appendix as in passes 13 to 18):

   - Hammer and Anvil (Gaugamela): the phalanx with the hypaspists pins the Persian center frontally; the Companion wedge with Alexander strikes the Persian left flank, toward Darius's guard, and locks there; the Thessalians and the Greek second line hold the Macedonian left; the Bactrian and satrapal cavalry ride out to meet the Macedonian flanks and stay engaged there for the rest of the animation (no full-field tour); the Persian infantry holds its line; the Mardian archers hold. Final frame: two locked lines in the center, cavalry locked on both flanks, the wedge driven into the Persian left.

   - Double Envelopment (Cannae): the pass 18 staging reads correctly and is the baseline; keep the crescent yield, the pressing legions, and the rear seal, re-pinning only what the re-stated floors and item 1 require; the African veterans turn inward as a body; the Roman mass holds once enclosed.

   - Reserve Countercharge (Hohenfriedberg): the Prussian line pins frontally; the Bayreuth pair rides the flank and the countercharge lands on the Austrian open flank; the Austrian wing horse may ride out to meet the Prussian cover horse and stays engaged; the Austrian and Saxon lines hold their stations once contact is made.

   - Crescent Wing (Cannae): keep the convex-to-concave bend and the closing wings; the Roman mass holds once engulfed in the bow; the wings wheel and close as bodies in step.

   - Feigned Retreat (Hastings): the housecarl wall holds the ridge through the final frame and never abandons it (the core correction); the fyrd on the wings pursue the feigning Bretons down the slope and are cut down by the turn (the granted rear-bound exception); the feint repeats; the final assault presses the wall frontally and locks; the wall still stands at the final frame.

   - Oblique Order (Leuthen): the whole oblique mass, all eight marching blocks in a stepped echelon, traverses to beyond the Austrian left and rolls the line up as a body, with Zieten's horse taking the flank in step; the refused feint cluster stays in plain view against the Austrian right; the Austrian reserve shifts one position (one bounded move of at most 80 units) toward the feint flank and holds; the Austrian line holds and takes the roll-up in place.

   - Ambush (Trasimene): the hillside line charges into the column's flanks as a body when the trap springs; the cavalry seal closes the defile behind the column's rear in bounded staged moves (no single ride longer than 240 units); the column keeps its march until the spring phase and holds from the spring onward; the rear guard holds with the column.

   - Fire Attack (Red Cliffs): the lashed fleet holds and burns; the fireship pair strikes; the marines follow up as a body in step; the guard ships hold near the fleet (at most one bounded surge of 30 to 40 units, then station); the fleet bowmen hold.

3. Frozen from pass 18 (no change of any kind): the rosters, unit ids, names, types, and counts exactly as fielded; the crossed swords marker, its shared ENGAGED_GAP constant, and the marker suite; the nameplate fitting rules and tests; the atlas rendering values; the palette; the arrow semantics; the unit geometries; the 1020x540 battlefield; the GIF encoder and its specification suite. Only waypoints, phases, and the choreography suites change.

4. The engagement contract of pass 16 binds unchanged at the pass 18 scale (named pairs per doctrine, real frontal, flank, or rear contact with bounded gaps, coupling, no breaking contact, no turning away, no parting of adjacent enemy units after the strike lands, lateral movement only under a flank lock), with the enemy-advance mechanics replaced per item 1a and 1b. The contract pairs must still include each doctrine's decisive stroke.

5. Legibility gate for this pass: (a) the new coherence suite pins item 1 per doctrine (station holding, rear bound, formation-body spacing, front integrity, lateral cap, decisive-stroke dominance, re-stated floors); (b) the protected-lane and engagement suites are re-pinned to the new waypoints; (c) the nameplate and marker suites of pass 18 pass unchanged; (d) the builder renders a final-frame sheet and a phase-sequence sheet for all eight doctrines from the branch, inspects them, and uploads them plus a compact reel to a new private Drive review folder created for this pass only, with no previous pass visual reused, and links the folder in the gate report; (e) the gate report carries, per doctrine, one sentence stating what a viewer sees in the final frame: where the front is, who is locked with whom, and where the stroke landed; if that sentence is hard to write, the staging is wrong.

6. Version ritual and suites. Update SPECIFICATION.md: the current version line to v3.8.0, exactly one appended changelog row; change nothing else in the body. This pass executes the seventh one-time re-baselining of the layout pins and the choreography suites (authorized by the user's corrective decision of 2026-12-26): the geometry, engagement, protected-lane, placement, and new coherence suites are re-authored to the new waypoints, with before-and-after test counts disclosed per suite in the gate report. The GIF encoder, its specification suite, and everything listed in item 3 are untouched.

7. Per-doctrine self-review and retouch loop (binding, added by user amendment of 2026-12-26). After authoring each doctrine's new choreography, and before starting the next doctrine, the builder must:

   a. Render the doctrine's complete animation from the current branch state through the real drawScene path, at minimum the doctrine's final frame at full resolution and a phase-sequence strip of its phases.
   b. Inspect the render against two references: the dictated staging of item 2 (the formations, the stations, the stroke, the final frame named for that doctrine), and the question this whole pass serves: does this properly showcase the doctrine, the tactic, and the maneuver, so a viewer can understand it and copy it?
   c. If the answer is no, for any reason the inspection can name (a front that is not visible, a stroke that does not dominate, a formation that has dissolved, units that read as scattered, a phase that is unclear), retouch that doctrine's waypoints, staging, and arrows until the answer is yes, within item 1, item 4, and the clearance valve.

   d. The inspection includes the movement check: every unit that the dictated staging of item 2 says should be moving is visibly moving in the rendered animation, and every body that should move in step is seen moving in step. A render in which units that should be moving stand frozen at deployment, or in which a mass that should march is carried by one or two token movers, fails the review even with the suite green; retouch until the movement itself is right.

   A doctrine is not complete when its tests are green; a doctrine is complete when its rendered animation shows the tactic. Only then is the doctrine's WIP checkpoint pushed, and the checkpoint message states that the doctrine was rendered and reviewed. The end-of-pass sheets of item 5(d) are then the final confirmation from the finished branch, not the first inspection. The gate report records, per doctrine, the review log: what the inspection found, what was retouched, and why.

8. Work plan before implementation (binding, added by user amendment of 2026-12-26). Before any implementation work beyond the base-verification checkpoint, the builder must plan the pass in writing and push the plan as part of the initial WIP checkpoint message: the working order of the eight doctrines; the per-doctrine loop of item 7 (author, render, review, retouch, then the doctrine's checkpoint); the suite and ritual milestones (the coherence suite, the protected-lane and engagement re-pins, the legibility gate, the SPECIFICATION v3.8.0 ritual, the visual sheets and reel, the gate report, the pull request, the squash merge, the SHA report); and the checkpoint schedule, naming every planned WIP checkpoint, so checkpointing is planned before the work rather than remembered during it. The plan may be revised as the pass proceeds, and each revision is disclosed in the gate report with its reason.

Clearance valve: adjustments of at most 30 coordinate units to clear interpolated collisions are permitted, each disclosed in the gate report; larger adjustments or any contract-breaking fix is a stop condition.

Stop conditions (stop and report; never silently shrink):

- If a coherence rule cannot be met with the frozen roster (a body cannot march in step, a line cannot hold its row within the stated bounds), stop and name the doctrine and the rule; do not cut blocks and do not change rosters.
- If the engagement contract cannot hold for a dictated decisive stroke, stop and report the pair.
- If a staging requirement conflicts with the historical record as the builder can source it, stop and ask; the controller amends.
- If a doctrine cannot be made to properly showcase its tactic after honest retouch, stop and report the doctrine and what the render shows; do not merge a doctrine that fails its own review.
- On any scope ambiguity, stop and ask.

Out of scope: any roster, id, name, type, count, or unit-geometry change; marker or threshold changes; palette changes; GIF encoder or specification changes; battlefield resize; new doctrines; interface changes; any movement from the controller's guide PDF renderings (standing prohibition); unit block rotation (parked for a future pass).

Working discipline:

- Branch: vibe/coherent-choreography-v3800 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing and the production build green; the checkpoint rule of directive-list execution rule 6 binds throughout.
- Gate report as the merge pull request body before merging: what was built; the per-doctrine staging as executed with the complete waypoint and arrow appendix; the coherence verification per rule with the measured values; the rear-bound and lateral-cap exceptions with sources; the per-doctrine review log of item 7 (what each inspection found, what was retouched, and why); the visual evidence with the Drive folder link; every delegated choice, omission, and deviation with its reason; the before-and-after test counts; and the self-grade against these close conditions.
- Merge: one squash commit directly above main, message "Coherent choreography: formation-body strokes, station holding, and the formation coherence gate v3.8.0 (squash of the coherent choreography pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines the doctrine and preset layout pins and the choreography suites by explicit user authorization (2026-12-26), for pass 19 only; the GIF encoder and its specification examples are not re-baselined; the pass 18 rosters and marker are frozen. All other ground truths remain unchanged.
