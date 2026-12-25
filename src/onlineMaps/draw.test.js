import { describe, it, expect } from "vitest";
import { drawMapBackground, fitImageToBattlefield, MAP_GRID_SIZE } from "../maps/draw.js";
import { W, H, COL } from "../model/scenario.js";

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

function expectedParchmentBackground() {
  const expected = [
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

describe("online map background rendering", () => {
  it("scales a wide image to fit while preserving aspect ratio and centering it", () => {
    const image = { naturalWidth: 1000, naturalHeight: 500, width: 20, height: 10 };
    expect(fitImageToBattlefield(image)).toEqual({ x: 0, y: 15, width: 1020, height: 510 });
    const recording = recordingContext();
    drawMapBackground(recording.ctx, "three-kingdoms", "guandu-plain", {
      id: "red-cliffs-208",
      image: image,
    });
    const drawIndex = recording.log.findIndex(function (entry) { return entry[0] === "drawImage"; });
    const gridIndex = recording.log.findIndex(function (entry) { return entry[0] === "beginPath"; });
    expect(recording.log.slice(0, 2)).toEqual(expectedParchmentBackground().slice(0, 2));
    expect(recording.log[drawIndex]).toEqual(["drawImage", image, 0, 15, 1020, 510]);
    expect(drawIndex).toBe(2);
    expect(gridIndex).toBeGreaterThan(drawIndex);
    expect(recording.log.filter(function (entry) { return entry[0] === "fillRect"; })).toHaveLength(1);
  });

  it("centers a tall image with parchment letterboxing", () => {
    expect(fitImageToBattlefield({ naturalWidth: 500, naturalHeight: 1000 })).toEqual({
      x: 375,
      y: 0,
      width: 270,
      height: 540,
    });
  });

  it("uses the exact blank parchment path when a fetched image is unavailable", () => {
    const fallback = recordingContext();
    const parchment = recordingContext();
    drawMapBackground(fallback.ctx, "three-kingdoms", "guandu-plain", {
      id: "red-cliffs-208",
      image: null,
    });
    drawMapBackground(parchment.ctx, "three-kingdoms", "parchment");
    expect(fallback.log).toEqual(expectedParchmentBackground());
    expect(fallback.log).toEqual(parchment.log);
    expect(fallback.log.some(function (entry) { return entry[0] === "drawImage"; })).toBe(false);
  });

  it("does not apply a Three Kingdoms online map to Custom battle", () => {
    const custom = recordingContext();
    const original = recordingContext();
    drawMapBackground(custom.ctx, "custom-battle", "parchment", {
      id: "red-cliffs-208",
      image: { naturalWidth: 1000, naturalHeight: 500 },
    });
    drawMapBackground(original.ctx, "custom-battle", "parchment");
    expect(custom.log).toEqual(original.log);
  });
});
