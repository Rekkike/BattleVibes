import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
function getDoctrinesForGame() { return DOCTRINES; }

const CONTRACTS = {
  "Hammer and Anvil": {
    strikePhase: 5,
    strikeName: "The Companion wedge charge",
    pairs: [
      { own: "ph1", enemy: "pi1", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "ph2", enemy: "pi2", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "ph3", enemy: "pi3", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "hyp2", enemy: "pi4", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "comp", enemy: "pi8", type: "rear", establishPhase: 5, gap: 10 },
    ],
    lateral: { kind: "none" },
  },
  "Double Envelopment": {
    strikePhase: 5,
    strikeName: "The pocket sealed",
    pairs: [
      { own: "c1", enemy: "r1", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "c2", enemy: "r2", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "c3", enemy: "r3", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "c4", enemy: "r4", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "c5", enemy: "r5", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "h1", enemy: "r6", type: "rear", establishPhase: 5, gap: 10 },
      { own: "h2", enemy: "r7", type: "rear", establishPhase: 5, gap: 10 },
    ],
    lateral: { kind: "none" },
  },
  "Reserve Countercharge": {
    strikePhase: 4,
    strikeName: "The Bayreuth countercharge",
    pairs: [
      { own: "l1", enemy: "a1", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l2", enemy: "a2", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l3", enemy: "a3", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l4", enemy: "a4", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l5", enemy: "a5", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l6", enemy: "a6", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l7", enemy: "a7", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "l8", enemy: "a8", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "d1", enemy: "a8", type: "flank", establishPhase: 4, gap: 12 },
      { own: "d2", enemy: "sx1", type: "flank", establishPhase: 4, gap: 12 },
    ],
    lateral: { kind: "none" },
  },
  "Crescent Wing": {
    strikePhase: 5,
    strikeName: "The bow closes",
    pairs: [
      { own: "b2", enemy: "m1", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "b3", enemy: "m2", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "b4", enemy: "m3", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "b5", enemy: "m4", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "w1", enemy: "e2", type: "flank", establishPhase: 5, gap: 12 },
      { own: "w4", enemy: "e4", type: "flank", establishPhase: 5, gap: 12 },
    ],
    lateral: { kind: "none" },
  },
  "Feigned Retreat": {
    strikePhase: 5,
    strikeName: "Cut off",
    pairs: [
      { own: "center", enemy: "enemy-left", type: "frontal", establishPhase: 4, gap: 2 },
      { own: "center", enemy: "enemy-right", type: "frontal", establishPhase: 4, gap: 2 },
      { own: "left", enemy: "enemy-left", type: "flank", establishPhase: 5, gap: 4 },
      { own: "right", enemy: "enemy-right", type: "flank", establishPhase: 5, gap: 4 },
    ],
    strikeTransition: { pair: ["enemy-left", "enemy-right"], before: 6, during: 20 },
    lateral: {
      kind: "convergence",
      pairs: [["enemy-left", "center"], ["enemy-right", "center"]],
    },
  },
  "Oblique Order": {
    strikePhase: 3,
    strikeName: "Oblique strike",
    pairs: [
      { own: "refused", enemy: "enemy-left", type: "frontal", establishPhase: 2, gap: 2 },
      { own: "lead", enemy: "enemy-right", type: "flank", establishPhase: 3, gap: 4 },
    ],
    fromStrike: [
      {
        pair: ["enemy-left", "enemy-center"],
        gaps: [136.5283853270081, 136.5283853270081, 136.5283853270081],
      },
      { pair: ["enemy-center", "enemy-right"], gaps: [116, 46, 0] },
    ],
    lateral: { kind: "fold", pairs: [["enemy-right", "lead"]], fromPhase: 3 },
  },
  "Ambush": {
    strikePhase: 4,
    strikeName: "Seal and strike",
    pairs: [
      { own: "forward", enemy: "enemy-lead", type: "frontal", establishPhase: 4, gap: 2 },
      { own: "hidden-left", enemy: "enemy-lead", type: "flank", establishPhase: 4, gap: 8 },
      { own: "hidden-right", enemy: "enemy-lead", type: "flank", establishPhase: 4, gap: 8 },
      { own: "blocker", enemy: "enemy-rear", type: "rear", establishPhase: 4, gap: 10 },
    ],
    lateral: { kind: "none" },
  },
  "Fire Attack": {
    strikePhase: 3,
    strikeName: "Follow up at the height of confusion",
    pairs: [
      { own: "main-center", enemy: "enemy-left", type: "frontal", establishPhase: 3, gap: 2 },
      { own: "main-center", enemy: "enemy-right", type: "frontal", establishPhase: 3, gap: 2 },
      { own: "exploit", enemy: "enemy-left", type: "flank", establishPhase: 3, gap: 4 },
      { own: "fire-wing", enemy: "enemy-right", type: "flank", establishPhase: 3, gap: 8 },
    ],
    lateral: {
      kind: "condensation",
      enemies: ["enemy-left", "enemy-right"],
      opposite: "main-center",
    },
  },
};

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

function adjacentEnemyPairs(scenario) {
  const enemies = scenario.units.filter(function (unit) { return unit.side === "enemy"; });
  return enemies.slice(0, -1).map(function (unit, index) {
    return [unit.id, enemies[index + 1].id];
  });
}

describe("true engagement contracts", () => {
  for (const game of GAMES) {
    for (const doctrine of getDoctrinesForGame(game.id)) {
      const contract = CONTRACTS[doctrine.name];

      it("pins named contacts, establishment phases, final gaps, and coupling for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        expect(contract).toBeDefined();
        for (const pair of contract.pairs) {
          const series = scenario.phases.map(function (_, phaseIndex) {
            return rectangleMetric(scenario, pair.own, pair.enemy, phaseIndex);
          });
          for (let phaseIndex = 0; phaseIndex < series.length; phaseIndex++) {
            const phase = phaseIndex + 1;
            const metric = series[phaseIndex];
            if (phase < pair.establishPhase) {
              expect(meetsContact(metric, pair.type), pair.own + "/" + pair.enemy + " early contact in phase " + phase).toBe(false);
              continue;
            }
            expect(meetsContact(metric, pair.type), pair.own + "/" + pair.enemy + " lost contact in phase " + phase).toBe(true);
            expect(metric.gap, pair.own + "/" + pair.enemy + " gap in phase " + phase).toBeCloseTo(pair.gap, 10);
            expect(metric.gap).toBeLessThanOrEqual(13);
            if (phase > pair.establishPhase) {
              expect(Math.abs(metric.gap - series[phaseIndex - 1].gap)).toBeLessThanOrEqual(4);
            }
          }
          expect(meetsContact(series[series.length - 1], pair.type)).toBe(true);
          expect(series[series.length - 1].gap).toBeCloseTo(pair.gap, 10);
        }
      });

      it("pins the decisive strike and post-strike no-parting bound for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        expect(scenario.phases[contract.strikePhase - 1].name).toBe(contract.strikeName);
        const adjacent = adjacentEnemyPairs(scenario);
        let previous = new Map(adjacent.map(function (pair) {
          return [pair.join("/"), rectangleMetric(scenario, pair[0], pair[1], contract.strikePhase - 1)];
        }));
        for (let phaseIndex = contract.strikePhase; phaseIndex < scenario.phases.length; phaseIndex++) {
          for (const pair of adjacent) {
            const key = pair.join("/");
            const metric = rectangleMetric(scenario, pair[0], pair[1], phaseIndex);
            expect(metric.gap, key + " parts in phase " + (phaseIndex + 1)).toBeLessThanOrEqual(previous.get(key).gap + 1e-9);
            previous.set(key, metric);
          }
        }
        if (scenario.phases.length > contract.strikePhase) {
          expect(contract.fromStrike.map(function (entry) { return entry.pair; })).toEqual(adjacent);
          for (const entry of contract.fromStrike) {
            const series = entry.gaps.map(function (_, index) {
              return rectangleMetric(scenario, entry.pair[0], entry.pair[1], contract.strikePhase - 1 + index);
            });
            expect(series.map(function (metric) { return metric.gap; })).toEqual(entry.gaps);
          }
        }
        if (contract.strikeTransition) {
          const transition = contract.strikeTransition;
          expect(contract.strikePhase).toBe(scenario.phases.length);
          expect(rectangleMetric(scenario, transition.pair[0], transition.pair[1], contract.strikePhase - 2).gap).toBe(transition.before);
          expect(rectangleMetric(scenario, transition.pair[0], transition.pair[1], contract.strikePhase - 1).gap).toBe(transition.during);
        }
      });

      it("keeps every enemy advance nondecreasing for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        for (const enemy of scenario.units.filter(function (unit) { return unit.side === "enemy"; })) {
          for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
            const before = posAtPhase(scenario, enemy.id, phaseIndex - 1);
            const after = posAtPhase(scenario, enemy.id, phaseIndex);
            expect(after.y, enemy.id + " reverses in phase " + (phaseIndex + 1)).toBeGreaterThanOrEqual(before.y);
          }
        }
      });

      it("pins lateral movement to the dictated lock, convergence, or condensation for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        const lateral = contract.lateral;
        for (const enemy of scenario.units.filter(function (unit) { return unit.side === "enemy"; })) {
          for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
            const before = posAtPhase(scenario, enemy.id, phaseIndex - 1);
            const after = posAtPhase(scenario, enemy.id, phaseIndex);
            if (before.x === after.x) continue;
            const phase = phaseIndex + 1;
            if (lateral.kind === "none") {
              throw new Error(enemy.id + " made an unauthorized lateral move in phase " + phase);
            }
            if (lateral.kind === "condensation") {
              expect(lateral.enemies).toContain(enemy.id);
              const other = enemy.id === "enemy-left" ? "enemy-right" : "enemy-left";
              expect(rectangleMetric(scenario, enemy.id, other, phaseIndex).gap).toBeLessThanOrEqual(
                rectangleMetric(scenario, enemy.id, other, phaseIndex - 1).gap + 1e-9
              );
              expect(rectangleMetric(scenario, enemy.id, lateral.opposite, phaseIndex).gap).toBeLessThanOrEqual(
                rectangleMetric(scenario, enemy.id, lateral.opposite, phaseIndex - 1).gap + 1e-9
              );
              continue;
            }
            const pair = lateral.pairs.find(function (entry) { return entry[0] === enemy.id; });
            expect(pair, enemy.id + " has no dictated lateral rule in phase " + phase).toBeDefined();
            if (lateral.kind === "fold") {
              expect(phase).toBeGreaterThanOrEqual(lateral.fromPhase);
              expect(meetsContact(rectangleMetric(scenario, pair[0], pair[1], phaseIndex), "flank")).toBe(true);
            }
            expect(rectangleMetric(scenario, pair[0], pair[1], phaseIndex).gap).toBeLessThanOrEqual(
              rectangleMetric(scenario, pair[0], pair[1], phaseIndex - 1).gap + 1e-9
            );
          }
        }
      });
    }
  }
});
