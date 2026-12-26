import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase, unitPos } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvilAnchor, makeHammerAnvilMinimal } from "./deepScenarios.js";
import {
  makeDoubleEnvelopmentMinimal, makeDoubleEnvelopmentAnchor,
  makeReserveCounterchargeMinimal, makeReserveCounterchargeAnchor,
  makeCrescentWingMinimal, makeCrescentWingAnchor,
  makeFeignedRetreatMinimal, makeFeignedRetreatAnchor,
  makeObliqueOrderMinimal, makeObliqueOrderAnchor,
  makeAmbushMinimal, makeAmbushAnchor,
  makeFireAttackMinimal, makeFireAttackAnchor,
} from "./doctrineFlows.js";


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
  return { xOverlap: xOverlap, yOverlap: yOverlap, xGap: xGap, yGap: yGap, gap: Math.hypot(xGap, yGap) };
}

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
}

function movePhases(scenario, id) {
  const phases = [];
  for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
    if (scenario.phases[phaseIndex].units[id]) phases.push(phaseIndex + 1);
  }
  return phases;
}

function delta(scenario, id, phase) {
  const before = posAtPhase(scenario, id, phase - 2);
  const after = posAtPhase(scenario, id, phase - 1);
  return { dx: after.x - before.x, dy: after.y - before.y };
}


// Pass 21 battle-flow contract (directive item 3), pinned for the delivered versions.
// Station holding, the no-break rule, and the rear bound are retired for these versions:
// the enemy is free to advance, overextend, break, and flee as the record prescribes.
// The pins below assert the four visible beats, the opening that creates the opportunity,
// the amplified decisive stroke, the recorded victory end state, and physical honesty.

function expectInStep(scenario, ids) {
  const phaseSets = ids.map(function (id) { return movePhases(scenario, id).join(","); });
  for (const set of phaseSets) {
    expect(set, ids.join("/") + " does not move in step").toBe(phaseSets[0]);
  }
  const phases = movePhases(scenario, ids[0]);
  for (const phase of phases) {
    const first = delta(scenario, ids[0], phase);
    for (const id of ids.slice(1)) {
      const other = delta(scenario, id, phase);
      expect(other.dx, id + " in-step dx in phase " + phase).toBeCloseTo(first.dx, 9);
      expect(other.dy, id + " in-step dy in phase " + phase).toBeCloseTo(first.dy, 9);
    }
  }
}

function expectFloors(scenario, options) {
  const sides = Object.fromEntries(scenario.units.map(function (unit) { return [unit.id, unit.side]; }));
  let enemyMovements = 0;
  for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
    const phase = scenario.phases[phaseIndex];
    const ids = Object.keys(phase.units);
    const friendlyIds = ids.filter(function (id) { return sides[id] === "own"; });
    const enemyIds = ids.filter(function (id) { return sides[id] === "enemy"; });
    expect(ids.length, phase.name + " no static phase").toBeGreaterThanOrEqual(1);
    if (options.openingPhaseIndex !== phaseIndex) {
      expect(friendlyIds.length, phase.name + " friendly floor").toBeGreaterThanOrEqual(options.friendlyFloor);
    }
    enemyMovements += enemyIds.length;
    for (const arrow of phase.arrows) {
      if (arrow.style !== "enemy") continue;
      expect(arrowLength(arrow), arrow.id).toBeGreaterThanOrEqual(30);
    }
    expect(phase.arrows, phase.name + " arrows derive from waypoints").toHaveLength(ids.length);
  }
  expect(enemyMovements, "active enemy across the animation").toBeGreaterThanOrEqual(options.enemyMovements);
}

function expectStrokeDominance(scenario, strikePhaseIndex, strokeArrowIds) {
  const strike = scenario.phases[strikePhaseIndex];
  const stroke = strokeArrowIds.map(function (id) {
    const arrow = strike.arrows.find(function (entry) { return entry.id === id; });
    expect(arrow, id + " missing from the strike phase").toBeDefined();
    expect(arrow.style, id + " is not a charge arrow").toBe("charge");
    return arrow;
  });
  const longest = Math.max.apply(null, stroke.map(arrowLength));
  for (const arrow of strike.arrows) {
    expect(arrowLength(arrow), arrow.id + " outstrips the decisive stroke in the strike phase").toBeLessThanOrEqual(longest + 1e-9);
  }
  return longest;
}


// Pass 22 battle-flow contract for the fourteen re-founded versions. Station
// holding, the no-break rule, and the rear bound are retired for these versions:
// the enemy is free to advance, overextend, break, and flee as the record
// prescribes. The pins below assert the four visible beats, the opening that
// creates the opportunity, the amplified decisive stroke, the recorded victory
// end state, and physical honesty.

describe("battle flow contract: Double Envelopment (Minimal)", () => {
  const scenario = makeDoubleEnvelopmentMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The enemy presses the yielding center", "The wings ride the outer lanes", "The rear door closes", "The pocket seals and the mass breaks"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "c", 1)).toEqual({ x: 510, y: 430 });
    expect(rectangleMetric(scenario, "wl", "e", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "wr", "e", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["doublemin-3-wl", "doublemin-3-wr"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "e", finalIndex)).toEqual({ x: 510, y: 120 });
    expect(posAtPhase(scenario, "wl", finalIndex)).toEqual({ x: 460, y: 85 });
    expect(rectangleMetric(scenario, "wl", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "wr", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "e", finalIndex)).not.toEqual(posAtPhase(scenario, "e", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 1, enemyMovements: 3 });
  });
});

describe("battle flow contract: Double Envelopment (Anchor)", () => {
  const scenario = makeDoubleEnvelopmentAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The Roman mass presses the crescent", "The crescent bends and the citizen horse breaks", "The heavy horse seals the rear and the Africans turn inward", "The pocket closes and the Roman mass collapses"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "r3", 1)).toEqual({ x: 510, y: 260 });
    expect(posAtPhase(scenario, "c3", 2)).toEqual({ x: 510, y: 445 });
    expect(posAtPhase(scenario, "rc1", 2)).toEqual({ x: 60, y: 60 });
    expect(rectangleMetric(scenario, "c2", "r2", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "c3", "r3", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["double-3-h1", "double-3-h2", "double-3-af1", "double-3-af2"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "consuls", finalIndex)).toEqual({ x: 510, y: 40 });
    expect(posAtPhase(scenario, "r1", finalIndex)).toEqual({ x: 250, y: 330 });
    expect(posAtPhase(scenario, "h1", finalIndex)).toEqual({ x: 430, y: 275 });
    expect(rectangleMetric(scenario, "c2", "r2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c3", "r3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c4", "r4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "af1", "r6", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "af2", "r10", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "h1", "r7", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "h2", "r10", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "n1", "rc3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "n1", "rc4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "rc3", finalIndex)).not.toEqual(posAtPhase(scenario, "rc3", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 45 });
  });
});

describe("battle flow contract: Reserve Countercharge (Minimal)", () => {
  const scenario = makeReserveCounterchargeMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The enemy press creates the crisis", "The reserve countercharges the exposed flank", "The enemy wing breaks and flees"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 350 });
    expect(posAtPhase(scenario, "l", 1)).toEqual({ x: 430, y: 440 });
    expect(rectangleMetric(scenario, "d", "e", 2).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 2, ["reservemin-2-d"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "e", finalIndex)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "d", finalIndex)).toEqual({ x: 578, y: 300 });
    expect(rectangleMetric(scenario, "d", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "e", finalIndex)).not.toEqual(posAtPhase(scenario, "e", 2));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 1, enemyMovements: 3 });
  });
});

describe("battle flow contract: Reserve Countercharge (Anchor)", () => {
  const scenario = makeReserveCounterchargeAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The right-wing horse stalls against the Austrian left", "The Austrian infantry advances into the crisis", "The Bayreuth dragoons countercharge the exposed flank", "The Austrian wing collapses"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "rw1", 1)).toEqual({ x: 990, y: 174 });
    expect(posAtPhase(scenario, "a1", 2)).toEqual({ x: 270, y: 310 });
    expect(rectangleMetric(scenario, "l1", "a1", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "l2", "a2", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["reserve-3-d1"]);
    expectInStep(scenario, ["l1", "l2", "l3", "l4", "l5", "l6", "l7"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "charles", finalIndex)).toEqual({ x: 510, y: 40 });
    expect(posAtPhase(scenario, "a8", finalIndex)).toEqual({ x: 910, y: 250 });
    expect(posAtPhase(scenario, "d2", finalIndex)).toEqual({ x: 818, y: 303 });
    expect(rectangleMetric(scenario, "l1", "a1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "l2", "a2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "l3", "a3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "l4", "a4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "l5", "a5", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "l7", "a7", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "rw1", "wh4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "rw2", "wh3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "d1", "a8", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "d2", "a7", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "a8", finalIndex)).not.toEqual(posAtPhase(scenario, "a8", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 26 });
  });
});

describe("battle flow contract: Crescent Wing (Minimal)", () => {
  const scenario = makeCrescentWingMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The enemy charge crashes into the crescent", "The center yields and the bow bends", "The wings curve inward around the mass", "The crescent closes and the mass collapses inside"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 329 });
    expect(posAtPhase(scenario, "c3", 2)).toEqual({ x: 510, y: 425 });
    expect(rectangleMetric(scenario, "c3", "e", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["crescentmin-3-c1", "crescentmin-3-c5"]);
    expectInStep(scenario, ["c2", "c4"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "e", finalIndex)).toEqual({ x: 510, y: 359 });
    expect(posAtPhase(scenario, "c1", finalIndex)).toEqual({ x: 438, y: 359 });
    expect(rectangleMetric(scenario, "c1", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c3", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c5", "e", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "e", finalIndex)).not.toEqual(posAtPhase(scenario, "e", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 4, openingPhaseIndex: 1 });
  });
});

describe("battle flow contract: Crescent Wing (Anchor)", () => {
  const scenario = makeCrescentWingAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The Roman charge crashes into the crescent", "The crescent bows back into the concave pocket", "The wings curve inward and the Africans close", "The crescent closes and the mass collapses inside"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "m1", 1)).toEqual({ x: 390, y: 354 });
    expect(posAtPhase(scenario, "b3", 2)).toEqual({ x: 510, y: 435 });
    expect(rectangleMetric(scenario, "b2", "m1", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "b3", "m2", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["crescent-3-b1", "crescent-3-b5", "crescent-3-af1", "crescent-3-af2"]);
    expectInStep(scenario, ["m5", "m6", "m7", "m8"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "consuls", finalIndex)).toEqual({ x: 510, y: 60 });
    expect(posAtPhase(scenario, "e1", finalIndex)).toEqual({ x: 190, y: 120 });
    expect(posAtPhase(scenario, "m5", finalIndex)).toEqual({ x: 390, y: 260 });
    expect(rectangleMetric(scenario, "b2", "m1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "b3", "m2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "b3", "m3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "b4", "m4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "af1", "m1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "af2", "m4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "w1", "e2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "w2", "e1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "w3", "e3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "w4", "e4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "e1", finalIndex)).not.toEqual(posAtPhase(scenario, "e1", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 31 });
  });
});

describe("battle flow contract: Feigned Retreat (Minimal)", () => {
  const scenario = makeFeignedRetreatMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The frontal assault breaks against the wall", "The feinting wing flees down the slope", "The wing turns and cuts down the pursuer", "The feint is drawn a second time", "The second turn and the final assault", "The depleted line breaks"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "c", 1)).toEqual({ x: 510, y: 216 });
    expect(posAtPhase(scenario, "w", 2)).toEqual({ x: 350, y: 500 });
    expect(rectangleMetric(scenario, "w", "e1", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["feignedmin-3-w"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "e2", finalIndex)).toEqual({ x: 430, y: 240 });
    expect(posAtPhase(scenario, "w", finalIndex)).toEqual({ x: 270, y: 296 });
    expect(rectangleMetric(scenario, "w", "e1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c", "e2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "r", "e3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "e1", finalIndex)).not.toEqual(posAtPhase(scenario, "e1", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 1, enemyMovements: 6 });
  });
});

describe("battle flow contract: Feigned Retreat (Anchor)", () => {
  const scenario = makeFeignedRetreatAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The archer and infantry assault breaks against the wall", "The Breton left gives way and flees down the slope", "The fleeing Normans turn and cut down the pursuers", "The feint is drawn a second time", "The second turn and the final assault begins", "The final combined assault breaks the line"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "n3", 1)).toEqual({ x: 350, y: 246 });
    expect(posAtPhase(scenario, "n1", 2)).toEqual({ x: 190, y: 500 });
    expect(rectangleMetric(scenario, "n1", "f2", 5).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "n2", "f3", 5).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 5, ["feigned-5-n5", "feigned-5-n6", "feigned-5-k2", "feigned-5-k3", "feigned-5-k4", "feigned-5-n1", "feigned-5-n2"]);
    expectInStep(scenario, ["n1", "n2"]);
    expectInStep(scenario, ["n5", "n6"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "harold", finalIndex)).toEqual({ x: 430, y: 120 });
    expect(posAtPhase(scenario, "h1", finalIndex)).toEqual({ x: 270, y: 130 });
    expect(posAtPhase(scenario, "k4", finalIndex)).toEqual({ x: 510, y: 156 });
    expect(rectangleMetric(scenario, "n1", "f2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "n2", "f3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "n5", "f4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "n6", "f5", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "k2", "h4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "k3", "h5", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "k4", "h3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "h1", finalIndex)).not.toEqual(posAtPhase(scenario, "h1", 5));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 18 });
  });
});

describe("battle flow contract: Oblique Order (Minimal)", () => {
  const scenario = makeObliqueOrderMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The demonstration fixes the enemy right", "The weighted wing marches by the flank beyond the weak end", "The echelon rolls up the line from the left", "The rolled-up line collapses"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "f", 1)).toEqual({ x: 830, y: 216 });
    expect(posAtPhase(scenario, "e1", 2)).toEqual({ x: 150, y: 300 });
    expect(rectangleMetric(scenario, "e1", "L1", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "e2", "L2", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["obliquemin-3-e1", "obliquemin-3-e2", "obliquemin-3-e3"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "L1", finalIndex)).toEqual({ x: 190, y: 100 });
    expect(posAtPhase(scenario, "e2", finalIndex)).toEqual({ x: 350, y: 136 });
    expect(rectangleMetric(scenario, "e1", "L1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "e2", "L2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "e3", "L3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "L1", finalIndex)).not.toEqual(posAtPhase(scenario, "L1", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 7 });
  });
});

describe("battle flow contract: Oblique Order (Anchor)", () => {
  const scenario = makeObliqueOrderAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The demonstration fixes the Austrian right", "The columns pass beyond the Austrian left", "The reinforced wing rolls up the Austrian left", "The roll-up continues along the line", "The line is rolled up and the army breaks"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "fi1", 1)).toEqual({ x: 830, y: 246 });
    expect(posAtPhase(scenario, "o1", 2)).toEqual({ x: 198, y: 330 });
    expect(rectangleMetric(scenario, "fi1", "a9", 3).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "fi2", "a10", 3).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 3, ["oblique-3-o1", "oblique-3-o2", "oblique-3-z1", "oblique-3-z2"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "charles", finalIndex)).toEqual({ x: 430, y: 40 });
    expect(posAtPhase(scenario, "a1", finalIndex)).toEqual({ x: 110, y: 90 });
    expect(posAtPhase(scenario, "o1", finalIndex)).toEqual({ x: 110, y: 126 });
    expect(rectangleMetric(scenario, "fi1", "a9", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "fi2", "a10", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "o1", "a1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "o2", "a2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "z1", "a1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "z2", "a4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "a1", finalIndex)).not.toEqual(posAtPhase(scenario, "a1", 3));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 24 });
  });
});

describe("battle flow contract: Ambush (Minimal)", () => {
  const scenario = makeAmbushMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The unscreened column marches deep into the corridor", "The hidden blocks strike the flank and the corridor is sealed", "The column collapses in the corridor"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "col1", 1)).toEqual({ x: 510, y: 240 });
    expect(posAtPhase(scenario, "col3", 1)).toEqual({ x: 510, y: 400 });
    expect(rectangleMetric(scenario, "h1", "col1", 2).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "h2", "col2", 2).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 2, ["ambushmin-2-h1", "ambushmin-2-h2", "ambushmin-2-b1"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "col1", finalIndex)).toEqual({ x: 590, y: 240 });
    expect(posAtPhase(scenario, "h1", finalIndex)).toEqual({ x: 518, y: 240 });
    expect(rectangleMetric(scenario, "h1", "col1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "h2", "col2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "col2", finalIndex)).not.toEqual(posAtPhase(scenario, "col2", 2));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 7, openingPhaseIndex: 1 });
  });
});

describe("battle flow contract: Ambush (Anchor)", () => {
  const scenario = makeAmbushAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The unscreened column marches fully into the corridor", "The hillside strikes the flank and the cavalry seals the defile", "The column unable to form collapses in the defile"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "rm1", 1)).toEqual({ x: 430, y: 210 });
    expect(posAtPhase(scenario, "flaminius", 1)).toEqual({ x: 510, y: 350 });
    expect(rectangleMetric(scenario, "c1", "rm1", 2).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "c2", "rm2", 2).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 2, ["ambush-2-c1", "ambush-2-c2", "ambush-2-c3", "ambush-2-s1", "ambush-2-s2", "ambush-2-k1", "ambush-2-k2", "ambush-2-k3", "ambush-2-k4"]);
    expectInStep(scenario, ["rm1", "rm2", "rm3", "rm4", "rm5", "rm6", "rm7", "rm9", "rm10"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "flaminius", finalIndex)).toEqual({ x: 590, y: 350 });
    expect(posAtPhase(scenario, "rm1", finalIndex)).toEqual({ x: 510, y: 210 });
    expect(posAtPhase(scenario, "rg1", finalIndex)).toEqual({ x: 190, y: 30 });
    expect(rectangleMetric(scenario, "c1", "rm1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c2", "rm2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "c3", "rm3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "s1", "rm4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "s2", "rm5", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "k3", "rm1", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "rg1", finalIndex)).not.toEqual(posAtPhase(scenario, "rg1", 2));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 24 });
  });
});

describe("battle flow contract: Fire Attack (Minimal)", () => {
  const scenario = makeFireAttackMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The fire squadron closes under the feigned surrender", "Fire strikes the mass and disorder spreads through it", "The follow-up assault rides in and the mass collapses"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "h1", 1)).toEqual({ x: 470, y: 360 });
    expect(posAtPhase(scenario, "f1", 1)).toEqual({ x: 470, y: 200 });
    expect(rectangleMetric(scenario, "h1", "f3", 2).gap).toBeCloseTo(8, 6);
    expect(rectangleMetric(scenario, "h2", "f4", 2).gap).toBeCloseTo(8, 6);
    expectStrokeDominance(scenario, 2, ["firemin-2-h1", "firemin-2-h2"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "f1", finalIndex)).toEqual({ x: 340, y: 130 });
    expect(posAtPhase(scenario, "m2", finalIndex)).toEqual({ x: 588, y: 206 });
    expect(rectangleMetric(scenario, "h1", "f3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "h2", "f4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m1", "f3", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m2", "f2", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "f1", finalIndex)).not.toEqual(posAtPhase(scenario, "f1", 2));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 6 });
  });
});

describe("battle flow contract: Fire Attack (Anchor)", () => {
  const scenario = makeFireAttackAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(["Deployment", "The Huang Gai squadron feigns surrender and closes", "The fireships strike and the fire spreads through the fleet", "The follow-up assault hits the disordered fleet and the enemy retreats"]);
  });

  it("pins the opening and the amplified decisive stroke", () => {
    expect(posAtPhase(scenario, "h1", 1)).toEqual({ x: 750, y: 360 });
    expect(posAtPhase(scenario, "g2", 1)).toEqual({ x: 870, y: 245 });
    expect(rectangleMetric(scenario, "h1", "f8", 2).gap).toBeCloseTo(12, 6);
    expect(rectangleMetric(scenario, "h2", "f4", 2).gap).toBeCloseTo(12, 6);
    expectStrokeDominance(scenario, 2, ["fire-2-h1", "fire-2-h2"]);
    expectInStep(scenario, ["f1", "f2", "f3"]);
  });

  it("pins the recorded victory end state", () => {
    expect(posAtPhase(scenario, "cao", finalIndex)).toEqual({ x: 430, y: 30 });
    expect(posAtPhase(scenario, "f1", finalIndex)).toEqual({ x: 210, y: 130 });
    expect(posAtPhase(scenario, "m1", finalIndex)).toEqual({ x: 280, y: 356 });
    expect(rectangleMetric(scenario, "h1", "f8", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "h2", "f4", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m1", "f5", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m2", "f6", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m3", "f7", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(rectangleMetric(scenario, "m4", "f8", finalIndex).gap).toBeLessThanOrEqual(13);
    expect(posAtPhase(scenario, "g1", finalIndex)).not.toEqual(posAtPhase(scenario, "g1", 2));
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 18 });
  });
});

describe("battle flow contract: Hammer and Anvil (Anchor)", () => {
  const scenario = makeHammerAnvilAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "The Persian line advances",
      "The anvil pins and the Persian horse overextends",
      "The wedge drives through the gap",
      "The wedge strikes the center",
      "The center collapses and Darius flees",
    ]);
  });

  it("pins the opening: the Persian advance and the cavalry surge that opens the gap", () => {
    expect(posAtPhase(scenario, "pi1", 1)).toEqual({ x: 350, y: 260 });
    expect(posAtPhase(scenario, "sat1", 1)).toEqual({ x: 880, y: 280 });
    expect(posAtPhase(scenario, "sat1", 2)).toEqual({ x: 950, y: 190 });
    expect(posAtPhase(scenario, "sat2", 2)).toEqual({ x: 920, y: 120 });
    expect(posAtPhase(scenario, "alex", 1)).toEqual({ x: 960, y: 333 });
    expect(posAtPhase(scenario, "comp", 1)).toEqual({ x: 881, y: 340 });
    const gapAt = function (phaseIndex) {
      return rectangleMetric(scenario, "sat1", "pi8", phaseIndex).gap;
    };
    expect(gapAt(2)).toBeGreaterThan(gapAt(0));
    expect(gapAt(2)).toBeGreaterThan(250);
  });

  it("pins the stroke: the pin holds, the wedge drives through the gap and strikes the center amplified", () => {
    for (const [ownId, enemyId] of [["hyp1", "pi1"], ["ph1", "pi2"], ["ph2", "pi3"], ["ph3", "pi4"]]) {
      for (const phaseIndex of [2, 3, 4]) {
        expect(rectangleMetric(scenario, ownId, enemyId, phaseIndex).gap).toBeCloseTo(8, 9);
      }
    }
    for (const phaseIndex of [0, 1, 2, 3]) {
      for (const id of ["comp", "alex"]) {
        const p = posAtPhase(scenario, id, phaseIndex);
        const inside = p.x >= 238 && p.x <= 650 && p.y >= 40 && p.y <= 320;
        expect(inside, id + " inside the enemy formation in phase " + (phaseIndex + 1)).toBe(false);
      }
    }
    expect(rectangleMetric(scenario, "comp", "pi7", 4).gap).toBeCloseTo(8, 9);
    expect(rectangleMetric(scenario, "alex", "pi8", 4).gap).toBeCloseTo(8, 9);
    const longest = expectStrokeDominance(scenario, 4, ["hammer-4-comp", "hammer-4-alex"]);
    expect(longest).toBeGreaterThanOrEqual(150);
    expectInStep(scenario, ["comp", "alex"]);
    expectInStep(scenario, ["ph1", "ph2", "ph3", "hyp1", "hyp2"]);
    expectInStep(scenario, ["ph4", "ph5", "ph6"]);
    expectInStep(scenario, ["pi1", "pi2", "pi3", "pi4"]);
    expectInStep(scenario, ["pi5", "pi6", "pi7", "pi8"]);
    expectInStep(scenario, ["darius", "apple1", "apple2", "mar1", "mar2"]);
  });

  it("pins the victory: the center collapses, Darius flees, and the army breaks", () => {
    expect(posAtPhase(scenario, "darius", finalIndex)).toEqual({ x: 510, y: 30 });
    for (const id of ["pi1", "pi2", "pi3", "pi4", "pi5", "pi6", "pi7", "pi8"]) {
      expect(posAtPhase(scenario, id, finalIndex).y).toBeLessThan(posAtPhase(scenario, id, 4).y);
    }
    for (const [ownId, enemyId] of [["hyp1", "pi1"], ["ph1", "pi2"], ["ph2", "pi3"], ["ph3", "pi4"]]) {
      expect(rectangleMetric(scenario, ownId, enemyId, finalIndex).gap).toBeGreaterThan(13);
    }
    expect(rectangleMetric(scenario, "comp", "pi7", finalIndex).gap).toBeCloseTo(8, 9);
    expect(rectangleMetric(scenario, "alex", "pi8", finalIndex).gap).toBeCloseTo(8, 9);
    expect(posAtPhase(scenario, "ph1", finalIndex)).toEqual({ x: 430, y: 334 });
    const victory = scenario.phases[finalIndex];
    const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
    for (const id of enemyIds) {
      expect(victory.units[id], id + " does not break in the victory").toBeDefined();
    }
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 2, enemyMovements: 3 });
  });
});

describe("battle flow contract: Hammer and Anvil (Minimal)", () => {
  const scenario = makeHammerAnvilMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("shows the four beats as visible phases", () => {
    expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual([
      "Deployment",
      "The enemy advances",
      "The anvil pins",
      "The hammer sweeps wide",
      "The hammer charges home",
      "The enemy breaks and flees",
    ]);
  });

  it("pins the opening: the enemy advances aggressively on the anvil", () => {
    expect(posAtPhase(scenario, "foe", 0)).toEqual({ x: 510, y: 130 });
    expect(posAtPhase(scenario, "foe", 1)).toEqual({ x: 510, y: 334 });
    const advance = scenario.phases[1].arrows.find(function (arrow) { return arrow.id === "minimal-1-foe"; });
    expect(advance.style).toBe("enemy");
    expect(arrowLength(advance)).toBeGreaterThanOrEqual(150);
    expect(rectangleMetric(scenario, "anvil", "foe", 1).gap).toBeGreaterThan(13);
  });

  it("pins the stroke: the anvil receives and pins, the hammer sweeps wide and charges straight in from the back", () => {
    for (const phaseIndex of [2, 3, 4]) {
      expect(rectangleMetric(scenario, "anvil", "foe", phaseIndex).gap).toBeCloseTo(8, 9);
    }
    expect(posAtPhase(scenario, "hammer", 2)).toEqual({ x: 120, y: 240 });
    expect(posAtPhase(scenario, "hammer", 3)).toEqual({ x: 510, y: 190 });
    const sweep = scenario.phases[3].arrows.find(function (arrow) { return arrow.id === "minimal-3-hammer"; });
    expect(arrowLength(sweep)).toBeGreaterThanOrEqual(300);
    expect(rectangleMetric(scenario, "hammer", "foe", 4).gap).toBeCloseTo(8, 9);
    const charge = scenario.phases[4].arrows.find(function (arrow) { return arrow.id === "minimal-4-hammer"; });
    expect(charge.style).toBe("charge");
    expect(charge.x1).toBe(charge.x2);
    expect(charge.y2).toBeGreaterThan(charge.y1);
    expectStrokeDominance(scenario, 4, ["minimal-4-hammer"]);
  });

  it("pins the victory: the enemy breaks and flees with the hammer in pursuit", () => {
    expect(rectangleMetric(scenario, "anvil", "foe", finalIndex).gap).toBeGreaterThan(13);
    expect(posAtPhase(scenario, "foe", finalIndex)).toEqual({ x: 250, y: 90 });
    expect(posAtPhase(scenario, "hammer", finalIndex)).toEqual({ x: 250, y: 55 });
    expect(rectangleMetric(scenario, "hammer", "foe", finalIndex).gap).toBeCloseTo(8, 9);
    const foeDelta = delta(scenario, "foe", 6);
    const hammerDelta = delta(scenario, "hammer", 6);
    expect(hammerDelta.dx).toBeCloseTo(foeDelta.dx, 9);
    expect(hammerDelta.dy).toBeCloseTo(foeDelta.dy, 9);
    expect(posAtPhase(scenario, "anvil", finalIndex)).toEqual({ x: 510, y: 370 });
  });

  it("keeps physical honesty: floors, derived arrows, and no static phase", () => {
    expectFloors(scenario, { friendlyFloor: 1, enemyMovements: 2, openingPhaseIndex: 1 });
  });
});
