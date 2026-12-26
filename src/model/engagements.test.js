import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
const ALL_VERSIONS = DOCTRINES.flatMap(function (entry) { return entry.versions; });
function getVersionsForGame() { return ALL_VERSIONS; }

// Pass 22 battle-flow movement floors, declared per delivered version. friendlyFloor is
// the minimum own movers in every post-deployment phase except the declared opening
// phase (openingPhaseIndex, 0-based), where the dictated opening moves only the enemy
// or a single own block. enemyMovements is the total enemy movements across the
// animation. Every enemy arrow must be at least 30 long and every arrow must derive
// from an actual waypoint.
const FLOW_FLOORS = {
  "hammer-anvil-minimal": { friendlyFloor: 1, enemyMovements: 2, openingPhaseIndex: 1 },
  "hammer-anvil-anchor": { friendlyFloor: 2, enemyMovements: 3 },
  "double-envelopment-minimal": { friendlyFloor: 1, enemyMovements: 3 },
  "double-envelopment-anchor": { friendlyFloor: 2, enemyMovements: 45 },
  "reserve-countercharge-minimal": { friendlyFloor: 1, enemyMovements: 3 },
  "reserve-countercharge-anchor": { friendlyFloor: 2, enemyMovements: 26 },
  "crescent-wing-minimal": { friendlyFloor: 2, enemyMovements: 4, openingPhaseIndex: 1 },
  "crescent-wing-anchor": { friendlyFloor: 2, enemyMovements: 31 },
  "feigned-retreat-minimal": { friendlyFloor: 1, enemyMovements: 6 },
  "feigned-retreat-anchor": { friendlyFloor: 2, enemyMovements: 18 },
  "oblique-order-minimal": { friendlyFloor: 2, enemyMovements: 7 },
  "oblique-order-anchor": { friendlyFloor: 2, enemyMovements: 24 },
  "ambush-minimal": { friendlyFloor: 2, enemyMovements: 7, openingPhaseIndex: 1 },
  "ambush-anchor": { friendlyFloor: 2, enemyMovements: 24 },
  "fire-attack-minimal": { friendlyFloor: 2, enemyMovements: 6 },
  "fire-attack-anchor": { friendlyFloor: 2, enemyMovements: 18 },
};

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
    for (const version of getVersionsForGame(game.id)) {
      it("moves the declared flow floors across the animation for " + game.id + " / " + version.id, () => {
        const scenario = version.make();
        const floors = FLOW_FLOORS[version.id];
        expect(floors, version.id + " has no declared flow floors").toBeDefined();
        const sides = Object.fromEntries(scenario.units.map(function (unit) { return [unit.id, unit.side]; }));
        expect(scenario.phases.length).toBeGreaterThanOrEqual(3);
        let enemyMovements = 0;
        for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
          const phase = scenario.phases[phaseIndex];
          const ids = Object.keys(phase.units);
          const friendlyIds = ids.filter(function (id) { return sides[id] === "own"; });
          const enemyIds = ids.filter(function (id) { return sides[id] === "enemy"; });
          if (floors.openingPhaseIndex !== phaseIndex) {
            expect(friendlyIds.length, phase.name + " friendly floor").toBeGreaterThanOrEqual(floors.friendlyFloor);
          }
          expect(ids.length, phase.name + " no static phase").toBeGreaterThanOrEqual(1);
          enemyMovements += enemyIds.length;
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
        expect(enemyMovements, version.id + " active enemy across the animation").toBeGreaterThanOrEqual(floors.enemyMovements);
      });

      it("closes to contact by the final phase for " + game.id + " / " + version.id, () => {
        const scenario = version.make();
        const deploymentGap = surfaceGap(scenario, 0);
        const finalGap = surfaceGap(scenario, scenario.phases.length - 1);
        expect(finalGap).toBeLessThanOrEqual(20);
        expect(finalGap).toBeLessThan(deploymentGap);
      });
    }
  }
});
