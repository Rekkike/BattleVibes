import { describe, it, expect, vi } from "vitest";
import { GAMES } from "../games/registry.js";
import { UNIT_TYPES } from "../model/scenario.js";
import { makeBlank } from "../model/presets.js";
import { getDoctrinesForGame } from "./registry.js";
import { validateDoctrineGeometry } from "./geometry.js";
import { exportDoctrineScenario, replaceScenarioWithDoctrine } from "./loading.js";
import { makeFeignedRetreat, makeObliqueOrder, makeAmbush, makeFireAttack } from "./expansion.js";

function u(id, name, type, side) {
  return [id, name, type, side];
}

function a(id, x1, y1, x2, y2, style, label) {
  return [id, x1, y1, x2, y2, style, 0, label, null, null];
}

function unitTuple(unit) {
  return [unit.id, unit.name, unit.type, unit.side];
}

function arrowTuple(arrow) {
  return [
    arrow.id,
    arrow.x1,
    arrow.y1,
    arrow.x2,
    arrow.y2,
    arrow.style,
    arrow.bend,
    arrow.label,
    arrow.fromUnit,
    arrow.toUnit,
  ];
}

const DEFINITIONS = [
  {
    id: "feigned-retreat",
    name: "Feigned Retreat",
    description: "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
    make: makeFeignedRetreat,
    units: [
      u("center", "Center", "infantry", "own"),
      u("left", "Left Wing", "infantry", "own"),
      u("right", "Right Wing", "infantry", "own"),
      u("cavalry", "Cavalry", "cavalry", "own"),
      u("enemy-left", "Enemy Left", "infantry", "enemy"),
      u("enemy-center", "Enemy Core", "spearmen", "enemy"),
      u("enemy-right", "Enemy Right", "infantry", "enemy"),
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          center: { x: 340, y: 280 },
          left: { x: 200, y: 300 },
          right: { x: 480, y: 300 },
          cavalry: { x: 100, y: 320 },
          "enemy-left": { x: 220, y: 120 },
          "enemy-center": { x: 340, y: 120 },
          "enemy-right": { x: 460, y: 120 },
        },
        arrows: [],
      },
      {
        name: "Feigned withdrawal",
        units: {
          center: { x: 340, y: 310 },
          left: { x: 180, y: 320 },
          right: { x: 500, y: 320 },
          "enemy-left": { x: 220, y: 180 },
          "enemy-center": { x: 340, y: 180 },
          "enemy-right": { x: 460, y: 180 },
        },
        arrows: [
          a("f1", 340, 280, 340, 310, "maneuver", "1"),
          a("f2", 200, 300, 180, 320, "maneuver", "1"),
          a("f3", 480, 300, 500, 320, "maneuver", "1"),
          a("f4", 220, 120, 220, 180, "enemy", ""),
          a("f5", 340, 120, 340, 180, "enemy", ""),
          a("f6", 460, 120, 460, 180, "enemy", ""),
        ],
      },
      {
        name: "Wings close",
        units: {
          left: { x: 260, y: 240 },
          right: { x: 420, y: 240 },
          cavalry: { x: 100, y: 240 },
        },
        arrows: [
          a("f7", 180, 320, 260, 240, "maneuver", "2"),
          a("f8", 500, 320, 420, 240, "maneuver", "2"),
          a("f9", 100, 320, 100, 240, "maneuver", "2"),
        ],
      },
      {
        name: "Encirclement",
        units: {
          left: { x: 260, y: 215 },
          right: { x: 420, y: 215 },
          cavalry: { x: 180, y: 215 },
        },
        arrows: [
          a("f10", 260, 240, 260, 215, "charge", "3"),
          a("f11", 420, 240, 420, 215, "charge", "3"),
          a("f12", 100, 240, 180, 215, "charge", "3"),
        ],
      },
    ],
  },
  {
    id: "oblique-order",
    name: "Oblique Order",
    description: "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
    make: makeObliqueOrder,
    units: [
      u("refused", "Refused Flank", "infantry", "own"),
      u("lead", "Leading Wing", "infantry", "own"),
      u("support", "Echelon Support", "spearmen", "own"),
      u("cavalry", "Flank Cavalry", "cavalry", "own"),
      u("enemy-left", "Enemy Left", "infantry", "enemy"),
      u("enemy-center", "Enemy Core", "spearmen", "enemy"),
      u("enemy-right", "Enemy Right", "infantry", "enemy"),
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          refused: { x: 180, y: 280 },
          lead: { x: 460, y: 300 },
          support: { x: 340, y: 300 },
          cavalry: { x: 580, y: 320 },
          "enemy-left": { x: 220, y: 140 },
          "enemy-center": { x: 340, y: 140 },
          "enemy-right": { x: 460, y: 140 },
        },
        arrows: [],
      },
      {
        name: "Echelon advances",
        units: {
          lead: { x: 460, y: 230 },
          support: { x: 340, y: 250 },
          cavalry: { x: 580, y: 260 },
        },
        arrows: [
          a("o1", 460, 300, 460, 230, "maneuver", "1"),
          a("o2", 340, 300, 340, 250, "maneuver", "1"),
          a("o3", 580, 320, 580, 260, "maneuver", "1"),
        ],
      },
      {
        name: "Roll up the line",
        units: {
          lead: { x: 460, y: 190 },
          support: { x: 400, y: 220 },
          cavalry: { x: 540, y: 200 },
        },
        arrows: [
          a("o4", 460, 230, 460, 190, "charge", "2"),
          a("o5", 340, 250, 400, 220, "charge", "2"),
          a("o6", 580, 260, 540, 200, "charge", "2"),
        ],
      },
    ],
  },
  {
    id: "ambush",
    name: "Ambush",
    description: "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
    make: makeAmbush,
    units: [
      u("forward-left", "Forward Left", "infantry", "own"),
      u("forward-right", "Forward Right", "spearmen", "own"),
      u("hidden-left", "Concealed Left", "cavalry", "own"),
      u("hidden-right", "Concealed Right", "cavalry", "own"),
      u("enemy-left", "Enemy Left", "infantry", "enemy"),
      u("enemy-center", "Enemy Core", "spearmen", "enemy"),
      u("enemy-right", "Enemy Right", "infantry", "enemy"),
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          "forward-left": { x: 300, y: 260 },
          "forward-right": { x: 380, y: 260 },
          "hidden-left": { x: 80, y: 320 },
          "hidden-right": { x: 600, y: 320 },
          "enemy-left": { x: 220, y: 120 },
          "enemy-center": { x: 340, y: 120 },
          "enemy-right": { x: 460, y: 120 },
        },
        arrows: [],
      },
      {
        name: "Lure into the kill zone",
        units: {
          "forward-left": { x: 300, y: 220 },
          "forward-right": { x: 380, y: 220 },
          "enemy-left": { x: 260, y: 180 },
          "enemy-center": { x: 340, y: 180 },
          "enemy-right": { x: 420, y: 180 },
        },
        arrows: [
          a("a1", 300, 260, 300, 220, "maneuver", "1"),
          a("a2", 380, 260, 380, 220, "maneuver", "1"),
          a("a3", 220, 120, 260, 180, "enemy", ""),
          a("a4", 340, 120, 340, 180, "enemy", ""),
          a("a5", 460, 120, 420, 180, "enemy", ""),
        ],
      },
      {
        name: "Flanks reveal",
        units: {
          "forward-left": { x: 300, y: 240 },
          "forward-right": { x: 380, y: 240 },
          "hidden-left": { x: 140, y: 240 },
          "hidden-right": { x: 540, y: 240 },
        },
        arrows: [
          a("a6", 80, 320, 140, 240, "maneuver", "2"),
          a("a7", 600, 320, 540, 240, "maneuver", "2"),
        ],
      },
      {
        name: "Kill zone strike",
        units: {
          "forward-left": { x: 300, y: 210 },
          "forward-right": { x: 380, y: 210 },
          "hidden-left": { x: 220, y: 220 },
          "hidden-right": { x: 460, y: 220 },
        },
        arrows: [
          a("a8", 300, 240, 300, 210, "charge", "3"),
          a("a9", 380, 240, 380, 210, "charge", "3"),
          a("a10", 140, 240, 220, 220, "charge", "3"),
          a("a11", 540, 240, 460, 220, "charge", "3"),
        ],
      },
    ],
  },
  {
    id: "fire-attack",
    name: "Fire Attack",
    description: "Break the enemy formation with fire, then assault the disordered line.",
    make: makeFireAttack,
    units: [
      u("fire-wing", "Fire Assault", "cavalry", "own"),
      u("main-left", "Main Left", "infantry", "own"),
      u("main-center", "Main Center", "spearmen", "own"),
      u("enemy-left", "Enemy Left", "infantry", "enemy"),
      u("enemy-center", "Enemy Core", "spearmen", "enemy"),
      u("enemy-right", "Enemy Right", "infantry", "enemy"),
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          "fire-wing": { x: 540, y: 300 },
          "main-left": { x: 260, y: 280 },
          "main-center": { x: 340, y: 280 },
          "enemy-left": { x: 220, y: 140 },
          "enemy-center": { x: 340, y: 140 },
          "enemy-right": { x: 460, y: 140 },
        },
        arrows: [],
      },
      {
        name: "Fire assault",
        units: {
          "fire-wing": { x: 460, y: 220 },
          "enemy-left": { x: 200, y: 170 },
          "enemy-center": { x: 340, y: 170 },
          "enemy-right": { x: 500, y: 160 },
        },
        arrows: [
          a("f1", 540, 300, 460, 220, "charge", "1"),
          a("f2", 220, 140, 200, 170, "enemy", ""),
          a("f3", 340, 140, 340, 170, "enemy", ""),
          a("f4", 460, 140, 500, 160, "enemy", ""),
        ],
      },
      {
        name: "Main line assault",
        units: {
          "main-left": { x: 260, y: 230 },
          "main-center": { x: 340, y: 230 },
        },
        arrows: [
          a("f5", 260, 280, 260, 230, "charge", "2"),
          a("f6", 340, 280, 340, 230, "charge", "2"),
        ],
      },
    ],
  },
];

describe("doctrine expansion layouts", () => {
  for (const definition of DEFINITIONS) {
    it("pins every unit, phase, position, and arrow for " + definition.name, () => {
      const scenario = definition.make();
      expect(Object.keys(scenario).sort()).toEqual(["phases", "title", "units"]);
      expect(scenario.title).toBe(definition.name);
      expect(scenario.units.map(unitTuple)).toEqual(definition.units);
      expect(scenario.units.length).toBeLessThanOrEqual(9);
      expect(scenario.phases).toHaveLength(definition.phases.length);
      for (const unit of scenario.units) {
        expect(UNIT_TYPES[unit.type]).toBeDefined();
        expect(Object.keys(unit).sort()).toEqual(["id", "name", "side", "type"]);
      }
      for (let i = 0; i < definition.phases.length; i++) {
        const expected = definition.phases[i];
        const phase = scenario.phases[i];
        expect(Object.keys(phase).sort()).toEqual(["arrows", "name", "units"]);
        expect(phase.name).toBe(expected.name);
        expect(phase.units).toEqual(expected.units);
        expect(phase.arrows.map(arrowTuple)).toEqual(expected.arrows);
      }
      expect(validateDoctrineGeometry(scenario)).toEqual([]);
      const fresh = definition.make();
      expect(fresh).toEqual(scenario);
      expect(fresh).not.toBe(scenario);
      expect(fresh.units).not.toBe(scenario.units);
      expect(fresh.phases).not.toBe(scenario.phases);
    });
  }

  for (const game of GAMES) {
    it("pins the four new registry entries under " + game.name, () => {
      const prefix = game.id === "three-kingdoms" ? "tk" : "custom";
      const entries = getDoctrinesForGame(game.id).slice(4);
      expect(entries).toHaveLength(4);
      expect(new Set(entries.map(function (entry) { return entry.make; })).size).toBe(4);
      for (let i = 0; i < DEFINITIONS.length; i++) {
        const definition = DEFINITIONS[i];
        expect(entries[i].id).toBe(prefix + "-" + definition.id);
        expect(entries[i].name).toBe(definition.name);
        expect(entries[i].description).toBe(definition.description);
        expect(entries[i].make).toBe(definition.make);
      }
    });

    for (const definition of DEFINITIONS) {
      it("loads and directly exports " + definition.name + " under " + game.name, () => {
        const prefix = game.id === "three-kingdoms" ? "tk" : "custom";
        const entry = getDoctrinesForGame(game.id).find(function (doctrine) {
          return doctrine.id === prefix + "-" + definition.id;
        });
        const current = makeBlank();
        const loaded = replaceScenarioWithDoctrine(current, entry);
        expect(loaded).toEqual(definition.make());
        expect(loaded).not.toBe(current);
        expect(current).toEqual(makeBlank());
        const exportGif = vi.fn();
        exportDoctrineScenario(entry, exportGif);
        expect(exportGif).toHaveBeenCalledOnce();
        const exported = exportGif.mock.calls[0][0];
        expect(exported).toEqual(definition.make());
        expect(exported).not.toBe(loaded);
        expect(current).toEqual(makeBlank());
      });
    }
  }
});
