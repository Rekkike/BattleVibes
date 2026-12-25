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

const CASES = [
  {
    name: "Hammer and Anvil",
    lane: "rear approach",
    verify: function (scenario) {
      const lineIds = ["ri", "rl", "rr", "rs"];
      for (const id of lineIds) {
        for (const point of positions(scenario, id)) {
          expect(point.y).toBeGreaterThanOrEqual(150);
        }
      }
      expect(positions(scenario, "rl").every(function (point) { return point.x === 330; })).toBe(true);
      expect(positions(scenario, "rs").every(function (point) { return point.x === 870; })).toBe(true);
      expectOutsideRectangle(scenario, [2, 3, 4], lineIds, { minX: 80, maxX: 980, minY: 50, maxY: 140 });
      expect(finalPosition(scenario, "cl")).toEqual({ x: 450, y: 125 });
      expect(finalPosition(scenario, "cr")).toEqual({ x: 570, y: 125 });
      expect(finalPosition(scenario, "ri")).toEqual({ x: 510, y: 150 });
      expect(finalPosition(scenario, "cl").y).toBeLessThan(finalPosition(scenario, "ri").y - 14);
      expect(finalPosition(scenario, "cr").y).toBeLessThan(finalPosition(scenario, "ri").y - 14);
      expect(rectangleGap(scenario, "cl", "ri")).toBeLessThanOrEqual(20);
      expect(rectangleGap(scenario, "cr", "ri")).toBeLessThanOrEqual(20);
    },
  },
  {
    name: "Double Envelopment",
    lane: "outer lanes",
    verify: function (scenario) {
      const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      for (const id of enemyIds) {
        for (const point of positions(scenario, id)) {
          expect(point.x).toBeGreaterThan(220);
          expect(point.x).toBeLessThan(800);
        }
      }
      expect(positions(scenario, "es1").every(function (point) { return point.x === 270; })).toBe(true);
      expect(positions(scenario, "es2").every(function (point) { return point.x === 750; })).toBe(true);
      for (const id of ["el", "ec", "er", "es1", "es2"]) {
        for (const point of positions(scenario, id)) {
          expect(point.y).toBeGreaterThanOrEqual(170);
        }
        expect(finalPosition(scenario, id).y).toBeLessThanOrEqual(220);
      }
      expect(finalPosition(scenario, "lw")).toEqual({ x: 400, y: 120 });
      expect(finalPosition(scenario, "rw")).toEqual({ x: 620, y: 120 });
      expect(finalPosition(scenario, "lc")).toEqual({ x: 450, y: 60 });
      expect(finalPosition(scenario, "rc")).toEqual({ x: 570, y: 60 });
      expect(finalPosition(scenario, "lc").x).toBeLessThan(finalPosition(scenario, "ea").x);
      expect(finalPosition(scenario, "rc").x).toBeGreaterThan(finalPosition(scenario, "ea").x);
      expect(rectangleGap(scenario, "lc", "ea")).toBeLessThanOrEqual(20);
      expect(rectangleGap(scenario, "rc", "ea")).toBeLessThanOrEqual(20);
    },
  },
  {
    name: "Reserve Countercharge",
    lane: "rear route",
    verify: function (scenario) {
      const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      for (const id of enemyIds) {
        for (const point of positions(scenario, id)) {
          expect(point.x).toBeLessThanOrEqual(870);
        }
      }
      expect(positions(scenario, "enemy-reserve").every(function (point) {
        return point.x === 870 && point.y >= 170;
      })).toBe(true);
      expect(posAtPhase(scenario, "reserve", 2)).toEqual({ x: 940, y: 300 });
      expect(posAtPhase(scenario, "reserve", 3)).toEqual({ x: 940, y: 70 });
      expect(finalPosition(scenario, "reserve")).toEqual({ x: 800, y: 120 });
      expect(finalPosition(scenario, "reserve").y).toBeLessThan(finalPosition(scenario, "enemy-inf").y);
      for (const pair of [["own-inf", "enemy-inf"], ["own-left", "enemy-left"], ["own-right", "enemy-right"]]) {
        expect(finalPosition(scenario, pair[0]).y - finalPosition(scenario, pair[1]).y).toBe(30);
        expect(rectangleGap(scenario, pair[0], pair[1])).toBeLessThanOrEqual(20);
      }
    },
  },
  {
    name: "Crescent Wing",
    lane: "closing lanes",
    verify: function (scenario) {
      const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      for (const id of enemyIds) {
        for (const point of positions(scenario, id)) {
          expect(point.x).toBeGreaterThan(220);
          expect(point.x).toBeLessThan(800);
        }
      }
      expect(positions(scenario, "enemy-far-left").every(function (point) { return point.x === 230; })).toBe(true);
      expect(positions(scenario, "enemy-far-right").every(function (point) { return point.x === 790; })).toBe(true);
      for (const id of ["enemy-left", "enemy-center", "enemy-right", "enemy-far-left", "enemy-far-right"]) {
        for (const point of positions(scenario, id)) {
          expect(point.y).toBeGreaterThanOrEqual(170);
        }
      }
      expect(posAtPhase(scenario, "left", 2).x).toBeGreaterThan(posAtPhase(scenario, "left", 1).x);
      expect(posAtPhase(scenario, "right", 2).x).toBeLessThan(posAtPhase(scenario, "right", 1).x);
      expect(finalPosition(scenario, "left")).toEqual({ x: 380, y: 215 });
      expect(finalPosition(scenario, "right")).toEqual({ x: 640, y: 215 });
      expect(finalPosition(scenario, "left-cav")).toEqual({ x: 280, y: 210 });
      expect(finalPosition(scenario, "right-cav")).toEqual({ x: 740, y: 210 });
      for (const pair of [["left", "enemy-left"], ["right", "enemy-right"], ["center", "enemy-center"], ["left-cav", "enemy-far-left"], ["right-cav", "enemy-far-right"]]) {
        expect(rectangleGap(scenario, pair[0], pair[1])).toBeLessThanOrEqual(20);
      }
    },
  },
  {
    name: "Feigned Retreat",
    lane: "encirclement",
    verify: function (scenario) {
      expect(positions(scenario, "enemy-far-left").every(function (point) { return point.x === 230; })).toBe(true);
      expect(positions(scenario, "enemy-far-right").every(function (point) { return point.x === 790; })).toBe(true);
      for (const id of ["enemy-far-left", "enemy-far-right"]) {
        for (const point of positions(scenario, id).slice(1)) {
          expect(point.y).toBeGreaterThanOrEqual(200);
        }
      }
      for (const id of ["enemy-left", "enemy-center", "enemy-right"]) {
        for (const point of positions(scenario, id).slice(1)) {
          expect(point.y).toBeGreaterThanOrEqual(240);
        }
      }
      const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      expectOutsideRectangle(scenario, [3, 4], enemyIds, { minX: 80, maxX: 400, minY: 80, maxY: 220 });
      expect(finalPosition(scenario, "cavalry")).toEqual({ x: 400, y: 110 });
      expect(finalPosition(scenario, "left")).toEqual({ x: 330, y: 290 });
      expect(finalPosition(scenario, "right")).toEqual({ x: 690, y: 290 });
      expect(finalPosition(scenario, "left").x).toBeLessThan(finalPosition(scenario, "enemy-left").x);
      expect(finalPosition(scenario, "right").x).toBeGreaterThan(finalPosition(scenario, "enemy-right").x);
      expect(finalPosition(scenario, "cavalry").y).toBeLessThan(finalPosition(scenario, "enemy-left").y);
      expect(finalPosition(scenario, "cavalry").y).toBeLessThan(finalPosition(scenario, "enemy-right").y);
      expect(finalPosition(scenario, "center")).toEqual({ x: 510, y: 350 });
      expect(finalPosition(scenario, "enemy-center")).toEqual({ x: 510, y: 320 });
      for (const pair of [["left", "enemy-left"], ["right", "enemy-right"], ["center", "enemy-center"]]) {
        expect(rectangleGap(scenario, pair[0], pair[1])).toBeLessThanOrEqual(20);
      }
    },
  },
  {
    name: "Oblique Order",
    lane: "rolling lane",
    verify: function (scenario) {
      expect(posAtPhase(scenario, "enemy-right", 2)).toEqual({ x: 690, y: 210 });
      expect(posAtPhase(scenario, "enemy-far-right", 2)).toEqual({ x: 810, y: 210 });
      for (const id of ["enemy-right", "enemy-far-right"]) {
        for (const point of positions(scenario, id)) {
          expect(point.y).toBeGreaterThanOrEqual(170);
        }
      }
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 770, y: 180 });
      expect(finalPosition(scenario, "enemy-far-right")).toEqual({ x: 850, y: 170 });
      expect(finalPosition(scenario, "lead")).toEqual({ x: 750, y: 220 });
      expect(finalPosition(scenario, "support")).toEqual({ x: 660, y: 230 });
      expect(finalPosition(scenario, "cavalry")).toEqual({ x: 870, y: 200 });
      expect(finalPosition(scenario, "lead").x).toBeGreaterThan(posAtPhase(scenario, "lead", 2).x);
      expect(Math.abs(finalPosition(scenario, "lead").x - finalPosition(scenario, "enemy-right").x)).toBeLessThanOrEqual(20);
      expect(rectangleGap(scenario, "lead", "enemy-right")).toBeLessThanOrEqual(20);
      expect(rectangleGap(scenario, "cavalry", "enemy-far-right")).toBeLessThanOrEqual(20);
    },
  },
  {
    name: "Ambush",
    lane: "kill zone",
    verify: function (scenario) {
      const expectedX = {
        "enemy-far-left": 270,
        "enemy-left": 350,
        "enemy-center": 510,
        "enemy-right": 670,
        "enemy-far-right": 750,
      };
      for (const [id, x] of Object.entries(expectedX)) {
        expect(posAtPhase(scenario, id, 2).x).toBe(x);
        expect(posAtPhase(scenario, id, 3).x).toBe(x);
        expect(posAtPhase(scenario, id, 3).y).toBe(320);
      }
      expect(finalPosition(scenario, "hidden-left")).toEqual({ x: 200, y: 280 });
      expect(finalPosition(scenario, "hidden-right")).toEqual({ x: 820, y: 280 });
      expect(finalPosition(scenario, "forward-left")).toEqual({ x: 430, y: 280 });
      expect(finalPosition(scenario, "forward-right")).toEqual({ x: 590, y: 280 });
      for (const pair of [["hidden-left", "enemy-far-left"], ["hidden-right", "enemy-far-right"], ["forward-left", "enemy-left"], ["forward-right", "enemy-right"]]) {
        expect(rectangleGap(scenario, pair[0], pair[1])).toBeLessThanOrEqual(20);
      }
    },
  },
  {
    name: "Fire Attack",
    lane: "assault lanes",
    verify: function (scenario) {
      const enemyIds = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
        for (const id of enemyIds) {
          expect(posAtPhase(scenario, id, phaseIndex).x).toBeLessThanOrEqual(700);
        }
      }
      expect(posAtPhase(scenario, "enemy-right", 2)).toEqual({ x: 600, y: 270 });
      expect(finalPosition(scenario, "enemy-right")).toEqual({ x: 600, y: 220 });
      expect(finalPosition(scenario, "enemy-far-right")).toEqual({ x: 700, y: 190 });
      expect(finalPosition(scenario, "fire-wing")).toEqual({ x: 800, y: 250 });
      expect(finalPosition(scenario, "fire-support")).toEqual({ x: 740, y: 270 });
      expect(finalPosition(scenario, "main-left")).toEqual({ x: 300, y: 260 });
      expect(finalPosition(scenario, "main-center")).toEqual({ x: 510, y: 260 });
      expect(finalPosition(scenario, "main-right")).toEqual({ x: 630, y: 260 });
      for (const pair of [["main-left", "enemy-left"], ["main-center", "enemy-center"], ["main-right", "enemy-right"]]) {
        expect(rectangleGap(scenario, pair[0], pair[1])).toBeLessThanOrEqual(20);
      }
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
        testCase.verify(doctrine.make());
      });
    }
  }
});
