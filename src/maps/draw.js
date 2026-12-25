import { W, H } from "../model/scenario.js";
import { DEFAULT_MAP_ID, getMapById } from "./registry.js";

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

export function drawMapBackground(ctx, gameId, mapId) {
  const map = getMapById(gameId, mapId)
    || getMapById(gameId, DEFAULT_MAP_ID)
    || getMapById("custom-battle", DEFAULT_MAP_ID);
  DRAWERS[map.id](ctx, map);
}
