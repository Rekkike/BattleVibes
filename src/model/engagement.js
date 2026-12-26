import { unitPos } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";

export const ENGAGED_GAP = 13;
export const ENGAGED_DISC_RADIUS = 6;
export const ENGAGED_SWORD_HALF = 3.5;

function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(value, hi));
}

export function engagedPairs(scenario, f) {
  const boxes = scenario.units.map(function (unit) {
    const p = unitPos(scenario, unit.id, f);
    const t = unitTypeFor(unit.type);
    return {
      unit: unit,
      x: p.x,
      y: p.y,
      x0: p.x - t.w / 2,
      x1: p.x + t.w / 2,
      y0: p.y - t.h / 2,
      y1: p.y + t.h / 2,
    };
  });
  const pairs = [];
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      if (a.unit.side === b.unit.side) continue;
      const xGap = Math.max(0, Math.abs(a.x - b.x) - (a.x1 - a.x0 + (b.x1 - b.x0)) / 2);
      const yGap = Math.max(0, Math.abs(a.y - b.y) - (a.y1 - a.y0 + (b.y1 - b.y0)) / 2);
      if (Math.hypot(xGap, yGap) > ENGAGED_GAP) continue;
      pairs.push({
        own: a.unit.side === "own" ? a.unit.id : b.unit.id,
        enemy: a.unit.side === "own" ? b.unit.id : a.unit.id,
        x: (clamp(a.x, b.x0, b.x1) + clamp(b.x, a.x0, a.x1)) / 2,
        y: (clamp(a.y, b.y0, b.y1) + clamp(b.y, a.y0, a.y1)) / 2,
      });
    }
  }
  return pairs;
}
