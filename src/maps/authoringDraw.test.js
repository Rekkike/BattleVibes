import { describe, it, expect } from "vitest";
import { drawScene } from "../draw.js";
import { W, H, COL, PALETTE } from "../model/scenario.js";
import { makeHammerAnvil } from "../model/presets.js";
import { CUSTOM_MAP_ID, TERRAIN_TYPES, createCustomMap, addTerrainShape, defaultTerrainShape } from "../model/customMap.js";
import { drawMapBackground } from "./draw.js";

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

function customMapWith(kind) {
  return {
    version: 1,
    shapes: [{ id: "terrain", kind: kind, x: 10, y: 20, width: 100, height: 50 }],
  };
}

function paletteHex() {
  return PALETTE.map(function (rgb) {
    return "#" + rgb.map(function (channel) {
      return channel.toString(16).padStart(2, "0");
    }).join("");
  });
}

describe("authored map background rendering", () => {
  it("renders an empty authored map exactly like blank parchment", () => {
    const authored = recordingContext();
    const parchment = recordingContext();
    drawMapBackground(authored.ctx, "three-kingdoms", CUSTOM_MAP_ID, null, { version: 1, shapes: [] });
    drawMapBackground(parchment.ctx, "three-kingdoms", "parchment");
    expect(authored.log).toEqual(parchment.log);
  });

  for (const kind of Object.keys(TERRAIN_TYPES)) {
    it("renders " + kind + " with pinned palette colors beneath the grid", () => {
      const recording = recordingContext();
      const style = TERRAIN_TYPES[kind];
      drawMapBackground(recording.ctx, "three-kingdoms", CUSTOM_MAP_ID, null, customMapWith(kind));
      expect(recording.log).toContainEqual(["set", "fillStyle", style.fill]);
      expect(recording.log).toContainEqual(["fillRect", 10, 20, 100, 50]);
      if (style.stroke) {
        expect(recording.log).toContainEqual(["set", "strokeStyle", style.stroke]);
        expect(recording.log).toContainEqual(["strokeRect", 10.5, 20.5, 99, 49]);
      }
      const shapeIndex = recording.log.findIndex(function (entry) {
        return entry[0] === "fillRect" && entry[1] === 10 && entry[2] === 20;
      });
      const gridIndex = recording.log.findIndex(function (entry) { return entry[0] === "beginPath"; });
      expect(shapeIndex).toBeGreaterThan(0);
      expect(gridIndex).toBeGreaterThan(shapeIndex);
      const originalPalette = paletteHex();
      for (const entry of recording.log) {
        if (entry[0] === "set" && typeof entry[2] === "string" && entry[2].startsWith("#")) {
          expect(originalPalette).toContain(entry[2]);
        }
      }
    });
  }

  it("draws shapes in scenario order and places the existing grid last", () => {
    const recording = recordingContext();
    const customMap = {
      version: 1,
      shapes: [
        { id: "first", kind: "water", x: 10, y: 20, width: 100, height: 50 },
        { id: "second", kind: "field", x: 30, y: 40, width: 100, height: 50 },
      ],
    };
    drawMapBackground(recording.ctx, "custom-battle", CUSTOM_MAP_ID, null, customMap);
    const rectangles = recording.log.filter(function (entry) { return entry[0] === "fillRect"; });
    expect(rectangles).toEqual([
      ["fillRect", 0, 0, W, H],
      ["fillRect", 10, 20, 100, 50],
      ["fillRect", 30, 40, 100, 50],
    ]);
    const secondIndex = recording.log.findIndex(function (entry) {
      return entry[0] === "fillRect" && entry[1] === 30;
    });
    const gridIndex = recording.log.findIndex(function (entry) { return entry[0] === "beginPath"; });
    expect(gridIndex).toBeGreaterThan(secondIndex);
  });

  it("falls back to parchment for invalid authored data", () => {
    const invalid = recordingContext();
    const parchment = recordingContext();
    drawMapBackground(invalid.ctx, "three-kingdoms", CUSTOM_MAP_ID, null, { shapes: "invalid" });
    drawMapBackground(parchment.ctx, "three-kingdoms", "parchment");
    expect(invalid.log).toEqual(parchment.log);
  });

  it("keeps online map rendering unchanged and prior to authored rendering", () => {
    const withAuthored = recordingContext();
    const withoutAuthored = recordingContext();
    const online = { id: "red-cliffs-208", image: null };
    drawMapBackground(withAuthored.ctx, "three-kingdoms", CUSTOM_MAP_ID, online, customMapWith("field"));
    drawMapBackground(withoutAuthored.ctx, "three-kingdoms", CUSTOM_MAP_ID, online, null);
    expect(withAuthored.log).toEqual(withoutAuthored.log);
    expect(withAuthored.log).not.toContainEqual(["fillRect", 10, 20, 100, 50]);
  });

  it("does not change fixed-map scene calls merely because a custom map exists", () => {
    const base = makeHammerAnvil();
    const withMap = createCustomMap(base);
    const original = recordingContext();
    const fixed = recordingContext();
    drawScene(original.ctx, base, 1.5, { gameId: "three-kingdoms", mapId: "guandu-plain" });
    drawScene(fixed.ctx, withMap, 1.5, { gameId: "three-kingdoms", mapId: "guandu-plain" });
    expect(fixed.log).toEqual(original.log);
  });

  it("renders authored terrain beneath the scenario title, grid, and units", () => {
    const scenario = addTerrainShape(
      createCustomMap(makeHammerAnvil()),
      defaultTerrainShape("terrain", "water", 0),
    );
    const recording = recordingContext();
    drawScene(recording.ctx, scenario, 0, { gameId: "three-kingdoms", mapId: CUSTOM_MAP_ID });
    const shapeIndex = recording.log.findIndex(function (entry) {
      return entry[0] === "fillRect" && entry[1] === 48 && entry[2] === 48;
    });
    const gridIndex = recording.log.findIndex(function (entry) { return entry[0] === "beginPath"; });
    const titleIndex = recording.log.findIndex(function (entry) {
      return entry[0] === "fillText" && entry[1] === scenario.title;
    });
    expect(shapeIndex).toBeGreaterThan(0);
    expect(gridIndex).toBeGreaterThan(shapeIndex);
    expect(titleIndex).toBeGreaterThan(gridIndex);
    expect(recording.log).toContainEqual(["set", "fillStyle", COL.blue]);
  });
});
