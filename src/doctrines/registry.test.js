import { describe, it, expect } from "vitest";
import { DOCTRINES, getDoctrineById, getVersionById } from "./registry.js";
import { makeHammerAnvil, makeHammerAnvilAnchor, makeHammerAnvilMinimal, makeDoubleEnvelopment } from "../model/presets.js";
import {
  makeDoubleEnvelopmentMinimal,
  makeDoubleEnvelopmentAnchor,
  makeReserveCounterchargeMinimal,
  makeReserveCounterchargeAnchor,
  makeCrescentWingMinimal,
  makeCrescentWingAnchor,
  makeFeignedRetreatMinimal,
  makeFeignedRetreatAnchor,
  makeObliqueOrderMinimal,
  makeObliqueOrderAnchor,
  makeAmbushMinimal,
  makeAmbushAnchor,
  makeFireAttackMinimal,
  makeFireAttackAnchor,
} from "../model/doctrineFlows.js";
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

const VERSION_MAKES = {
  "hammer-anvil": [makeHammerAnvilMinimal, makeHammerAnvilAnchor],
  "double-envelopment": [makeDoubleEnvelopmentMinimal, makeDoubleEnvelopmentAnchor],
  "reserve-countercharge": [makeReserveCounterchargeMinimal, makeReserveCounterchargeAnchor],
  "crescent-wing": [makeCrescentWingMinimal, makeCrescentWingAnchor],
  "feigned-retreat": [makeFeignedRetreatMinimal, makeFeignedRetreatAnchor],
  "oblique-order": [makeObliqueOrderMinimal, makeObliqueOrderAnchor],
  ambush: [makeAmbushMinimal, makeAmbushAnchor],
  "fire-attack": [makeFireAttackMinimal, makeFireAttackAnchor],
};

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

  it("presents every doctrine in exactly two battle-flow versions with no legacy marking", () => {
    const allVersions = DOCTRINES.flatMap(function (entry) { return entry.versions; });
    expect(allVersions).toHaveLength(16);
    expect(allVersions.filter(function (version) { return version.legacy; })).toHaveLength(0);
    for (const entry of DOCTRINES) {
      expect(entry.versions).toHaveLength(2);
      expect(entry.versions.map(function (version) { return version.id; })).toEqual([
        entry.id + "-minimal",
        entry.id + "-anchor",
      ]);
      expect(entry.versions.map(function (version) { return version.label; })).toEqual(["Minimal", "Anchor"]);
      expect(entry.versions.map(function (version) { return version.name; })).toEqual([
        entry.name + " (Minimal)",
        entry.name + " (Anchor)",
      ]);
      expect(entry.versions.map(function (version) { return version.legacy; })).toEqual([false, false]);
      expect(entry.versions[0].make).toBe(VERSION_MAKES[entry.id][0]);
      expect(entry.versions[1].make).toBe(VERSION_MAKES[entry.id][1]);
      expect(entry.make).toBe(VERSION_MAKES[entry.id][1]);
      for (const version of entry.versions) {
        expect(version.description.length).toBeGreaterThan(0);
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
    expect(DOCTRINES[1].make).toBe(makeDoubleEnvelopmentAnchor);
    expect(hammer).toEqual(makeHammerAnvil());
    expect(double).toEqual(makeDoubleEnvelopment());
    expect(hammer.units).toHaveLength(32);
    expect(posAtPhase(hammer, "ph1", 0)).toEqual({ x: 430, y: 420 });
    expect(posAtPhase(hammer, "ph1", 2)).toEqual({ x: 430, y: 334 });
    expect(posAtPhase(hammer, "comp", 3)).toEqual({ x: 701, y: 150 });
    expect(posAtPhase(hammer, "comp", 4)).toEqual({ x: 511, y: 215 });
    expect(posAtPhase(hammer, "alex", 5)).toEqual({ x: 590, y: 78 });
    expect(double.units).toHaveLength(28);
    expect(double.title).toBe("Double Envelopment (Anchor)");
    for (const scenario of [hammer, double]) {
      for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
        expect(scenario.phases[phaseIndex].arrows.filter(function (arrow) {
          return arrow.style !== "enemy";
        }).every(function (arrow) { return arrow.label === String(phaseIndex); })).toBe(true);
      }
    }
  });

  it("pins the Minimal and Anchor titles of every doctrine version", () => {
    for (const entry of DOCTRINES) {
      expect(entry.versions[0].make().title).toBe(entry.name + " (Minimal)");
      expect(entry.versions[1].make().title).toBe(entry.name + " (Anchor)");
    }
  });
});
