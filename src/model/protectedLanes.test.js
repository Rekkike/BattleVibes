import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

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
  for (const id of ids) {
    const series = positions(scenario, id);
    for (let phaseIndex = 1; phaseIndex < series.length; phaseIndex++) {
      expect(series[phaseIndex].y, id + " reverses upfield in phase " + phaseIndex).toBeGreaterThanOrEqual(series[phaseIndex - 1].y);
    }
  }
  const covered = new Set([
    ...pairs.map(function (pair) { return pair[1]; }),
    ...(unpairedEnemyIds || []),
  ]);
  expect([...covered].sort()).toEqual([...ids].sort());
  expectContacts(scenario, pairs);
}

const CASES = [
  {
    name: "Hammer and Anvil",
    lane: "phalanx fix and Companion rear wedge",
    contactPairs: [["ph1", "pi1"], ["ph2", "pi2"], ["ph3", "pi3"], ["hyp2", "pi4"], ["comp", "pi8"]],
    unpairedEnemyIds: ["pi5", "pi6", "pi7", "darius", "apple1", "apple2", "bact1", "bact2", "sat1", "sat2", "mar1", "mar2"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(32);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["bact1", "bact2", "sat1", "sat2"], { minX: 300, maxX: 700, minY: 40, maxY: 460 });
      expectOutsideRectangle(scenario, [1, 2, 3], ["comp"], { minX: 638, maxX: 702, minY: 126, maxY: 224 });
      expect(positions(scenario, "comp").map(function (point) { return point.y; })).toEqual([470, 470, 160, 60, 103]);
      expect(finalPosition(scenario, "comp")).toEqual({ x: 670, y: 103 });
      expect(finalPosition(scenario, "alex")).toEqual({ x: 750, y: 180 });
      expect(finalPosition(scenario, "ph1")).toEqual({ x: 430, y: 246 });
      expect(finalPosition(scenario, "pi1")).toEqual({ x: 430, y: 210 });
      expect(finalPosition(scenario, "pi8")).toEqual({ x: 670, y: 140 });
    },
  },
  {
    name: "Double Envelopment",
    lane: "crescent yield and heavy horse rear seal",
    contactPairs: [["c1", "r1"], ["c2", "r2"], ["c3", "r3"], ["c4", "r4"], ["c5", "r5"], ["h1", "r6"], ["h2", "r7"]],
    unpairedEnemyIds: ["r8", "r9", "r10", "consuls", "rc1", "rc2", "rc3", "rc4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(28);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["r6", "r7", "r8", "r9", "r10"], { minX: 300, maxX: 720, minY: 340, maxY: 460 });
      expectOutsideRectangle(scenario, [1, 2, 3], ["h1", "h2"], { minX: 160, maxX: 300, minY: 180, maxY: 240 });
      expect(positions(scenario, "c3").map(function (point) { return point.y; })).toEqual([365, 365, 395, 395, 395]);
      expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([450, 330, 90, 120, 283]);
      expect(finalPosition(scenario, "h1")).toEqual({ x: 350, y: 283 });
      expect(finalPosition(scenario, "h2")).toEqual({ x: 430, y: 283 });
      expect(finalPosition(scenario, "r6")).toEqual({ x: 350, y: 320 });
      expect(finalPosition(scenario, "c1")).toEqual({ x: 350, y: 400 });
    },
  },
  {
    name: "Reserve Countercharge",
    lane: "line fix and Bayreuth flank countercharge",
    contactPairs: [["l1", "a1"], ["l2", "a2"], ["l3", "a3"], ["l4", "a4"], ["l5", "a5"], ["l6", "a6"], ["l7", "a7"], ["l8", "a8"], ["d1", "a8"], ["d2", "sx1"]],
    unpairedEnemyIds: ["charles", "sx2", "wh1", "wh2", "wh3", "wh4"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(30);
      expectOutsideRectangle(scenario, [1, 2, 3], ["wh1", "wh2"], { minX: 240, maxX: 860, minY: 180, maxY: 400 });
      expect(positions(scenario, "d1").map(function (point) { return point.x; })).toEqual([590, 990, 990, 902]);
      expect(finalPosition(scenario, "d1")).toEqual({ x: 902, y: 210 });
      expect(finalPosition(scenario, "d2")).toEqual({ x: 838, y: 310 });
      expect(finalPosition(scenario, "l1")).toEqual({ x: 270, y: 246 });
      expect(finalPosition(scenario, "a8")).toEqual({ x: 830, y: 210 });
      expect(finalPosition(scenario, "sx1")).toEqual({ x: 910, y: 310 });
    },
  },
  {
    name: "Crescent Wing",
    lane: "concave bend and closing wings",
    contactPairs: [["b2", "m1"], ["b3", "m2"], ["b4", "m3"], ["b5", "m4"], ["w1", "e2"], ["w4", "e4"]],
    unpairedEnemyIds: ["m5", "m6", "m7", "m8", "consuls", "e1", "e3"],
    verify: function (scenario) {
      expect(scenario.units).toHaveLength(26);
      expectOutsideRectangle(scenario, [1, 2, 3, 4], ["e1", "e2", "e3", "e4"], { minX: 300, maxX: 720, minY: 300, maxY: 460 });
      expect(positions(scenario, "b3").map(function (point) { return point.y; })).toEqual([365, 365, 425, 425, 425]);
      expect(finalPosition(scenario, "b3")).toEqual({ x: 510, y: 425 });
      expect(finalPosition(scenario, "b1")).toEqual({ x: 350, y: 400 });
      expect(finalPosition(scenario, "w1")).toEqual({ x: 122, y: 210 });
      expect(finalPosition(scenario, "w4")).toEqual({ x: 898, y: 210 });
      expect(finalPosition(scenario, "e2")).toEqual({ x: 190, y: 210 });
      expect(finalPosition(scenario, "b3").y).toBeGreaterThan(finalPosition(scenario, "b1").y);
      expect(finalPosition(scenario, "b3").y).toBeGreaterThan(finalPosition(scenario, "b5").y);
    },
  },
  {
    name: "Feigned Retreat",
    lane: "single feint and converging pursuits",
    contactPairs: [["center", "enemy-left"], ["center", "enemy-right"], ["left", "enemy-left"], ["right", "enemy-right"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [3, 4], ids, { minX: 240, maxX: 360, minY: 360, maxY: 440 });
      expectOutsideRectangle(scenario, [3, 4], ids, { minX: 660, maxX: 780, minY: 360, maxY: 440 });
      expect(positions(scenario, "center").map(function (point) { return point.y; })).toEqual([340, 440, 480, 450, 480]);
      expect(positions(scenario, "cavalry").map(function (point) { return point.y; })).toEqual([300, 390, 430, 480, 510]);
      expect(positions(scenario, "enemy-left").map(function (point) { return point.y; })).toEqual([160, 280, 380, 420, 450]);
      expect(positions(scenario, "enemy-right").map(function (point) { return point.y; })).toEqual([160, 280, 380, 420, 450]);
      expect(posAtPhase(scenario, "right", 3)).toEqual({ x: 650, y: 430 });
      expect(finalPosition(scenario, "left")).toEqual({ x: 400, y: 450 });
      expect(finalPosition(scenario, "right")).toEqual({ x: 620, y: 450 });
      expect(finalPosition(scenario, "cavalry")).toEqual({ x: 560, y: 510 });
    },
  },
  {
    name: "Oblique Order",
    lane: "refused flank and rolling contact",
    contactPairs: [["refused", "enemy-left"], ["lead", "enemy-right"]],
    unpairedEnemyIds: ["enemy-center"],
    verify: function (scenario) {
      expect(positions(scenario, "refused").map(function (point) { return point.y; })).toEqual([350, 340, 370, 400, 430]);
      for (const point of positions(scenario, "enemy-left")) {
        expect(point.x).toBe(330);
      }
      expect(positions(scenario, "lead").map(function (point) { return point.x; })).toEqual([780, 780, 758, 688, 642]);
      expect(positions(scenario, "support").map(function (point) { return point.y; })).toEqual([430, 340, 290, 300, 330]);
      expect(finalPosition(scenario, "lead")).toEqual({ x: 642, y: 300 });
      expect(finalPosition(scenario, "support")).toEqual({ x: 710, y: 330 });
      expect(finalPosition(scenario, "enemy-center")).toEqual({ x: 510, y: 300 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 574, y: 300 });
      expect(Math.abs(posAtPhase(scenario, "enemy-right", 0).x - posAtPhase(scenario, "enemy-center", 0).x)).toBe(180);
      expect(Math.abs(finalPosition(scenario, "enemy-right").x - finalPosition(scenario, "enemy-center").x)).toBe(64);
      expect(finalPosition(scenario, "enemy-right").y).toBe(finalPosition(scenario, "enemy-center").y);
    },
  },
  {
    name: "Ambush",
    lane: "column kill zone and sealed rear",
    contactPairs: [["forward", "enemy-lead"], ["hidden-left", "enemy-lead"], ["hidden-right", "enemy-lead"], ["blocker", "enemy-rear"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [1, 2, 3], ids, { minX: 120, maxX: 300, minY: 300, maxY: 450 });
      expectOutsideRectangle(scenario, [1, 2, 3], ids, { minX: 720, maxX: 900, minY: 300, maxY: 450 });
      for (const id of ids) {
        expect(positions(scenario, id).every(function (point) { return point.x === 510; })).toBe(true);
      }
      expect(positions(scenario, "enemy-lead").map(function (point) { return point.y; })).toEqual([180, 240, 300, 340]);
      expect(positions(scenario, "enemy-rear").map(function (point) { return point.y; })).toEqual([100, 180, 240, 290]);
      expect(finalPosition(scenario, "forward")).toEqual({ x: 510, y: 370 });
      expect(finalPosition(scenario, "hidden-left")).toEqual({ x: 442, y: 340 });
      expect(finalPosition(scenario, "hidden-right")).toEqual({ x: 578, y: 340 });
      expect(finalPosition(scenario, "blocker")).toEqual({ x: 510, y: 252 });
    },
  },
  {
    name: "Fire Attack",
    lane: "fire corridor and immediate follow-up",
    contactPairs: [["main-center", "enemy-left"], ["main-center", "enemy-right"], ["exploit", "enemy-left"], ["fire-wing", "enemy-right"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [1, 2], ids, { minX: 680, maxX: 900, minY: 180, maxY: 320 });
      expect(positions(scenario, "fire-wing").map(function (point) { return point.x; })).toEqual([850, 760, 618]);
      expect(positions(scenario, "main-center").map(function (point) { return point.y; })).toEqual([430, 340, 260]);
      expect(finalPosition(scenario, "fire-wing")).toEqual({ x: 618, y: 230 });
      expect(finalPosition(scenario, "main-center")).toEqual({ x: 510, y: 260 });
      expect(finalPosition(scenario, "exploit")).toEqual({ x: 402, y: 230 });
      expect(finalPosition(scenario, "enemy-left")).toEqual({ x: 470, y: 230 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 550, y: 230 });
      expect(Math.abs(posAtPhase(scenario, "enemy-right", 0).x - posAtPhase(scenario, "enemy-left", 0).x)).toBe(100);
      expect(Math.abs(finalPosition(scenario, "enemy-right").x - finalPosition(scenario, "enemy-left").x)).toBe(80);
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
