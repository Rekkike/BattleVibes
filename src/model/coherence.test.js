import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { posAtPhase, unitPos } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

// Pass 19 formation coherence contract (directive item 1), pinned per doctrine.
// Each doctrine declares:
// - strikePhase (1-based) and strokeArrows: the decisive stroke's charge arrows; no other
//   arrow in the strike phase may be longer than the stroke's longest arrow (item 1f).
// - bodies: formation bodies that move in step (item 1c). kind "spacing" pins the declared
//   adjacent pairs within max center-to-center distance at every sampled frame; kind
//   "in-step" pins that the ids move in exactly the same phases with mirrored (mirror: true)
//   or equal deltas.
// - lines: holding lines that stay in line formation (item 1d); per-phase drift on the
//   declared axis must stay within maxDrift except in the disclosed bendPhases, where the
//   historical record shows the line bending (the Cannae crescent).
// - stations: enemy units holding their station (item 1a): no waypoint in any phase at or
//   after quietFrom (1-based), so the unit holds its station row or file through the final
//   frame.
// - pressPairs: [own, enemy, fromPhase] lockstep press pairs whose rectangle gap stays
//   constant from fromPhase through the final frame; these are the dictated press-yield
//   contests (the pressing legions at Cannae), disclosed per doctrine in the gate report.
// - advancing: enemy units still marching to their station under a disclosed record-showed
//   advance (for example the Roman column at Trasimene before the trap springs).
// - rearBoundExceptions and lateralExceptions: disclosed record-showed exceptions to the
//   rear bound (item 1b) and the lateral cap (item 1e), each with its source in the gate
//   report. Every enemy unit is covered by exactly one of stations, pressPairs, advancing.

const COHERENCE = {
  "Hammer and Anvil": {
    strikePhase: 5,
    strokeArrows: ["hammer-4-comp", "hammer-4-alex"],
    bodies: [
      { kind: "spacing", pairs: [["alex", "comp"]], max: 80 },
      { kind: "together", ids: ["alex", "comp"] },
      { kind: "in-step", ids: ["hyp1", "ph1", "ph2", "ph3", "ph4", "ph5", "ph6", "hyp2"], mirror: false },
      { kind: "spacing", pairs: [["hyp1", "ph1"], ["ph1", "ph2"], ["ph2", "ph3"], ["ph3", "hyp2"], ["ph4", "ph5"], ["ph5", "ph6"], ["ph1", "ph4"], ["ph2", "ph5"], ["ph3", "ph6"]], max: 80 },
    ],
    lines: [
      { ids: ["hyp1", "ph1", "ph2", "ph3", "hyp2"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["ph4", "ph5", "ph6"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["pi1", "pi2", "pi3", "pi4"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["pi5", "pi6", "pi7", "pi8"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["apple1", "darius", "apple2"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "pi1", quietFrom: 2 },
      { id: "pi2", quietFrom: 2 },
      { id: "pi3", quietFrom: 2 },
      { id: "pi4", quietFrom: 2 },
      { id: "pi5", quietFrom: 2 },
      { id: "pi6", quietFrom: 2 },
      { id: "pi7", quietFrom: 2 },
      { id: "pi8", quietFrom: 2 },
      { id: "darius", quietFrom: 2 },
      { id: "apple1", quietFrom: 2 },
      { id: "apple2", quietFrom: 2 },
      { id: "mar1", quietFrom: 2 },
      { id: "mar2", quietFrom: 2 },
      { id: "bact1", quietFrom: 4 },
      { id: "bact2", quietFrom: 4 },
      { id: "sat1", quietFrom: 3 },
      { id: "sat2", quietFrom: 3 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
  },
  "Reserve Countercharge": {
    strikePhase: 4,
    strokeArrows: ["reserve-3-d1", "reserve-3-d2"],
    bodies: [
      { kind: "spacing", pairs: [["d1", "d2"]], max: 80 },
      { kind: "together", ids: ["d1", "d2"] },
      { kind: "in-step", ids: ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"], mirror: false },
    ],
    lines: [
      { ids: ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["sx1", "sx2"], axis: "x", maxDrift: 20, bendPhases: [] },
      { ids: ["lw1", "lw2"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "a1", quietFrom: 2 },
      { id: "a2", quietFrom: 2 },
      { id: "a3", quietFrom: 2 },
      { id: "a4", quietFrom: 2 },
      { id: "a5", quietFrom: 2 },
      { id: "a6", quietFrom: 2 },
      { id: "a7", quietFrom: 2 },
      { id: "a8", quietFrom: 2 },
      { id: "charles", quietFrom: 2 },
      { id: "sx1", quietFrom: 2 },
      { id: "sx2", quietFrom: 2 },
      { id: "wh1", quietFrom: 4 },
      { id: "wh2", quietFrom: 4 },
      { id: "wh3", quietFrom: 2 },
      { id: "wh4", quietFrom: 2 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
  },
  "Crescent Wing": {
    strikePhase: 5,
    strokeArrows: ["crescent-4-w1", "crescent-4-w2", "crescent-4-w3", "crescent-4-w4"],
    bodies: [
      { kind: "spacing", pairs: [["w1", "w2"]], max: 80 },
      { kind: "together", ids: ["w1", "w2"] },
      { kind: "spacing", pairs: [["w3", "w4"]], max: 80 },
      { kind: "together", ids: ["w3", "w4"] },
      { kind: "together", ids: ["b2", "b3", "b4", "b6"] },
    ],
    lines: [
      { ids: ["m1", "m2", "m3", "m4"], axis: "y", maxDrift: 20, bendPhases: [2, 3, 4, 5] },
      { ids: ["m5", "m6", "m7", "m8"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "m4", quietFrom: 3 },
      { id: "m5", quietFrom: 5 },
      { id: "m6", quietFrom: 5 },
      { id: "m7", quietFrom: 5 },
      { id: "m8", quietFrom: 5 },
      { id: "consuls", quietFrom: 2 },
      { id: "e1", quietFrom: 2 },
      { id: "e2", quietFrom: 2 },
      { id: "e3", quietFrom: 2 },
      { id: "e4", quietFrom: 2 },
    ],
    pressPairs: [
      ["b2", "m1", 2],
      ["b3", "m2", 2],
      ["b4", "m3", 2],
    ],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
  },
  "Double Envelopment": {
    strikePhase: 5,
    strokeArrows: ["double-4-h1", "double-4-h2"],
    bodies: [
      { kind: "spacing", pairs: [["h1", "h2"]], max: 80 },
      { kind: "in-step", ids: ["af1", "af2"], mirror: true },
    ],
    lines: [
      { ids: ["r1", "r2", "r3", "r4", "r5"], axis: "y", maxDrift: 20, bendPhases: [2, 3] },
      { ids: ["r6", "r7", "r8", "r9", "r10"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "r1", quietFrom: 3 },
      { id: "r5", quietFrom: 3 },
      { id: "r6", quietFrom: 5 },
      { id: "r7", quietFrom: 5 },
      { id: "r8", quietFrom: 5 },
      { id: "r9", quietFrom: 5 },
      { id: "r10", quietFrom: 5 },
      { id: "consuls", quietFrom: 2 },
      { id: "rc1", quietFrom: 2 },
      { id: "rc2", quietFrom: 2 },
      { id: "rc3", quietFrom: 2 },
      { id: "rc4", quietFrom: 2 },
    ],
    pressPairs: [
      ["c2", "r2", 2],
      ["c3", "r3", 2],
      ["c4", "r4", 2],
    ],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
  },
  "Feigned Retreat": {
    strikePhase: 5,
    strokeArrows: ["feigned-4-k2", "feigned-4-k3", "feigned-4-k4"],
    bodies: [
      { kind: "in-step", ids: ["n1", "n2"], mirror: false },
      { kind: "in-step", ids: ["n5", "n6"], mirror: false },
      { kind: "in-step", ids: ["k2", "k3", "k4"], mirror: false },
    ],
    lines: [
      { ids: ["h1", "h2", "h3", "h4", "h5", "h6"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["n3", "n4"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["f2", "f3"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "h1", quietFrom: 2 },
      { id: "h2", quietFrom: 2 },
      { id: "h3", quietFrom: 2 },
      { id: "h4", quietFrom: 2 },
      { id: "h5", quietFrom: 2 },
      { id: "h6", quietFrom: 2 },
      { id: "harold", quietFrom: 2 },
      { id: "f6", quietFrom: 2 },
      { id: "f2", quietFrom: 4 },
      { id: "f3", quietFrom: 4 },
      { id: "f1", quietFrom: 5 },
      { id: "f4", quietFrom: 5 },
      { id: "f5", quietFrom: 5 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: ["f1"],
    lateralExceptions: [],
  },
  "Oblique Order": {
    strikePhase: 5,
    strokeArrows: [
      "oblique-4-o1", "oblique-4-o2", "oblique-4-o3", "oblique-4-o4", "oblique-4-o5",
      "oblique-4-o6", "oblique-4-o7", "oblique-4-o8", "oblique-4-z1", "oblique-4-z2",
    ],
    bodies: [
      { kind: "in-step", ids: ["o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "z1", "z2"], mirror: false },
      { kind: "spacing", pairs: [["o1", "o2"], ["o1", "o3"], ["o1", "o4"], ["o2", "o3"], ["o3", "o4"], ["o3", "o5"], ["o4", "o6"], ["o5", "o6"], ["o5", "o7"], ["o6", "o8"], ["o7", "o8"], ["o7", "z2"], ["o8", "z1"], ["z1", "z2"]], max: 80 },
    ],
    lines: [
      { ids: ["a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["r1", "r2"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["fi1", "fi2"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["wh3", "wh4"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "a1", quietFrom: 2 },
      { id: "a2", quietFrom: 2 },
      { id: "a3", quietFrom: 2 },
      { id: "a4", quietFrom: 2 },
      { id: "a5", quietFrom: 2 },
      { id: "a6", quietFrom: 2 },
      { id: "a7", quietFrom: 2 },
      { id: "a8", quietFrom: 2 },
      { id: "a9", quietFrom: 2 },
      { id: "a10", quietFrom: 2 },
      { id: "charles", quietFrom: 2 },
      { id: "wh1", quietFrom: 2 },
      { id: "wh2", quietFrom: 2 },
      { id: "r1", quietFrom: 3 },
      { id: "r2", quietFrom: 3 },
      { id: "wh3", quietFrom: 3 },
      { id: "wh4", quietFrom: 3 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
  },
  Ambush: {
    strikePhase: 5,
    strokeArrows: ["ambush-4-k1", "ambush-4-k2", "ambush-4-k3", "ambush-4-k4"],
    bodies: [
      { kind: "in-step", ids: ["k1", "k2", "k3", "k4"], mirror: false },
      { kind: "spacing", pairs: [["k1", "k2"], ["k2", "k3"], ["k3", "k4"]], max: 80 },
      { kind: "in-step", ids: ["c1", "c2", "c3", "s1"], mirror: false },
      { kind: "spacing", pairs: [["c1", "c2"], ["c2", "c3"], ["c3", "s1"]], max: 80 },
      { kind: "in-step", ids: ["c4", "c5", "c6", "s2"], mirror: false },
      { kind: "spacing", pairs: [["c4", "c5"], ["c5", "c6"], ["c6", "s2"]], max: 80 },
    ],
    lines: [
      { ids: ["rm1", "rm2", "rm3", "rm4", "rm5"], axis: "x", maxDrift: 20, bendPhases: [] },
      { ids: ["rm6", "rm7", "rm8", "rm9", "rm10"], axis: "x", maxDrift: 20, bendPhases: [] },
      { ids: ["c1", "c2", "c3", "s1"], axis: "x", maxDrift: 20, bendPhases: [] },
      { ids: ["c4", "c5", "c6", "s2"], axis: "x", maxDrift: 20, bendPhases: [] },
      { ids: ["k1", "k2", "k3", "k4"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "rm1", quietFrom: 4 },
      { id: "rm2", quietFrom: 4 },
      { id: "rm3", quietFrom: 4 },
      { id: "rm4", quietFrom: 4 },
      { id: "rm5", quietFrom: 4 },
      { id: "rm6", quietFrom: 4 },
      { id: "rm7", quietFrom: 4 },
      { id: "rm8", quietFrom: 4 },
      { id: "rm9", quietFrom: 4 },
      { id: "rm10", quietFrom: 4 },
      { id: "flaminius", quietFrom: 4 },
      { id: "rg1", quietFrom: 2 },
      { id: "rg2", quietFrom: 2 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: ["rm5", "rm10"],
    lateralExceptions: [],
  },
  "Fire Attack": {
    strikePhase: 5,
    strokeArrows: ["fire-4-m1", "fire-4-m2", "fire-4-m3", "fire-4-m4"],
    bodies: [
      { kind: "in-step", ids: ["h1", "h2"], mirror: false },
      { kind: "spacing", pairs: [["h1", "h2"]], max: 80 },
      { kind: "in-step", ids: ["m1", "m2", "m3", "m4"], mirror: false },
      { kind: "spacing", pairs: [["m1", "m2"], ["m2", "m3"], ["m3", "m4"]], max: 80 },
      { kind: "in-step", ids: ["a1", "a2"], mirror: false },
      { kind: "in-step", ids: ["g1", "g2"], mirror: false },
    ],
    lines: [
      { ids: ["f1", "f2", "f3", "f4"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["f5", "f6", "f7", "f8"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["m1", "m2", "m3", "m4"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["h1", "h2"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["g1", "g2"], axis: "y", maxDrift: 20, bendPhases: [] },
      { ids: ["b1", "b2"], axis: "y", maxDrift: 20, bendPhases: [] },
    ],
    stations: [
      { id: "f1", quietFrom: 2 },
      { id: "f2", quietFrom: 2 },
      { id: "f3", quietFrom: 2 },
      { id: "f4", quietFrom: 2 },
      { id: "f5", quietFrom: 2 },
      { id: "f6", quietFrom: 2 },
      { id: "f7", quietFrom: 2 },
      { id: "f8", quietFrom: 2 },
      { id: "b1", quietFrom: 2 },
      { id: "b2", quietFrom: 2 },
      { id: "g1", quietFrom: 3 },
      { id: "g2", quietFrom: 3 },
      { id: "cao", quietFrom: 5 },
    ],
    pressPairs: [],
    advancing: [],
    rearBoundExceptions: [],
    lateralExceptions: [],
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
  return { xOverlap: xOverlap, yOverlap: yOverlap, xGap: xGap, yGap: yGap, gap: Math.hypot(xGap, yGap) };
}

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
}

function movePhases(scenario, id) {
  const phases = [];
  for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
    if (scenario.phases[phaseIndex].units[id]) phases.push(phaseIndex + 1);
  }
  return phases;
}

function delta(scenario, id, phase) {
  const before = posAtPhase(scenario, id, phase - 2);
  const after = posAtPhase(scenario, id, phase - 1);
  return { dx: after.x - before.x, dy: after.y - before.y };
}

describe("formation coherence contract", () => {
  it("declares coherence data for every doctrine", () => {
    for (const doctrine of DOCTRINES) {
      expect(COHERENCE[doctrine.name], doctrine.name + " has no coherence contract data").toBeDefined();
    }
  });

  for (const doctrine of DOCTRINES) {
    const contract = COHERENCE[doctrine.name];
    if (!contract) continue;

    it("pins station holding, the rear bound, and the lateral cap for " + doctrine.name, () => {
      const scenario = doctrine.make();
      const enemies = scenario.units.filter(function (unit) { return unit.side === "enemy"; }).map(function (unit) { return unit.id; });
      const covered = [
        ...contract.stations.map(function (entry) { return entry.id; }),
        ...contract.pressPairs.map(function (entry) { return entry[1]; }),
        ...contract.advancing,
      ];
      expect([...covered].sort()).toEqual([...enemies].sort());

      for (const entry of contract.stations) {
        for (let phase = entry.quietFrom; phase <= scenario.phases.length; phase++) {
          expect(scenario.phases[phase - 1].units[entry.id], entry.id + " leaves its station in phase " + phase).toBeUndefined();
        }
      }

      for (const [ownId, enemyId, fromPhase] of contract.pressPairs) {
        const gaps = [];
        for (let phase = fromPhase; phase <= scenario.phases.length; phase++) {
          gaps.push(rectangleMetric(scenario, ownId, enemyId, phase - 1).gap);
        }
        for (const gap of gaps) {
          expect(gap, ownId + "/" + enemyId + " press gap is not constant").toBeCloseTo(gaps[0], 9);
        }
      }

      const ownRow = Math.max.apply(null, scenario.units
        .filter(function (unit) { return unit.side === "own"; })
        .map(function (unit) { return posAtPhase(scenario, unit.id, 0).y; }));
      for (const id of enemies) {
        if (contract.rearBoundExceptions.includes(id)) continue;
        for (let phaseIndex = 0; phaseIndex < scenario.phases.length; phaseIndex++) {
          const position = posAtPhase(scenario, id, phaseIndex);
          expect(position.y, id + " crosses the rear bound in phase " + (phaseIndex + 1)).toBeLessThanOrEqual(ownRow + 1e-9);
        }
      }

      for (const id of enemies) {
        if (contract.lateralExceptions.includes(id)) continue;
        let lateral = 0;
        for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
          lateral += Math.abs(posAtPhase(scenario, id, phaseIndex).x - posAtPhase(scenario, id, phaseIndex - 1).x);
        }
        expect(lateral, id + " exceeds the lateral cap").toBeLessThanOrEqual(80 + 1e-9);
      }
    });

    it("pins formation-body strokes and front integrity for " + doctrine.name, () => {
      const scenario = doctrine.make();
      for (const body of contract.bodies) {
        if (body.kind === "spacing") {
          for (const [aId, bId] of body.pairs) {
            for (let f = 0; f <= scenario.phases.length - 1; f += 0.02) {
              const a = unitPos(scenario, aId, f);
              const b = unitPos(scenario, bId, f);
              const distance = Math.hypot(a.x - b.x, a.y - b.y);
              expect(distance, aId + "/" + bId + " body spacing at f=" + f.toFixed(2)).toBeLessThanOrEqual(body.max + 1e-9);
            }
          }
          continue;
        }
        const phaseSets = body.ids.map(function (id) { return movePhases(scenario, id).join(","); });
        for (const set of phaseSets) {
          expect(set, body.ids.join("/") + " does not move in step").toBe(phaseSets[0]);
        }
        if (body.kind === "together") continue;
        const phases = movePhases(scenario, body.ids[0]);
        for (const phase of phases) {
          const first = delta(scenario, body.ids[0], phase);
          for (const id of body.ids.slice(1)) {
            const other = delta(scenario, id, phase);
            if (body.mirror) {
              expect(other.dx, id + " mirror dx in phase " + phase).toBeCloseTo(-first.dx, 9);
              expect(other.dy, id + " mirror dy in phase " + phase).toBeCloseTo(first.dy, 9);
            } else {
              expect(other.dx, id + " in-step dx in phase " + phase).toBeCloseTo(first.dx, 9);
              expect(other.dy, id + " in-step dy in phase " + phase).toBeCloseTo(first.dy, 9);
            }
          }
        }
      }

      for (const line of contract.lines) {
        for (let phaseIndex = 0; phaseIndex < scenario.phases.length; phaseIndex++) {
          const phase = phaseIndex + 1;
          if (line.bendPhases.includes(phase)) continue;
          const values = line.ids.map(function (id) {
            const position = posAtPhase(scenario, id, phaseIndex);
            return line.axis === "y" ? position.y : position.x;
          });
          const drift = Math.max.apply(null, values) - Math.min.apply(null, values);
          expect(drift, line.ids.join("/") + " line drift in phase " + phase).toBeLessThanOrEqual(line.maxDrift + 1e-9);
        }
      }
    });

    it("pins decisive-stroke dominance and the re-stated floors for " + doctrine.name, () => {
      const scenario = doctrine.make();
      const strike = scenario.phases[contract.strikePhase - 1];
      const stroke = contract.strokeArrows.map(function (id) {
        const arrow = strike.arrows.find(function (entry) { return entry.id === id; });
        expect(arrow, id + " missing from the strike phase").toBeDefined();
        expect(arrow.style, id + " is not a charge arrow").toBe("charge");
        return arrow;
      });
      const longest = Math.max.apply(null, stroke.map(arrowLength));
      for (const arrow of strike.arrows) {
        expect(arrowLength(arrow), arrow.id + " outstrips the decisive stroke in the strike phase").toBeLessThanOrEqual(longest + 1e-9);
      }

      const sides = Object.fromEntries(scenario.units.map(function (unit) { return [unit.id, unit.side]; }));
      const friendlyFloor = Math.min(2, scenario.units.filter(function (unit) { return unit.side === "own"; }).length);
      let enemyMovements = 0;
      for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
        const phase = scenario.phases[phaseIndex];
        const ids = Object.keys(phase.units);
        const friendlyIds = ids.filter(function (id) { return sides[id] === "own"; });
        const enemyIds = ids.filter(function (id) { return sides[id] === "enemy"; });
        expect(friendlyIds.length, phase.name + " friendly floor").toBeGreaterThanOrEqual(friendlyFloor);
        expect(ids.length, phase.name + " no static phase").toBeGreaterThanOrEqual(1);
        enemyMovements += enemyIds.length;
        for (const arrow of phase.arrows) {
          if (arrow.style !== "enemy") continue;
          expect(arrowLength(arrow), arrow.id).toBeGreaterThanOrEqual(30);
        }
      }
      expect(enemyMovements, doctrine.name + " active enemy across the animation").toBeGreaterThanOrEqual(3);
    });
  }
});
