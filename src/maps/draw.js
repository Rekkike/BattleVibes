import { W, H } from "../model/scenario.js";
import { DEFAULT_MAP_ID, getMapById } from "./registry.js";
import { getOnlineMapById } from "../onlineMaps/registry.js";
import { CUSTOM_MAP_ID, TERRAIN_TYPES, normalizeCustomMap } from "../model/customMap.js";

function drawGrid(ctx, color) {
  ctx.strokeStyle = color;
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
}

function drawParchment(ctx, map) {
  ctx.fillStyle = map.colors[0];
  ctx.fillRect(0, 0, W, H);
  drawGrid(ctx, map.colors[1]);
}

function drawGuanduPlain(ctx, map) {
  ctx.fillStyle = map.colors[0];
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = map.colors[2];
  ctx.fillRect(40, 70, 180, 70);
  ctx.fillRect(460, 220, 180, 70);
  ctx.fillRect(460, 70, 180, 70);
  ctx.fillRect(40, 220, 180, 70);
  ctx.fillStyle = map.colors[4];
  ctx.fillRect(328, 0, 24, H);
  ctx.fillStyle = map.colors[3];
  ctx.fillRect(40, 304, 180, 8);
  ctx.fillRect(460, 48, 180, 8);
  drawGrid(ctx, map.colors[1]);
}

function drawChiBiRiver(ctx, map) {
  ctx.fillStyle = map.colors[0];
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = map.colors[2];
  ctx.fillRect(0, 130, W, 100);
  ctx.fillStyle = map.colors[3];
  ctx.fillRect(0, 122, W, 8);
  ctx.fillRect(0, 230, W, 8);
  ctx.fillStyle = map.colors[4];
  ctx.fillRect(120, 160, 60, 12);
  ctx.fillRect(500, 190, 60, 12);
  ctx.fillRect(300, 205, 80, 12);
  drawGrid(ctx, map.colors[1]);
}

const DRAWERS = {
  parchment: drawParchment,
  "guandu-plain": drawGuanduPlain,
  "chi-bi-river": drawChiBiRiver,
};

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

export function fitImageToBattlefield(image) {
  const imageWidth = image.naturalWidth || image.width;
  const imageHeight = image.naturalHeight || image.height;
  const scale = Math.min(W / imageWidth, H / imageHeight);
  const width = imageWidth * scale;
  const height = imageHeight * scale;
  return {
    x: (W - width) / 2,
    y: (H - height) / 2,
    width: width,
    height: height,
  };
}

export function drawMapBackground(ctx, gameId, mapId, online, customMap) {
  const onlineMap = online && online.id ? getOnlineMapById(gameId, online.id) : null;
  if (onlineMap) {
    const parchment = getMapById(gameId, DEFAULT_MAP_ID);
    ctx.fillStyle = parchment.colors[0];
    ctx.fillRect(0, 0, W, H);
    if (online.image) {
      const fit = fitImageToBattlefield(online.image);
      ctx.drawImage(online.image, fit.x, fit.y, fit.width, fit.height);
    }
    drawGrid(ctx, parchment.colors[1]);
    return;
  }
  if (mapId === CUSTOM_MAP_ID && drawAuthoredMapBackground(ctx, gameId, customMap)) return;
  const map = getMapById(gameId, mapId)
    || getMapById(gameId, DEFAULT_MAP_ID)
    || getMapById("custom-battle", DEFAULT_MAP_ID);
  DRAWERS[map.id](ctx, map);
}
