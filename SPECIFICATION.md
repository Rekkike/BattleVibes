# BattleVibes Specification of Record

Current version: v3.6.0 (atlas art style and single game)
Last updated: 2026-12-26

## 1. Purpose

BattleVibes is a tool for drawing, animating, and exporting battle tactics and maneuver diagrams. The user authors a scenario by placing unit blocks on a battlefield, defining maneuver phases, and annotating movements with arrows; the tool renders the animation and exports it as an animated GIF, a static PNG, or a JSON scenario file. The tool illustrates doctrine; it does not simulate combat.

## 2. v0 features (seed, present)

- Battlefield: a 680x360 canvas on a parchment background with a flat-design palette of twelve colors.
- Units: rectangular blocks in two sides (own, blue; enemy, red), each with a fill pattern by type: spearmen use diagonal stripes, sword and shield infantry use solid fill, archers use dots, cavalry use chevrons, and the general uses a star.
- Phases: an ordered list of maneuver stages. Each unit has sparse per-phase keyframes; a unit without a keyframe in a phase inherits its previous position.
- Arrows: per-phase annotations in three styles: solid for charges, dashed for maneuvers, and dashed in the enemy color for enemy movements. Arrows may bend.
- Playback: play and pause with eased interpolation between phase positions; the timeline uses a linear phase coordinate and applies easing exactly once, at draw time. Arrows grow during their segment. Speed control and loop toggle are provided.
- Presets: Hammer and Anvil (corrected doctrine: cavalry starts on the flanks, maneuvers behind the enemy infantry line, then charges into their rear, with numbered badges 1 and 2), Double Envelopment (wings swing around both flanks with cavalry on the outer lanes), and Blank.
- Export: animated GIF rendered offscreen and encoded by the in-repository pure JavaScript GIF89a encoder; PNG of the current frame; JSON save and load of the whole scenario.

## 3. v0.1 requirements (project bootstrap)

- Scaffold: Vite with React and Vitest, on Node 22, deployed by GitHub Pages.
- The seed application is ported as the working base application without behavior change.
- The GIF encoder and decoder are extracted into library modules with tests that pin the specification example bytes, byte-exact roundtrips, the container roundtrip, and the preset layout geometry.
- Continuous integration runs the test suite on every push; deployment to GitHub Pages follows the main branch.

## 4. v2 design direction (agreed 2026-12-25)

- Game registry: the application opens with a game selector. Registry entries: Total War: Three Kingdoms and a game-agnostic entry.
- Battle maps: after a game is selected, the user may load any of that game's 2D top-down battle maps as the battlefield background.
- Armies: custom armies based on faction. For Three Kingdoms, faction rosters define the units available to place. Units from the loaded army are placed on the battle map.
- Enemy units: placing enemy units is supported but optional; a scenario may also be authored against an implied enemy.
- Generic cards: independent of any roster, the user may select and place generic unit cards: spear infantry, axe infantry, other infantry types, cavalry, and general.
- All v0 animation and export features remain available across every mode.

## 5. Non-goals

- No 3D rendering, no real-time combat simulation, and no rules enforcement. The tool draws and animates diagrams.
- No server component in v0 or v2; the application is static and runs entirely in the browser.

## 6. Version ritual

Every released pass updates this section: the current version line at the top, and one row in the changelog. The changelog table is append-only.

## 7. Changelog

| Version | Date | Pass | Notes |
|---------|------|------|-------|
| v0.0.1 | 2026-12-25 | Founding seed | Seed commit carrying the validated v0 tactic animator, the GIF library, and the validation scripts. |
| v0.1.0 | 2026-12-25 | Project bootstrap | Vite plus React plus Vitest scaffold on Node 22; the v0 application ported unchanged; the GIF encoder and decoder extracted into tested library modules under src/gif/ with palette quantization unified on the improved buildNearestLut; Vitest suite pinning the specification LZW example, byte-exact roundtrips, the multi-frame container roundtrip, and preset layout geometry; GitHub Actions running the tests on push and deploying to GitHub Pages on main. |
| v0.2.0 | 2026-12-25 | Game registry and selector | Added the two-entry game registry for Total War: Three Kingdoms and Custom battle, an opening game selector, and an in-app active-game switch that preserves the current scenario; retained the complete v0 animator and export capability under both games with registry, selector, and feature-parity tests. |
| v2.0.0 | 2026-12-25 | Battle maps | Added per-game procedural battle-map libraries using only the existing twelve-color palette: Blank parchment for Custom battle, and Blank parchment, Guandu Plain, and Chi Bi River for Three Kingdoms. Map loading changes only the background selection, preserves scenario and playback state, and is covered by rendering and GIF byte-roundtrip tests. |
| v2.1.0 | 2026-12-25 | Faction armies | Added Cao Wei, Shu Han, and Sun Wu faction rosters built from the five existing unit types, plus a faction-free Custom battle roster. Added per-game army loading and an army panel whose roster additions append ordinary own-blue units without replacing the current scenario. |
| v2.2.0 | 2026-12-25 | Enemy placement and generic cards | Added optional own or enemy side selection to army and generic-card placement while preserving the original unit palette. Added universal Spear infantry, Axe infantry, Guard infantry, Cavalry, and General cards; the new 64x28 axe and guard blocks use crossed-stroke and outlined-shield patterns within the existing flat palette. |
| v2.3.0 | 2026-12-25 | Doctrine library | Added browsable four-entry doctrine libraries under both games: Hammer and Anvil, Double Envelopment, Reserve Countercharge, and Crescent Wing. Doctrine loading is explicit and replaces the scenario only on user action, direct GIF export uses the existing exporter, and every layout passes continuous interpolated geometry validation. |
| v2.4.0 | 2026-12-25 | Historical maps and faction tints | Added a three-entry Wikimedia Commons catalog for Red Cliffs and Guandu with verified CC BY-SA metadata, runtime anonymous-CORS image loading, aspect-preserving backgrounds beneath the existing grid, visible attribution, and blank-parchment failure fallback. Added per-unit Three Kingdoms faction tints using the original palette: Cao Wei blue, Shu Han amber, and Sun Wu gray, while enemy units remain red and default rendering remains unchanged. |
| v2.5.0 | 2026-12-25 | Map authoring tool | Added a distinct authoring mode for bounded rectangle terrain in five original-palette styles: Water, Field, Road, Forest, and Hill. Users can create, move, resize, restyle, and delete shapes through the authoring panel. The optional customMap scenario field drives a selectable Custom map background beneath the existing grid, survives JSON save and load, and renders through the unchanged GIF and PNG paths without altering scenarios that have no authored map. |
| v2.6.0 | 2026-12-25 | Doctrine expansion | Added Feigned Retreat, Oblique Order, Ambush, and Fire Attack to both per-game doctrine libraries using only existing units, phases, arrows, and palette colors. The seven-unit Feigned Retreat and Ambush layouts use four phases, the seven-unit Oblique Order uses three phases, and the six-unit Fire Attack uses three phases. Every new layout passes continuous and sampled geometry validation, loads only on explicit user action, and exports directly through the existing exporter while the original four doctrines remain unchanged. |
| v2.7.0 | 2026-12-25 | Interface review | Reorganized the side panels into Scenario, Forces, and Doctrines tabs while keeping every existing feature mounted and reachable. Added a near-fullscreen map focus mode with playback controls alongside the canvas, automatic focus exit for map authoring, a narrower default side column, and an accessible playback-range label. Battlefield dimensions, coordinates, scenario behavior, doctrine layouts, rendering, and GIF and PNG output remain unchanged. |
| v3.0.0 | 2026-12-25 | Battlefield enlargement | Enlarged the battlefield from 680x360 to 1020x540 and deliberately re-baselined every layout pin. Re-authored all three presets and all eight doctrines with 12 units and four or five phases per doctrine, substantial derived maneuver arrows, and continuous plus sampled geometry validation. Rescaled procedural maps, online-map fitting, and custom terrain authoring; added battlefield version 2 to JSON saves and proportional 1.5 scaling for legacy keyframes, arrows, and terrain. The twelve-color palette, unit geometries, online catalog and license metadata, GIF encoder, and GIF specification suite remain unchanged. |
| v3.1.0 | 2026-12-26 | Preset expansion | Added all six remaining doctrines to the starting-scenario selector alongside the unchanged Hammer and Anvil, Double Envelopment, and Blank canvas options. New options use full per-game registry ids and display-name labels in registry order. Every preset resolves through the exact shared doctrine factory, registry-specific selections map to their equivalent entry when switching games without replacing the scenario, and the Custom scenario marker convention remains unchanged. No layout, coordinate, rendering, export, or scenario model changed. |
| v3.2.0 | 2026-12-26 | Active engagements | Re-authored all eight doctrines with two-sided choreography and deliberately re-baselined every layout pin for this pass only. Every post-deployment phase now moves at least two friendly units and one enemy unit, every enemy response uses an arrow at least 30 coordinate units long, and every doctrine closes to a final opposing rectangle gap of 20 units or less. Friendly tactical intents, shared preset factories, the 1020x540 battlefield and legacy scaling, unit geometries, palette, GIF encoder and specification suite, online catalog, and license metadata remain unchanged. Continuous and sampled geometry validation passes under both games. |
| v3.3.0 | 2026-12-26 | Successful maneuver choreography | Re-authored enemy waypoints in all eight doctrines so active advances and presses preserve each featured maneuver's protected route and successful objective. Added objective protected-lane tests under both games and deliberately re-baselined every layout pin for this pass only. Preserved both-sides movement floors, enemy arrows of at least 30 units, final opposing rectangle gaps of at most 20 units, continuous and sampled geometry validation, and all non-layout ground truths. The only friendly adjustments move the two Ambush concealed cavalry final landings outward to clear the kill zone. |
| v3.4.0 | 2026-12-26 | Focused historical doctrines | Reduced every doctrine to a focused roster of three to seven existing unit cards and re-authored staging, phase order, and waypoints from the named historical records. Engaged enemy units now remain committed without upfield reversals through the final frame, with doctrine-specific contact or recorded end states pinned by new tests under both games. Deliberately re-baselined every layout pin for this pass only. Preserved all movement floors without relaxation, enemy arrows of at least 30 units, final opposing rectangle gaps of at most 20 units, continuous and sampled geometry validation, and every non-layout ground truth. |
| v3.5.0 | 2026-12-26 | True engagement choreography | Re-authored all eight doctrines from controller-dictated waypoints with named frontal, flank, and rear contacts, establishment phases, coupling bounds, decisive strike phases, and post-strike no-parting checks. Added exact engagement-contract tests under both games and deliberately re-baselined every layout pin for this pass only. Preserved focused rosters and registry behavior, movement floors with the disclosed Fire Attack final-phase enemy-mover relaxation, enemy arrows of at least 30 units, final opposing rectangle gaps of at most 20 units, continuous and sampled geometry validation, and every non-layout ground truth. No clearance-valve adjustment was required. |
| v3.6.0 | 2026-12-26 | Atlas art style and single game | Restyled every unit block with category-based atlas hatching, internal fitted white nameplates, serif canvas typography, and a double neatline while preserving the original palette, block geometry, arrow semantics, and parchment field. Removed the game selector, active-game options, faction selector and tints, selector-only historical and online maps, and their modules; the app now opens directly into one animator with one unprefixed eight-doctrine registry and the unchanged custom roster and generic cards. Frozen choreography, the engagement contract, protected lanes, unit rectangles, battlefield dimensions, and the GIF specification suite remain unchanged. |
