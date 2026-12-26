import { describe, it, expect } from "vitest";
import { DOCTRINES, getDoctrineById, getVersionById } from "./registry.js";
import { makeHammerAnvil, makeHammerAnvilAnchor, makeHammerAnvilMinimal, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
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

describe("single doctrine library", () => {
  it("pins eight unprefixed ids, names, and unchanged descriptions", () => {
    expect(DOCTRINES).toHaveLength(8);
    expect(DOCTRINES.map(function (entry) { return entry.id; })).toEqual([
      "hammer-anvil",
      "double-envelopment",
      "reserve-countercharge",
      "crescent-wing",
      "feigned-retreat",
      "oblique-order",
      "ambush",
      "fire-attack",
    ]);
    expect(DOCTRINES.map(function (entry) { return entry.name; })).toEqual(NAMES);
    expect(DOCTRINES.map(function (entry) { return entry.description; })).toEqual(DESCRIPTIONS);
    for (const entry of DOCTRINES) {
      expect(getDoctrineById(entry.id)).toBe(entry);
    }
    expect(getDoctrineById("missing-doctrine")).toBeNull();
  });

  it("presents the Hammer and Anvil pilot in both versions and marks the other seven as legacy", () => {
    const hammer = DOCTRINES[0];
    expect(hammer.versions.map(function (version) { return version.id; })).toEqual([
      "hammer-anvil-minimal",
      "hammer-anvil-anchor",
    ]);
    expect(hammer.versions.map(function (version) { return version.label; })).toEqual(["Minimal", "Anchor"]);
    expect(hammer.versions.map(function (version) { return version.legacy; })).toEqual([false, false]);
    expect(hammer.versions[0].make).toBe(makeHammerAnvilMinimal);
    expect(hammer.versions[1].make).toBe(makeHammerAnvilAnchor);
    expect(hammer.versions[0].name).toBe("Hammer and Anvil (Minimal)");
    expect(hammer.versions[1].name).toBe("Hammer and Anvil (Anchor)");
    for (const entry of DOCTRINES.slice(1)) {
      expect(entry.versions).toHaveLength(1);
      const version = entry.versions[0];
      expect(version.id).toBe(entry.id + "-legacy");
      expect(version.label).toBe("Legacy");
      expect(version.legacy).toBe(true);
      expect(version.make).toBe(entry.make);
      expect(version.name).toBe(entry.name + " (Legacy)");
    }
    for (const entry of DOCTRINES) {
      for (const version of entry.versions) {
        expect(getVersionById(version.id)).toBe(version);
      }
    }
    expect(getVersionById("missing-version")).toBeNull();
  });

  it("preserves the focused deep preset operations", () => {
    const hammer = DOCTRINES[0].make();
    const double = DOCTRINES[1].make();
    expect(DOCTRINES[0].make).toBe(makeHammerAnvil);
    expect(DOCTRINES[0].make).toBe(makeHammerAnvilAnchor);
    expect(DOCTRINES[1].make).toBe(makeDoubleEnvelopment);
    expect(DOCTRINES[2].make).toBe(makeReserveCountercharge);
    expect(DOCTRINES[3].make).toBe(makeCrescentWing);
    expect(hammer).toEqual(makeHammerAnvil());
    expect(double).toEqual(makeDoubleEnvelopment());
    expect(hammer.units).toHaveLength(32);
    expect(posAtPhase(hammer, "ph1", 0)).toEqual({ x: 430, y: 420 });
    expect(posAtPhase(hammer, "ph1", 2)).toEqual({ x: 430, y: 334 });
    expect(posAtPhase(hammer, "comp", 3)).toEqual({ x: 701, y: 150 });
    expect(posAtPhase(hammer, "comp", 4)).toEqual({ x: 511, y: 215 });
    expect(posAtPhase(hammer, "alex", 5)).toEqual({ x: 590, y: 78 });
    expect(double.units).toHaveLength(28);
    expect(posAtPhase(double, "c3", 0)).toEqual({ x: 510, y: 365 });
    expect(posAtPhase(double, "c3", 2)).toEqual({ x: 510, y: 395 });
    expect(posAtPhase(double, "h1", 2)).toEqual({ x: 110, y: 90 });
    expect(posAtPhase(double, "h1", 3)).toEqual({ x: 350, y: 120 });
    expect(posAtPhase(double, "h1", 4)).toEqual({ x: 350, y: 233 });
    expect(posAtPhase(double, "r6", 4)).toEqual({ x: 350, y: 270 });
    for (const scenario of [hammer, double]) {
      for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
        expect(scenario.phases[phaseIndex].arrows.filter(function (arrow) {
          return arrow.style !== "enemy";
        }).every(function (arrow) { return arrow.label === String(phaseIndex); })).toBe(true);
      }
    }
  });

  it("pins the additional focused doctrine phase sequences and key waypoints", () => {
    const reserve = makeReserveCountercharge();
    expect(reserve.title).toBe("Reserve Countercharge");
    expect(reserve.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "The line fixes the center",
      "The dragoons ride the flank",
      "The Bayreuth countercharge",
    ]);
    expect(posAtPhase(reserve, "d1", 0)).toEqual({ x: 700, y: 490 });
    expect(posAtPhase(reserve, "d1", 1)).toEqual({ x: 820, y: 490 });
    expect(posAtPhase(reserve, "d1", 2)).toEqual({ x: 780, y: 330 });
    expect(posAtPhase(reserve, "d1", 3)).toEqual({ x: 842, y: 310 });
    expect(posAtPhase(reserve, "d2", 3)).toEqual({ x: 842, y: 390 });
    expect(posAtPhase(reserve, "l1", 3)).toEqual({ x: 270, y: 246 });
    const crescent = makeCrescentWing();
    expect(crescent.title).toBe("Crescent Wing");
    expect(crescent.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "The convex bow receives the charge",
      "The center bends",
      "The wings wheel inward",
      "The bow closes",
    ]);
    expect(posAtPhase(crescent, "b3", 0)).toEqual({ x: 510, y: 365 });
    expect(posAtPhase(crescent, "b3", 2)).toEqual({ x: 510, y: 425 });
    expect(posAtPhase(crescent, "w1", 3)).toEqual({ x: 300, y: 360 });
    expect(posAtPhase(crescent, "w1", 4)).toEqual({ x: 362, y: 360 });
    expect(posAtPhase(crescent, "w4", 4)).toEqual({ x: 738, y: 360 });
    expect(makeReserveCountercharge()).not.toBe(reserve);
    expect(makeCrescentWing()).not.toBe(crescent);
  });
});
