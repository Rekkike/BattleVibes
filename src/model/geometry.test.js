import { describe, it, expect } from "vitest";
import { W, H, UNIT_TYPES, unitPos, posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvil, makeHammerAnvilMinimal, makeBlank } from "./presets.js";
import { DOCTRINES } from "../doctrines/registry.js";

const PRESETS = [
  ...DOCTRINES.flatMap(function (entry) {
    return entry.versions.map(function (version) { return [version.id, version.make]; });
  }),
  ["blank", makeBlank],
];

function sampleFrames(n) {
  const samples = [];
  for (let f = 0; f <= n - 1; f += (n - 1) / 44 || 1) samples.push(f);
  samples.push(n - 1);
  return samples;
}

describe("preset layout geometry", () => {
  for (const [label, make] of PRESETS) {
    describe(label, () => {
      const sc = make();
      const samples = sampleFrames(sc.phases.length);

      it("has no interpolated unit overlap at any sampled frame", () => {
        for (const f of samples) {
          const boxes = sc.units.map((u) => {
            const t = unitTypeFor(u.type);
            const p = unitPos(sc, u.id, f);
            return { name: u.name, x0: p.x - t.w / 2, x1: p.x + t.w / 2, y0: p.y - t.h / 2, y1: p.y + t.h / 2 };
          });
          for (let i = 0; i < boxes.length; i++) {
            for (let j = i + 1; j < boxes.length; j++) {
              const a = boxes[i];
              const b = boxes[j];
              // allow 1px adjacency, flag real overlaps
              const overlap = a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1;
              expect(overlap, `${a.name} vs ${b.name} at f=${f.toFixed(2)}`).toBe(false);
            }
          }
        }
      });

      it("keeps all units in bounds, including their labels", () => {
        for (const f of samples) {
          for (const u of sc.units) {
            const t = unitTypeFor(u.type);
            const p = unitPos(sc, u.id, f);
            const x0 = p.x - t.w / 2;
            const x1 = p.x + t.w / 2;
            const y0 = p.y - t.h / 2;
            const y1 = p.y + t.h / 2;
            expect(
              x0 >= 0 && x1 <= W && y0 >= 0 && y1 + 12 <= H,
              `${u.name} at f=${f.toFixed(2)} box=${[x0, y0, x1, y1].map(Math.round).join(",")}`
            ).toBe(true);
          }
        }
      });

      it("keeps arrow endpoints near the canvas", () => {
        for (const p of sc.phases) {
          for (const a of p.arrows) {
            for (const [x, y] of [[a.x1, a.y1], [a.x2, a.y2]]) {
              expect(x >= -20 && x <= W + 20 && y >= -20 && y <= H + 20, a.id).toBe(true);
            }
          }
        }
      });
    });
  }

  describe("hammer and anvil anchor doctrine geometry", () => {
    const sc = makeHammerAnvil();

    it("pins the Persian front rank against the phalanx at a frontal gap of eight", () => {
      for (const [ownId, enemyId] of [["hyp1", "pi1"], ["ph1", "pi2"], ["ph2", "pi3"], ["ph3", "pi4"]]) {
        const own = posAtPhase(sc, ownId, 2);
        const enemy = posAtPhase(sc, enemyId, 2);
        expect(own.x).toBe(enemy.x);
        expect(own.y - enemy.y).toBe(36);
      }
    });

    it("lands the wedge in rear contact with the Persian center at a gap of eight", () => {
      const comp = posAtPhase(sc, "comp", 4);
      const pi7 = posAtPhase(sc, "pi7", 4);
      const alex = posAtPhase(sc, "alex", 4);
      const pi8 = posAtPhase(sc, "pi8", 4);
      expect(comp.x).toBe(pi7.x + 1);
      expect(comp.y).toBe(pi7.y - 35);
      expect(alex.x).toBe(pi8.x);
      expect(alex.y).toBe(pi8.y - 42);
    });

    it("keeps the wedge outside the enemy formation before the stroke lands", () => {
      for (const phaseIndex of [0, 1, 2, 3]) {
        for (const id of ["comp", "alex"]) {
          const p = posAtPhase(sc, id, phaseIndex);
          const insideFormation = p.x >= 238 && p.x <= 650 && p.y >= 40 && p.y <= 320;
          expect(insideFormation, id + " inside the enemy formation in phase " + (phaseIndex + 1)).toBe(false);
        }
      }
    });

    it("shows the recorded victory: the center broken, Darius fled, the wedge in pursuit", () => {
      const finalPhase = sc.phases.length - 1;
      expect(posAtPhase(sc, "darius", finalPhase)).toEqual({ x: 510, y: 30 });
      expect(posAtPhase(sc, "pi7", finalPhase).y).toBeLessThan(posAtPhase(sc, "pi7", 4).y);
      expect(posAtPhase(sc, "comp", finalPhase)).toEqual({ x: 511, y: 85 });
      expect(posAtPhase(sc, "ph1", finalPhase)).toEqual({ x: 430, y: 334 });
    });
  });

  describe("hammer and anvil minimal doctrine geometry", () => {
    const sc = makeHammerAnvilMinimal();

    it("pins the enemy frontally against the anvil at a gap of eight", () => {
      const anvil = posAtPhase(sc, "anvil", 2);
      const foe = posAtPhase(sc, "foe", 2);
      expect(anvil.x).toBe(foe.x);
      expect(anvil.y - foe.y).toBe(36);
    });

    it("lands the hammer straight in from the back at a rear gap of eight", () => {
      const hammer = posAtPhase(sc, "hammer", 4);
      const foe = posAtPhase(sc, "foe", 4);
      expect(hammer.x).toBe(foe.x);
      expect(foe.y - hammer.y).toBe(35);
      const charge = sc.phases[4].arrows.find((a) => a.id === "minimal-4-hammer");
      expect(charge.x1).toBe(charge.x2);
      expect(charge.y2).toBeGreaterThan(charge.y1);
      expect(charge.style).toBe("charge");
    });

    it("shows the recorded victory: the enemy broken and fled with the hammer in pursuit", () => {
      const finalPhase = sc.phases.length - 1;
      const foe = posAtPhase(sc, "foe", finalPhase);
      const hammer = posAtPhase(sc, "hammer", finalPhase);
      expect(foe).toEqual({ x: 250, y: 90 });
      expect(hammer).toEqual({ x: 250, y: 55 });
      expect(posAtPhase(sc, "anvil", finalPhase)).toEqual({ x: 510, y: 370 });
    });
  });
});
