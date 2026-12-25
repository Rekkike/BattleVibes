# BattleVibes

BattleVibes is an interactive tool for authoring, animating, and exporting battle tactics and maneuver diagrams. It began as a diagram tool for Total War: Three Kingdoms battlefield doctrines and is growing into a game-aware battle planner.

## Status

Seed state, version v0.0.1, established December 25, 2026. The repository currently contains the validated seed from the founding session:

- `seed/tactic-animator-v0.jsx` — the complete v0 application: a React single-file tactic animator with a 680x360 battlefield, rectangular unit blocks with per-type fill patterns, phased maneuver keyframes, charge and maneuver arrows, eased playback, and export to animated GIF, PNG, and JSON.
- `seed/gif/giflib.js` — a pure JavaScript GIF89a encoder and decoder (LZW compression and decompression, multi-frame writing with looping, palette quantization). Validated against the GIF89a specification's worked LZW example and by byte-exact roundtrips.
- `seed/gif/suite.js` — the validation suite for the GIF library. All 14 checks pass under Node 22.
- `seed/gif/app_test.js`, `seed/gif/geo_test.js` — validation scripts for the application logic and preset layout geometry.
- `SPECIFICATION.md` — the specification of record with the version ritual and the roadmap.
- `docs/ENVIRONMENT_DISCIPLINE.md` — the standing working rules for this repository.

## Roadmap

- v0 (seed, present): the single-file tactic animator described above.
- v0.1: project bootstrap. The seed is ported into a Vite plus React plus Vitest scaffold with the GIF library extracted into tested modules and continuous integration.
- v2: game-aware planning. A game registry with a Total War: Three Kingdoms entry and a game-agnostic entry; per-game libraries of 2D top-down battle maps; faction-based army rosters that can be loaded and placed on the battle map; optional enemy unit placement; and generic unit cards (spear infantry, axe infantry, cavalry, general, and similar).

## How this repository is worked

The project follows the worksuite pattern: a controller session verifies the repository at source, keeps the ledger and the state of record, and releases one directive at a time; a builder session implements exactly one directive per pass, reports before merge, and squash merges a single commit above the main branch. The full rules are in `docs/ENVIRONMENT_DISCIPLINE.md`, and the specification of record is `SPECIFICATION.md`.
