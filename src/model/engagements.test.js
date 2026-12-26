import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
function getDoctrinesForGame() { return DOCTRINES; }

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
}

function surfaceGap(scenario, phaseIndex) {
  let minimum = Infinity;
  const own = scenario.units.filter(function (unit) { return unit.side === "own"; });
  const enemy = scenario.units.filter(function (unit) { return unit.side === "enemy"; });
  for (const friendly of own) {
    for (const opponent of enemy) {
      const a = posAtPhase(scenario, friendly.id, phaseIndex);
      const b = posAtPhase(scenario, opponent.id, phaseIndex);
      const typeA = unitTypeFor(friendly.type);
      const typeB = unitTypeFor(opponent.type);
      const dx = Math.max(0, Math.abs(a.x - b.x) - (typeA.w + typeB.w) / 2);
      const dy = Math.max(0, Math.abs(a.y - b.y) - (typeA.h + typeB.h) / 2);
      minimum = Math.min(minimum, Math.hypot(dx, dy));
    }
  }
  return minimum;
}

describe("two-sided active engagements", () => {
  for (const game of GAMES) {
    for (const doctrine of getDoctrinesForGame(game.id)) {
      it("moves the focused roster floors in every phase for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        const sides = Object.fromEntries(scenario.units.map(function (unit) { return [unit.id, unit.side]; }));
        const friendlyUnitCount = scenario.units.filter(function (unit) { return unit.side === "own"; }).length;
        const enemyUnitCount = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).length;
        const friendlyFloor = Math.min(2, friendlyUnitCount);
        const enemyFloor = Math.min(1, enemyUnitCount);
        expect(scenario.units.length).toBeLessThan(12);
        expect(scenario.phases.length).toBeGreaterThanOrEqual(3);
        for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
          const phase = scenario.phases[phaseIndex];
          const ids = Object.keys(phase.units);
          const friendlyIds = ids.filter(function (id) { return sides[id] === "own"; });
          const enemyIds = ids.filter(function (id) { return sides[id] === "enemy"; });
          expect(friendlyIds.length, phase.name + " friendly floor").toBeGreaterThanOrEqual(friendlyFloor);
          if (doctrine.name === "Fire Attack" && phaseIndex === scenario.phases.length - 1) {
            expect(enemyIds, phase.name + " disclosed final-phase relaxation").toHaveLength(0);
          } else {
            expect(enemyIds.length, phase.name + " enemy floor").toBeGreaterThanOrEqual(enemyFloor);
          }
          for (const id of ids) {
            expect(phase.units[id], phase.name + " new waypoint for " + id).not.toEqual(posAtPhase(scenario, id, phaseIndex - 1));
          }
          const enemyArrows = phase.arrows.filter(function (arrow) { return arrow.style === "enemy"; });
          const friendlyArrows = phase.arrows.filter(function (arrow) { return arrow.style !== "enemy"; });
          expect(enemyArrows).toHaveLength(enemyIds.length);
          expect(friendlyArrows).toHaveLength(friendlyIds.length);
          for (const arrow of enemyArrows) {
            expect(arrowLength(arrow), arrow.id).toBeGreaterThanOrEqual(30);
            const matches = enemyIds.filter(function (id) {
              const start = posAtPhase(scenario, id, phaseIndex - 1);
              const end = phase.units[id];
              return arrow.x1 === start.x && arrow.y1 === start.y && arrow.x2 === end.x && arrow.y2 === end.y;
            });
            expect(matches, arrow.id).toHaveLength(1);
          }
        }
      });

      it("closes to contact by the final phase for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        const deploymentGap = surfaceGap(scenario, 0);
        const finalGap = surfaceGap(scenario, scenario.phases.length - 1);
        expect(finalGap).toBeLessThanOrEqual(20);
        expect(finalGap).toBeLessThan(deploymentGap);
      });
    }
  }
});
