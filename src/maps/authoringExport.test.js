import { describe, it, expect } from "vitest";
import { drawScene } from "../draw.js";
import { W, H, PALETTE } from "../model/scenario.js";
import { makeHammerAnvil } from "../model/presets.js";
import { CUSTOM_MAP_ID, createCustomMap, addTerrainShape, defaultTerrainShape } from "../model/customMap.js";
import { buildNearestLut, rgbaToIndices } from "../gif/palette.js";
import { encodeGifFrames } from "../gif/encoder.js";
import { parseGif } from "../gif/decoder.js";
import { drawMapBackground } from "./draw.js";

function rgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function rasterizeAuthoredMap(customMap) {
  const data = new Uint8Array(W * H * 4);
  const ctx = {
    fillStyle: "#000000",
    strokeStyle: "#000000",
    lineWidth: 1,
    beginPath: function () {},
    moveTo: function () {},
    lineTo: function () {},
    stroke: function () {},
    strokeRect: function () {},
    fillRect: function (x, y, width, height) {
      const [r, g, b] = rgb(this.fillStyle);
      for (let py = y; py < y + height; py++) {
        for (let px = x; px < x + width; px++) {
          const offset = (py * W + px) * 4;
          data[offset] = r;
          data[offset + 1] = g;
          data[offset + 2] = b;
          data[offset + 3] = 255;
        }
      }
    },
  };
  drawMapBackground(ctx, "three-kingdoms", CUSTOM_MAP_ID, null, customMap);
  return data;
}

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
  return { ctx: ctx, log: log };
}

function authoredScenario() {
  let scenario = createCustomMap(makeHammerAnvil());
  const kinds = ["water", "field", "road", "forest", "hill"];
  for (let i = 0; i < kinds.length; i++) {
    scenario = addTerrainShape(scenario, defaultTerrainShape("xt" + i, kinds[i], i));
  }
  return scenario;
}

function encode(frames) {
  return encodeGifFrames({
    width: W,
    height: H,
    palette: PALETTE,
    delaysMs: [100, 100],
    frameIndices: frames,
    loop: 0,
  });
}

describe("authored map export", () => {
  it("keeps the authored background byte-exact through the existing GIF round trip", () => {
    const scenario = authoredScenario();
    const lut = buildNearestLut(PALETTE);
    const indices = rgbaToIndices(rasterizeAuthoredMap(scenario.customMap), lut);
    const bytes = encode([indices, indices]);
    const parsed = parseGif(bytes);
    expect(parsed.width).toBe(W);
    expect(parsed.height).toBe(H);
    expect(parsed.frames).toHaveLength(2);
    for (const frame of parsed.frames) {
      expect(Array.from(frame.indices)).toEqual(Array.from(indices));
    }
    expect(Array.from(encode(parsed.frames.map(function (frame) { return frame.indices; }))))
      .toEqual(Array.from(bytes));
  });

  it("uses identical authored background calls for interactive and export scenes", () => {
    const scenario = authoredScenario();
    const interactive = recordingContext();
    const exported = recordingContext();
    drawScene(interactive.ctx, scenario, 0, {
      editor: true,
      curPhase: 0,
      selectedId: "bi",
      gameId: "three-kingdoms",
      mapId: CUSTOM_MAP_ID,
    });
    drawScene(exported.ctx, scenario, 0, {
      editor: false,
      gameId: "three-kingdoms",
      mapId: CUSTOM_MAP_ID,
    });
    const interactiveTitle = interactive.log.findIndex(function (entry) {
      return entry[0] === "fillText" && entry[1] === scenario.title;
    });
    const exportedTitle = exported.log.findIndex(function (entry) {
      return entry[0] === "fillText" && entry[1] === scenario.title;
    });
    expect(interactiveTitle).toBeGreaterThan(0);
    expect(exportedTitle).toBe(interactiveTitle);
    expect(exported.log.slice(0, exportedTitle)).toEqual(interactive.log.slice(0, interactiveTitle));
  });
});
