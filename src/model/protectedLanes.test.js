import { describe, expect, it } from "vitest";
import { posAtPhase } from "./scenario.js";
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

function positions(scenario, id) {
  return scenario.phases.map(function (_, phaseIndex) {
    return posAtPhase(scenario, id, phaseIndex);
  });
}

function finalPosition(scenario, id) {
  return posAtPhase(scenario, id, scenario.phases.length - 1);
}

function rectangleGap(scenario, ownId, enemyId) {
  const phaseIndex = scenario.phases.length - 1;
  const a = posAtPhase(scenario, ownId, phaseIndex);
  const b = posAtPhase(scenario, enemyId, phaseIndex);
  const own = scenario.units.find(function (unit) { return unit.id === ownId; });
  const enemy = scenario.units.find(function (unit) { return unit.id === enemyId; });
  const typeA = unitTypeFor(own.type);
  const typeB = unitTypeFor(enemy.type);
  const dx = Math.max(0, Math.abs(a.x - b.x) - (typeA.w + typeB.w) / 2);
  const dy = Math.max(0, Math.abs(a.y - b.y) - (typeA.h + typeB.h) / 2);
  return Math.hypot(dx, dy);
}

function expectOutsideRectangle(scenario, phaseIndexes, ids, rectangle) {
  for (const phaseIndex of phaseIndexes) {
    for (const id of ids) {
      const point = posAtPhase(scenario, id, phaseIndex);
      const inside = point.x >= rectangle.minX && point.x <= rectangle.maxX
        && point.y >= rectangle.minY && point.y <= rectangle.maxY;
      expect(inside, id + " enters protected rectangle in phase " + phaseIndex).toBe(false);
    }
  }
}

function expectContacts(scenario, pairs) {
  for (const pair of pairs) {
    expect(rectangleGap(scenario, pair[0], pair[1]), pair[0] + "/" + pair[1]).toBeLessThanOrEqual(20);
  }
}

// Pass 22 battle-flow protected lanes and victory end states for the fourteen
// re-founded versions. The enemy-commitment pin is replaced by the recorded end
// state: the opportunity lane stays clear before the stroke, and the victory shows
// the recorded flight, rout, collapse, or annihilation.

describe("battle flow lanes: Double Envelopment (Minimal)", () => {
  const scenario = makeDoubleEnvelopmentMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "e")).toEqual([{ x: 510, y: 140 }, { x: 510, y: 300 }, { x: 510, y: 340 }, { x: 510, y: 340 }, { x: 510, y: 120 }]);
    expect(positions(scenario, "c")).toEqual([{ x: 510, y: 380 }, { x: 510, y: 430 }, { x: 510, y: 430 }, { x: 510, y: 376 }, { x: 510, y: 376 }]);
    expect(positions(scenario, "wl")).toEqual([{ x: 110, y: 470 }, { x: 110, y: 470 }, { x: 110, y: 120 }, { x: 460, y: 305 }, { x: 460, y: 85 }]);
    expect(positions(scenario, "wr")).toEqual([{ x: 910, y: 470 }, { x: 910, y: 470 }, { x: 910, y: 120 }, { x: 560, y: 305 }, { x: 560, y: 85 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["wl", "wr"], { minX: 400, maxX: 620, minY: 60, maxY: 340 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "wl")).toEqual({ x: 460, y: 85 });
    expect(finalPosition(scenario, "wr")).toEqual({ x: 560, y: 85 });
    expect(finalPosition(scenario, "e")).toEqual({ x: 510, y: 120 });
    expect(finalPosition(scenario, "c")).toEqual({ x: 510, y: 376 });
    expect(rectangleGap(scenario, "wl", "e")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "wr", "e")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Double Envelopment (Anchor)", () => {
  const scenario = makeDoubleEnvelopmentAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "r3")).toEqual([{ x: 510, y: 210 }, { x: 510, y: 260 }, { x: 510, y: 300 }, { x: 510, y: 409 }, { x: 510, y: 409 }]);
    expect(positions(scenario, "c3")).toEqual([{ x: 510, y: 365 }, { x: 510, y: 395 }, { x: 510, y: 445 }, { x: 510, y: 445 }, { x: 510, y: 445 }]);
    expect(positions(scenario, "rc1")).toEqual([{ x: 190, y: 210 }, { x: 190, y: 210 }, { x: 60, y: 60 }, { x: 60, y: 60 }, { x: 60, y: 60 }]);
    expect(positions(scenario, "h1")).toEqual([{ x: 110, y: 450 }, { x: 190, y: 244 }, { x: 190, y: 180 }, { x: 430, y: 245 }, { x: 430, y: 275 }]);
    expect(positions(scenario, "h2")).toEqual([{ x: 110, y: 510 }, { x: 110, y: 320 }, { x: 110, y: 120 }, { x: 670, y: 245 }, { x: 670, y: 275 }]);
    expect(positions(scenario, "af1")).toEqual([{ x: 270, y: 400 }, { x: 270, y: 400 }, { x: 270, y: 400 }, { x: 278, y: 280 }, { x: 278, y: 280 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["h1", "h2"], { minX: 300, maxX: 720, minY: 60, maxY: 200 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "r1")).toEqual({ x: 250, y: 330 });
    expect(finalPosition(scenario, "r5")).toEqual({ x: 770, y: 330 });
    expect(finalPosition(scenario, "consuls")).toEqual({ x: 510, y: 40 });
    expect(finalPosition(scenario, "c3")).toEqual({ x: 510, y: 445 });
    expect(finalPosition(scenario, "h1")).toEqual({ x: 430, y: 275 });
    expect(finalPosition(scenario, "af1")).toEqual({ x: 278, y: 280 });
    expect(rectangleGap(scenario, "c2", "r2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c3", "r3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c4", "r4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "af1", "r6")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "af2", "r10")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "h1", "r7")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "h2", "r10")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "n1", "rc3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "n1", "rc4")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Reserve Countercharge (Minimal)", () => {
  const scenario = makeReserveCounterchargeMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "e")).toEqual([{ x: 510, y: 140 }, { x: 510, y: 350 }, { x: 510, y: 470 }, { x: 510, y: 300 }]);
    expect(positions(scenario, "l")).toEqual([{ x: 430, y: 380 }, { x: 430, y: 440 }, { x: 430, y: 440 }, { x: 430, y: 400 }]);
    expect(positions(scenario, "d")).toEqual([{ x: 760, y: 500 }, { x: 760, y: 500 }, { x: 578, y: 470 }, { x: 578, y: 300 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1], ["d"], { minX: 400, maxX: 620, minY: 200, maxY: 400 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "d")).toEqual({ x: 578, y: 300 });
    expect(finalPosition(scenario, "e")).toEqual({ x: 510, y: 300 });
    expect(finalPosition(scenario, "l")).toEqual({ x: 430, y: 400 });
    expect(rectangleGap(scenario, "d", "e")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Reserve Countercharge (Anchor)", () => {
  const scenario = makeReserveCounterchargeAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "rw1")).toEqual([{ x: 990, y: 430 }, { x: 990, y: 174 }, { x: 990, y: 174 }, { x: 990, y: 174 }, { x: 910, y: 94 }]);
    expect(positions(scenario, "a1")).toEqual([{ x: 270, y: 210 }, { x: 270, y: 270 }, { x: 270, y: 310 }, { x: 270, y: 310 }, { x: 270, y: 310 }]);
    expect(positions(scenario, "wh1")).toEqual([{ x: 110, y: 210 }, { x: 110, y: 260 }, { x: 110, y: 260 }, { x: 110, y: 260 }, { x: 110, y: 260 }]);
    expect(positions(scenario, "d1")).toEqual([{ x: 700, y: 510 }, { x: 700, y: 510 }, { x: 990, y: 500 }, { x: 898, y: 363 }, { x: 978, y: 253 }]);
    expect(positions(scenario, "d2")).toEqual([{ x: 780, y: 460 }, { x: 780, y: 460 }, { x: 780, y: 460 }, { x: 930, y: 490 }, { x: 818, y: 303 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["d1", "d2"], { minX: 240, maxX: 860, minY: 180, maxY: 400 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "a6")).toEqual({ x: 640, y: 190 });
    expect(finalPosition(scenario, "a8")).toEqual({ x: 910, y: 250 });
    expect(finalPosition(scenario, "sx1")).toEqual({ x: 750, y: 60 });
    expect(finalPosition(scenario, "charles")).toEqual({ x: 510, y: 40 });
    expect(finalPosition(scenario, "d1")).toEqual({ x: 978, y: 253 });
    expect(finalPosition(scenario, "d2")).toEqual({ x: 818, y: 303 });
    expect(finalPosition(scenario, "rw1")).toEqual({ x: 910, y: 94 });
    expect(rectangleGap(scenario, "l1", "a1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "l2", "a2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "l3", "a3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "l4", "a4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "l5", "a5")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "l7", "a7")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "rw1", "wh4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "rw2", "wh3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "d1", "a8")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "d2", "a7")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Crescent Wing (Minimal)", () => {
  const scenario = makeCrescentWingMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "e")).toEqual([{ x: 510, y: 140 }, { x: 510, y: 329 }, { x: 510, y: 389 }, { x: 510, y: 419 }, { x: 510, y: 359 }]);
    expect(positions(scenario, "c3")).toEqual([{ x: 510, y: 365 }, { x: 510, y: 365 }, { x: 510, y: 425 }, { x: 510, y: 455 }, { x: 510, y: 395 }]);
    expect(positions(scenario, "c1")).toEqual([{ x: 350, y: 400 }, { x: 350, y: 400 }, { x: 350, y: 400 }, { x: 390, y: 340 }, { x: 438, y: 359 }]);
    expect(positions(scenario, "c5")).toEqual([{ x: 670, y: 400 }, { x: 670, y: 400 }, { x: 670, y: 400 }, { x: 630, y: 340 }, { x: 582, y: 359 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["c1", "c5"], { minX: 400, maxX: 620, minY: 280, maxY: 420 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "c1")).toEqual({ x: 438, y: 359 });
    expect(finalPosition(scenario, "c3")).toEqual({ x: 510, y: 395 });
    expect(finalPosition(scenario, "c5")).toEqual({ x: 582, y: 359 });
    expect(finalPosition(scenario, "e")).toEqual({ x: 510, y: 359 });
    expect(rectangleGap(scenario, "c1", "e")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c3", "e")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c5", "e")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Crescent Wing (Anchor)", () => {
  const scenario = makeCrescentWingAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "m1")).toEqual([{ x: 390, y: 210 }, { x: 390, y: 354 }, { x: 390, y: 384 }, { x: 390, y: 414 }, { x: 390, y: 414 }]);
    expect(positions(scenario, "b3")).toEqual([{ x: 510, y: 375 }, { x: 510, y: 375 }, { x: 510, y: 435 }, { x: 510, y: 465 }, { x: 510, y: 465 }]);
    expect(positions(scenario, "w1")).toEqual([{ x: 110, y: 450 }, { x: 190, y: 244 }, { x: 190, y: 244 }, { x: 190, y: 244 }, { x: 110, y: 154 }]);
    expect(positions(scenario, "af1")).toEqual([{ x: 230, y: 490 }, { x: 230, y: 490 }, { x: 230, y: 490 }, { x: 318, y: 430 }, { x: 318, y: 430 }]);
    expect(positions(scenario, "b1")).toEqual([{ x: 300, y: 420 }, { x: 300, y: 420 }, { x: 300, y: 420 }, { x: 320, y: 310 }, { x: 320, y: 310 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["af1", "af2"], { minX: 300, maxX: 720, minY: 280, maxY: 460 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "m5")).toEqual({ x: 390, y: 260 });
    expect(finalPosition(scenario, "consuls")).toEqual({ x: 510, y: 60 });
    expect(finalPosition(scenario, "e1")).toEqual({ x: 190, y: 120 });
    expect(finalPosition(scenario, "e4")).toEqual({ x: 910, y: 120 });
    expect(finalPosition(scenario, "b3")).toEqual({ x: 510, y: 465 });
    expect(finalPosition(scenario, "w1")).toEqual({ x: 110, y: 154 });
    expect(finalPosition(scenario, "af1")).toEqual({ x: 318, y: 430 });
    expect(rectangleGap(scenario, "b2", "m1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "b3", "m2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "b3", "m3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "b4", "m4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "af1", "m1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "af2", "m4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "w1", "e2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "w2", "e1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "w3", "e3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "w4", "e4")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Feigned Retreat (Minimal)", () => {
  const scenario = makeFeignedRetreatMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "c")).toEqual([{ x: 510, y: 400 }, { x: 510, y: 216 }, { x: 510, y: 300 }, { x: 510, y: 300 }, { x: 430, y: 440 }, { x: 430, y: 376 }, { x: 430, y: 276 }]);
    expect(positions(scenario, "w")).toEqual([{ x: 350, y: 400 }, { x: 350, y: 400 }, { x: 350, y: 500 }, { x: 350, y: 376 }, { x: 350, y: 376 }, { x: 270, y: 296 }, { x: 270, y: 296 }]);
    expect(positions(scenario, "e1")).toEqual([{ x: 350, y: 180 }, { x: 350, y: 180 }, { x: 350, y: 340 }, { x: 350, y: 340 }, { x: 350, y: 340 }, { x: 270, y: 260 }, { x: 270, y: 260 }]);
    expect(positions(scenario, "e2")).toEqual([{ x: 510, y: 180 }, { x: 510, y: 180 }, { x: 510, y: 180 }, { x: 510, y: 180 }, { x: 430, y: 340 }, { x: 430, y: 340 }, { x: 430, y: 240 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2, 3, 4, 5, 6], ["c", "r"], { minX: 280, maxX: 420, minY: 380, maxY: 540 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "w")).toEqual({ x: 270, y: 296 });
    expect(finalPosition(scenario, "c")).toEqual({ x: 430, y: 276 });
    expect(finalPosition(scenario, "r")).toEqual({ x: 750, y: 296 });
    expect(finalPosition(scenario, "e1")).toEqual({ x: 270, y: 260 });
    expect(finalPosition(scenario, "e2")).toEqual({ x: 430, y: 240 });
    expect(finalPosition(scenario, "e3")).toEqual({ x: 750, y: 260 });
    expect(rectangleGap(scenario, "w", "e1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c", "e2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "r", "e3")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Feigned Retreat (Anchor)", () => {
  const scenario = makeFeignedRetreatAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "n3")).toEqual([{ x: 350, y: 420 }, { x: 350, y: 246 }, { x: 350, y: 320 }, { x: 350, y: 320 }, { x: 350, y: 320 }, { x: 350, y: 320 }, { x: 350, y: 320 }]);
    expect(positions(scenario, "n1")).toEqual([{ x: 190, y: 410 }, { x: 190, y: 410 }, { x: 190, y: 500 }, { x: 190, y: 376 }, { x: 190, y: 376 }, { x: 110, y: 296 }, { x: 110, y: 296 }]);
    expect(positions(scenario, "f2")).toEqual([{ x: 190, y: 210 }, { x: 190, y: 210 }, { x: 190, y: 340 }, { x: 190, y: 340 }, { x: 190, y: 340 }, { x: 110, y: 260 }, { x: 110, y: 260 }]);
    expect(positions(scenario, "k2")).toEqual([{ x: 590, y: 480 }, { x: 590, y: 480 }, { x: 590, y: 480 }, { x: 590, y: 480 }, { x: 590, y: 440 }, { x: 590, y: 246 }, { x: 670, y: 166 }]);
    expect(positions(scenario, "h1")).toEqual([{ x: 350, y: 210 }, { x: 350, y: 210 }, { x: 350, y: 210 }, { x: 350, y: 210 }, { x: 350, y: 210 }, { x: 350, y: 210 }, { x: 270, y: 130 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2, 3], ["h1", "h2", "h3", "h4", "h5", "h6"], { minX: 300, maxX: 800, minY: 230, maxY: 540 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "n1")).toEqual({ x: 110, y: 296 });
    expect(finalPosition(scenario, "n5")).toEqual({ x: 750, y: 296 });
    expect(finalPosition(scenario, "k2")).toEqual({ x: 670, y: 166 });
    expect(finalPosition(scenario, "k4")).toEqual({ x: 510, y: 156 });
    expect(finalPosition(scenario, "h1")).toEqual({ x: 270, y: 130 });
    expect(finalPosition(scenario, "harold")).toEqual({ x: 430, y: 120 });
    expect(finalPosition(scenario, "f1")).toEqual({ x: 110, y: 130 });
    expect(rectangleGap(scenario, "n1", "f2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "n2", "f3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "n5", "f4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "n6", "f5")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "k2", "h4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "k3", "h5")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "k4", "h3")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Oblique Order (Minimal)", () => {
  const scenario = makeObliqueOrderMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "f")).toEqual([{ x: 830, y: 400 }, { x: 830, y: 216 }, { x: 830, y: 216 }, { x: 830, y: 216 }, { x: 750, y: 136 }]);
    expect(positions(scenario, "e1")).toEqual([{ x: 190, y: 420 }, { x: 150, y: 420 }, { x: 150, y: 300 }, { x: 198, y: 180 }, { x: 118, y: 100 }]);
    expect(positions(scenario, "e2")).toEqual([{ x: 270, y: 460 }, { x: 230, y: 460 }, { x: 230, y: 340 }, { x: 430, y: 216 }, { x: 350, y: 136 }]);
    expect(positions(scenario, "e3")).toEqual([{ x: 350, y: 500 }, { x: 310, y: 500 }, { x: 310, y: 380 }, { x: 598, y: 180 }, { x: 518, y: 100 }]);
    expect(positions(scenario, "L1")).toEqual([{ x: 270, y: 180 }, { x: 270, y: 180 }, { x: 270, y: 180 }, { x: 270, y: 180 }, { x: 190, y: 100 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["e1", "e2", "e3"], { minX: 150, maxX: 800, minY: 140, maxY: 220 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "e1")).toEqual({ x: 118, y: 100 });
    expect(finalPosition(scenario, "e2")).toEqual({ x: 350, y: 136 });
    expect(finalPosition(scenario, "e3")).toEqual({ x: 518, y: 100 });
    expect(finalPosition(scenario, "L1")).toEqual({ x: 190, y: 100 });
    expect(finalPosition(scenario, "L4")).toEqual({ x: 830, y: 100 });
    expect(finalPosition(scenario, "f")).toEqual({ x: 750, y: 136 });
    expect(rectangleGap(scenario, "e1", "L1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "e2", "L2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "e3", "L3")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Oblique Order (Anchor)", () => {
  const scenario = makeObliqueOrderAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "fi1")).toEqual([{ x: 830, y: 420 }, { x: 830, y: 246 }, { x: 830, y: 246 }, { x: 830, y: 246 }, { x: 830, y: 246 }, { x: 830, y: 156 }]);
    expect(positions(scenario, "o1")).toEqual([{ x: 430, y: 330 }, { x: 318, y: 330 }, { x: 198, y: 330 }, { x: 190, y: 246 }, { x: 190, y: 206 }, { x: 110, y: 126 }]);
    expect(positions(scenario, "o8")).toEqual([{ x: 360, y: 442 }, { x: 248, y: 442 }, { x: 48, y: 442 }, { x: 48, y: 358 }, { x: 48, y: 318 }, { x: 48, y: 278 }]);
    expect(positions(scenario, "z1")).toEqual([{ x: 360, y: 487 }, { x: 248, y: 487 }, { x: 128, y: 487 }, { x: 118, y: 222 }, { x: 118, y: 182 }, { x: 38, y: 102 }]);
    expect(positions(scenario, "a1")).toEqual([{ x: 190, y: 210 }, { x: 190, y: 210 }, { x: 190, y: 210 }, { x: 190, y: 210 }, { x: 190, y: 170 }, { x: 110, y: 90 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1, 2], ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "z1", "z2"], { minX: 150, maxX: 950, minY: 150, maxY: 270 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "o1")).toEqual({ x: 110, y: 126 });
    expect(finalPosition(scenario, "z1")).toEqual({ x: 38, y: 102 });
    expect(finalPosition(scenario, "z2")).toEqual({ x: 430, y: 210 });
    expect(finalPosition(scenario, "a1")).toEqual({ x: 110, y: 90 });
    expect(finalPosition(scenario, "a9")).toEqual({ x: 830, y: 120 });
    expect(finalPosition(scenario, "charles")).toEqual({ x: 430, y: 40 });
    expect(finalPosition(scenario, "wh1")).toEqual({ x: 30, y: 60 });
    expect(finalPosition(scenario, "fi1")).toEqual({ x: 830, y: 156 });
    expect(rectangleGap(scenario, "fi1", "a9")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "fi2", "a10")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "o1", "a1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "o2", "a2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "z1", "a1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "z2", "a4")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Ambush (Minimal)", () => {
  const scenario = makeAmbushMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "col1")).toEqual([{ x: 510, y: 120 }, { x: 510, y: 240 }, { x: 510, y: 240 }, { x: 590, y: 240 }]);
    expect(positions(scenario, "col3")).toEqual([{ x: 510, y: 280 }, { x: 510, y: 400 }, { x: 590, y: 400 }, { x: 670, y: 440 }]);
    expect(positions(scenario, "h1")).toEqual([{ x: 250, y: 200 }, { x: 250, y: 200 }, { x: 438, y: 240 }, { x: 518, y: 240 }]);
    expect(positions(scenario, "h2")).toEqual([{ x: 250, y: 320 }, { x: 250, y: 320 }, { x: 438, y: 320 }, { x: 518, y: 400 }]);
    expect(positions(scenario, "b1")).toEqual([{ x: 510, y: 40 }, { x: 510, y: 40 }, { x: 510, y: 204 }, { x: 510, y: 204 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1], ["h1", "h2", "b1"], { minX: 400, maxX: 620, minY: 100, maxY: 460 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "h1")).toEqual({ x: 518, y: 240 });
    expect(finalPosition(scenario, "h2")).toEqual({ x: 518, y: 400 });
    expect(finalPosition(scenario, "col1")).toEqual({ x: 590, y: 240 });
    expect(finalPosition(scenario, "col2")).toEqual({ x: 590, y: 400 });
    expect(finalPosition(scenario, "col3")).toEqual({ x: 670, y: 440 });
    expect(finalPosition(scenario, "b1")).toEqual({ x: 510, y: 204 });
    expect(rectangleGap(scenario, "h1", "col1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "h2", "col2")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Ambush (Anchor)", () => {
  const scenario = makeAmbushAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "rm1")).toEqual([{ x: 430, y: 90 }, { x: 430, y: 210 }, { x: 430, y: 210 }, { x: 510, y: 210 }]);
    expect(positions(scenario, "flaminius")).toEqual([{ x: 510, y: 230 }, { x: 510, y: 350 }, { x: 510, y: 350 }, { x: 590, y: 350 }]);
    expect(positions(scenario, "c1")).toEqual([{ x: 110, y: 150 }, { x: 110, y: 150 }, { x: 358, y: 210 }, { x: 438, y: 210 }]);
    expect(positions(scenario, "s1")).toEqual([{ x: 190, y: 380 }, { x: 190, y: 380 }, { x: 358, y: 420 }, { x: 438, y: 420 }]);
    expect(positions(scenario, "k1")).toEqual([{ x: 350, y: 45 }, { x: 350, y: 75 }, { x: 350, y: 175 }, { x: 350, y: 175 }]);
    expect(positions(scenario, "rm8")).toEqual([{ x: 590, y: 230 }, { x: 590, y: 350 }, { x: 670, y: 350 }, { x: 670, y: 350 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1], ["c1", "c2", "c3", "c4", "c5", "c6", "s1", "s2"], { minX: 240, maxX: 760, minY: 240, maxY: 520 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "c1")).toEqual({ x: 438, y: 210 });
    expect(finalPosition(scenario, "s1")).toEqual({ x: 438, y: 420 });
    expect(finalPosition(scenario, "k3")).toEqual({ x: 510, y: 175 });
    expect(finalPosition(scenario, "rm1")).toEqual({ x: 510, y: 210 });
    expect(finalPosition(scenario, "rm8")).toEqual({ x: 670, y: 350 });
    expect(finalPosition(scenario, "flaminius")).toEqual({ x: 590, y: 350 });
    expect(finalPosition(scenario, "rg1")).toEqual({ x: 190, y: 30 });
    expect(finalPosition(scenario, "rg2")).toEqual({ x: 830, y: 30 });
    expect(rectangleGap(scenario, "c1", "rm1")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c2", "rm2")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "c3", "rm3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "s1", "rm4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "s2", "rm5")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "k3", "rm1")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Fire Attack (Minimal)", () => {
  const scenario = makeFireAttackMinimal();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "h1")).toEqual([{ x: 470, y: 420 }, { x: 470, y: 360 }, { x: 400, y: 275 }, { x: 400, y: 275 }]);
    expect(positions(scenario, "h2")).toEqual([{ x: 538, y: 420 }, { x: 538, y: 360 }, { x: 608, y: 275 }, { x: 688, y: 235 }]);
    expect(positions(scenario, "f1")).toEqual([{ x: 470, y: 200 }, { x: 470, y: 200 }, { x: 420, y: 170 }, { x: 340, y: 130 }]);
    expect(positions(scenario, "f3")).toEqual([{ x: 470, y: 268 }, { x: 470, y: 268 }, { x: 400, y: 240 }, { x: 400, y: 240 }]);
    expect(positions(scenario, "m1")).toEqual([{ x: 480, y: 480 }, { x: 480, y: 480 }, { x: 480, y: 480 }, { x: 472, y: 240 }]);
    expect(positions(scenario, "m2")).toEqual([{ x: 610, y: 480 }, { x: 610, y: 480 }, { x: 610, y: 480 }, { x: 588, y: 206 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1], ["m1", "m2"], { minX: 380, maxX: 640, minY: 180, maxY: 340 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "h1")).toEqual({ x: 400, y: 275 });
    expect(finalPosition(scenario, "h2")).toEqual({ x: 688, y: 235 });
    expect(finalPosition(scenario, "m1")).toEqual({ x: 472, y: 240 });
    expect(finalPosition(scenario, "m2")).toEqual({ x: 588, y: 206 });
    expect(finalPosition(scenario, "f1")).toEqual({ x: 340, y: 130 });
    expect(finalPosition(scenario, "f4")).toEqual({ x: 688, y: 200 });
    expect(rectangleGap(scenario, "h1", "f3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "h2", "f4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m1", "f3")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m2", "f2")).toBeLessThanOrEqual(13);
  });
});

describe("battle flow lanes: Fire Attack (Anchor)", () => {
  const scenario = makeFireAttackAnchor();
  const finalIndex = scenario.phases.length - 1;

  it("pins the opening and the stroke lanes", () => {
    expect(positions(scenario, "h1")).toEqual([{ x: 750, y: 450 }, { x: 750, y: 360 }, { x: 662, y: 290 }, { x: 662, y: 290 }]);
    expect(positions(scenario, "h2")).toEqual([{ x: 910, y: 450 }, { x: 910, y: 360 }, { x: 662, y: 210 }, { x: 662, y: 210 }]);
    expect(positions(scenario, "g2")).toEqual([{ x: 670, y: 210 }, { x: 870, y: 245 }, { x: 870, y: 245 }, { x: 910, y: 185 }]);
    expect(positions(scenario, "f1")).toEqual([{ x: 350, y: 210 }, { x: 350, y: 210 }, { x: 280, y: 170 }, { x: 210, y: 130 }]);
    expect(positions(scenario, "f6")).toEqual([{ x: 430, y: 280 }, { x: 430, y: 280 }, { x: 360, y: 320 }, { x: 430, y: 260 }]);
    expect(positions(scenario, "m1")).toEqual([{ x: 350, y: 420 }, { x: 350, y: 420 }, { x: 350, y: 420 }, { x: 280, y: 356 }]);
    expect(positions(scenario, "cao")).toEqual([{ x: 510, y: 70 }, { x: 510, y: 70 }, { x: 510, y: 70 }, { x: 430, y: 30 }]);
  });

  it("keeps the opportunity lane clear before the stroke", () => {
    expectOutsideRectangle(scenario, [0, 1], ["m1", "m2", "m3", "m4"], { minX: 240, maxX: 760, minY: 240, maxY: 400 });
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "h1")).toEqual({ x: 662, y: 290 });
    expect(finalPosition(scenario, "h2")).toEqual({ x: 662, y: 210 });
    expect(finalPosition(scenario, "m1")).toEqual({ x: 280, y: 356 });
    expect(finalPosition(scenario, "m4")).toEqual({ x: 590, y: 316 });
    expect(finalPosition(scenario, "f1")).toEqual({ x: 210, y: 130 });
    expect(finalPosition(scenario, "f6")).toEqual({ x: 430, y: 260 });
    expect(finalPosition(scenario, "g2")).toEqual({ x: 910, y: 185 });
    expect(finalPosition(scenario, "cao")).toEqual({ x: 430, y: 30 });
    expect(rectangleGap(scenario, "h1", "f8")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "h2", "f4")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m1", "f5")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m2", "f6")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m3", "f7")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "m4", "f8")).toBeLessThanOrEqual(13);
  });
});

// Pass 21 battle-flow protected lanes and victory end states for the delivered versions.
// The enemy-commitment pin is replaced by the recorded end state: the opportunity lane
// stays clear before the stroke, and the victory shows the recorded flight and rout.

describe("battle flow lanes: Hammer and Anvil (Anchor)", () => {
  const scenario = makeHammerAnvilAnchor();

  it("keeps the wedge out of the enemy formation before the stroke lands", () => {
    expect(scenario.units).toHaveLength(32);
    expectOutsideRectangle(scenario, [0, 1, 2, 3], ["comp", "alex"], { minX: 238, maxX: 650, minY: 40, maxY: 320 });
  });

  it("keeps the opened gap clear between the overextended horse and the Persian center", () => {
    expectOutsideRectangle(scenario, [2, 3, 4], ["sat1", "sat2"], { minX: 238, maxX: 650, minY: 40, maxY: 320 });
    expect(finalPosition(scenario, "sat1")).toEqual({ x: 950, y: 90 });
    expect(finalPosition(scenario, "sat2")).toEqual({ x: 920, y: 40 });
  });

  it("pins the opening advance and the pin lanes", () => {
    expect(positions(scenario, "pi1").map(function (point) { return point.y; })).toEqual([210, 260, 298, 298, 298, 168]);
    expect(positions(scenario, "ph1").map(function (point) { return point.y; })).toEqual([420, 380, 334, 334, 334, 334]);
    expect(positions(scenario, "sat1").map(function (point) { return point.x; })).toEqual([800, 880, 950, 950, 950, 950]);
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "darius")).toEqual({ x: 510, y: 30 });
    expect(finalPosition(scenario, "pi7")).toEqual({ x: 510, y: 120 });
    expect(finalPosition(scenario, "comp")).toEqual({ x: 511, y: 85 });
    expect(finalPosition(scenario, "alex")).toEqual({ x: 590, y: 78 });
    expect(finalPosition(scenario, "ph1")).toEqual({ x: 430, y: 334 });
    expect(rectangleGap(scenario, "comp", "pi7")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "alex", "pi8")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "ph1", "pi2")).toBeGreaterThan(13);
  });
});

describe("battle flow lanes: Hammer and Anvil (Minimal)", () => {
  const scenario = makeHammerAnvilMinimal();

  it("keeps the hammer sweep lane clear of the pinned pair before the charge", () => {
    expect(scenario.units).toHaveLength(3);
    expectOutsideRectangle(scenario, [0, 1, 2, 3], ["hammer"], { minX: 478, maxX: 542, minY: 320, maxY: 384 });
    expect(positions(scenario, "hammer").map(function (point) { return point.x; })).toEqual([200, 200, 120, 510, 510, 250]);
  });

  it("pins the opening advance and the pin lane", () => {
    expect(positions(scenario, "foe").map(function (point) { return point.y; })).toEqual([130, 334, 334, 334, 334, 90]);
    expect(positions(scenario, "anvil").map(function (point) { return point.y; })).toEqual([410, 410, 370, 370, 370, 370]);
  });

  it("pins the recorded victory end state", () => {
    expect(finalPosition(scenario, "foe")).toEqual({ x: 250, y: 90 });
    expect(finalPosition(scenario, "hammer")).toEqual({ x: 250, y: 55 });
    expect(finalPosition(scenario, "anvil")).toEqual({ x: 510, y: 370 });
    expect(rectangleGap(scenario, "hammer", "foe")).toBeLessThanOrEqual(13);
    expect(rectangleGap(scenario, "anvil", "foe")).toBeGreaterThan(13);
  });
});
