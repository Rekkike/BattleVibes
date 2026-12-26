import { describe, it, expect } from "vitest";
import { drawScene } from "../draw.js";
import { W, H, COL } from "../model/scenario.js";
import { makeHammerAnvil } from "../model/presets.js";
import { MAPS_BY_GAME } from "./registry.js";
import { drawMapBackground, MAP_GRID_SIZE } from "./draw.js";

function recordingContext() {
  const log = [];
  const target = {};
  const ctx = new Proxy(target, {
    get: function (object, key) {
      if (!(key in object)) {
        object[key] = function (...args) {
          log.push([key, ...args]);
        };
      }
      return object[key];
    },
    set: function (object, key, value) {
      log.push(["set", key, value]);
      object[key] = value;
      return true;
    },
  });
  return { ctx, log };
}

function expectedParchmentBackground() {
  const expected = [
    ["setTransform", 1, 0, 0, 1, 0, 0],
    ["set", "fillStyle", COL.bg],
    ["fillRect", 0, 0, W, H],
    ["set", "strokeStyle", COL.grid],
    ["set", "lineWidth", 1],
    ["beginPath"],
  ];
  for (let x = MAP_GRID_SIZE; x < W; x += MAP_GRID_SIZE) {
    expected.push(["moveTo", x + 0.5, 0], ["lineTo", x + 0.5, H]);
  }
  for (let y = MAP_GRID_SIZE; y < H; y += MAP_GRID_SIZE) {
    expected.push(["moveTo", 0, y + 0.5], ["lineTo", W, y + 0.5]);
  }
  expected.push(["stroke"]);
  return expected;
}

describe("single-game map background rendering", () => {
  it("keeps parchment rendering as the default on the enlarged grid", () => {
    const scenario = makeHammerAnvil();
    const implicit = recordingContext();
    const explicit = recordingContext();
    drawScene(implicit.ctx, scenario, 1.5, { editor: true, curPhase: 1 });
    drawScene(explicit.ctx, scenario, 1.5, {
      editor: true,
      curPhase: 1,
      gameId: "custom-battle",
      mapId: "parchment",
    });
    expect(explicit.log).toEqual(implicit.log);
    const expectedBackground = expectedParchmentBackground();
    expect(implicit.log.slice(0, expectedBackground.length)).toEqual(expectedBackground);
    expect(MAP_GRID_SIZE).toBe(60);
  });

  it("keeps every remaining map rectangle inside the battlefield", () => {
    for (const [gameId, maps] of Object.entries(MAPS_BY_GAME)) {
      for (const map of maps) {
        const { ctx, log } = recordingContext();
        drawMapBackground(ctx, gameId, map.id);
        const rectangles = log.filter(function (entry) { return entry[0] === "fillRect"; });
        expect(rectangles.length).toBeGreaterThan(0);
        for (const rectangle of rectangles) {
          const [, x, y, width, height] = rectangle;
          expect(x).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x + width).toBeLessThanOrEqual(W);
          expect(y + height).toBeLessThanOrEqual(H);
        }
      }
    }
  });
});
