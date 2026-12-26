import { describe, it, expect } from "vitest";
import { W, H, UNIT_TYPES, unitPos, posAtPhase } from "./scenario.js";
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
            const t = UNIT_TYPES[u.type];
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
            const t = UNIT_TYPES[u.type];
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
    const riPos = posAtPhase(sc, "ri", 4);
    const riT = UNIT_TYPES.infantry;
    const rearEdge = riPos.y - riT.h / 2;

    it("maneuvers the single hammer behind the enemy infantry line", () => {
      const clOut = posAtPhase(sc, "cl", 3);
      expect(clOut.y < riPos.y - 40).toBe(true);
    });

    it("charges the single hammer into the enemy rear", () => {
      const clOut = posAtPhase(sc, "cl", 3);
      const clEnd = posAtPhase(sc, "cl", 4);
      expect(clEnd.y > clOut.y).toBe(true);
      expect(clEnd).toEqual({ x: 510, y: 260 });
      expect(clEnd.y).toBeLessThan(rearEdge);
      expect(Math.abs(clEnd.y - rearEdge)).toBeLessThanOrEqual(30);
      expect(clEnd.x).toBeLessThan(riPos.x);
    });

    it("starts the charge arrow behind the enemy and points it into the rear", () => {
      const charge = sc.phases[4].arrows.find((a) => a.id === "hammer-4-cl");
      expect(charge.y1).toBeLessThan(rearEdge);
      expect(charge.y2).toBeGreaterThan(charge.y1);
    });
  });
});
