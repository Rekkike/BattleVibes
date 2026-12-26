import { describe, it, expect } from "vitest";
import { validateDoctrineGeometry } from "./geometry.js";
import { DOCTRINES } from "./registry.js";
import { W, H, unitPos } from "../model/scenario.js";
import { unitTypeFor } from "../model/genericCards.js";
import { makeBlank } from "../model/presets.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
function getDoctrinesForGame() { return DOCTRINES; }

function expectSampledGeometry(scenario) {
  const phaseCount = scenario.phases.length;
  for (let f = 0; f <= phaseCount - 1; f += 0.025) {
    const boxes = scenario.units.map(function (unit) {
      const type = unitTypeFor(unit.type);
      const point = unitPos(scenario, unit.id, f);
      return {
        id: unit.id,
        x0: point.x - type.w / 2,
        x1: point.x + type.w / 2,
        y0: point.y - type.h / 2,
        y1: point.y + type.h / 2,
      };
    });
    for (const box of boxes) {
      expect(box.x0 >= 0 && box.x1 <= W && box.y0 >= 0 && box.y1 + 12 <= H)
        .toBe(true);
    }
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i];
        const b = boxes[j];
        const overlap = a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1;
        expect(overlap, a.id + " vs " + b.id + " at f=" + f.toFixed(3)).toBe(false);
      }
    }
  }
}

describe("doctrine geometry validation", () => {
  for (const game of GAMES) {
    for (const doctrine of getDoctrinesForGame(game.id)) {
      it("accepts " + game.id + " / " + doctrine.name + " continuously and at sampled frames", () => {
        const scenario = doctrine.make();
        expect(validateDoctrineGeometry(scenario)).toEqual([]);
        expectSampledGeometry(scenario);
      });
      for (const version of doctrine.versions) {
        it("accepts " + game.id + " / " + version.id + " continuously and at sampled frames", () => {
          const scenario = version.make();
          expect(validateDoctrineGeometry(scenario)).toEqual([]);
          expectSampledGeometry(scenario);
        });
      }
    }
  }

  it("detects a static overlap", () => {
    const scenario = makeBlank();
    scenario.phases[0].units.r1 = { ...scenario.phases[0].units.b1 };
    expect(validateDoctrineGeometry(scenario).some(function (issue) {
      return issue.startsWith("overlap:");
    })).toBe(true);
  });

  it("detects an overlap that occurs only between endpoints", () => {
    const scenario = {
      title: "Crossing",
      units: [
        { id: "a", name: "A", type: "infantry", side: "own" },
        { id: "b", name: "B", type: "infantry", side: "enemy" },
      ],
      phases: [
        { name: "Start", units: { a: { x: 200, y: 200 }, b: { x: 480, y: 200 } }, arrows: [] },
        { name: "Swap", units: { a: { x: 480, y: 200 }, b: { x: 200, y: 200 } }, arrows: [] },
      ],
    };
    expect(validateDoctrineGeometry(scenario).some(function (issue) {
      return issue.startsWith("overlap:");
    })).toBe(true);
  });

  it("detects out-of-bounds units and arrow endpoints", () => {
    const scenario = makeBlank();
    scenario.phases[0].units.b1 = { x: -10, y: 270 };
    scenario.phases[0].arrows = [{ id: "bad", x1: -21, y1: 0, x2: 0, y2: 0 }];
    const issues = validateDoctrineGeometry(scenario);
    expect(issues.some(function (issue) { return issue.startsWith("bounds:"); })).toBe(true);
    expect(issues).toContain("arrow:bad");
  });
});
