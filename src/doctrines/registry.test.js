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

    it("preserves the focused deep preset operations under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      const hammer = doctrines[0].make();
      const double = doctrines[1].make();
      expect(doctrines[0].make).toBe(makeHammerAnvil);
      expect(doctrines[1].make).toBe(makeDoubleEnvelopment);
      expect(doctrines[2].make).toBe(makeReserveCountercharge);
      expect(doctrines[3].make).toBe(makeCrescentWing);
      expect(hammer).toEqual(makeHammerAnvil());
      expect(double).toEqual(makeDoubleEnvelopment());
      expect(hammer.units).toHaveLength(3);
      expect(hammer.phases[0].units.bi).toEqual({ x: 510, y: 390 });
      expect(hammer.phases[0].units.cl).toEqual({ x: 160, y: 420 });
      expect(hammer.phases[2].units.cl).toEqual({ x: 100, y: 240 });
      expect(hammer.phases[3].units.cl).toEqual({ x: 100, y: 80 });
      expect(hammer.phases[4].units.cl).toEqual({ x: 510, y: 260 });
      expect(hammer.phases[4].units.bi).toEqual({ x: 510, y: 300 });
      expect(hammer.phases[2].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).map(function (arrow) { return arrow.label; })).toEqual(["", "1"]);
      expect(hammer.phases[3].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).map(function (arrow) { return arrow.label; })).toEqual(["", "1"]);
      expect(hammer.phases[4].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).map(function (arrow) { return arrow.label; })).toEqual(["2", "2"]);
      expect(double.phases[0].units.lc).toEqual({ x: 140, y: 450 });
      expect(double.phases[1].units.lw).toEqual({ x: 330, y: 360 });
      expect(double.phases[1].units.rw).toEqual({ x: 690, y: 360 });
      expect(double.phases[2].units.lw).toEqual({ x: 220, y: 300 });
      expect(double.phases[2].units.rw).toEqual({ x: 800, y: 300 });
      expect(double.phases[2].units.lc).toEqual({ x: 80, y: 100 });
      expect(double.phases[3].units.lc).toEqual({ x: 500, y: 70 });
      expect(double.phases[4].units.lw).toEqual({ x: 334, y: 320 });
      expect(double.phases[4].units.rw).toEqual({ x: 686, y: 320 });
      expect(double.phases[4].units.lc).toEqual({ x: 510, y: 320 });
      expect(double.phases[1].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).every(function (arrow) { return arrow.label === "1"; })).toBe(true);
      expect(double.phases[4].arrows.filter(function (arrow) { return arrow.style !== "enemy"; }).every(function (arrow) { return arrow.label === "2"; })).toBe(true);
    });
  }

  it("pins the additional focused doctrine phase sequences and key waypoints", () => {
    const reserve = makeReserveCountercharge();
    expect(reserve.title).toBe("Reserve Countercharge");
    expect(reserve.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Fix the front",
      "Reserve passes through",
      "Countercharge",
    ]);
    expect(reserve.phases[0].units.reserve).toEqual({ x: 510, y: 480 });
    expect(reserve.phases[1].units.reserve).toEqual({ x: 510, y: 430 });
    expect(reserve.phases[2].units.reserve).toEqual({ x: 610, y: 340 });
    expect(reserve.phases[3].units.reserve).toEqual({ x: 670, y: 310 });
    const crescent = makeCrescentWing();
    expect(crescent.title).toBe("Crescent Wing");
    expect(crescent.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Convex center",
      "Controlled yield",
      "Crescent closes",
    ]);
    expect(crescent.phases[1].units.left).toEqual({ x: 330, y: 350 });
    expect(crescent.phases[1].units.right).toEqual({ x: 690, y: 350 });
    expect(crescent.phases[2].units.center).toEqual({ x: 510, y: 390 });
    expect(crescent.phases[2].units.left).toEqual({ x: 280, y: 300 });
    expect(crescent.phases[2].units.right).toEqual({ x: 740, y: 300 });
    expect(crescent.phases[3].units.center).toEqual({ x: 510, y: 400 });
    expect(makeReserveCountercharge()).not.toBe(reserve);
    expect(makeCrescentWing()).not.toBe(crescent);
  });

  it("contains no libraries for unknown games", () => {
    expect(getDoctrinesForGame("missing-game")).toEqual([]);
    expect(Object.keys(DOCTRINES_BY_GAME).sort()).toEqual(["custom-battle", "three-kingdoms"]);
  });
});
