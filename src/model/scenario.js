import { easeInOut } from "./timeline.js";

export const W = 1020;
export const H = 540;
export const BATTLEFIELD_VERSION = 2;
export const LEGACY_BATTLEFIELD_VERSION = 1;
export const LEGACY_W = 680;
export const LEGACY_H = 360;
export const CURRENT_BATTLEFIELD = Object.freeze({
  version: BATTLEFIELD_VERSION,
  width: W,
  height: H,
});
export const LEGACY_BATTLEFIELD = Object.freeze({
  version: LEGACY_BATTLEFIELD_VERSION,
  width: LEGACY_W,
  height: LEGACY_H,
});

// Fixed flat palette: every color the renderer draws is one of these, so the
// GIF quantizer maps pixels exactly (nearest match at 5 bits per channel).
export const PALETTE = [
  [250, 249, 244],
  [236, 233, 224],
  [37, 99, 235],
  [30, 64, 175],
  [219, 234, 254],
  [220, 38, 38],
  [185, 28, 28],
  [254, 226, 226],
  [17, 24, 39],
  [255, 255, 255],
  [251, 191, 36],
  [156, 163, 175],
];

export const COL = {
  bg: "#faf9f4",
  grid: "#ece9e0",
  blue: "#2563eb",
  blueDark: "#1e40af",
  blueLight: "#dbeafe",
  red: "#dc2626",
  redDark: "#b91c1c",
  redLight: "#fee2e2",
  ink: "#111827",
  white: "#ffffff",
  amber: "#fbbf24",
  gray: "#9ca3af",
};

export const UNIT_TYPES = {
  infantry: { label: "Sword infantry", w: 64, h: 28 },
  spearmen: { label: "Spearmen", w: 64, h: 28 },
  archers: { label: "Archers", w: 56, h: 24 },
  cavalry: { label: "Cavalry", w: 56, h: 26 },
  general: { label: "General", w: 40, h: 40 },
};

export const ARROW_STYLES = {
  charge: { label: "Charge (solid)", color: COL.blueDark, dash: null, width: 3.5 },
  maneuver: { label: "Maneuver (dashed)", color: COL.blue, dash: [9, 7], width: 3 },
  enemy: { label: "Enemy move (red dashed)", color: COL.redDark, dash: [9, 7], width: 3 },
};

// Scenario geometry: sparse per-phase keyframes with inheritance. A unit
// without a keyframe in a phase inherits its previous position.

export function posAtPhase(sc, id, p) {
  for (let i = p; i >= 0; i--) {
    const kp = sc.phases[i].units[id];
    if (kp) return kp;
  }
  return { x: W / 2, y: H / 2 };
}

export function unitPos(sc, id, f) {
  const n = sc.phases.length;
  if (n === 1) return posAtPhase(sc, id, 0);
  const k = Math.min(n - 2, Math.floor(f));
  const u = Math.max(0, Math.min(1, f - k));
  const a = posAtPhase(sc, id, k);
  if (u <= 0) return a;
  const b = posAtPhase(sc, id, k + 1);
  const e = easeInOut(u);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
}

export function arrowGrowth(f, p) {
  if (p <= 0) return 1;
  const u = f - (p - 1);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return easeInOut(u);
}

export function arrowGeom(a, sc, f) {
  let x1 = a.x1;
  let y1 = a.y1;
  let x2 = a.x2;
  let y2 = a.y2;
  if (a.fromUnit) {
    const p = unitPos(sc, a.fromUnit, f);
    x1 = p.x;
    y1 = p.y;
  }
  if (a.toUnit) {
    const p = unitPos(sc, a.toUnit, f);
    x2 = p.x;
    y2 = p.y;
  }
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const bend = (a.bend || 0) * 0.42 * len;
  const cx = (x1 + x2) / 2 + (dy / len) * bend;
  const cy = (y1 + y2) / 2 - (dx / len) * bend;
  return { x1: x1, y1: y1, x2: x2, y2: y2, cx: cx, cy: cy };
}
