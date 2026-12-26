import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvilAnchor, makeHammerAnvilMinimal } from "./deepScenarios.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
function getDoctrinesForGame() { return DOCTRINES; }

function positions(scenario, id) {
  return scenario.phases.map(function (_, phaseIndex) {
    return posAtPhase(scenario, id, phaseIndex);
  });
}

function finalPosition(scenario, id) {
  return posAtPhase(scenario, id, scenario.phases.length - 1);
}

function enemyIds(scenario) {
  return scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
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

function expectCommitment(scenario, pairs, unpairedEnemyIds) {
  const ids = enemyIds(scenario);
  const covered = new Set([
    ...pairs.map(function (pair) { return pair[1]; }),
    ...(unpairedEnemyIds || []),
  ]);
  expect([...covered].sort()).toEqual([...ids].sort());
  expectContacts(scenario, pairs);
}

const CASES = [
  {
    name: "Double Envelopment",
    lane: "crescent yield and heavy horse rear seal",
    contactPairs: [["c1", "r1"], ["c2", "r2"], ["c3", "r3"], ["c4", "r4"], ["c5", "r5"], ["h1", "r6"], ["h2", "r7"], ["af1", "r1"], ["af2", "r5"]],
    unpairedEnemyIds: ["r8", "r9", "r10", "consuls", "rc1", "rc2", "rc3", "rc4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(28);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["r6", "r7", "r8", "r9", "r10"], { minX: 300, maxX: 720, minY: 340, maxY: 460 });
      expectOutsideRectangle(scenario, [1, 2, 3], ["h1", "h2"], { minX: 160, maxX: 300, minY: 180, maxY: 240 });
      expect(positions(scenario, "c3").map(function (point) { return point.y; })).toEqual([365, 365, 395, 395, 395]);
      expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([450, 330, 90, 120, 233]);
      expect(finalPosition(scenario, "h1")).toEqual({ x: 350, y: 233 });
      expect(finalPosition(scenario, "h2")).toEqual({ x: 428, y: 233 });
      expect(finalPosition(scenario, "r6")).toEqual({ x: 350, y: 270 });
      expect(finalPosition(scenario, "c1")).toEqual({ x: 350, y: 400 });
      expect(finalPosition(scenario, "af1")).toEqual({ x: 278, y: 364 });
      expect(finalPosition(scenario, "af2")).toEqual({ x: 742, y: 364 });
    },
  },
  {
    name: "Reserve Countercharge",
    lane: "line fix and Bayreuth pair countercharge into the open Saxon flank",
    contactPairs: [["l1", "a1"], ["l2", "a2"], ["l3", "a3"], ["l4", "a4"], ["l5", "a5"], ["l6", "a6"], ["l7", "a7"], ["l8", "a8"], ["d1", "sx1"], ["d2", "sx2"], ["lw1", "wh1"], ["lw2", "wh2"]],
    unpairedEnemyIds: ["charles", "wh3", "wh4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(30);
      expectOutsideRectangle(scenario, [1, 2, 3], ["wh1", "wh2"], { minX: 240, maxX: 860, minY: 180, maxY: 400 });
      expect(positions(scenario, "d1").map(function (point) { return point.x; })).toEqual([700, 820, 780, 842]);
      expect(finalPosition(scenario, "d1")).toEqual({ x: 842, y: 310 });
      expect(finalPosition(scenario, "d2")).toEqual({ x: 842, y: 390 });
      expect(finalPosition(scenario, "l1")).toEqual({ x: 270, y: 246 });
      expect(finalPosition(scenario, "a8")).toEqual({ x: 830, y: 210 });
      expect(finalPosition(scenario, "sx1")).toEqual({ x: 910, y: 310 });
      expect(finalPosition(scenario, "wh1")).toEqual({ x: 110, y: 416 });
      expect(finalPosition(scenario, "lw1")).toEqual({ x: 110, y: 450 });
    },
  },
  {
    name: "Crescent Wing",
    lane: "concave bend and wings closing on the Roman flanks",
    contactPairs: [["b2", "m1"], ["b3", "m2"], ["b4", "m3"], ["b5", "m4"], ["w1", "m1"], ["w2", "m5"], ["w3", "m8"], ["w4", "m4"]],
    unpairedEnemyIds: ["m6", "m7", "consuls", "e1", "e2", "e3", "e4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(26);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["e1", "e2", "e3", "e4"], { minX: 300, maxX: 720, minY: 300, maxY: 460 });
      expect(positions(scenario, "b3").map(function (point) { return point.y; })).toEqual([365, 365, 425, 425, 425]);
      expect(positions(scenario, "m5").map(function (point) { return point.y; })).toEqual([140, 180, 230, 280, 280]);
      expect(finalPosition(scenario, "b3")).toEqual({ x: 510, y: 425 });
      expect(finalPosition(scenario, "b1")).toEqual({ x: 350, y: 400 });
      expect(finalPosition(scenario, "w1")).toEqual({ x: 362, y: 360 });
      expect(finalPosition(scenario, "w2")).toEqual({ x: 362, y: 280 });
      expect(finalPosition(scenario, "w3")).toEqual({ x: 738, y: 280 });
      expect(finalPosition(scenario, "w4")).toEqual({ x: 738, y: 360 });
      expect(finalPosition(scenario, "m5")).toEqual({ x: 430, y: 280 });
      expect(finalPosition(scenario, "b3").y).toBeGreaterThan(finalPosition(scenario, "b1").y);
      expect(finalPosition(scenario, "b3").y).toBeGreaterThan(finalPosition(scenario, "b5").y);
    },
  },
  {
    name: "Feigned Retreat",
    lane: "feigned flight and the turn upon the pursuers",
    contactPairs: [["n3", "h1"], ["n4", "h2"], ["n1", "f2"], ["n2", "f3"], ["n5", "f4"], ["n6", "f5"], ["k4", "h3"], ["k2", "h4"], ["k3", "h5"], ["k1", "f1"]],
    unpairedEnemyIds: ["h6", "f6", "harold"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(27);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["h1", "h2", "h3", "h4", "h5", "h6"], { minX: 300, maxX: 800, minY: 230, maxY: 540 });
      expect(positions(scenario, "n1").map(function (point) { return point.y; })).toEqual([410, 330, 480, 396, 396]);
      expect(positions(scenario, "f2").map(function (point) { return point.y; })).toEqual([210, 210, 360, 360, 360]);
      expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
      expect(finalPosition(scenario, "n1")).toEqual({ x: 190, y: 396 });
      expect(finalPosition(scenario, "n5")).toEqual({ x: 830, y: 396 });
      expect(finalPosition(scenario, "f1")).toEqual({ x: 110, y: 510 });
      expect(finalPosition(scenario, "k2")).toEqual({ x: 590, y: 245 });
      expect(finalPosition(scenario, "k1")).toEqual({ x: 178, y: 502 });
      expect(finalPosition(scenario, "n3")).toEqual({ x: 350, y: 246 });
    },
  },
  {
    name: "Oblique Order",
    lane: "refused feint and the oblique roll-up",
    contactPairs: [["fi1", "a9"], ["fi2", "a10"], ["o1", "a1"], ["o2", "a1"]],
    unpairedEnemyIds: ["a2", "a3", "a4", "a5", "a6", "a7", "a8", "charles", "r1", "r2", "wh1", "wh2", "wh3", "wh4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(32);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["a1", "a2", "a3"], { minX: 0, maxX: 160, minY: 240, maxY: 520 });
      expect(positions(scenario, "o1").map(function (point) { return point.x; })).toEqual([430, 318, 198, 118, 118]);
      expect(positions(scenario, "a1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
      expect(finalPosition(scenario, "o1")).toEqual({ x: 118, y: 210 });
      expect(finalPosition(scenario, "o2")).toEqual({ x: 188, y: 246 });
      expect(finalPosition(scenario, "fi1")).toEqual({ x: 830, y: 246 });
      expect(finalPosition(scenario, "r2")).toEqual({ x: 590, y: 140 });
      expect(finalPosition(scenario, "a1")).toEqual({ x: 190, y: 210 });
    },
  },
  {
    name: "Ambush",
    lane: "hillside flank charges and the defile seal",
    contactPairs: [["c1", "rm1"], ["c2", "rm2"], ["c3", "rm3"], ["s1", "rm4"], ["c4", "rm6"], ["c5", "rm7"], ["c6", "rm8"], ["s2", "rm9"], ["k2", "rm1"], ["k4", "rm6"]],
    unpairedEnemyIds: ["rm5", "rm10", "flaminius", "rg1", "rg2"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(26);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["rg1", "rg2"], { minX: 240, maxX: 760, minY: 240, maxY: 520 });
      expect(positions(scenario, "rm1").map(function (point) { return point.y; })).toEqual([90, 130, 170, 170, 170]);
      expect(positions(scenario, "c1").map(function (point) { return point.x; })).toEqual([110, 110, 110, 358, 358]);
      expect(finalPosition(scenario, "c1")).toEqual({ x: 358, y: 170 });
      expect(finalPosition(scenario, "k2")).toEqual({ x: 430, y: 135 });
      expect(finalPosition(scenario, "rm1")).toEqual({ x: 430, y: 170 });
      expect(finalPosition(scenario, "rg1")).toEqual({ x: 270, y: 90 });
    },
  },
  {
    name: "Fire Attack",
    lane: "fireship strike and the follow-up into the burning fleet",
    contactPairs: [["h1", "f6"], ["h2", "f5"], ["m1", "f7"], ["m2", "f8"]],
    unpairedEnemyIds: ["f1", "f2", "f3", "f4", "g1", "g2", "b1", "b2", "cao"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(22);
      expect(positions(scenario, "g1").map(function (point) { return point.y; })).toEqual([210, 245, 245, 245, 245]);
      expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([450, 390, 315, 315, 315]);
      expect(positions(scenario, "f1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
      expect(finalPosition(scenario, "h1")).toEqual({ x: 430, y: 315 });
      expect(finalPosition(scenario, "f6")).toEqual({ x: 430, y: 280 });
      expect(finalPosition(scenario, "m1")).toEqual({ x: 510, y: 316 });
      expect(finalPosition(scenario, "m4")).toEqual({ x: 750, y: 316 });
      expect(finalPosition(scenario, "f7")).toEqual({ x: 510, y: 280 });
      expect(finalPosition(scenario, "cao")).toEqual({ x: 450, y: 70 });
    },
  },
];

describe("protected maneuver lanes and true engagement objectives", () => {
  for (const game of GAMES) {
    for (const testCase of CASES) {
      it("keeps the " + testCase.lane + " clear and completes the objective for " + game.id + " / " + testCase.name, () => {
        const doctrine = getDoctrinesForGame(game.id).find(function (entry) {
          return entry.name === testCase.name;
        });
        expect(doctrine).toBeDefined();
        const scenario = doctrine.make();
        testCase.verify(scenario);
        expectContacts(scenario, testCase.contactPairs);
      });

      it("keeps every enemy committed through the final frame for " + game.id + " / " + testCase.name, () => {
        const doctrine = getDoctrinesForGame(game.id).find(function (entry) {
          return entry.name === testCase.name;
        });
        expect(doctrine).toBeDefined();
        expectCommitment(doctrine.make(), testCase.contactPairs, testCase.unpairedEnemyIds);
      });
    }
  }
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
