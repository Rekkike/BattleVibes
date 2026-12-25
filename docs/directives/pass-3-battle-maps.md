# BattleVibes Pass 3 Directive (Battle Maps, v2.0.0)

Released in the batch of 2026-12-25. Batch execution rules are in [the directive list](README.md).

---

DIRECTIVE: BattleVibes, pass 3, target version v2.0.0, pass name "Battle maps".

Goal: give each registry entry a library of 2D top-down battle maps that the user can load as the battlefield background, opening the v2 game-aware line.

Scope (implement exactly this, nothing more):

1. Per-game map libraries: after a game is selected, the user may load any of that game's maps as the battlefield background. The Custom battle entry keeps at least the blank parchment map present today; the Three Kingdoms entry carries named battle maps. The number and identity of the named maps are delegated to the builder's judgment within the constraints below and must be disclosed in the gate report.
2. Drawing approach: procedural drawing or PNG sprite assets is delegated to the builder's judgment by user decision; the choice and its reasons must be disclosed in the gate report.
3. Rendering constraints: map backgrounds must not break GIF export exactness. If maps render with the existing fixed twelve-color flat palette, quantization stays exact. If the palette is extended, the extension must be disclosed, applied through the same quantization path, and covered by tests; the pinned GIF ground truths must remain unchanged.
4. Loading behavior: loading a map replaces the battlefield background and nothing else; the current scenario, units, arrows, phases, and playback state survive loading unchanged. Switching maps or games never corrupts scenario state.
5. All existing features remain available and behaviorally unchanged under both games with a map loaded: authoring, animation, and GIF, PNG, and JSON export (the exported GIF renders the loaded map as its background).
6. Tests: pin the map library contents per game (ids and names); pin map loading (loading a map changes only the background); pin export parity with a map loaded (the existing suite stays green and the GIF byte-roundtrip stays intact). All existing tests remain green and no pinned ground truth is re-baselined.
7. Version ritual: update SPECIFICATION.md to v2.0.0 with one append-only changelog row.

Working discipline:

- Branch: vibe/battle-maps-v2000 from main (the builder session appends its branch suffix per its git discipline).
- Close condition: CI green on the branch with all tests passing.
- Before merging, produce a gate report as the merge pull request body: what was built, test results, every delegated choice and deviation, and the self-grade against the close conditions.
- Merge: one squash commit directly above main, message "Battle maps: per-game map libraries as battlefield backgrounds v2.0.0 (squash of the battle maps pass)".
- After merging, report the merge SHA and proceed to pass 4 per the directive list. Stop on trouble as defined there.

Pinned ground truths: all previously pinned ground truths remain unchanged (the specification LZW example bytes and image grid, the encoder and decoder conventions, the GCE 0x00 block terminator, the multi-frame container roundtrip, the preset layout geometry, the registry display names); the map library contents chosen by the builder become pinned by the new tests.

Out of scope: faction armies, enemy placement, generic unit cards, the doctrine library, any change to unit rendering or animation behavior, and any feature beyond the scope above.
