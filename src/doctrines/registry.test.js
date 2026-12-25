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

describe("per-game doctrine library", () => {
  for (const game of GAMES) {
    it("pins eight ids and names under " + game.name, () => {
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
      for (const entry of doctrines) {
        expect(entry.description.trim().length).toBeGreaterThan(0);
        expect(entry.description).not.toMatch(/[\r\n]/);
        expect(getDoctrineById(game.id, entry.id)).toBe(entry);
      }
      expect(getDoctrineById(game.id, "missing-doctrine")).toBeNull();
    });

    it("preserves the corrected preset scenarios and operations under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      const hammer = doctrines[0].make();
      const double = doctrines[1].make();
      expect(hammer).toEqual(makeHammerAnvil());
      expect(double).toEqual(makeDoubleEnvelopment());
      expect(hammer.phases[0].units.cl).toEqual({ x: 90, y: 280 });
      expect(hammer.phases[0].units.cr).toEqual({ x: 590, y: 280 });
      expect(hammer.phases[2].units.cl).toEqual({ x: 60, y: 50 });
      expect(hammer.phases[2].units.cr).toEqual({ x: 620, y: 50 });
      expect(hammer.phases[3].units.cl).toEqual({ x: 300, y: 98 });
      expect(hammer.phases[3].units.cr).toEqual({ x: 380, y: 98 });
      expect(hammer.phases[2].arrows.map(function (arrow) { return arrow.label; })).toEqual(["1", "1"]);
      expect(hammer.phases[3].arrows.slice(0, 2).map(function (arrow) { return arrow.label; })).toEqual(["2", "2"]);
      expect(double.phases[0].units.lc).toEqual({ x: 70, y: 330 });
      expect(double.phases[0].units.rc).toEqual({ x: 610, y: 330 });
      expect(double.phases[1].units.lw).toEqual({ x: 100, y: 180 });
      expect(double.phases[1].units.rw).toEqual({ x: 580, y: 180 });
      expect(double.phases[1].units.lc).toEqual({ x: 40, y: 150 });
      expect(double.phases[1].units.rc).toEqual({ x: 640, y: 150 });
      expect(double.phases[2].units.lw).toEqual({ x: 255, y: 185 });
      expect(double.phases[2].units.rw).toEqual({ x: 425, y: 185 });
      expect(double.phases[1].arrows.every(function (arrow) { return arrow.label === "1"; })).toBe(true);
      expect(double.phases[2].arrows.every(function (arrow) { return arrow.label === "2"; })).toBe(true);
    });
  }

  it("pins the additional doctrine layouts", () => {
    const reserve = makeReserveCountercharge();
    expect(reserve.title).toBe("Reserve Countercharge");
    expect(reserve.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Advance and flank",
      "Reserve rises",
      "Countercharge",
    ]);
    expect(reserve.phases[0].units.reserve).toEqual({ x: 100, y: 320 });
    expect(reserve.phases[1].units.reserve).toEqual({ x: 580, y: 320 });
    expect(reserve.phases[2].units.reserve).toEqual({ x: 580, y: 160 });
    expect(reserve.phases[3].units.reserve).toEqual({ x: 420, y: 160 });
    const crescent = makeCrescentWing();
    expect(crescent.title).toBe("Crescent Wing");
    expect(crescent.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Wings advance",
      "Crescent closes",
    ]);
    expect(crescent.phases[1].units.left).toEqual({ x: 140, y: 240 });
    expect(crescent.phases[1].units.right).toEqual({ x: 540, y: 240 });
    expect(crescent.phases[2].units.center).toEqual({ x: 340, y: 230 });
    expect(crescent.phases[2].units.left).toEqual({ x: 260, y: 200 });
    expect(crescent.phases[2].units.right).toEqual({ x: 420, y: 200 });
    expect(makeReserveCountercharge()).not.toBe(reserve);
    expect(makeCrescentWing()).not.toBe(crescent);
  });

  it("contains no libraries for unknown games", () => {
    expect(getDoctrinesForGame("missing-game")).toEqual([]);
    expect(Object.keys(DOCTRINES_BY_GAME).sort()).toEqual(["custom-battle", "three-kingdoms"]);
  });
});
