import { W, H, COL, ARROW_STYLES, unitPos, arrowGrowth, arrowGeom } from "./model/scenario.js";
import { unitTypeFor } from "./model/genericCards.js";
import { engagedPairs, ENGAGED_DISC_RADIUS, ENGAGED_SWORD_HALF } from "./model/engagement.js";
import { drawMapBackground } from "./maps/draw.js";

// Scenario drawing on a 2D canvas context.

export function drawArrow(ctx, geo, style, growth, label) {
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

export function drawStar(ctx, cx, cy, R, color) {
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

export const ATLAS_FONT = "Georgia, 'Times New Roman', serif";

export function atlasPatternFor(type) {
  if (type === "archers") return "stipple";
  if (type === "cavalry") return "diagonal";
  if (type === "guard" || type === "general") return "solid";
  return "cross-hatch";
}

function measureName(ctx, text, size) {
  if (typeof ctx.measureText === "function") {
    const measured = ctx.measureText(text);
    if (measured && Number.isFinite(measured.width)) return measured.width;
  }
  return String(text).length * size * 0.6;
}

export function fitNameplateFont(ctx, text, maxWidth) {
  const value = String(text || "");
  let size = 9;
  ctx.font = "600 " + size + "px " + ATLAS_FONT;
  let width = measureName(ctx, value, size);
  for (let attempt = 0; attempt < 4 && width > maxWidth && width > 0; attempt++) {
    size *= maxWidth / width;
    ctx.font = "600 " + size + "px " + ATLAS_FONT;
    width = measureName(ctx, value, size);
  }
  return size;
}

function drawCrossHatch(ctx, x0, y0, w, h, spacing, width) {
  ctx.beginPath();
  for (let i = -h; i < w + h; i += spacing) {
    ctx.moveTo(x0 + i, y0 + h);
    ctx.lineTo(x0 + i + h, y0);
    ctx.moveTo(x0 + i, y0);
    ctx.lineTo(x0 + i + h, y0 + h);
  }
  ctx.lineWidth = width;
  ctx.stroke();
}

function drawDiagonal(ctx, x0, y0, w, h) {
  ctx.beginPath();
  for (let i = -h; i < w + h; i += 10) {
    ctx.moveTo(x0 + i, y0 + h);
    ctx.lineTo(x0 + i + h, y0);
  }
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawStipple(ctx, x0, y0, w, h) {
  for (let py = y0 + 4; py < y0 + h - 2; py += 7) {
    for (let px = x0 + 4; px < x0 + w - 2; px += 7) {
      ctx.beginPath();
      ctx.arc(px, py, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawNameplate(ctx, name, x0, y0, w, h, dark) {
  const plateHeight = Math.min(12, h - 4);
  const plateX = x0 + 2;
  const plateY = y0 + h - plateHeight - 2;
  const plateWidth = w - 4;
  ctx.fillStyle = COL.white;
  ctx.fillRect(plateX, plateY, plateWidth, plateHeight);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 0.75;
  ctx.strokeRect(plateX, plateY, plateWidth, plateHeight);
  const maxTextWidth = plateWidth - 4;
  fitNameplateFont(ctx, name, maxTextWidth);
  ctx.fillStyle = COL.ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(name, x0 + w / 2, plateY + plateHeight / 2 + 0.5, maxTextWidth);
}

export function drawEngagementMarker(ctx, x, y) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, ENGAGED_DISC_RADIUS, 0, Math.PI * 2);
  ctx.fillStyle = COL.white;
  ctx.fill();
  ctx.strokeStyle = COL.ink;
  ctx.lineWidth = 0.75;
  ctx.stroke();
  const h = ENGAGED_SWORD_HALF / Math.SQRT2;
  ctx.strokeStyle = COL.ink;
  ctx.lineWidth = 1.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - h, y - h);
  ctx.lineTo(x + h, y + h);
  ctx.moveTo(x - h, y + h);
  ctx.lineTo(x + h, y - h);
  ctx.stroke();
  ctx.restore();
}

export function drawUnit(ctx, u, x, y) {
  const t = unitTypeFor(u.type);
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
  const pattern = atlasPatternFor(u.type);
  if (pattern === "cross-hatch") {
    drawCrossHatch(ctx, x0, y0, w, h, 8, 1.25);
  } else if (pattern === "diagonal") {
    drawDiagonal(ctx, x0, y0, w, h);
  } else if (pattern === "stipple") {
    drawStipple(ctx, x0, y0, w, h);
  } else if (u.type === "general") {
    drawStar(ctx, x, y0 + 11, 8, light);
  }
  ctx.restore();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2);
  drawNameplate(ctx, u.name, x0, y0, w, h, dark);
}

export function drawNeatline(ctx) {
  ctx.save();
  ctx.strokeStyle = COL.ink;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(4, 4, W - 8, H - 8);
  ctx.lineWidth = 0.75;
  ctx.strokeRect(8, 8, W - 16, H - 16);
  ctx.restore();
}

export function drawScene(ctx, sc, f, opts) {
  opts = opts || {};
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawMapBackground(ctx, opts.gameId, opts.mapId, sc.customMap);
  drawNeatline(ctx);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = COL.ink;
  ctx.font = "bold 16px " + ATLAS_FONT;
  if (sc.title) ctx.fillText(sc.title, W / 2, 18);
  const n = sc.phases.length;
  const dp = Math.max(0, Math.min(n - 1, Math.round(f)));
  const ph = sc.phases[dp];
  ctx.textAlign = "left";
  ctx.font = "12px " + ATLAS_FONT;
  ctx.fillStyle = COL.ink;
  ctx.fillText("Phase " + (dp + 1) + (ph && ph.name ? " \u00b7 " + ph.name : ""), 12, 40);
  for (let i = 0; i < sc.units.length; i++) {
    const u = sc.units[i];
    const p = unitPos(sc, u.id, f);
    drawUnit(ctx, u, p.x, p.y);
  }
  for (const pair of engagedPairs(sc, f)) {
    drawEngagementMarker(ctx, pair.x, pair.y);
  }
  for (let p = 0; p < n; p++) {
    const g = arrowGrowth(f, p);
    if (g <= 0) continue;
    const arrows = sc.phases[p].arrows || [];
    for (let i = 0; i < arrows.length; i++) {
      const geo = arrowGeom(arrows[i], sc, f);
      drawArrow(ctx, geo, arrows[i].style, g, arrows[i].label);
    }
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
          const t = unitTypeFor(u.type);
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
