# BattleVibes Pass 17 Directive (Atlas Art Style and Single Game, v3.6.0)

Released singly on 2026-12-26 by the controller session, by decision of the user, recorded in substance verbatim: the original app was better than the controller's guide PDF battle maps, which are judged a waste of picture generation; the app should be updated instead, in the atlas art style, removing the game options since the Three Kingdoms option does nothing anyway; the builder is NOT allowed to use the moves from the controller's most recent guide renderings, as they are judged useless nonsense that show nothing; and the atlas art style is approved for the blocks themselves. Execution rules are in [the directive list](README.md). Execute after pass 16; branch from the then-current main.

## Verified background (controller, at source, 2026-12-26)

- main heads at the pass 16 squash merge 413d968a8d7ac4206bda4d370bc8c139bc7310a3; SPECIFICATION.md reads v3.5.0.
- The game selector (GameSelector and GameRoot in src/App.jsx; src/games/registry.js and src/games/selection.js) offers exactly two entries, "Total War: Three Kingdoms" (id `three-kingdoms`) and "Custom battle" (id `custom-battle`), and both lead to the same Animator.
- src/doctrines/registry.js maps both game ids to the same eight doctrine makers under the id prefixes `tk-` and `custom-`; no doctrine, preset, map, or choreography differs between the entries.
- The only three-kingdoms-specific behavior is cosmetic: the faction selector (FACTIONS in src/armies/registry.js: Cao Wei, Shu Han, Sun Wu) recolors the own units through FACTION_TINTS in src/armies/tints.js (blue, amber, gray); `factionIdForArmyUnit` and `tintForUnit` gate on `gameId === "three-kingdoms"`.
- The unit rendering (drawUnit in src/draw.js): flat fill rectangles in the side colors (own in the blue family, enemy in the red family; COL in src/model/scenario.js), small internal type patterns (spearmen diagonals, archer dots, cavalry chevrons, crossed and shields patterns, a star for the general), a dark border, and the unit name in sans-serif text beneath the block.
- The user's verdict that the Three Kingdoms option does nothing is confirmed at source up to that faction recoloring.

## Item 1: atlas art style for the unit blocks

Restyle the unit blocks to the conventional academic battle-atlas idiom, the style the user approved on the Cannae atlas prototype, with the app palette as the color anchor:

- Flat two-tone blocks: own side in the blue family, enemy side in the red family; the current belligerent color anchoring is kept and no new side colors are introduced.
- Standard hatch patterns drawn inside every block by unit category, replacing the current internal patterns: cross-hatch for heavy infantry (spearmen and every heavy type), a single diagonal for cavalry, stipple for light troops (archers), solid fill for veteran and general units; the general may keep its star inside its solid block.
- White nameplates set directly on the blocks carrying each unit's name in dark text, replacing the name text beneath the block; each nameplate is sized to its block, its text never overflows the block, and the nameplate font shrinks if needed; the block never grows or moves to fit a nameplate.
- Serif typography for the canvas text (title, phase label, nameplates), the parchment field tone retained, and a neatline double frame around the battlefield. No terrain, no washes, no generated or painterly art: this pass restyles the blocks and the frame only.
- Arrow semantics are unchanged: solid charge, dashed maneuver, red dashed enemy, with the amber numbered phase labels.

## Item 2: single game, options removed

Remove the game options entirely:

- The app opens directly into the animator; the selector screen and the active-game select in the header are removed, together with src/games/registry.js, src/games/registry.test.js, src/games/selection.js, and their imports.
- The doctrine registry collapses to one unprefixed set of the same eight doctrines; the exact id scheme is delegated to the builder and disclosed in the gate report. `presetFactory` and the `tk-`/`custom-` mapping in `equivalentPresetId` are simplified or removed accordingly.
- The three-kingdoms faction selector, FACTIONS, FACTION_TINTS, and their gating functions are removed with their tests; the custom roster and the generic cards stay exactly as they are.
- Every file removal is listed in the gate report. Anything serving only the two-game selector goes; anything shared with the custom battle path stays.

## Item 3: choreography freeze (explicit prohibition)

By user decision the movements are frozen: no waypoint, phase order, phase count, timing, engagement, roster, unit id, or unit geometry changes in any doctrine. src/model/deepScenarios.js stays byte-identical (current file SHA at the pass 16 head: dc3ba9307c3a38bb30c92649c0a4c27b86ef5366). The builder is NOT allowed to use, copy, or adapt the moves from the controller's recent guide PDF renderings or the battle-map course data behind them; the user judged those maps useless nonsense that show nothing. The app's own pass 16 waypoint tables, the engagement contract, and the protected-lane suite are the sole choreography of record. The GIF specification suite is untouched.

## Item 4: tests and version ritual

- SPECIFICATION.md moves to v3.6.0 with one append-only changelog row describing this pass; the v3.5.0 and earlier rows stand.
- The engagement contract, protected-lane, geometry, and placement suites stay substantively unchanged: only mechanical doctrine-id updates are permitted where the collapsed registry requires them, each disclosed in the gate report; no assertion strength, bound, or waypoint value changes.
- Tests covering the removed game registry, selector, and faction tints are removed or amended; the interface and preset tests are amended for the single-game behavior (the app opens into the animator; one doctrine registry with eight doctrines).
- New assertions pin the atlas rendering where the suite already renders units: every unit type draws its prescribed hatch, and every block carries its nameplate text inside the block rectangle.

## Item 5: boundaries and stop conditions

- No layout pin re-baselining is authorized in this pass: the battlefield (W 1020, H 540) and every unit rectangle stay where they are; the restyle must not move or resize any unit block.
- Any change that would move a unit rectangle, alter a waypoint, require a deepScenarios.js edit, or break the engagement contract is a stop condition: stop before commit, restore clean main, and report.
- Style choices within the atlas idiom (exact hatch spacing, nameplate padding, neatline weight, serif font choice) are delegated to the builder and disclosed in the gate report.

## Mode

Single pass. Branch `vibe/atlas-blocks-v3600` (suffixed per the builder's convention), the manifest scoped to the restyle and the removals, the gate report listing every removal and every delegated style choice, self-graded against this directive, squash merged on PASS with the prescribed message "Atlas art style and single game: atlas blocks, nameplates, and the game options removed v3.6.0 (squash of the atlas blocks pass)", then stop and report the merge SHA. The controller audits at source.
