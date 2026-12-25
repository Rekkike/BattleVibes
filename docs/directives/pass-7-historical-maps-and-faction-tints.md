# BattleVibes Pass 7 Directive (Historical Maps and Faction Tints, v2.4.0)

Released singly on 2026-12-25 by the controller session, by decision of the user. Execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 7, target version v2.4.0, pass name "Historical maps and faction tints".

Goal: make openly licensed historical battle maps available as online backgrounds fetched at runtime with visible attribution, and make a loaded faction tint its units in faction colors. Both features are rendering-only: the user decided that maps, armies, and settings stay cosmetic, so the animation engine, scenario model, and export behavior remain unchanged.

Background of the decision: the user asked whether actual battle maps of Total War: Three Kingdoms could be fetched from the game online. The controller verified that the game's maps and art are copyrighted SEGA and Creative Assembly assets that cannot be shipped or fetched into this public application, and the user chose openly licensed online historical maps instead, together with faction color tints.

Scope (implement exactly this, nothing more):

1. Online historical map catalog (Three Kingdoms): a curated catalog of openly licensed historical maps of Three Kingdoms battles and campaigns is delegated to the builder's judgment within these constraints: every entry is a public domain or CC BY or CC BY-SA work, its license verified against the source file page at authoring time; every entry records the image URL, the source file page URL, the author or source, and the license; at least one entry covers the Red Cliffs (Chi Bi) campaign of 208 and, if a cleanly licensed one exists, one covers Guandu (200); the catalog stores links and metadata only and no third-party image file is added to the repository. The catalog contents are disclosed in the gate report and become pinned by tests. Candidate sources verified by the controller include the Battle of Red Cliffs 208 maps on Wikimedia Commons (CC BY-SA and public-domain self licensing) and the Guandu battle map in the Commons category for the battle, license to be verified.
2. Runtime fetch and rendering: selecting an online map fetches the image at runtime from its host (a CORS-permitting host such as upload.wikimedia.org, requested with the crossorigin attribute) and draws it as the battle background beneath the existing grid, scaled to fit the battlefield. Online maps are selectable for Total War: Three Kingdoms; Custom battle keeps its current map set. Map loading changes only the background and preserves the scenario and playback state.
3. Attribution: while an online map is active, the app displays visible attribution: the map title, author or source, license, and a link to the source file page.
4. Graceful fallback: if a fetch fails (offline, blocked, or a moved file), the app falls back to the blank parchment background, remains fully usable, and shows the failure in the UI. The existing procedural maps remain available and unchanged.
5. Faction color tints (Three Kingdoms): when a Three Kingdoms faction is loaded, units added from that faction render in that faction's colors. The color assignment is delegated to the builder's judgment within these constraints: historically grounded convention where reasonable; the three factions are visually distinct from each other and from enemy red; without a loaded faction the rendering is exactly the current original palette. The chosen colors are disclosed in the gate report and become pinned by tests. Custom battle has no factions and keeps the default palette. Enemy units remain clearly identifiable in every mode.
6. Tests: pin catalog integrity (each entry has the four required fields and an allowed license); pin the fetch-mocked background rendering and the attribution display; pin the failed-fetch fallback; pin faction tint rendering for each faction; pin default rendering parity when no faction is loaded. All existing tests remain green and no pinned ground truth is re-baselined. The test suite performs no network access; all fetches are mocked.
7. Version ritual: update SPECIFICATION.md to v2.4.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/maps-tints-v2400 from main (session suffix appended per builder discipline).
- Close condition: CI green on the branch with all tests passing.
- Gate report as the merge pull request body before merging: what was built, test results, every delegated choice (catalog contents with licenses, tint colors, scaling approach) and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Historical maps and faction tints: openly licensed online map backgrounds with attribution and faction-colored units v2.4.0 (squash of the historical maps and faction tints pass)".
- After merging, report the merge SHA and stop; the controller audits at source.

Pinned ground truths: all previously pinned ground truths remain unchanged; they are authored under default rendering, which this pass does not alter.

Out of scope: uploaded image backgrounds (parked by the user decision), redrawn procedural historical maps, terrain effects on movement or any animation-engine or behavior change, deployment presets, Custom battle faction tints, map authoring tools, and any feature beyond the scope above.
