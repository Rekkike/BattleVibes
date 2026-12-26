import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvilAnchor, makeHammerAnvilMinimal } from "./deepScenarios.js";

function rectangleMetric(scenario, aId, bId, phaseIndex) {
  const a = scenario.units.find(function (unit) { return unit.id === aId; });
  const b = scenario.units.find(function (unit) { return unit.id === bId; });
  const pa = posAtPhase(scenario, aId, phaseIndex);
  const pb = posAtPhase(scenario, bId, phaseIndex);
  const typeA = unitTypeFor(a.type);
  const typeB = unitTypeFor(b.type);
  const xOverlap = (typeA.w + typeB.w) / 2 - Math.abs(pa.x - pb.x);
  const yOverlap = (typeA.h + typeB.h) / 2 - Math.abs(pa.y - pb.y);
  const xGap = Math.max(0, -xOverlap);
  const yGap = Math.max(0, -yOverlap);
  return {
    xOverlap: xOverlap,
    yOverlap: yOverlap,
    xGap: xGap,
    yGap: yGap,
    gap: Math.hypot(xGap, yGap),
  };
}

function meetsContact(metric, type) {
  if (type === "frontal") {
    return metric.xOverlap >= 8 && metric.gap >= 2 && metric.gap <= 8;
  }
  if (type === "flank") {
    return metric.yOverlap >= 8 && metric.xGap >= 2 && metric.xGap <= 12;
  }
  return metric.xOverlap >= 8 && metric.yGap >= 2 && metric.yGap <= 13;
}

// Pass 22 battle-flow contact pins for the fourteen re-founded versions. Each entry
// pins the full rectangle-gap series of a contracted final pair across every phase:
// the series shows the beat at which contact establishes (the first gap at or below
// the engaged threshold) and that the contact holds through the final frame, except
// where the recorded flow breaks it (the feigned retreat draws the pursuers forward
// and re-contacts on the turn). The no-break rule is retired: the victory shows the
// recorded flight and rout.

const FLOW_CONTACTS = {
  "double-envelopment-minimal": [
    ["wl", "e", [455.421783, 368.848207, 390.959077, 8, 8]],
    ["wr", "e", [455.421783, 368.848207, 390.959077, 8, 8]],
  ],
  "double-envelopment-anchor": [
    ["c2", "r2", [137, 102, 97, 8, 8]],
    ["c3", "r3", [127, 107, 117, 8, 8]],
    ["c4", "r4", [137, 102, 97, 8, 8]],
    ["af1", "r6", [232.55107, 182.701943, 142.898565, 8, 8.246211]],
    ["af2", "r10", [232.55107, 182.701943, 142.898565, 8, 8.246211]],
    ["h1", "r7", [384.303266, 182.013736, 181.463495, 8, 8]],
    ["h2", "r10", [606.340663, 510.498776, 506.842185, 8, 8]],
    ["n1", "rc3", [215.341589, 8, 8, 8, 8]],
    ["n1", "rc4", [214, 8, 8, 8, 8]],
  ],
  "reserve-countercharge-minimal": [
    ["d", "e", [383.391445, 226.338242, 8, 8]],
  ],
  "reserve-countercharge-anchor": [
    ["l1", "a1", [182, 82, 8, 8, 8]],
    ["l2", "a2", [182, 82, 8, 8, 8]],
    ["l3", "a3", [182, 82, 8, 8, 8]],
    ["l4", "a4", [182, 82, 8, 8, 8]],
    ["l5", "a5", [182, 82, 8, 8, 8]],
    ["l7", "a7", [182, 82, 8, 8, 8]],
    ["rw1", "wh4", [264, 8, 8, 8, 8]],
    ["rw2", "wh3", [344.836193, 136.132289, 8, 8, 8]],
    ["d1", "a8", [281.83151, 205.302216, 174.496418, 8, 8]],
    ["d2", "a7", [223, 163, 123, 194.445365, 8]],
  ],
  "crescent-wing-minimal": [
    ["c1", "e", [251.077677, 105.190304, 96, 75.742986, 8]],
    ["c3", "e", [197, 8, 8, 8, 8]],
    ["c5", "e", [251.077677, 105.190304, 96, 75.742986, 8]],
  ],
  "crescent-wing-anchor": [
    ["b2", "m1", [152, 8, 8, 8, 8]],
    ["b3", "m2", [137, 8, 8, 8, 8]],
    ["b3", "m3", [137, 8, 8, 8, 8]],
    ["b4", "m4", [152, 8, 8, 8, 8]],
    ["af1", "m1", [269.666461, 144.499135, 123.693169, 8, 8]],
    ["af2", "m4", [269.666461, 144.499135, 123.693169, 8, 8]],
    ["w1", "e2", [215.341589, 8, 8, 8, 8]],
    ["w2", "e1", [215.341589, 8, 8, 8, 8]],
    ["w3", "e3", [215.341589, 8, 8, 8, 8]],
    ["w4", "e4", [215.341589, 8, 8, 8, 8]],
  ],
  "feigned-retreat-minimal": [
    ["w", "e1", [192, 192, 132, 8, 8, 8, 8]],
    ["c", "e2", [192, 8, 92, 92, 72, 8, 8]],
    ["r", "e3", [192, 8, 92, 92, 92, 8, 8]],
  ],
  "feigned-retreat-anchor": [
    ["n1", "f2", [172, 172, 132, 8, 8, 8, 8]],
    ["n2", "f3", [172, 172, 132, 8, 8, 8, 8]],
    ["n5", "f4", [172, 172, 172, 172, 132, 8, 8]],
    ["n6", "f5", [172, 172, 172, 172, 132, 8, 8]],
    ["k2", "h4", [243, 243, 243, 243, 203, 9, 9]],
    ["k3", "h5", [243, 243, 243, 243, 203, 9, 9]],
    ["k4", "h3", [243, 243, 243, 243, 243, 9, 9]],
  ],
  "oblique-order-minimal": [
    ["e1", "L1", [212.602916, 219.271521, 107.703296, 8, 8]],
    ["e2", "L2", [269.666461, 286.356421, 189.525724, 8, 8]],
    ["e3", "L3", [340.939877, 415.788408, 342.344855, 8, 8]],
  ],
  "oblique-order-anchor": [
    ["fi1", "a9", [182, 8, 8, 8, 8, 8]],
    ["fi2", "a10", [182, 8, 8, 8, 8, 8]],
    ["o1", "a1", [198.595065, 112.071406, 92, 8, 8, 8]],
    ["o2", "a2", [209.618701, 138.92444, 128, 8, 8, 8]],
    ["z1", "a1", [273.130006, 250, 250.008, 12, 12, 12]],
    ["z2", "a4", [273, 277.908258, 288.085057, 53, 13, 13]],
  ],
  "ambush-minimal": [
    ["h1", "col1", [202.78067, 196.367003, 8, 8]],
    ["h2", "col2", [216.517898, 196, 8, 8]],
  ],
  "ambush-anchor": [
    ["c1", "rm1", [257.992248, 257.992248, 8, 8]],
    ["c2", "rm2", [257.992248, 257.992248, 8, 8]],
    ["c3", "rm3", [257.992248, 257.992248, 8, 8]],
    ["s1", "rm4", [183.521116, 176.408617, 8, 8]],
    ["s2", "rm5", [183.521116, 176.408617, 8, 8]],
    ["k3", "rm1", [26.907248, 109.836242, 21.540659, 8]],
  ],
  "fire-attack-minimal": [
    ["h1", "f3", [125, 65, 8, 8]],
    ["h2", "f4", [125, 65, 8, 8]],
    ["m1", "f3", [184, 184, 212.602916, 8]],
    ["m2", "f2", [252.126952, 252.126952, 282, 8]],
  ],
  "fire-attack-anchor": [
    ["h1", "f8", [174.496418, 113.176853, 12, 12]],
    ["h2", "f4", [336.108613, 287.626494, 12, 12]],
    ["m1", "f5", [112, 112, 72.249567, 8]],
    ["m2", "f6", [112, 112, 72.249567, 8]],
    ["m3", "f7", [112, 112, 72.249567, 8]],
    ["m4", "f8", [112, 112, 112, 8]],
  ],
};

function expectGapSeries(scenario, ownId, enemyId, expected) {
  expect(scenario.phases.length).toBe(expected.length);
  for (let phaseIndex = 0; phaseIndex < expected.length; phaseIndex++) {
    const gap = rectangleMetric(scenario, ownId, enemyId, phaseIndex).gap;
    expect(gap, ownId + "/" + enemyId + " gap in phase " + (phaseIndex + 1)).toBeCloseTo(expected[phaseIndex], 6);
  }
  const finalGap = rectangleMetric(scenario, ownId, enemyId, expected.length - 1).gap;
  expect(finalGap, ownId + "/" + enemyId + " final contact").toBeLessThanOrEqual(13);
}

describe("battle flow contact establishment", () => {
  for (const doctrine of DOCTRINES) {
    for (const version of doctrine.versions) {
      const contacts = FLOW_CONTACTS[version.id];
      if (!contacts) continue;
      it("pins the contact series of every contracted pair for " + version.id, () => {
        const scenario = version.make();
        for (const [ownId, enemyId, expected] of contacts) {
          expectGapSeries(scenario, ownId, enemyId, expected);
        }
      });
    }
  }
});

// Pass 21 battle-flow engagement pins for the delivered versions. The no-break rule is
// retired: contact is established at the dictated beat, held through the stroke, and
// broken only in the victory, where the record shows flight and rout.

describe("battle flow engagements: Hammer and Anvil (Anchor)", () => {
  const scenario = makeHammerAnvilAnchor();

  it("establishes the phalanx pin at a frontal gap of eight and breaks it only in the victory", () => {
    for (const [ownId, enemyId] of [["hyp1", "pi1"], ["ph1", "pi2"], ["ph2", "pi3"], ["ph3", "pi4"]]) {
      for (const phaseIndex of [0, 1]) {
        expect(meetsContact(rectangleMetric(scenario, ownId, enemyId, phaseIndex), "frontal"),
          ownId + "/" + enemyId + " early contact in phase " + (phaseIndex + 1)).toBe(false);
      }
      for (const phaseIndex of [2, 3, 4]) {
        const metric = rectangleMetric(scenario, ownId, enemyId, phaseIndex);
        expect(meetsContact(metric, "frontal"), ownId + "/" + enemyId + " lost the pin in phase " + (phaseIndex + 1)).toBe(true);
        expect(metric.gap).toBeCloseTo(8, 9);
      }
      const finalMetric = rectangleMetric(scenario, ownId, enemyId, 5);
      expect(meetsContact(finalMetric, "frontal"), ownId + "/" + enemyId + " still pinned in the victory").toBe(false);
      expect(finalMetric.gap).toBeGreaterThan(13);
    }
  });

  it("lands the wedge in rear contact with the center only when the stroke lands", () => {
    for (const [ownId, enemyId] of [["comp", "pi7"], ["alex", "pi8"]]) {
      for (const phaseIndex of [0, 1, 2, 3]) {
        expect(meetsContact(rectangleMetric(scenario, ownId, enemyId, phaseIndex), "rear"),
          ownId + "/" + enemyId + " early contact in phase " + (phaseIndex + 1)).toBe(false);
      }
      for (const phaseIndex of [4, 5]) {
        const metric = rectangleMetric(scenario, ownId, enemyId, phaseIndex);
        expect(meetsContact(metric, "rear"), ownId + "/" + enemyId + " lost the strike in phase " + (phaseIndex + 1)).toBe(true);
        expect(metric.gap).toBeCloseTo(8, 9);
      }
    }
  });
});

describe("battle flow engagements: Hammer and Anvil (Minimal)", () => {
  const scenario = makeHammerAnvilMinimal();

  it("establishes the frontal pin at a gap of eight and breaks it only in the victory", () => {
    for (const phaseIndex of [0, 1]) {
      expect(meetsContact(rectangleMetric(scenario, "anvil", "foe", phaseIndex), "frontal"),
        "early contact in phase " + (phaseIndex + 1)).toBe(false);
    }
    for (const phaseIndex of [2, 3, 4]) {
      const metric = rectangleMetric(scenario, "anvil", "foe", phaseIndex);
      expect(meetsContact(metric, "frontal"), "lost the pin in phase " + (phaseIndex + 1)).toBe(true);
      expect(metric.gap).toBeCloseTo(8, 9);
    }
    const finalMetric = rectangleMetric(scenario, "anvil", "foe", 5);
    expect(meetsContact(finalMetric, "frontal"), "still pinned in the victory").toBe(false);
    expect(finalMetric.gap).toBeGreaterThan(13);
  });

  it("lands the hammer in rear contact only when the charge lands and holds it through the pursuit", () => {
    for (const phaseIndex of [0, 1, 2, 3]) {
      expect(meetsContact(rectangleMetric(scenario, "hammer", "foe", phaseIndex), "rear"),
        "early contact in phase " + (phaseIndex + 1)).toBe(false);
    }
    for (const phaseIndex of [4, 5]) {
      const metric = rectangleMetric(scenario, "hammer", "foe", phaseIndex);
      expect(meetsContact(metric, "rear"), "lost the charge in phase " + (phaseIndex + 1)).toBe(true);
      expect(metric.gap).toBeCloseTo(8, 9);
    }
  });
});
