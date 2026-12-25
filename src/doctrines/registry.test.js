import { describe, it, expect } from "vitest";
import { DOCTRINES_BY_GAME, getDoctrineById, getDoctrinesForGame } from "./registry.js";
import { makeHammerAnvil, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
import { GAMES } from "../games/registry.js";

const NAMES = [
  "Hammer and Anvil",
  "Double Envelopment",
  "Reserve Countercharge",
  "Crescent Wing",
  "Feigned Retreat",
  "Oblique Order",
  "Ambush",
  "Fire Attack",
];

const DESCRIPTIONS = [
  "Fix the enemy line, outflank with cavalry, then charge its rear.",
  "Swing both wings around the flanks with cavalry on the outer lanes.",
  "Fix the enemy while a flank reserve rises and countercharges.",
  "Advance the center as both wings close in a crescent.",
  "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
  "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
  "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
  "Break the enemy formation with fire, then assault the disordered line.",
];

describe("per-game doctrine library", () => {
  for (const game of GAMES) {
    it("pins eight ids, names, and unchanged descriptions under " + game.name, () => {
      const prefix = game.id === "three-kingdoms" ? "tk" : "custom";
      const doctrines = getDoctrinesForGame(game.id);
      expect(doctrines).toHaveLength(8);
      expect(doctrines.map(function (entry) { return entry.id; })).toEqual([
        prefix + "-hammer-anvil",
        prefix + "-double-envelopment",
        prefix + "-reserve-countercharge",
        prefix + "-crescent-wing",
        prefix + "-feigned-retreat",
        prefix + "-oblique-order",
        prefix + "-ambush",
        prefix + "-fire-attack",
      ]);
      expect(doctrines.map(function (entry) { return entry.name; })).toEqual(NAMES);
      expect(doctrines.map(function (entry) { return entry.description; })).toEqual(DESCRIPTIONS);
      for (const entry of doctrines) {
        expect(getDoctrineById(game.id, entry.id)).toBe(entry);
      }
      expect(getDoctrineById(game.id, "missing-doctrine")).toBeNull();
    });

    it("preserves the corrected deep preset operations under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      const hammer = doctrines[0].make();
      const double = doctrines[1].make();
      expect(doctrines[0].make).toBe(makeHammerAnvil);
      expect(doctrines[1].make).toBe(makeDoubleEnvelopment);
      expect(doctrines[2].make).toBe(makeReserveCountercharge);
      expect(doctrines[3].make).toBe(makeCrescentWing);
      expect(hammer).toEqual(makeHammerAnvil());
      expect(double).toEqual(makeDoubleEnvelopment());
      expect(hammer.phases[0].units.cl).toEqual({ x: 160, y: 420 });
      expect(hammer.phases[0].units.cr).toEqual({ x: 860, y: 420 });
      expect(hammer.phases[2].units.cl).toEqual({ x: 100, y: 240 });
      expect(hammer.phases[2].units.cr).toEqual({ x: 960, y: 240 });
      expect(hammer.phases[3].units.cl).toEqual({ x: 100, y: 80 });
      expect(hammer.phases[3].units.cr).toEqual({ x: 960, y: 80 });
      expect(hammer.phases[4].units.cl).toEqual({ x: 450, y: 125 });
      expect(hammer.phases[4].units.cr).toEqual({ x: 570, y: 125 });
      expect(hammer.phases[2].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).map(function (arrow) { return arrow.label; })).toEqual(["1", "1"]);
      expect(hammer.phases[3].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).map(function (arrow) { return arrow.label; })).toEqual(["1", "1"]);
      expect(hammer.phases[4].arrows.slice(0, 2).map(function (arrow) { return arrow.label; })).toEqual(["2", "2"]);
      expect(double.phases[0].units.lc).toEqual({ x: 140, y: 450 });
      expect(double.phases[0].units.rc).toEqual({ x: 880, y: 450 });
      expect(double.phases[1].units.lw).toEqual({ x: 220, y: 300 });
      expect(double.phases[1].units.rw).toEqual({ x: 800, y: 300 });
      expect(double.phases[1].units.lc).toEqual({ x: 100, y: 300 });
      expect(double.phases[1].units.rc).toEqual({ x: 920, y: 300 });
      expect(double.phases[2].units.lw).toEqual({ x: 120, y: 180 });
      expect(double.phases[2].units.rw).toEqual({ x: 900, y: 180 });
      expect(double.phases[4].units.lw).toEqual({ x: 400, y: 120 });
      expect(double.phases[4].units.rw).toEqual({ x: 620, y: 120 });
      expect(double.phases[4].units.lc).toEqual({ x: 450, y: 60 });
      expect(double.phases[4].units.rc).toEqual({ x: 570, y: 60 });
      expect(double.phases[1].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).every(function (arrow) { return arrow.label === "1"; })).toBe(true);
      expect(double.phases[4].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).every(function (arrow) { return arrow.label === "2"; })).toBe(true);
    });
  }

  it("pins the additional deep doctrine phase sequences and key waypoints", () => {
    const reserve = makeReserveCountercharge();
    expect(reserve.title).toBe("Reserve Countercharge");
    expect(reserve.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Advance and flank",
      "Reserve rises",
      "Reserve crosses rear",
      "Countercharge",
    ]);
    expect(reserve.phases[0].units.reserve).toEqual({ x: 140, y: 510 });
    expect(reserve.phases[1].units.reserve).toEqual({ x: 900, y: 510 });
    expect(reserve.phases[2].units.reserve).toEqual({ x: 940, y: 300 });
    expect(reserve.phases[3].units.reserve).toEqual({ x: 940, y: 70 });
    expect(reserve.phases[4].units.reserve).toEqual({ x: 800, y: 120 });
    const crescent = makeCrescentWing();
    expect(crescent.title).toBe("Crescent Wing");
    expect(crescent.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Wings advance",
      "Crescent closes",
      "Crescent strike",
    ]);
    expect(crescent.phases[1].units.left).toEqual({ x: 250, y: 320 });
    expect(crescent.phases[1].units.right).toEqual({ x: 770, y: 320 });
    expect(crescent.phases[2].units.center).toEqual({ x: 510, y: 260 });
    expect(crescent.phases[2].units.left).toEqual({ x: 330, y: 250 });
    expect(crescent.phases[2].units.right).toEqual({ x: 690, y: 250 });
    expect(makeReserveCountercharge()).not.toBe(reserve);
    expect(makeCrescentWing()).not.toBe(crescent);
  });

  it("contains no libraries for unknown games", () => {
    expect(getDoctrinesForGame("missing-game")).toEqual([]);
    expect(Object.keys(DOCTRINES_BY_GAME).sort()).toEqual(["custom-battle", "three-kingdoms"]);
  });
});
