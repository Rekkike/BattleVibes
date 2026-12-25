
import React, { useState, useRef, useEffect } from "react";

const W = 680;
const H = 360;

// Fixed flat palette: every color the renderer draws is one of these, so the
// GIF quantizer maps pixels exactly (nearest match at 5 bits per channel).
const PALETTE = [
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

const COL = {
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

const UNIT_TYPES = {
  infantry: { label: "Sword infantry", w: 64, h: 28 },
  spearmen: { label: "Spearmen", w: 64, h: 28 },
  archers: { label: "Archers", w: 56, h: 24 },
  cavalry: { label: "Cavalry", w: 56, h: 26 },
  general: { label: "General", w: 40, h: 40 },
};

const ARROW_STYLES = {
  charge: { label: "Charge (solid)", color: COL.blueDark, dash: null, width: 3.5 },
  maneuver: { label: "Maneuver (dashed)", color: COL.blue, dash: [9, 7], width: 3 },
  enemy: { label: "Enemy move (red dashed)", color: COL.redDark, dash: [9, 7], width: 3 },
};

// ---------------------------------------------------------------------------
// GIF89a encoder (validated against the GIF89a spec worked example and byte
// exact roundtrips). Pure in-browser JavaScript, no dependencies.
// ---------------------------------------------------------------------------

function lzwEncode(minCodeSize, pixels) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const bytes = [];
  let bitBuf = 0;
  let bitCnt = 0;
  let codeSize = minCodeSize + 1;
  let maxcode = (1 << codeSize) - 1;

  function emit(code) {
    bitBuf |= code << bitCnt;
    bitCnt += codeSize;
    while (bitCnt >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCnt -= 8;
    }
    // spec: a width bump applies from the NEXT emission
    if (nextFree > maxcode && codeSize < 12) {
      codeSize++;
      maxcode = (1 << codeSize) - 1;
    }
  }

  let dict = new Map(); // key: prefixCode * 4096 + k -> code
  let nextFree = eoiCode + 1;

  function resetDict() {
    dict = new Map();
    nextFree = eoiCode + 1;
    codeSize = minCodeSize + 1;
    maxcode = (1 << codeSize) - 1;
  }

  resetDict();
  emit(clearCode);
  let prefixCode = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const k = pixels[i];
    const key = prefixCode * 4096 + k;
    const found = dict.get(key);
    if (found !== undefined) {
      prefixCode = found;
    } else {
      emit(prefixCode);
      if (nextFree < 4096) {
        dict.set(key, nextFree);
        nextFree++;
      } else {
        emit(clearCode);
        resetDict();
      }
      prefixCode = k;
    }
  }
  emit(prefixCode);
  emit(eoiCode);
  if (bitCnt > 0) bytes.push(bitBuf & 0xff);

  const out = [];
  for (let i = 0; i < bytes.length; i += 255) {
    const n = Math.min(255, bytes.length - i);
    out.push(n);
    for (let j = 0; j < n; j++) out.push(bytes[i + j]);
  }
  out.push(0);
  return out;
}

function encodeGifFrames(opts) {
  const palette = opts.palette;
  const width = opts.width;
  const height = opts.height;
  const delaysMs = opts.delaysMs;
  const frameIndices = opts.frameIndices;
  const loop = opts.loop === undefined ? 0 : opts.loop;
  const n = palette.length;
  const tableSize = Math.max(2, Math.pow(2, Math.ceil(Math.log2(n))));
  const sizeBits = Math.log2(tableSize) - 1;
  const out = [];
  const push = function () {
    for (let i = 0; i < arguments.length; i++) out.push(arguments[i]);
  };
  const w16 = function (v) {
    push(v & 0xff, (v >> 8) & 0xff);
  };

  for (let i = 0; i < 6; i++) push("GIF89a".charCodeAt(i));
  w16(width);
  w16(height);
  push(0x80 | (sizeBits & 7));
  push(0);
  push(0);
  for (let i = 0; i < n; i++) push(palette[i][0], palette[i][1], palette[i][2]);
  for (let i = n; i < tableSize; i++) push(0, 0, 0);

  push(0x21, 0xff, 0x0b);
  for (let i = 0; i < 11; i++) push("NETSCAPE2.0".charCodeAt(i));
  push(0x03, 0x01);
  w16(loop);
  push(0x00);

  const minCodeSize = Math.max(2, Math.round(Math.log2(tableSize)));
  for (let f = 0; f < frameIndices.length; f++) {
    const delayCs = Math.max(2, Math.round((delaysMs[f] || 100) / 10));
    push(0x21, 0xf9, 0x04, 0x04); // GCE, disposal 1
    w16(delayCs);
    push(0x00); // transparent color index (flag not set)
    push(0x00); // block terminator
    push(0x2c);
    w16(0);
    w16(0);
    w16(width);
    w16(height);
    push(0x00);
    push(minCodeSize);
    const sub = lzwEncode(minCodeSize, frameIndices[f]);
    for (let i = 0; i < sub.length; i++) push(sub[i]);
  }
  push(0x3b);
  return new Uint8Array(out);
}

function buildNearestLut(palette) {
  const lut = new Int16Array(32768);
  const seeded = new Uint8Array(32768);
  // Seed every palette color's own 5-bit bucket exactly, so flat colors can
  // never drift to a neighbor (e.g. white drifting to the background).
  for (let i = 0; i < palette.length; i++) {
    const key = ((palette[i][0] >> 3) << 10) | ((palette[i][1] >> 3) << 5) | (palette[i][2] >> 3);
    lut[key] = i;
    seeded[key] = 1;
  }
  // All other buckets map to the nearest palette color, measured from the
  // bucket center rather than its low edge.
  for (let q = 0; q < 32768; q++) {
    if (seeded[q]) continue;
    const r = ((q >> 10) & 31) * 8 + 4;
    const g = ((q >> 5) & 31) * 8 + 4;
    const b = (q & 31) * 8 + 4;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const dr = r - palette[i][0];
      const dg = g - palette[i][1];
      const db = b - palette[i][2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    lut[q] = best;
  }
  return lut;
}

function rgbaToIndices(rgba, lut) {
  const n = rgba.length / 4;
  const idx = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    idx[i] = lut[((rgba[j] >> 3) << 10) | ((rgba[j + 1] >> 3) << 5) | (rgba[j + 2] >> 3)];
  }
  return idx;
}

// ---------------------------------------------------------------------------
// Timeline model: hold H seconds on each phase, move T seconds between them.
// f is a continuous phase coordinate in [0, phases-1].
// ---------------------------------------------------------------------------

function easeInOut(u) {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

function mapTtoF(t, n, holdS, moveS) {
  let rem = t;
  for (let p = 0; p < n; p++) {
    if (p > 0) {
      if (rem < moveS) {
        return p - 1 + Math.max(0, Math.min(1, rem / moveS));
      }
      rem -= moveS;
    }
    if (rem < holdS) return p;
    rem -= holdS;
  }
  return n - 1;
}

function fToT(f, n, holdS, moveS) {
  const k = Math.min(n - 2, Math.floor(f));
  const u = Math.max(0, Math.min(1, f - k));
  return k * (holdS + moveS) + holdS + u * moveS;
}

function buildFrameList(n, holdS, moveS, fps) {
  const out = [];
  const Hf = Math.max(1, Math.round(holdS * fps));
  const Tf = Math.max(1, Math.round(moveS * fps));
  for (let p = 0; p < n; p++) {
    if (p > 0) {
      for (let j = 1; j <= Tf; j++) out.push(p - 1 + j / Tf);
    }
    for (let j = 0; j < Hf; j++) out.push(p);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Scenario geometry and drawing
// ---------------------------------------------------------------------------

function posAtPhase(sc, id, p) {
  for (let i = p; i >= 0; i--) {
    const kp = sc.phases[i].units[id];
    if (kp) return kp;
  }
  return { x: W / 2, y: H / 2 };
}

function unitPos(sc, id, f) {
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

function arrowGrowth(f, p) {
  if (p <= 0) return 1;
  const u = f - (p - 1);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return easeInOut(u);
}

function arrowGeom(a, sc, f) {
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

function drawArrow(ctx, geo, style, growth, label) {
  const st = ARROW_STYLES[style] || ARROW_STYLES.maneuver;
  const N = 28;
  const pts = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const mt = 1 - t;
    pts.push({
      x: mt * mt * geo.x1 + 2 * mt * t * geo.cx + t * t * geo.x2,
      y: mt * mt * geo.y1 + 2 * mt * t * geo.cy + t * t * geo.y2,
    });
  }
  const cum = [0];
  let L = 0;
  for (let i = 1; i <= N; i++) {
    const dx = pts[i].x - pts[i - 1].x;
    const dy = pts[i].y - pts[i - 1].y;
    L += Math.sqrt(dx * dx + dy * dy);
    cum.push(L);
  }
  if (L < 2) return;
  const target = L * Math.max(0, Math.min(1, growth));
  ctx.save();
  ctx.strokeStyle = st.color;
  ctx.fillStyle = st.color;
  ctx.lineWidth = st.width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (st.dash) ctx.setLineDash(st.dash);
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  let tipX = pts[0].x;
  let tipY = pts[0].y;
  let ang = 0;
  for (let i = 1; i <= N; i++) {
    const segAng = Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x);
    if (cum[i] <= target) {
      ctx.lineTo(pts[i].x, pts[i].y);
      tipX = pts[i].x;
      tipY = pts[i].y;
      ang = segAng;
    } else {
      const r = (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      const px = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * r;
      const py = pts[i - 1].y + (pts[i].y - pts[i - 1].y) * r;
      ctx.lineTo(px, py);
      tipX = px;
      tipY = py;
      ang = segAng;
      break;
    }
  }
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.translate(tipX, tipY);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-11, -5.5);
  ctx.lineTo(-11, 5.5);
  ctx.closePath();
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (label) {
    const bx = 0.25 * geo.x1 + 0.5 * geo.cx + 0.25 * geo.x2;
    const by = 0.25 * geo.y1 + 0.5 * geo.cy + 0.25 * geo.y2;
    ctx.beginPath();
    ctx.arc(bx, by, 8, 0, Math.PI * 2);
    ctx.fillStyle = COL.amber;
    ctx.fill();
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = COL.white;
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(label), bx, by + 0.5);
  }
  ctx.restore();
}

function drawStar(ctx, cx, cy, R, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let t = 0; t < 10; t++) {
    const a = -Math.PI / 2 + (t * Math.PI) / 5;
    const r = t % 2 === 0 ? R : R * 0.42;
    const px = cx + r * Math.cos(a);
    const py = cy + r * Math.sin(a);
    if (t === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawUnit(ctx, u, x, y) {
  const t = UNIT_TYPES[u.type] || UNIT_TYPES.infantry;
  const w = t.w;
  const h = t.h;
  const own = u.side === "own";
  const fill = own ? COL.blue : COL.red;
  const dark = own ? COL.blueDark : COL.redDark;
  const light = own ? COL.blueLight : COL.redLight;
  const x0 = x - w / 2;
  const y0 = y - h / 2;
  ctx.fillStyle = fill;
  ctx.fillRect(x0, y0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0, y0, w, h);
  ctx.clip();
  ctx.strokeStyle = light;
  ctx.fillStyle = light;
  ctx.lineWidth = 2;
  if (u.type === "spearmen") {
    ctx.beginPath();
    for (let i = -h; i < w + h; i += 9) {
      ctx.moveTo(x0 + i, y0 + h);
      ctx.lineTo(x0 + i + h, y0);
    }
    ctx.stroke();
  } else if (u.type === "archers") {
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(x - 16 + c * 16, y - 5 + r * 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (u.type === "cavalry") {
    const dir = own ? -1 : 1;
    ctx.beginPath();
    for (let c = 0; c < 3; c++) {
      const cx = x - 16 + c * 16;
      ctx.moveTo(cx - 5, y - dir * 6);
      ctx.lineTo(cx + 5, y);
      ctx.lineTo(cx - 5, y + dir * 6);
    }
    ctx.stroke();
  } else if (u.type === "general") {
    drawStar(ctx, x, y, 11, light);
  }
  ctx.restore();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  ctx.fillStyle = COL.ink;
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText(u.name, x, y + h / 2 + 3);
}

function drawScene(ctx, sc, f, opts) {
  opts = opts || {};
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = COL.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = COL.grid;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 40; x < W; x += 40) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = 40; y < H; y += 40) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COL.ink;
  ctx.font = "bold 14px sans-serif";
  if (sc.title) ctx.fillText(sc.title, W / 2, 18);
  const n = sc.phases.length;
  const dp = Math.max(0, Math.min(n - 1, Math.round(f)));
  const ph = sc.phases[dp];
  ctx.textAlign = "left";
  ctx.font = "12px sans-serif";
  ctx.fillStyle = COL.ink;
  ctx.fillText("Phase " + (dp + 1) + (ph && ph.name ? " \u00b7 " + ph.name : ""), 12, 40);
  for (let p = 0; p < n; p++) {
    const g = arrowGrowth(f, p);
    if (g <= 0) continue;
    const arrows = sc.phases[p].arrows || [];
    for (let i = 0; i < arrows.length; i++) {
      const geo = arrowGeom(arrows[i], sc, f);
      drawArrow(ctx, geo, arrows[i].style, g, arrows[i].label);
    }
  }
  for (let i = 0; i < sc.units.length; i++) {
    const u = sc.units[i];
    const p = unitPos(sc, u.id, f);
    drawUnit(ctx, u, p.x, p.y);
  }
  if (opts.editor) {
    const cp = Math.max(0, Math.min(n - 1, opts.curPhase || 0));
    for (let i = 0; i < sc.units.length; i++) {
      const u = sc.units[i];
      const kp = sc.phases[cp].units[u.id];
      if (kp) {
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = COL.ink;
        ctx.fill();
      }
    }
    if (opts.selectedId) {
      for (let i = 0; i < sc.units.length; i++) {
        if (sc.units[i].id === opts.selectedId) {
          const u = sc.units[i];
          const t = UNIT_TYPES[u.type] || UNIT_TYPES.infantry;
          const p = unitPos(sc, u.id, f);
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = COL.ink;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(p.x - t.w / 2 - 4, p.y - t.h / 2 - 4, t.w + 8, t.h + 8);
          ctx.restore();
        }
      }
    }
    if (opts.preview) {
      const pr = opts.preview;
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pr.x1, pr.y1);
      ctx.lineTo(pr.x2, pr.y2);
      ctx.stroke();
      const ang = Math.atan2(pr.y2 - pr.y1, pr.x2 - pr.x1);
      ctx.setLineDash([]);
      ctx.translate(pr.x2, pr.y2);
      ctx.rotate(ang);
      ctx.fillStyle = COL.ink;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-10, -5);
      ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
}

// ---------------------------------------------------------------------------
// Presets
// ---------------------------------------------------------------------------

function makeHammerAnvil() {
  return {
    title: "Hammer and Anvil",
    units: [
      { id: "bi", name: "Infantry", type: "infantry", side: "own" },
      { id: "ba", name: "Archers", type: "archers", side: "own" },
      { id: "bg", name: "General", type: "general", side: "own" },
      { id: "cl", name: "Left Cav", type: "cavalry", side: "own" },
      { id: "cr", name: "Right Cav", type: "cavalry", side: "own" },
      { id: "ri", name: "Enemy Inf", type: "infantry", side: "enemy" },
      { id: "ra", name: "Enemy Arch", type: "archers", side: "enemy" },
      { id: "rg", name: "Enemy Gen", type: "general", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          bi: { x: 340, y: 235 },
          ba: { x: 340, y: 315 },
          bg: { x: 270, y: 318 },
          cl: { x: 90, y: 280 },
          cr: { x: 590, y: 280 },
          ri: { x: 340, y: 130 },
          ra: { x: 340, y: 60 },
          rg: { x: 280, y: 35 },
        },
        arrows: [],
      },
      {
        name: "Engage",
        units: { bi: { x: 340, y: 185 }, ba: { x: 340, y: 255 }, bg: { x: 280, y: 285 } },
        arrows: [
          { id: "a1", x1: 340, y1: 235, x2: 340, y2: 185, style: "charge", bend: 0, label: "", fromUnit: null, toUnit: null },
          { id: "a2", x1: 340, y1: 315, x2: 340, y2: 255, style: "maneuver", bend: 0, label: "", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Outflank",
        units: { cl: { x: 60, y: 50 }, cr: { x: 620, y: 50 } },
        arrows: [
          { id: "a3", x1: 90, y1: 280, x2: 60, y2: 50, style: "maneuver", bend: 0.8, label: "1", fromUnit: null, toUnit: null },
          { id: "a4", x1: 590, y1: 280, x2: 620, y2: 50, style: "maneuver", bend: -0.8, label: "1", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Rear charge",
        units: { cl: { x: 300, y: 98 }, cr: { x: 380, y: 98 } },
        arrows: [
          { id: "a5", x1: 60, y1: 50, x2: 300, y2: 98, style: "charge", bend: 0.25, label: "2", fromUnit: null, toUnit: null },
          { id: "a6", x1: 620, y1: 50, x2: 380, y2: 98, style: "charge", bend: -0.25, label: "2", fromUnit: null, toUnit: null },
          { id: "a7", x1: 340, y1: 171, x2: 340, y2: 152, style: "charge", bend: 0, label: "", fromUnit: null, toUnit: null },
        ],
      },
    ],
  };
}

function makeDoubleEnvelopment() {
  return {
    title: "Double Envelopment",
    units: [
      { id: "c", name: "Center", type: "spearmen", side: "own" },
      { id: "lw", name: "Left Wing", type: "infantry", side: "own" },
      { id: "rw", name: "Right Wing", type: "infantry", side: "own" },
      { id: "lc", name: "Left Cav", type: "cavalry", side: "own" },
      { id: "rc", name: "Right Cav", type: "cavalry", side: "own" },
      { id: "el", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "ec", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "er", name: "Enemy Right", type: "infantry", side: "enemy" },
      { id: "ea", name: "Enemy Arch", type: "archers", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          c: { x: 340, y: 270 },
          lw: { x: 150, y: 300 },
          rw: { x: 530, y: 300 },
          lc: { x: 70, y: 330 },
          rc: { x: 610, y: 330 },
          el: { x: 250, y: 150 },
          ec: { x: 340, y: 150 },
          er: { x: 430, y: 150 },
          ea: { x: 340, y: 75 },
        },
        arrows: [],
      },
      {
        name: "Wings swing",
        units: { lw: { x: 100, y: 180 }, rw: { x: 580, y: 180 }, lc: { x: 40, y: 150 }, rc: { x: 640, y: 150 } },
        arrows: [
          { id: "d1", x1: 150, y1: 300, x2: 100, y2: 180, style: "maneuver", bend: 0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d2", x1: 530, y1: 300, x2: 580, y2: 180, style: "maneuver", bend: -0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d3", x1: 70, y1: 330, x2: 40, y2: 150, style: "maneuver", bend: 0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d4", x1: 610, y1: 330, x2: 640, y2: 150, style: "maneuver", bend: -0.5, label: "1", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Pincer",
        units: { lw: { x: 255, y: 185 }, rw: { x: 425, y: 185 }, lc: { x: 250, y: 60 }, rc: { x: 430, y: 60 } },
        arrows: [
          { id: "d5", x1: 100, y1: 180, x2: 255, y2: 185, style: "charge", bend: 0.15, label: "2", fromUnit: null, toUnit: null },
          { id: "d6", x1: 580, y1: 180, x2: 425, y2: 185, style: "charge", bend: -0.15, label: "2", fromUnit: null, toUnit: null },
          { id: "d7", x1: 40, y1: 150, x2: 250, y2: 60, style: "charge", bend: 0.2, label: "2", fromUnit: null, toUnit: null },
          { id: "d8", x1: 640, y1: 150, x2: 430, y2: 60, style: "charge", bend: -0.2, label: "2", fromUnit: null, toUnit: null },
        ],
      },
    ],
  };
}

function makeBlank() {
  return {
    title: "Untitled Tactic",
    units: [
      { id: "b1", name: "Your Unit", type: "infantry", side: "own" },
      { id: "r1", name: "Enemy", type: "infantry", side: "enemy" },
    ],
    phases: [
      { name: "Phase 1", units: { b1: { x: 340, y: 270 }, r1: { x: 340, y: 120 } }, arrows: [] },
    ],
  };
}

// ---------------------------------------------------------------------------
// Legend swatches
// ---------------------------------------------------------------------------

function Swatch(props) {
  const own = props.side === "own";
  const fill = own ? "#2563eb" : "#dc2626";
  const dark = own ? "#1e40af" : "#b91c1c";
  const light = own ? "#dbeafe" : "#fee2e2";
  let extra = null;
  if (props.type === "spearmen") {
    extra = [0, 1, 2, 3, 4].map(function (i) {
      return React.createElement("line", {
        key: i,
        x1: i * 10 - 8,
        y1: 16,
        x2: i * 10 + 8,
        y2: 0,
        stroke: light,
        strokeWidth: 2,
      });
    });
  } else if (props.type === "archers") {
    const dots = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        dots.push(React.createElement("circle", { key: "d" + r + c, cx: 8 + c * 8, cy: 5 + r * 6, r: 1.6, fill: light }));
      }
    }
    extra = dots;
  } else if (props.type === "cavalry") {
    extra = [0, 1].map(function (i) {
      const cx = 9 + i * 11;
      return React.createElement("path", {
        key: i,
        d: "M " + (cx - 4) + " 4 L " + (cx + 4) + " 8 L " + (cx - 4) + " 12",
        stroke: light,
        strokeWidth: 2,
        fill: "none",
      });
    });
  } else if (props.type === "general") {
    extra = React.createElement("polygon", {
      points: "15,2 16.4,6.1 20.7,6.2 17.3,8.7 18.5,12.9 15,10.4 11.5,12.9 12.7,8.7 9.3,6.2 13.6,6.1",
      fill: light,
    });
  }
  return React.createElement(
    "svg",
    { width: 30, height: 16, viewBox: "0 0 30 16", className: "shrink-0 rounded-sm" },
    React.createElement("rect", { x: 0.5, y: 0.5, width: 29, height: 15, fill: fill, stroke: dark, strokeWidth: 1 }),
    extra
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

const btn = "px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition";
const btnPrimary = "px-3 py-1.5 text-xs font-semibold rounded-md bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition";
const card = "bg-white rounded-2xl shadow-sm border border-slate-200 p-3";
const inputCls = "px-2 py-1 text-xs border border-slate-300 rounded-md bg-white";

export default function App() {
  const [scenario, setScenario] = useState(makeHammerAnvil);
  const [preset, setPreset] = useState("hammer");
  const [curPhase, setCurPhase] = useState(0);
  const [selected, setSelected] = useState(null);
  const [tool, setTool] = useState("select");
  const [arrowStyle, setArrowStyle] = useState("maneuver");
  const [playing, setPlaying] = useState(false);
  const [f, setF] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [loopOn, setLoopOn] = useState(true);
  const [holdS, setHoldS] = useState(0.8);
  const [moveS, setMoveS] = useState(1.2);
  const [fps, setFps] = useState(12);
  const [gif, setGif] = useState(null);
  const [arrowDrag, setArrowDrag] = useState(null);
  const [newUnit, setNewUnit] = useState({ name: "", type: "infantry", side: "own" });

  const canvasRef = useRef(null);
  const dragRef = useRef(null);
  const tRef = useRef(0);
  const fileRef = useRef(null);
  const idRef = useRef(1);

  const nPh = scenario.phases.length;

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    drawScene(ctx, scenario, f, {
      editor: !playing,
      selectedId: selected,
      preview: arrowDrag,
      curPhase: curPhase,
    });
  }, [scenario, f, playing, selected, arrowDrag, curPhase]);

  useEffect(() => {
    if (!playing) return;
    const total = nPh * holdS + (nPh - 1) * moveS;
    let raf = 0;
    let last = performance.now();
    const tick = function (now) {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      let t = tRef.current + dt * speed;
      if (t >= total) {
        if (loopOn) {
          t = t % total;
        } else {
          tRef.current = total;
          setF(nPh - 1);
          setPlaying(false);
          return;
        }
      }
      tRef.current = t;
      setF(mapTtoF(t, nPh, holdS, moveS));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return function () {
      cancelAnimationFrame(raf);
    };
  }, [playing, nPh, holdS, moveS, speed, loopOn]);

  const toCanvas = function (e) {
    const cv = canvasRef.current;
    const r = cv.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height),
    };
  };

  const hitUnit = function (x, y) {
    for (let i = scenario.units.length - 1; i >= 0; i--) {
      const u = scenario.units[i];
      const t = UNIT_TYPES[u.type] || UNIT_TYPES.infantry;
      const p = unitPos(scenario, u.id, f);
      if (Math.abs(x - p.x) <= t.w / 2 + 4 && Math.abs(y - p.y) <= t.h / 2 + 4) return u;
    }
    return null;
  };

  const setUnitPos = function (unitId, phaseIdx, x, y) {
    const cx = Math.max(28, Math.min(W - 28, Math.round(x)));
    const cy = Math.max(26, Math.min(H - 26, Math.round(y)));
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== phaseIdx) return p;
          return { ...p, units: { ...p.units, [unitId]: { x: cx, y: cy } } };
        }),
      };
    });
  };

  const onPointerDown = function (e) {
    const pos = toCanvas(e);
    setPlaying(false);
    if (tool === "arrow") {
      setArrowDrag({ x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y });
      return;
    }
    const u = hitUnit(pos.x, pos.y);
    if (u) {
      const p = unitPos(scenario, u.id, f);
      setSelected(u.id);
      dragRef.current = { id: u.id, dx: pos.x - p.x, dy: pos.y - p.y };
    } else {
      setSelected(null);
    }
  };

  const onPointerMove = function (e) {
    if (arrowDrag) {
      const pos = toCanvas(e);
      setArrowDrag({ x1: arrowDrag.x1, y1: arrowDrag.y1, x2: pos.x, y2: pos.y });
      return;
    }
    if (dragRef.current) {
      const pos = toCanvas(e);
      setUnitPos(dragRef.current.id, curPhase, pos.x - dragRef.current.dx, pos.y - dragRef.current.dy);
    }
  };

  const onPointerUp = function (e) {
    if (arrowDrag) {
      const dx = arrowDrag.x2 - arrowDrag.x1;
      const dy = arrowDrag.y2 - arrowDrag.y1;
      if (dx * dx + dy * dy > 64) {
        const id = "xa" + idRef.current++;
        setScenario(function (prev) {
          return {
            ...prev,
            phases: prev.phases.map(function (p, i) {
              if (i !== curPhase) return p;
              return {
                ...p,
                arrows: [
                  ...p.arrows,
                  {
                    id: id,
                    x1: Math.round(arrowDrag.x1),
                    y1: Math.round(arrowDrag.y1),
                    x2: Math.round(arrowDrag.x2),
                    y2: Math.round(arrowDrag.y2),
                    style: arrowStyle,
                    bend: 0,
                    label: "",
                    fromUnit: null,
                    toUnit: null,
                  },
                ],
              };
            }),
          };
        });
      }
      setArrowDrag(null);
      return;
    }
    dragRef.current = null;
  };

  const updateArrow = function (arrowId, patch) {
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== curPhase) return p;
          return { ...p, arrows: p.arrows.map(function (a) {
            return a.id === arrowId ? { ...a, ...patch } : a;
          }) };
        }),
      };
    });
  };

  const deleteArrow = function (arrowId) {
    setScenario(function (prev) {
      return {
        ...prev,
        phases: prev.phases.map(function (p, i) {
          if (i !== curPhase) return p;
          return { ...p, arrows: p.arrows.filter(function (a) { return a.id !== arrowId; }) };
        }),
      };
    });
  };

  const addUnit = function () {
    const type = newUnit.type;
    const t = UNIT_TYPES[type];
    const name = newUnit.name.trim() || t.label;
    const id = "xu" + idRef.current++;
    const side = newUnit.side;
    setScenario(function (prev) {
      const y = side === "own" ? 280 : 120;
      const x = 340 + ((prev.units.length * 41) % 200) - 100;
      return {
        ...prev,
        units: [...prev.units, { id: id, name: name, type: type, side: side }],
        phases: prev.phases.map(function (p, i) {
          if (i !== 0) return p;
          return { ...p, units: { ...p.units, [id]: { x: x, y: y } } };
        }),
      };
    });
    setNewUnit({ name: "", type: type, side: side });
  };

  const deleteUnit = function (id) {
    setScenario(function (prev) {
      return {
        ...prev,
        units: prev.units.filter(function (u) { return u.id !== id; }),
        phases: prev.phases.map(function (p) {
          const units = {};
          Object.keys(p.units).forEach(function (k) {
            if (k !== id) units[k] = p.units[k];
          });
          return {
            ...p,
            units: units,
            arrows: p.arrows.map(function (a) {
              return {
                ...a,
                fromUnit: a.fromUnit === id ? null : a.fromUnit,
                toUnit: a.toUnit === id ? null : a.toUnit,
              };
            }),
          };
        }),
      };
    });
    if (selected === id) setSelected(null);
  };

  const addPhase = function () {
    setScenario(function (prev) {
      return { ...prev, phases: [...prev.phases, { name: "Phase " + (prev.phases.length + 1), units: {}, arrows: [] }] };
    });
  };

  const deletePhase = function (i) {
    if (nPh <= 1) return;
    setScenario(function (prev) {
      return { ...prev, phases: prev.phases.filter(function (p, j) { return j !== i; }) };
    });
    const ni = Math.min(curPhase, nPh - 2);
    setCurPhase(ni);
    setF(ni);
    setPlaying(false);
  };

  const renamePhase = function (i, name) {
    setScenario(function (prev) {
      return { ...prev, phases: prev.phases.map(function (p, j) { return j === i ? { ...p, name: name } : p; }) };
    });
  };

  const selectPhase = function (i) {
    setCurPhase(i);
    setPlaying(false);
    setF(i);
    tRef.current = fToT(i, nPh, holdS, moveS);
  };

  const applyPreset = function (key) {
    const sc = key === "hammer" ? makeHammerAnvil() : key === "double" ? makeDoubleEnvelopment() : makeBlank();
    setScenario(sc);
    setPreset(key);
    setCurPhase(0);
    setSelected(null);
    setF(0);
    setPlaying(false);
    tRef.current = 0;
  };

  const scrub = function (v) {
    setPlaying(false);
    setF(v);
    tRef.current = fToT(v, nPh, holdS, moveS);
  };

  const onPlay = function () {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (f >= nPh - 1) {
      tRef.current = 0;
      setF(0);
    }
    setPlaying(true);
  };

  const exportGif = async function () {
    if (gif) return;
    setPlaying(false);
    const framesF = buildFrameList(nPh, holdS, moveS, fps);
    const total = framesF.length;
    if (total < 1) return;
    if (total > 1200) {
      alert("Animation is too long for GIF export. Reduce the hold or move seconds, or the frame rate.");
      return;
    }
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d", { willReadFrequently: true });
    const lut = buildNearestLut(PALETTE);
    const idxFrames = [];
    for (let i = 0; i < total; i++) {
      drawScene(octx, scenario, framesF[i], { editor: false });
      const img = octx.getImageData(0, 0, W, H);
      idxFrames.push(rgbaToIndices(img.data, lut));
      setGif({ stage: "render", done: i + 1, total: total });
      if (i % 4 === 3) await new Promise(function (r) { setTimeout(r, 0); });
    }
    setGif({ stage: "encode", done: total, total: total });
    await new Promise(function (r) { setTimeout(r, 0); });
    const delayMs = Math.round(1000 / fps);
    const bytes = encodeGifFrames({
      width: W,
      height: H,
      palette: PALETTE,
      delaysMs: framesF.map(function () { return delayMs; }),
      frameIndices: idxFrames,
      loop: 0,
    });
    const blob = new Blob([bytes], { type: "image/gif" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (scenario.title || "tactic").replace(/[^a-z0-9\-_]+/gi, "_") + ".gif";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
    setGif(null);
  };

  const exportPng = function () {
    setPlaying(false);
    const off = document.createElement("canvas");
    off.width = W;
    off.height = H;
    const octx = off.getContext("2d");
    drawScene(octx, scenario, f, { editor: false });
    const a = document.createElement("a");
    a.href = off.toDataURL("image/png");
    a.download = (scenario.title || "tactic").replace(/[^a-z0-9\-_]+/gi, "_") + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const saveJson = function () {
    const blob = new Blob([JSON.stringify(scenario, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (scenario.title || "scenario").replace(/[^a-z0-9\-_]+/gi, "_") + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 10000);
  };

  const loadJsonFile = async function (e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      const sc = JSON.parse(text);
      if (!sc || !Array.isArray(sc.units) || !Array.isArray(sc.phases) || sc.phases.length < 1) {
        throw new Error("bad");
      }
      const units = sc.units.map(function (u) {
        return {
          id: String(u.id),
          name: u.name || "Unit",
          type: UNIT_TYPES[u.type] ? u.type : "infantry",
          side: u.side === "enemy" ? "enemy" : "own",
        };
      });
      const phases = sc.phases.map(function (p, i) {
        return {
          name: p.name || "Phase " + (i + 1),
          units: p.units || {},
          arrows: Array.isArray(p.arrows) ? p.arrows : [],
        };
      });
      setScenario({ title: sc.title || "Untitled Tactic", units: units, phases: phases });
      setPreset("custom");
      setCurPhase(0);
      setSelected(null);
      setF(0);
      setPlaying(false);
      tRef.current = 0;
    } catch (err) {
      alert("Could not load the file: not a valid tactic scenario JSON.");
    }
    e.target.value = "";
  };

  const phase = scenario.phases[curPhase] || scenario.phases[0];
  const unitOptions = scenario.units.map(function (u) {
    return React.createElement("option", { key: u.id, value: u.id }, u.name);
  });

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight">Tactic Animator</h1>
        <span className="text-xs text-slate-500 hidden sm:inline">Battle maneuvers as animated, exportable diagrams</span>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <select value={preset} onChange={function (e) { applyPreset(e.target.value); }} className={inputCls}>
            <option value="hammer">Preset: Hammer and Anvil</option>
            <option value="double">Preset: Double Envelopment</option>
            <option value="blank">Preset: Blank canvas</option>
            {preset === "custom" && <option value="custom">Custom scenario</option>}
          </select>
          <button onClick={exportGif} disabled={!!gif} className={btnPrimary}>Export GIF</button>
          <button onClick={exportPng} className={btn}>Export PNG</button>
          <button onClick={saveJson} className={btn}>Save JSON</button>
          <button onClick={function () { if (fileRef.current) fileRef.current.click(); }} className={btn}>Load JSON</button>
          <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={loadJsonFile} />
        </div>
      </header>

      {gif && (
        <div className="flex items-center gap-3 text-xs bg-blue-50 border border-blue-200 text-blue-800 rounded-lg px-3 py-2">
          <span className="font-medium">
            {gif.stage === "render" ? "Rendering frame " + gif.done + " / " + gif.total : "Encoding GIF..."}
          </span>
          <div className="flex-1 h-2 bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 transition-all" style={{ width: Math.round((gif.done / gif.total) * 100) + "%" }} />
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <div className={card + " w-full lg:flex-1 flex flex-col gap-3"}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            className="w-full rounded-lg border border-slate-300 touch-none select-none"
            style={{ cursor: tool === "arrow" ? "crosshair" : "default" }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onPlay} className={btnPrimary + " w-20"}>{playing ? "Pause" : "Play"}</button>
            <input
              type="range"
              min={0}
              max={Math.max(0, nPh - 1)}
              step={0.005}
              value={f}
              onChange={function (e) { scrub(parseFloat(e.target.value)); }}
              className="flex-1 min-w-[140px]"
            />
            <span className="text-xs font-medium text-slate-600 tabular-nums w-14 text-center">
              {nPh > 1 ? (Math.floor(f) + 1) + " / " + nPh : "1 / 1"}
            </span>
            <select value={speed} onChange={function (e) { setSpeed(parseFloat(e.target.value)); }} className={inputCls}>
              <option value={0.5}>0.5x</option>
              <option value={1}>1x</option>
              <option value={2}>2x</option>
            </select>
            <label className="flex items-center gap-1 text-xs text-slate-600">
              <input type="checkbox" checked={loopOn} onChange={function (e) { setLoopOn(e.target.checked); }} />
              Loop
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600">
            <label className="flex items-center gap-1">Hold s
              <input type="number" min={0.2} max={5} step={0.1} value={holdS}
                onChange={function (e) { setHoldS(Math.max(0.2, parseFloat(e.target.value) || 0.8)); }}
                className={inputCls + " w-16"} />
            </label>
            <label className="flex items-center gap-1">Move s
              <input type="number" min={0.2} max={5} step={0.1} value={moveS}
                onChange={function (e) { setMoveS(Math.max(0.2, parseFloat(e.target.value) || 1.2)); }}
                className={inputCls + " w-16"} />
            </label>
            <label className="flex items-center gap-1">GIF fps
              <input type="number" min={2} max={24} step={1} value={fps}
                onChange={function (e) { setFps(Math.max(2, Math.min(24, parseInt(e.target.value) || 12))); }}
                className={inputCls + " w-16"} />
            </label>
            <div className="flex items-center gap-1 ml-auto">
              <button onClick={function () { setTool("select"); }} className={tool === "select" ? btnPrimary : btn}>Select / move</button>
              <button onClick={function () { setTool("arrow"); }} className={tool === "arrow" ? btnPrimary : btn}>Draw arrow</button>
              {tool === "arrow" && (
                <select value={arrowStyle} onChange={function (e) { setArrowStyle(e.target.value); }} className={inputCls}>
                  <option value="maneuver">Maneuver (dashed)</option>
                  <option value="charge">Charge (solid)</option>
                  <option value="enemy">Enemy move (red)</option>
                </select>
              )}
            </div>
          </div>

          <p className="text-[11px] leading-snug text-slate-500">
            Drag a unit to set its position in the selected phase. Arrows drawn with the arrow tool belong to the
            selected phase and grow during the transition into it. Dots mark keyframes of the selected phase.
          </p>
        </div>

        <div className="w-full lg:w-96 flex flex-col gap-4">
          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</label>
            <input
              value={scenario.title}
              onChange={function (e) { setScenario(function (prev) { return { ...prev, title: e.target.value }; }); }}
              className={inputCls}
            />
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Phases</label>
              <div className="flex gap-1">
                <button onClick={addPhase} className={btn}>+ Phase</button>
                <button onClick={function () { deletePhase(curPhase); }} disabled={nPh <= 1} className={btn}>Delete</button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scenario.phases.map(function (p, i) {
                return (
                  <button
                    key={i}
                    onClick={function () { selectPhase(i); }}
                    className={
                      "px-2.5 py-1.5 text-xs rounded-lg border transition text-left " +
                      (i === curPhase
                        ? "bg-blue-600 text-white border-blue-600 font-semibold"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50")
                    }
                  >
                    {i + 1}. {p.name}
                  </button>
                );
              })}
            </div>
            <input
              value={phase.name}
              onChange={function (e) { renamePhase(curPhase, e.target.value); }}
              className={inputCls}
            />
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Units</label>
            <div className="flex flex-col gap-1">
              {scenario.units.map(function (u) {
                return (
                  <div
                    key={u.id}
                    className={
                      "flex items-center gap-2 px-2 py-1 rounded-md border text-xs cursor-pointer " +
                      (selected === u.id ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50")
                    }
                    onClick={function () { setSelected(u.id); setTool("select"); }}
                  >
                    <Swatch type={u.type} side={u.side} />
                    <span className="font-medium flex-1 truncate">{u.name}</span>
                    <span className="text-slate-400">{(UNIT_TYPES[u.type] || UNIT_TYPES.infantry).label}</span>
                    <button
                      onClick={function (e) { e.stopPropagation(); deleteUnit(u.id); }}
                      className="text-slate-400 hover:text-red-600 font-bold px-1"
                    >
                      x
                    </button>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-1.5 items-center border-t border-slate-200 pt-2">
              <input
                placeholder="Name"
                value={newUnit.name}
                onChange={function (e) { setNewUnit({ ...newUnit, name: e.target.value }); }}
                className={inputCls + " w-20"}
              />
              <select value={newUnit.type} onChange={function (e) { setNewUnit({ ...newUnit, type: e.target.value }); }} className={inputCls}>
                {Object.keys(UNIT_TYPES).map(function (k) {
                  return React.createElement("option", { key: k, value: k }, UNIT_TYPES[k].label);
                })}
              </select>
              <select value={newUnit.side} onChange={function (e) { setNewUnit({ ...newUnit, side: e.target.value }); }} className={inputCls}>
                <option value="own">Own (blue)</option>
                <option value="enemy">Enemy (red)</option>
              </select>
              <button onClick={addUnit} className={btnPrimary}>+ Add unit</button>
            </div>
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Arrows in phase {curPhase + 1}
            </label>
            {phase.arrows.length === 0 && (
              <p className="text-xs text-slate-400">No arrows in this phase. Use the Draw arrow tool on the canvas.</p>
            )}
            <div className="flex flex-col gap-2">
              {phase.arrows.map(function (a) {
                return (
                  <div key={a.id} className="flex flex-col gap-1 border border-slate-200 rounded-md p-2">
                    <div className="flex items-center gap-1.5">
                      <select value={a.style} onChange={function (e) { updateArrow(a.id, { style: e.target.value }); }} className={inputCls + " flex-1"}>
                        <option value="maneuver">Maneuver (dashed)</option>
                        <option value="charge">Charge (solid)</option>
                        <option value="enemy">Enemy move (red)</option>
                      </select>
                      <input
                        placeholder="#"
                        maxLength={2}
                        value={a.label}
                        onChange={function (e) { updateArrow(a.id, { label: e.target.value }); }}
                        className={inputCls + " w-10 text-center"}
                      />
                      <button onClick={function () { deleteArrow(a.id); }} className="text-slate-400 hover:text-red-600 font-bold px-1">x</button>
                    </div>
                    <label className="flex items-center gap-2 text-[11px] text-slate-500">
                      Bend
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={a.bend || 0}
                        onChange={function (e) { updateArrow(a.id, { bend: parseFloat(e.target.value) }); }}
                        className="flex-1"
                      />
                      <span className="w-8 text-right tabular-nums">{Math.round((a.bend || 0) * 100)}%</span>
                    </label>
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <select
                        value={a.fromUnit || ""}
                        onChange={function (e) { updateArrow(a.id, { fromUnit: e.target.value || null }); }}
                        className={inputCls + " flex-1"}
                      >
                        <option value="">Start: fixed point</option>
                        {unitOptions}
                      </select>
                      <select
                        value={a.toUnit || ""}
                        onChange={function (e) { updateArrow(a.id, { toUnit: e.target.value || null }); }}
                        className={inputCls + " flex-1"}
                      >
                        <option value="">End: fixed point</option>
                        {unitOptions}
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className={card + " flex flex-col gap-2"}>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Legend</label>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-slate-600">
              {Object.keys(UNIT_TYPES).map(function (k) {
                return (
                  <div key={k} className="flex items-center gap-2">
                    <Swatch type={k} side="own" />
                    <Swatch type={k} side="enemy" />
                    <span>{UNIT_TYPES[k].label}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-col gap-1 border-t border-slate-200 pt-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#1e40af" strokeWidth="3.5" /></svg>
                <span>Charge</span>
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#2563eb" strokeWidth="3" strokeDasharray="6 4" /></svg>
                <span>Maneuver</span>
                <svg width="30" height="10"><line x1="1" y1="5" x2="29" y2="5" stroke="#b91c1c" strokeWidth="3" strokeDasharray="6 4" /></svg>
                <span>Enemy</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
