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

function titleIndex(log, title) {
  return log.findIndex(function (entry) {
    return entry[0] === "fillText" && entry[1] === title;
  });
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

describe("map background rendering", () => {
  it("keeps parchment rendering as the default on the enlarged grid", () => {
    const scenario = makeHammerAnvil();
    const implicit = recordingContext();
    const explicit = recordingContext();
    drawScene(implicit.ctx, scenario, 1.5, { editor: true, curPhase: 1 });
    drawScene(explicit.ctx, scenario, 1.5, {
      editor: true,
      curPhase: 1,
      gameId: "three-kingdoms",
      mapId: "parchment",
    });
    expect(explicit.log).toEqual(implicit.log);
    const expectedBackground = expectedParchmentBackground();
    expect(implicit.log.slice(0, expectedBackground.length)).toEqual(expectedBackground);
  });

  it("changes only background calls when a map is loaded", () => {
    const scenario = makeHammerAnvil();
    const parchment = recordingContext();
    const guandu = recordingContext();
    const options = {
      editor: true,
      curPhase: 1,
      selectedId: "bi",
      preview: { x1: 10, y1: 10, x2: 60, y2: 60 },
    };
    drawScene(parchment.ctx, scenario, 1.5, {
      ...options,
      gameId: "three-kingdoms",
      mapId: "parchment",
    });
    drawScene(guandu.ctx, scenario, 1.5, {
      ...options,
      gameId: "three-kingdoms",
      mapId: "guandu-plain",
    });
    const parchmentTitle = titleIndex(parchment.log, scenario.title);
    const guanduTitle = titleIndex(guandu.log, scenario.title);
    expect(parchmentTitle).toBeGreaterThan(0);
    expect(guanduTitle).toBeGreaterThan(0);
    expect(guandu.log.slice(0, guanduTitle)).not.toEqual(parchment.log.slice(0, parchmentTitle));
    expect(guandu.log.slice(guanduTitle)).toEqual(parchment.log.slice(parchmentTitle));
  });

  it("rescales every procedural feature by 1.5 on both axes", () => {
    const guandu = recordingContext();
    drawMapBackground(guandu.ctx, "three-kingdoms", "guandu-plain");
    expect(guandu.log).toContainEqual(["fillRect", 60, 105, 270, 105]);
    expect(guandu.log).toContainEqual(["fillRect", 690, 330, 270, 105]);
    expect(guandu.log).toContainEqual(["fillRect", 492, 0, 36, H]);
    expect(guandu.log).toContainEqual(["fillRect", 60, 456, 270, 12]);
    const chiBi = recordingContext();
    drawMapBackground(chiBi.ctx, "three-kingdoms", "chi-bi-river");
    expect(chiBi.log).toContainEqual(["fillRect", 0, 195, W, 150]);
    expect(chiBi.log).toContainEqual(["fillRect", 0, 183, W, 12]);
    expect(chiBi.log).toContainEqual(["fillRect", 180, 240, 90, 18]);
    expect(chiBi.log).toContainEqual(["fillRect", 450, 307.5, 120, 18]);
    expect(MAP_GRID_SIZE).toBe(60);
  });

  it("keeps every procedural map rectangle inside the battlefield", () => {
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
