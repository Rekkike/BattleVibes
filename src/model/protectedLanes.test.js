import { describe, expect, it } from "vitest";
import { GAMES } from "../games/registry.js";
import { getDoctrinesForGame } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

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

function expectCommitment(scenario, pairs) {
  const ids = enemyIds(scenario);
  for (const id of ids) {
    const series = positions(scenario, id);
    for (let phaseIndex = 1; phaseIndex < series.length; phaseIndex++) {
      expect(series[phaseIndex].y, id + " reverses upfield in phase " + phaseIndex).toBeGreaterThanOrEqual(series[phaseIndex - 1].y);
    }
  }
  expect([...new Set(pairs.map(function (pair) { return pair[1]; }))].sort()).toEqual([...ids].sort());
  expectContacts(scenario, pairs);
}

const CASES = [
  {
    name: "Hammer and Anvil",
    lane: "single rear approach",
    contactPairs: [["bi", "ri"], ["cl", "ri"]],
    verify: function (scenario) {
      expect(scenario.units.map(function (unit) { return unit.id; })).toEqual(["bi", "cl", "ri"]);
      expectOutsideRectangle(scenario, [2, 3, 4], ["ri"], { minX: 80, maxX: 540, minY: 50, maxY: 180 });
      expect(posAtPhase(scenario, "cl", 2)).toEqual({ x: 100, y: 240 });
      expect(posAtPhase(scenario, "cl", 3)).toEqual({ x: 100, y: 80 });
      expect(finalPosition(scenario, "cl")).toEqual({ x: 510, y: 260 });
      expect(finalPosition(scenario, "bi")).toEqual({ x: 510, y: 300 });
      expect(finalPosition(scenario, "ri")).toEqual({ x: 580, y: 300 });
      expect(finalPosition(scenario, "cl").y).toBeLessThan(finalPosition(scenario, "ri").y - 14);
    },
  },
  {
    name: "Double Envelopment",
    lane: "outer wings and rear reserve",
    contactPairs: [["lw", "el"], ["lc", "ec"], ["rw", "er"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [2, 3], ids, { minX: 40, maxX: 180, minY: 40, maxY: 320 });
      expectOutsideRectangle(scenario, [2, 3], ids, { minX: 840, maxX: 980, minY: 40, maxY: 320 });
      expect(positions(scenario, "c").map(function (point) { return point.y; })).toEqual([300, 340, 380, 420, 480]);
      expect(posAtPhase(scenario, "lc", 2)).toEqual({ x: 80, y: 100 });
      expect(posAtPhase(scenario, "lc", 3)).toEqual({ x: 500, y: 70 });
      expect(finalPosition(scenario, "lw")).toEqual({ x: 334, y: 320 });
      expect(finalPosition(scenario, "rw")).toEqual({ x: 686, y: 320 });
      expect(finalPosition(scenario, "lc")).toEqual({ x: 510, y: 320 });
      expect(finalPosition(scenario, "c")).toEqual({ x: 510, y: 480 });
    },
  },
  {
    name: "Reserve Countercharge",
    lane: "reserve passing lane",
    contactPairs: [["own-inf", "enemy-inf"], ["reserve", "enemy-right"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [2, 3], ids, { minX: 520, maxX: 640, minY: 280, maxY: 380 });
      expect(posAtPhase(scenario, "own-inf", 2)).toEqual({ x: 440, y: 300 });
      expect(posAtPhase(scenario, "reserve", 1)).toEqual({ x: 510, y: 430 });
      expect(posAtPhase(scenario, "reserve", 2)).toEqual({ x: 610, y: 340 });
      expect(finalPosition(scenario, "own-inf")).toEqual({ x: 440, y: 280 });
      expect(finalPosition(scenario, "reserve")).toEqual({ x: 670, y: 310 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 670, y: 280 });
    },
  },
  {
    name: "Crescent Wing",
    lane: "concave closing bow",
    contactPairs: [["left", "enemy-left"], ["center", "enemy-center"], ["right", "enemy-right"]],
    verify: function (scenario) {
      for (const id of enemyIds(scenario)) {
        for (const point of positions(scenario, id)) {
          expect(point.x).toBeGreaterThan(330);
          expect(point.x).toBeLessThan(690);
        }
      }
      expect(positions(scenario, "center").map(function (point) { return point.y; })).toEqual([300, 330, 390, 400]);
      expect(posAtPhase(scenario, "center", 0).y).toBeLessThan(posAtPhase(scenario, "left", 0).y);
      expect(finalPosition(scenario, "center").y).toBeGreaterThan(finalPosition(scenario, "left").y);
      expect(finalPosition(scenario, "center")).toEqual({ x: 510, y: 400 });
      expect(finalPosition(scenario, "left")).toEqual({ x: 334, y: 320 });
      expect(finalPosition(scenario, "right")).toEqual({ x: 686, y: 320 });
    },
  },
  {
    name: "Feigned Retreat",
    lane: "two pursuits and outer turns",
    contactPairs: [["left", "enemy-left"], ["center", "enemy-left"], ["right", "enemy-right"], ["cavalry", "enemy-right"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [3, 4], ids, { minX: 240, maxX: 360, minY: 360, maxY: 440 });
      expectOutsideRectangle(scenario, [3, 4], ids, { minX: 660, maxX: 780, minY: 360, maxY: 440 });
      expect(positions(scenario, "center").map(function (point) { return point.y; })).toEqual([330, 390, 350, 410, 370]);
      expect(positions(scenario, "cavalry").map(function (point) { return point.y; })).toEqual([470, 430, 370, 480, 445]);
      expect(positions(scenario, "enemy-left").map(function (point) { return point.y; })).toEqual([170, 230, 290, 350, 410]);
      expect(positions(scenario, "enemy-right").map(function (point) { return point.y; })).toEqual([170, 230, 290, 350, 410]);
      expect(finalPosition(scenario, "left")).toEqual({ x: 374, y: 410 });
      expect(finalPosition(scenario, "right")).toEqual({ x: 646, y: 410 });
      expect(finalPosition(scenario, "cavalry")).toEqual({ x: 580, y: 445 });
    },
  },
  {
    name: "Oblique Order",
    lane: "refused flank and rolling contact",
    contactPairs: [["refused", "enemy-left"], ["support", "enemy-center"], ["lead", "enemy-right"]],
    verify: function (scenario) {
      for (const point of positions(scenario, "refused")) {
        expect(point).toEqual({ x: 330, y: 330 });
      }
      for (const point of positions(scenario, "enemy-left")) {
        expect(point.x).toBe(330);
      }
      expect(positions(scenario, "lead").map(function (point) { return point.x; })).toEqual([750, 750, 770, 720]);
      expect(positions(scenario, "support").map(function (point) { return point.y; })).toEqual([430, 390, 350, 320]);
      expect(finalPosition(scenario, "lead")).toEqual({ x: 720, y: 250 });
      expect(finalPosition(scenario, "support")).toEqual({ x: 620, y: 320 });
      expect(finalPosition(scenario, "enemy-center")).toEqual({ x: 550, y: 290 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 650, y: 280 });
      expect(Math.abs(posAtPhase(scenario, "enemy-right", 0).x - posAtPhase(scenario, "enemy-center", 0).x)).toBe(180);
      expect(Math.abs(finalPosition(scenario, "enemy-right").x - finalPosition(scenario, "enemy-center").x)).toBe(100);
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
      expect(positions(scenario, "enemy-lead").map(function (point) { return point.y; })).toEqual([180, 240, 300, 360]);
      expect(positions(scenario, "enemy-rear").map(function (point) { return point.y; })).toEqual([100, 160, 220, 280]);
      expect(finalPosition(scenario, "forward")).toEqual({ x: 510, y: 400 });
      expect(finalPosition(scenario, "hidden-left")).toEqual({ x: 444, y: 360 });
      expect(finalPosition(scenario, "hidden-right")).toEqual({ x: 576, y: 360 });
      expect(finalPosition(scenario, "blocker")).toEqual({ x: 446, y: 240 });
    },
  },
  {
    name: "Fire Attack",
    lane: "fire corridor and immediate follow-up",
    contactPairs: [["main-center", "enemy-left"], ["exploit", "enemy-right"]],
    verify: function (scenario) {
      const ids = enemyIds(scenario);
      expectOutsideRectangle(scenario, [1, 2, 3], ids, { minX: 680, maxX: 900, minY: 180, maxY: 320 });
      expect(positions(scenario, "fire-wing").map(function (point) { return point.x; })).toEqual([850, 850, 800, 700]);
      expect(positions(scenario, "main-center").map(function (point) { return point.y; })).toEqual([450, 390, 330, 300]);
      expect(finalPosition(scenario, "fire-wing")).toEqual({ x: 700, y: 220 });
      expect(finalPosition(scenario, "main-center")).toEqual({ x: 510, y: 300 });
      expect(finalPosition(scenario, "exploit")).toEqual({ x: 570, y: 340 });
      expect(finalPosition(scenario, "enemy-left")).toEqual({ x: 430, y: 320 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 630, y: 310 });
      expect(Math.abs(posAtPhase(scenario, "enemy-right", 0).x - posAtPhase(scenario, "enemy-left", 0).x)).toBe(120);
      expect(Math.abs(finalPosition(scenario, "enemy-right").x - finalPosition(scenario, "enemy-left").x)).toBe(200);
    },
  },
];

describe("protected maneuver lanes and successful objectives", () => {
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
        expectCommitment(doctrine.make(), testCase.contactPairs);
      });
    }
  }
});
