import { describe, it, expect } from "vitest";
import { W, H, UNIT_TYPES, unitPos, posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./presets.js";

const PRESETS = [
  ["hammer", makeHammerAnvil],
  ["double", makeDoubleEnvelopment],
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

  describe("hammer and anvil doctrine geometry", () => {
    const sc = makeHammerAnvil();
    const pi8Pos = posAtPhase(sc, "pi8", 4);
    const pi8T = UNIT_TYPES.infantry;
    const rearEdge = pi8Pos.y - pi8T.h / 2;

    it("fixes the Persian front rank with the phalanx at a frontal gap of eight", () => {
      for (const [ownId, enemyId] of [["ph1", "pi1"], ["ph2", "pi2"], ["ph3", "pi3"], ["hyp2", "pi4"]]) {
        const own = posAtPhase(sc, ownId, 4);
        const enemy = posAtPhase(sc, enemyId, 4);
        expect(own.x).toBe(enemy.x);
        expect(own.y - enemy.y).toBe(36);
      }
    });

    it("wheels the Companions behind the Persian second rank and charges into its rear", () => {
      const wheel = posAtPhase(sc, "comp", 3);
      expect(wheel.y).toBeLessThan(rearEdge - 40);
      const end = posAtPhase(sc, "comp", 4);
      expect(end.x).toBe(pi8Pos.x);
      expect(end.y).toBeLessThan(rearEdge);
      expect(rearEdge - (end.y + 13)).toBe(10);
    });

    it("starts the wedge charge arrow above the second rank and points it down into the rear", () => {
      const charge = sc.phases[4].arrows.find((a) => a.id === "hammer-4-comp");
      expect(charge.y1).toBeLessThan(rearEdge);
      expect(charge.y2).toBeGreaterThan(charge.y1);
      expect(charge.label).toBe("4");
    });
  });
});
