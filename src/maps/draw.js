import { W, H, LEGACY_W } from "../model/scenario.js";
import { DEFAULT_MAP_ID, getMapById } from "./registry.js";
import { CUSTOM_MAP_ID, TERRAIN_TYPES, normalizeCustomMap } from "../model/customMap.js";

export const MAP_GRID_SIZE = 40 * W / LEGACY_W;

function drawGrid(ctx, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = MAP_GRID_SIZE; x < W; x += MAP_GRID_SIZE) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = MAP_GRID_SIZE; y < H; y += MAP_GRID_SIZE) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.stroke();
}

function drawParchment(ctx, map) {
  ctx.fillStyle = map.colors[0];
  ctx.fillRect(0, 0, W, H);
  drawGrid(ctx, map.colors[1]);
}

export function drawAuthoredMapBackground(ctx, gameId, customMap) {
  const authored = normalizeCustomMap(customMap);
  if (!authored) return false;
  const parchment = getMapById(gameId, DEFAULT_MAP_ID)
    || getMapById("custom-battle", DEFAULT_MAP_ID);
  ctx.fillStyle = parchment.colors[0];
  ctx.fillRect(0, 0, W, H);
  for (const shape of authored.shapes) {
    const style = TERRAIN_TYPES[shape.kind];
    ctx.fillStyle = style.fill;
    ctx.fillRect(shape.x, shape.y, shape.width, shape.height);
    if (style.stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(shape.x + 0.5, shape.y + 0.5, shape.width - 1, shape.height - 1);
    }
  }
  drawGrid(ctx, parchment.colors[1]);
  return true;
}

export function drawMapBackground(ctx, gameId, mapId, customMap) {
  if (mapId === CUSTOM_MAP_ID && drawAuthoredMapBackground(ctx, gameId, customMap)) return;
  const map = getMapById(gameId, mapId)
    || getMapById(gameId, DEFAULT_MAP_ID)
    || getMapById("custom-battle", DEFAULT_MAP_ID);
  drawParchment(ctx, map);
}
