# BattleVibes Pass 16 Directive (True Engagement Choreography, v3.5.0)

Released singly on 2026-12-26 by the controller session as the corrective pass to pass 15, by decision of the user: the enemy closes into real contact and stays locked; the controller dictates the choreography, with the ancient tactics as the authoritative source; and a fifth one-time re-baselining is authorized for this pass only. Execution rules are in [the directive list](README.md). Execute after pass 15; branch from the then-current main.

Amendment of 2026-12-26 (controller, after the builder's verified stop): the builder entered the dictated tables unchanged, applied the two permitted 30-unit clearance adjustments, measured the remaining violations, restored the clean pass 15 source, and stopped before any commit exactly as item 4 requires. The controller re-derived every reported violation from the released tables and confirmed all four, and additionally confirmed the mirror of the Feigned Retreat left-flank finding on the right flank. The released Oblique Order table collides enemy-center with enemy-right during the fold interpolation and never establishes the dictated flank contact (an x-gap of 64 and a y-overlap of -2 at the strike phase, still -2 at the fold); the released Ambush table ends with a 10-unit enemy-lead arrow against the 30-unit floor; the released Feigned Retreat table locks both flanks one phase before the dictated establishment phase, and the right wing's holding position interpolated into the right pursuit. The corrected tables in this directive fix these authored defects: Oblique Order strikes the flank at gap 4 with the lock rolling in lockstep at gap 4 through the fold, the refused flank yields in lockstep at gap 2, and the fold ends with the struck flank edge-to-edge with the center with no interpolated collision; the Ambush column advances in 40-to-80-unit steps so the final press is a 40-unit arrow into the frontal lock at gap 2 and the rear marches 50 units into the seal at gap 11; the Feigned Retreat pursuers hold clear of both wings (an x-gap of 16 or more at the turn phase) until the dictated Cut off phase, and the right wing stands at x=650 until phase 5, folding the builder's measured clearance adjustment into the dictated table. The lateral clause of item 1 forbids movement away from contact: the pursuit's convergence onto the feigning element's lane is movement toward contact and complies. The engagement contract, the floors, the rosters, the unit ids, and the other five doctrines are unchanged; Hammer and Anvil, Double Envelopment, Reserve Countercharge, Crescent Wing, and Fire Attack passed the builder's initial geometry and named-contact checks unchanged. The builder re-executes from this amended directive on the same branch.

---

DIRECTIVE: BattleVibes, pass 16, target version v3.5.0, pass name "True engagement choreography".

Goal: every doctrine shows its ancient tactic correctly: the named units close into real contact (frontal, flank, or rear), the engaged pairs stay locked through the final frame, and the enemy never drifts, hovers, or parts to avoid contact. The ancient tactic is the authoritative source; the waypoint tables below are the controller's dictated staging of each tactic and are binding subject only to the clearance valve in item 4.

Background: the pass 15 audit, completed at source on 2026-12-26, found the rosters, research, floors, tests, and re-baselining correct, but the enemy staging fails true engagement, as the user reported. Verified findings: in Hammer and Anvil the enemy never enters frontal contact with the anvil at any phase and drifts right from x=510 to x=580, ending shoulder-beside the anvil; in Double Envelopment the own center yields from y=300 to y=480 and the enemy line never comes within 92 units of it in any phase, so the pocket floor never engages; in Fire Attack the builder's own gate report discloses the enemy formation gap growing from 120 to 200 as the friendly elements charge, so the enemy parts to open a corridor. Rectangle adjacency was counted as contact by the pass 15 metrics; adjacency is not engagement. This pass replaces proxy metrics with a named engagement contract and dictated waypoints.

Scope (implement exactly this, nothing more):

1. The engagement contract, binding on every doctrine. Each doctrine names its engagement pairs and the phase contact is established. Frontal contact: the pair meets along the axis of advance with an x-overlap of at least 8 units and a rectangle-surface gap between 2 and 8 units. Flank contact: a y-overlap of at least 8 units and an x-gap between 2 and 12 units. Rear contact: an x-overlap of at least 8 units and a y-gap between 2 and 13 units. Once a pair is in contact it stays coupled: in every later phase the pair's gap changes by at most 4 units, and the gap never exceeds 13 units through the final frame. No enemy unit breaks contact or turns away from an opponent in reach. Adjacent enemy units never increase the gap between themselves in any phase after the doctrine's strike lands (no parting, ever). Every enemy unit's y coordinate is nondecreasing from deployment to the final frame. The enemy does not move laterally except while folded by a force locked on its flank (the oblique roll), and any lateral movement never increases the distance to its locked opposite.
2. The dictated waypoint tables below are the choreography of record. Implement them exactly, with the move styles listed (charge for attacks and presses, maneuver for rides and the yielding anvil, enemy for enemy movement) and numbered labels marking each doctrine's featured maneuver steps, following the pass 15 label convention. Unit ids, rosters, names, and registry entries are unchanged from pass 15. The tables were authored by the controller from the recorded tactics; each doctrine's note states its source and why the staging shows the mechanism.
3. Per-doctrine staging notes (the authoritative sources).
- Hammer and Anvil, Gaugamela 331 BC: the anvil fixes the enemy frontally and gives ground grudgingly in lockstep while the enemy presses; the single hammer sweeps the wide left lane, gets behind the enemy, and charges into its rear; the final frame sandwiches the enemy between anvil (front, gap 2) and hammer (rear, gap 13). The enemy never moves laterally.
- Double Envelopment, Cannae 216 BC: the center meets the mass frontally and yields in lockstep (gaps 2 throughout, the pair never separates); the African wings wheel inward onto the advancing line's flanks (gap 4); the cavalry reserve sweeps the outer lane, crosses behind, and seals the rear (gap 13). The pocket closes on all four sides around an enemy that pressed forward into it all animation.
- Reserve Countercharge, Hohenfriedberg 1745: the line locks the Austrian line frontally and yields in lockstep under its press; the Bayreuth dragoons ride the outer right lane and countercharge onto the exposed grenadiers' flank (gap 8). The grenadiers stand (exposed battalions); they do not dodge.
- Crescent Wing, Cannae 216 BC (the bow): the convex center meets the enemy frontally (gap 2 from the clash onward), yields in lockstep into concavity while the enemy line keeps advancing, and the horns close onto its flanks (gap 4). The bow closes around an enemy that pressed into it.
- Feigned Retreat, Hastings 1066: the feigning element (the Breton cavalry action abstracted to the center element per the roster) falls back; the wall breaks and pursues, converging on the fugitive's lane and pressing deep; the element wheels and meets the pursuit head-on (frontal gap 2 with both pursuers); the wings lock both flanks (gap 4) and the cavalry element closes behind as support. The pursuit never turns back; it is cut off in contact. The diagram shows one decisive cycle of the twice-recorded feint, the second repetition being the identical mechanism; the historiographical debate is disclosed as in pass 15.
- Oblique Order, Leuthen 1757: the refused wing locks the enemy's fixed wing frontally (gap 2 from the second phase) and yields in lockstep under its press; the reinforced leading wing advances in echelon, strikes the enemy flank (gap 4), and rolls it: the struck unit folds back-left in detail under the flank lock (the lock holds at gap 4 through the fold), and the line compresses until the folded flank stands edge-to-edge with the center. The enemy advances throughout and is beaten in detail; it never disengages.
- Ambush, Lake Trasimene 217 BC: the column marches down the lane into the kill zone; the forward screen meets its head frontally and stops it (gap 2); the concealed cavalry strike both flanks (gap 8); the defile blocker rides the far left, comes up behind the column, and seals the rear (gap 11). The column is boxed on front, both flanks, and rear, still in march order.
- Fire Attack, Sun Tzu, The Art of War chapter 12, with Red Cliffs 208 AD: the fire assault lands as a cavalry sweep; the disordered enemy CONDENSES (it huddles; it does not part); the main line follows up at the height of the confusion and locks the pair frontally (gap 2); the exploitation element and the fire wing lock both flanks (gaps 4 and 8). The disordered enemy holds: "the prime object of attacking with fire is to throw the enemy into confusion", and a confused enemy does not act; the per-phase enemy-mover floor is relaxed for this doctrine's final phase only, with that citation in the gate report.
4. Clearance valve: where continuous interpolated geometry validation finds a collision in a dictated table, make the minimal adjustment that clears it: move the friendly unit or its approach lane, prefer a lateral or approach-path change over a contact-position change, and never alter a contact pair's final gap beyond the contract bounds in item 1. Any single adjustment larger than 30 coordinate units, or any adjustment that breaks the contract, is a stop condition: stop before merging and report to the controller. Every adjustment, however small, is disclosed in the gate report with the collision it clears.
5. Floors, carried from pass 15 and re-stated: every doctrine keeps at least 3 phases; every post-deployment phase moves at least one enemy unit and at least two friendly units, except the disclosed Fire Attack final-phase relaxation; every enemy arrow remains at least 30 coordinate units long; every doctrine's final minimum opposing rectangle gap is at most 20 units (the dictated tables close at 2); continuous interpolated geometry validation and sampled checks pass under both games.
6. Unchanged: the rosters, unit ids, names, registry entries, and preset behavior from pass 15; the 1020x540 battlefield and its legacy scaling; the twelve-color palette; unit geometries; the GIF encoder and its specification suite; the online catalog; license metadata; the interface and editor; maps; the seed; and every registry mechanism. Nothing under seed/ changes.
7. Re-baselining ritual: this pass deliberately re-baselines the layout pins once again, by explicit user authorization of 2026-12-26, for this pass only; the GIF encoder and its specification suite are not re-baselined. All layout pins are re-pinned: scenario digests, phase lists, arrow and maneuver counts, protected objectives, and engagement metrics. The changelog row records the re-baselining.
8. Tests: re-pin the deep scenario layout suite to the dictated tables; re-author the protected-lane suite to the new layouts; add per doctrine an engagement-contract test that pins the contract of item 1: the named pairs, each pair's contact type and establishment phase, the gap bounds at contact and in the final frame, the coupling bound (gap change at most 4 across later phases, never above 13), the no-parting bound on adjacent enemy units after the strike lands, and the nondecreasing enemy y. All existing behavioral, loading, export, and model tests remain green; the suite performs no network access.
9. Disclosure: the gate report carries the per-doctrine contract statement (pairs, contact phases, final gaps), the complete adjustment log from the clearance valve, the complete unit, waypoint, and arrow appendix as in passes 13 to 15, and every delegated choice.
10. Version ritual: update SPECIFICATION.md to v3.5.0 with one append-only changelog row.

The dictated waypoint tables (coordinates are (x, y); styles: c = charge, m = maneuver, e = enemy; labels mark the featured maneuver steps):

Hammer and Anvil (pairs: bi-ri frontal from phase 2, coupled to the end; cl-ri rear at phase 5).
Units: bi Anvil Infantry (own), cl Hammer Cavalry (own), ri Enemy Infantry (enemy).
- Deployment: bi (510,420), cl (180,440), ri (510,170).
- Phase 2 "Fix the front": bi (510,300) c, ri (510,270) e, cl (180,360) m.
- Phase 3 "Press the anvil": bi (510,330) c, ri (510,300) e, cl (140,240) m.
- Phase 4 "Rear approach": bi (510,360) c, ri (510,330) e, cl (300,110) m.
- Phase 5 "Rear charge": bi (510,390) c, ri (510,360) e, cl (510,320) c.

Double Envelopment (pairs: c-ec frontal from phase 2, coupled to the end; lw-el flank at phase 4; rw-er flank at phase 4; lc-ec rear at phase 5).
Units: c Center (own), lw Left Wing (own), rw Right Wing (own), lc Cavalry Reserve (own), el Enemy Left, ec Enemy Core, er Enemy Right (enemy).
- Deployment: c (510,290), lw (330,340), rw (690,340), lc (150,450), el (390,170), ec (510,170), er (630,170).
- Phase 2 "Clash of centers": c (510,250) c, lc (120,250) m, el (390,220) e, ec (510,220) e, er (630,220) e.
- Phase 3 "Controlled yield": c (510,300) m, lc (250,100) m, el (390,270) e, ec (510,270) e, er (630,270) e.
- Phase 4 "Wings wheel inward": c (510,340) m, lw (322,310) m, rw (698,310) m, el (390,310) e, ec (510,310) e, er (630,310) e.
- Phase 5 "Seal the rear": c (510,380) m, lw (322,350) m, rw (698,350) m, lc (510,310) c, el (390,350) e, ec (510,350) e, er (630,350) e.

Reserve Countercharge (pairs: own-inf-enemy-inf frontal from phase 2, coupled to the end; reserve-enemy-right flank at phase 4).
Units: own-inf Line Infantry (own), reserve Bayreuth Dragoons (own), enemy-inf Austrian Line (enemy), enemy-right Exposed Grenadiers (enemy).
- Deployment: own-inf (510,400), reserve (510,490), enemy-inf (510,170), enemy-right (710,170).
- Phase 2 "Fix the front": own-inf (510,290) c, reserve (600,470) m, enemy-inf (510,260) e, enemy-right (710,240) e.
- Phase 3 "Dragoons ride the flank": own-inf (510,330) c, reserve (900,260) m, enemy-inf (510,300) e, enemy-right (710,280) e.
- Phase 4 "Countercharge": own-inf (510,360) c, reserve (778,280) c, enemy-inf (510,330) e. (enemy-right holds: exposed grenadiers standing.)

Crescent Wing (pairs: center-enemy-center frontal from phase 2, coupled to the end; left-enemy-left flank at phase 4; right-enemy-right flank at phase 4).
Units: center Center Bow (own), left Left Wing (own), right Right Wing (own), enemy-left, enemy-center, enemy-right (enemy).
- Deployment: center (510,280), left (330,360), right (690,360), enemy-left (390,170), enemy-center (510,170), enemy-right (630,170).
- Phase 2 "Convex clash": center (510,240) c, left (320,340) m, right (700,340) m, enemy-left (390,210) e, enemy-center (510,210) e, enemy-right (630,210) e.
- Phase 3 "Controlled yield": center (510,290) m, left (300,300) m, right (800,300) m, enemy-left (390,260) e, enemy-center (510,260) e, enemy-right (630,260) e.
- Phase 4 "The bow closes": center (510,350) m, left (322,320) c, right (698,320) c, enemy-left (390,320) e, enemy-center (510,320) e, enemy-right (630,320) e.

Feigned Retreat (pairs: center-enemy-left and center-enemy-right frontal from phase 4, coupled to the end; left wing-enemy-left flank at phase 5; right wing-enemy-right flank at phase 5).
Units: center Feigning Element (own), left Left Wing (own), right Right Wing (own), cavalry Turning Cavalry (own), enemy-left Left Pursuit (enemy), enemy-right Right Pursuit (enemy).
- Deployment: center (510,340), cavalry (560,300), left (320,420), right (680,420), enemy-left (440,160), enemy-right (580,160).
- Phase 2 "Feigned flight": center (510,440) m, cavalry (760,390) m, enemy-left (455,280) e, enemy-right (565,280) e.
- Phase 3 "Pursuit commits deep": center (510,480) m, cavalry (760,430) m, left (400,430) m, right (650,430) m, enemy-left (475,380) e, enemy-right (585,380) e.
- Phase 4 "The turn": center (510,450) c, cavalry (750,480) m, enemy-left (480,420) e, enemy-right (550,420) e.
- Phase 5 "Cut off": center (510,480) c, cavalry (560,510) m, left (400,450) c, right (620,450) c, enemy-left (468,450) e, enemy-right (552,450) e.

Oblique Order (pairs: refused-enemy-left frontal from phase 2, coupled to the end; lead-enemy-right flank from phase 3, the lock holding through the fold).
Units: lead Leading Wing (own), support Echelon Support (own), refused Refused Flank (own), enemy-left Fixed Austrian Wing, enemy-center Austrian Center, enemy-right Austrian Flank (enemy).
- Deployment: lead (780,400), support (660,430), refused (330,350), enemy-left (330,170), enemy-center (510,170), enemy-right (690,170).
- Phase 2 "Echelon advance": lead (780,300) m, support (660,340) m, refused (330,340) m, enemy-left (330,310) e, enemy-center (510,210) e, enemy-right (690,210) e.
- Phase 3 "Oblique strike": lead (758,240) c, support (760,290) m, refused (330,370) m, enemy-left (330,340) e, enemy-center (510,240) e, enemy-right (690,240) e.
- Phase 4 "Roll in detail": lead (688,270) c, support (770,300) m, refused (330,400) m, enemy-left (330,370) e, enemy-center (510,270) e, enemy-right (620,270) e.
- Phase 5 "Fold complete": lead (642,300) c, support (710,330) m, refused (330,430) m, enemy-left (330,400) e, enemy-right (574,300) e. (enemy-center holds at (510,270).)

Ambush (pairs: forward-enemy-lead frontal from phase 4; hidden-left-enemy-lead and hidden-right-enemy-lead flank from phase 4; blocker-enemy-rear rear at phase 4).
Units: forward Forward Screen (own), hidden-left Concealed Left (own), hidden-right Concealed Right (own), blocker Defile Blocker (own), enemy-lead Roman Lead (enemy), enemy-rear Roman Rear (enemy).
- Deployment: forward (510,400), hidden-left (240,340), hidden-right (780,340), blocker (320,470), enemy-lead (510,180), enemy-rear (510,100).
- Phase 2 "Lure the column": forward (510,330) m, hidden-left (240,280) m, hidden-right (780,280) m, blocker (170,320) m, enemy-lead (510,240) e, enemy-rear (510,180) e.
- Phase 3 "Spring the trap": forward (510,370) m, hidden-left (420,290) c, hidden-right (600,290) c, blocker (180,180) m, enemy-lead (510,300) e, enemy-rear (510,240) e.
- Phase 4 "Seal and strike": hidden-left (442,340) c, hidden-right (578,340) c, blocker (510,252) c, enemy-lead (510,340) e, enemy-rear (510,290) e. (forward holds at (510,370), locked with the lead at gap 2; enemy-rear marches to (510,290), sealed by the blocker at gap 11.)

Fire Attack (pairs: main-center-enemy-left and main-center-enemy-right frontal from phase 3; exploit-enemy-left flank at phase 3; fire-wing-enemy-right flank at phase 3).
Units: fire-wing Fire Assault (own), main-center Main Line (own), exploit Exploitation Element (own), enemy-left Disordered Left (enemy), enemy-right Disordered Right (enemy).
- Deployment: fire-wing (850,430), main-center (510,430), exploit (350,460), enemy-left (460,190), enemy-right (560,190).
- Phase 2 "Fire assault lands": fire-wing (760,300) c, main-center (510,340) m, exploit (420,380) m, enemy-left (470,230) e, enemy-right (550,230) e.
- Phase 3 "Follow up at the height of confusion": main-center (510,260) c, exploit (402,230) c, fire-wing (618,230) c. (The disordered pair holds: the disclosed final-phase floor relaxation.)

Working discipline:

- Branch: vibe/engaged-tactics-v3500 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing, including the new engagement-contract tests.
- Gate report as the merge pull request body before merging: what was built, the per-doctrine contract statement, the complete clearance-valve adjustment log, test results, every delegated choice, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "True engagement choreography: controller-dictated waypoints with the enemy closing into real contact v3.5.0 (squash of the engaged tactics pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: this pass deliberately re-baselines the doctrine and preset layout pins by explicit user authorization (2026-12-26), for pass 16 only; the GIF encoder and its specification example are not re-baselined. All non-layout ground truths remain unchanged.

Out of scope: roster changes, new doctrines or unit card types, simulation or combat behavior, dimension changes, GIF specification changes, seed changes, interface changes, and any feature beyond the scope above.
