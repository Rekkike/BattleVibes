import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvilAnchor, makeHammerAnvilMinimal } from "./deepScenarios.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
const LEGACY_DOCTRINES = DOCTRINES.filter(function (entry) {
  return entry.versions.every(function (version) { return version.legacy; });
});
function getDoctrinesForGame() { return LEGACY_DOCTRINES; }

const CONTRACTS = {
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
      { own: "af1", enemy: "r1", type: "flank", establishPhase: 5, gap: 8 },
      { own: "af2", enemy: "r5", type: "flank", establishPhase: 5, gap: 8 },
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
      { own: "d1", enemy: "sx1", type: "flank", establishPhase: 4, gap: 8 },
      { own: "d2", enemy: "sx2", type: "flank", establishPhase: 4, gap: 8 },
      { own: "lw1", enemy: "wh1", type: "frontal", establishPhase: 3, gap: 8 },
      { own: "lw2", enemy: "wh2", type: "frontal", establishPhase: 3, gap: 8 },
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
      { own: "w1", enemy: "m1", type: "flank", establishPhase: 5, gap: 8 },
      { own: "w2", enemy: "m5", type: "flank", establishPhase: 5, gap: 8 },
      { own: "w3", enemy: "m8", type: "flank", establishPhase: 5, gap: 8 },
      { own: "w4", enemy: "m4", type: "flank", establishPhase: 5, gap: 8 },
    ],
    lateral: { kind: "none" },
  },
  "Feigned Retreat": {
    strikePhase: 5,
    strikeName: "The final assault",
    pairs: [
      { own: "n3", enemy: "h1", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "n4", enemy: "h2", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "n1", enemy: "f2", type: "frontal", establishPhase: 4, gap: 8 },
      { own: "n2", enemy: "f3", type: "frontal", establishPhase: 4, gap: 8 },
      { own: "n5", enemy: "f4", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "n6", enemy: "f5", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "k4", enemy: "h3", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "k2", enemy: "h4", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "k3", enemy: "h5", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "k1", enemy: "f1", type: "flank", establishPhase: 5, gap: 8 },
    ],
    lateral: { kind: "none" },
  },
  "Oblique Order": {
    strikePhase: 5,
    strikeName: "The roll-up",
    pairs: [
      { own: "fi1", enemy: "a9", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "fi2", enemy: "a10", type: "frontal", establishPhase: 2, gap: 8 },
      { own: "o1", enemy: "a1", type: "flank", establishPhase: 5, gap: 8 },
      { own: "o2", enemy: "a1", type: "frontal", establishPhase: 5, gap: 8 },
    ],
    lateral: {
      kind: "convergence",
      pairs: [["r1", "fi1"], ["r2", "fi1"]],
    },
  },
  "Ambush": {
    strikePhase: 5,
    strikeName: "The box closes",
    pairs: [
      { own: "c1", enemy: "rm1", type: "flank", establishPhase: 4, gap: 8 },
      { own: "c2", enemy: "rm2", type: "flank", establishPhase: 4, gap: 8 },
      { own: "c3", enemy: "rm3", type: "flank", establishPhase: 4, gap: 8 },
      { own: "s1", enemy: "rm4", type: "flank", establishPhase: 4, gap: 8 },
      { own: "c4", enemy: "rm6", type: "flank", establishPhase: 4, gap: 8 },
      { own: "c5", enemy: "rm7", type: "flank", establishPhase: 4, gap: 8 },
      { own: "c6", enemy: "rm8", type: "flank", establishPhase: 4, gap: 8 },
      { own: "s2", enemy: "rm9", type: "flank", establishPhase: 4, gap: 8 },
      { own: "k2", enemy: "rm1", type: "rear", establishPhase: 5, gap: 8 },
      { own: "k4", enemy: "rm6", type: "rear", establishPhase: 5, gap: 8 },
    ],
    lateral: { kind: "none" },
  },
  "Fire Attack": {
    strikePhase: 5,
    strikeName: "The follow-up attack",
    pairs: [
      { own: "h1", enemy: "f6", type: "frontal", establishPhase: 3, gap: 8 },
      { own: "h2", enemy: "f5", type: "frontal", establishPhase: 3, gap: 8 },
      { own: "m1", enemy: "f7", type: "frontal", establishPhase: 5, gap: 8 },
      { own: "m2", enemy: "f8", type: "frontal", establishPhase: 5, gap: 8 },
    ],
    lateral: {
      kind: "convergence",
      pairs: [["cao", "h1"]],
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
            if (lateral.kind === "rideOut") {
              expect(lateral.units, enemy.id + " made an undictated ride-out in phase " + phase).toContain(enemy.id);
              continue;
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

// Pass 21 battle-flow engagement pins for the delivered versions. The no-break rule is
// retired: contact is established at the dictated beat, held through the stroke, and
// broken only in the victory, where the record shows flight and rout.

describe("battle flow engagements: Hammer and Anvil (Anchor)", () => {
  const scenario = makeHammerAnvilAnchor();

  it("establishes the phalanx pin at a frontal gap of eight and breaks it only in the victory", () => {
    for (const [ownId, enemyId] of [["hyp1", "pi1"], ["ph1", "pi2"], ["ph2", "pi3"], ["ph3", "pi4"]]) {
      for (const phaseIndex of [0, 1]) {
        expect(meetsContact(rectangleMetric(scenario, ownId, enemyId, phaseIndex), "frontal"),
          ownId + "/" + enemyId + " early contact in phase " + (phaseIndex + 1)).toBe(false);
      }
      for (const phaseIndex of [2, 3, 4]) {
        const metric = rectangleMetric(scenario, ownId, enemyId, phaseIndex);
        expect(meetsContact(metric, "frontal"), ownId + "/" + enemyId + " lost the pin in phase " + (phaseIndex + 1)).toBe(true);
        expect(metric.gap).toBeCloseTo(8, 9);
      }
      const finalMetric = rectangleMetric(scenario, ownId, enemyId, 5);
      expect(meetsContact(finalMetric, "frontal"), ownId + "/" + enemyId + " still pinned in the victory").toBe(false);
      expect(finalMetric.gap).toBeGreaterThan(13);
    }
  });

  it("lands the wedge in rear contact with the center only when the stroke lands", () => {
    for (const [ownId, enemyId] of [["comp", "pi7"], ["alex", "pi8"]]) {
      for (const phaseIndex of [0, 1, 2, 3]) {
        expect(meetsContact(rectangleMetric(scenario, ownId, enemyId, phaseIndex), "rear"),
          ownId + "/" + enemyId + " early contact in phase " + (phaseIndex + 1)).toBe(false);
      }
      for (const phaseIndex of [4, 5]) {
        const metric = rectangleMetric(scenario, ownId, enemyId, phaseIndex);
        expect(meetsContact(metric, "rear"), ownId + "/" + enemyId + " lost the strike in phase " + (phaseIndex + 1)).toBe(true);
        expect(metric.gap).toBeCloseTo(8, 9);
      }
    }
  });
});

describe("battle flow engagements: Hammer and Anvil (Minimal)", () => {
  const scenario = makeHammerAnvilMinimal();

  it("establishes the frontal pin at a gap of eight and breaks it only in the victory", () => {
    for (const phaseIndex of [0, 1]) {
      expect(meetsContact(rectangleMetric(scenario, "anvil", "foe", phaseIndex), "frontal"),
        "early contact in phase " + (phaseIndex + 1)).toBe(false);
    }
    for (const phaseIndex of [2, 3, 4]) {
      const metric = rectangleMetric(scenario, "anvil", "foe", phaseIndex);
      expect(meetsContact(metric, "frontal"), "lost the pin in phase " + (phaseIndex + 1)).toBe(true);
      expect(metric.gap).toBeCloseTo(8, 9);
    }
    const finalMetric = rectangleMetric(scenario, "anvil", "foe", 5);
    expect(meetsContact(finalMetric, "frontal"), "still pinned in the victory").toBe(false);
    expect(finalMetric.gap).toBeGreaterThan(13);
  });

  it("lands the hammer in rear contact only when the charge lands and holds it through the pursuit", () => {
    for (const phaseIndex of [0, 1, 2, 3]) {
      expect(meetsContact(rectangleMetric(scenario, "hammer", "foe", phaseIndex), "rear"),
        "early contact in phase " + (phaseIndex + 1)).toBe(false);
    }
    for (const phaseIndex of [4, 5]) {
      const metric = rectangleMetric(scenario, "hammer", "foe", phaseIndex);
      expect(meetsContact(metric, "rear"), "lost the charge in phase " + (phaseIndex + 1)).toBe(true);
      expect(metric.gap).toBeCloseTo(8, 9);
    }
  });
});
