import { describe, it, expect } from "vitest";
import { DOCTRINES_BY_GAME, getDoctrineById, getDoctrinesForGame } from "./registry.js";
import { makeHammerAnvil, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
import { GAMES } from "../games/registry.js";
import { posAtPhase } from "../model/scenario.js";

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
      expect(posAtPhase(hammer, "bi", 0)).toEqual({ x: 510, y: 420 });
      expect(posAtPhase(hammer, "cl", 0)).toEqual({ x: 180, y: 440 });
      expect(posAtPhase(hammer, "cl", 2)).toEqual({ x: 140, y: 240 });
      expect(posAtPhase(hammer, "cl", 3)).toEqual({ x: 300, y: 110 });
      expect(posAtPhase(hammer, "cl", 4)).toEqual({ x: 510, y: 320 });
      expect(posAtPhase(hammer, "bi", 4)).toEqual({ x: 510, y: 390 });
      expect(posAtPhase(double, "lc", 0)).toEqual({ x: 150, y: 450 });
      expect(posAtPhase(double, "lw", 1)).toEqual({ x: 330, y: 340 });
      expect(posAtPhase(double, "rw", 1)).toEqual({ x: 690, y: 340 });
      expect(posAtPhase(double, "lw", 2)).toEqual({ x: 330, y: 340 });
      expect(posAtPhase(double, "rw", 2)).toEqual({ x: 690, y: 340 });
      expect(posAtPhase(double, "lc", 2)).toEqual({ x: 250, y: 100 });
      expect(posAtPhase(double, "lc", 3)).toEqual({ x: 250, y: 100 });
      expect(posAtPhase(double, "lw", 4)).toEqual({ x: 322, y: 350 });
      expect(posAtPhase(double, "rw", 4)).toEqual({ x: 698, y: 350 });
      expect(posAtPhase(double, "lc", 4)).toEqual({ x: 510, y: 310 });
      for (const scenario of [hammer, double]) {
        for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
          expect(scenario.phases[phaseIndex].arrows.filter(function (arrow) {
            return arrow.style !== "enemy";
          }).every(function (arrow) { return arrow.label === String(phaseIndex); })).toBe(true);
        }
      }
    });
  }

  it("pins the additional focused doctrine phase sequences and key waypoints", () => {
    const reserve = makeReserveCountercharge();
    expect(reserve.title).toBe("Reserve Countercharge");
    expect(reserve.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Fix the front",
      "Dragoons ride the flank",
      "Countercharge",
    ]);
    expect(posAtPhase(reserve, "reserve", 0)).toEqual({ x: 510, y: 490 });
    expect(posAtPhase(reserve, "reserve", 1)).toEqual({ x: 600, y: 470 });
    expect(posAtPhase(reserve, "reserve", 2)).toEqual({ x: 900, y: 260 });
    expect(posAtPhase(reserve, "reserve", 3)).toEqual({ x: 778, y: 280 });
    const crescent = makeCrescentWing();
    expect(crescent.title).toBe("Crescent Wing");
    expect(crescent.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "Convex clash",
      "Controlled yield",
      "The bow closes",
    ]);
    expect(posAtPhase(crescent, "left", 1)).toEqual({ x: 320, y: 340 });
    expect(posAtPhase(crescent, "right", 1)).toEqual({ x: 700, y: 340 });
    expect(posAtPhase(crescent, "center", 2)).toEqual({ x: 510, y: 290 });
    expect(posAtPhase(crescent, "left", 2)).toEqual({ x: 300, y: 300 });
    expect(posAtPhase(crescent, "right", 2)).toEqual({ x: 800, y: 300 });
    expect(posAtPhase(crescent, "center", 3)).toEqual({ x: 510, y: 350 });
    expect(makeReserveCountercharge()).not.toBe(reserve);
    expect(makeCrescentWing()).not.toBe(crescent);
  });

  it("contains no libraries for unknown games", () => {
    expect(getDoctrinesForGame("missing-game")).toEqual([]);
    expect(Object.keys(DOCTRINES_BY_GAME).sort()).toEqual(["custom-battle", "three-kingdoms"]);
  });
});
