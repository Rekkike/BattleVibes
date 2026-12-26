import { describe, it, expect } from "vitest";
import { ATLAS_FONT, atlasPatternFor, drawNeatline, drawScene, drawUnit } from "../draw.js";
import { COL, PALETTE, W, H } from "./scenario.js";
import { ALL_UNIT_TYPES } from "./genericCards.js";
import { makeHammerAnvil } from "./presets.js";

function recordingContext() {
  const log = [];
  const target = {};
  const ctx = new Proxy(target, {
    get: function (object, key) {
      if (key === "measureText") {
        return function (text) {
          const match = String(object.font || "").match(/([\d.]+)px/);
          const size = match ? Number(match[1]) : 9;
          return { width: String(text).length * size * 0.6 };
        };
      }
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

function render(type, side, name) {
  const { ctx, log } = recordingContext();
  const unitName = name || type;
  drawUnit(ctx, { id: type, name: unitName, type: type, side: side }, 340, 180);
  return { log: log, name: unitName };
}

function geometry(log) {
  return log.filter(function (entry) { return entry[0] !== "set"; });
}

function finalFontSize(log) {
  const fonts = log.filter(function (entry) {
    return entry[0] === "set" && entry[1] === "font";
  });
  const font = fonts[fonts.length - 1][2];
  expect(font).toContain(ATLAS_FONT);
  const match = font.match(/([\d.]+)px/);
  return Number(match[1]);
}

function expectBlockAndNameplate(result, type) {
  const definition = ALL_UNIT_TYPES[type];
  const x0 = 340 - definition.w / 2;
  const y0 = 180 - definition.h / 2;
  const plateY = y0 + definition.h - 14;
  const log = result.log;
  expect(log).toContainEqual(["fillRect", x0, y0, definition.w, definition.h]);
  expect(log).toContainEqual(["rect", x0, y0, definition.w, definition.h]);
  expect(log).toContainEqual(["clip"]);
  expect(log).toContainEqual(["set", "fillStyle", COL.white]);
  expect(log).toContainEqual(["fillRect", x0 + 2, plateY, definition.w - 4, 12]);
  const text = log.find(function (entry) {
    return entry[0] === "fillText" && entry[1] === result.name;
  });
  expect(text).toBeDefined();
  expect(text[2]).toBe(340);
  expect(text[3]).toBe(plateY + 6.5);
  expect(text[4]).toBe(definition.w - 8);
  expect(text[3]).toBeGreaterThanOrEqual(y0);
  expect(text[3]).toBeLessThanOrEqual(y0 + definition.h);
  const size = finalFontSize(log);
  expect(result.name.length * size * 0.6).toBeLessThanOrEqual(definition.w - 8 + 1e-9);
}

describe("atlas unit rendering", () => {
  it("pins the prescribed pattern for every unit category", () => {
    expect(atlasPatternFor("infantry")).toBe("cross-hatch");
    expect(atlasPatternFor("spearmen")).toBe("cross-hatch");
    expect(atlasPatternFor("axe")).toBe("cross-hatch");
    expect(atlasPatternFor("cavalry")).toBe("diagonal");
    expect(atlasPatternFor("archers")).toBe("stipple");
    expect(atlasPatternFor("guard")).toBe("solid");
    expect(atlasPatternFor("general")).toBe("solid");
  });

  for (const type of Object.keys(ALL_UNIT_TYPES)) {
    for (const side of ["own", "enemy"]) {
      it("renders " + type + " with its block geometry, atlas pattern, and internal nameplate for " + side, () => {
        const result = render(type, side);
        const definition = ALL_UNIT_TYPES[type];
        const log = result.log;
        expectBlockAndNameplate(result, type);
        expect(log).toContainEqual(["set", "fillStyle", side === "own" ? COL.blue : COL.red]);
        expect(log).toContainEqual(["set", "strokeStyle", side === "own" ? COL.blueLight : COL.redLight]);
        const pattern = atlasPatternFor(type);
        const moves = log.filter(function (entry) { return entry[0] === "moveTo"; });
        const lines = log.filter(function (entry) { return entry[0] === "lineTo"; });
        const arcs = log.filter(function (entry) { return entry[0] === "arc"; });
        if (pattern === "cross-hatch") {
          expect(moves.length).toBeGreaterThan(6);
          expect(moves.length).toBe(lines.length);
          expect(log).toContainEqual(["set", "lineWidth", 1.25]);
        } else if (pattern === "diagonal") {
          expect(moves).toHaveLength(11);
          expect(lines).toHaveLength(11);
          expect(log).toContainEqual(["set", "lineWidth", 1.5]);
        } else if (pattern === "stipple") {
          expect(arcs.length).toBeGreaterThan(6);
          for (const arc of arcs) expect(arc[3]).toBe(1.25);
          expect(moves).toHaveLength(0);
          expect(lines).toHaveLength(0);
        } else if (type === "general") {
          expect(moves).toHaveLength(1);
          expect(lines).toHaveLength(9);
          expect(arcs).toHaveLength(0);
        } else {
          expect(moves).toHaveLength(0);
          expect(lines).toHaveLength(0);
          expect(arcs).toHaveLength(0);
        }
        expect(definition.w).toBeGreaterThan(0);
        expect(definition.h).toBeGreaterThan(0);
      });
    }
  }

  it("shrinks long nameplate text without truncating it or changing the block", () => {
    const longName = "An exceptionally long veteran formation name";
    for (const type of Object.keys(ALL_UNIT_TYPES)) {
      for (const side of ["own", "enemy"]) {
        const result = render(type, side, longName);
        expectBlockAndNameplate(result, type);
        expect(finalFontSize(result.log)).toBeLessThan(9);
        expect(result.log).toContainEqual(["fillText", longName, 340, 180 + ALL_UNIT_TYPES[type].h / 2 - 7.5, ALL_UNIT_TYPES[type].w - 8]);
      }
    }
  });

  it("uses only colors from the original flat palette", () => {
    const paletteHex = PALETTE.map(function (rgb) {
      return "#" + rgb.map(function (channel) {
        return channel.toString(16).padStart(2, "0");
      }).join("");
    });
    for (const type of Object.keys(ALL_UNIT_TYPES)) {
      for (const side of ["own", "enemy"]) {
        for (const entry of render(type, side).log) {
          if (entry[0] === "set" && typeof entry[2] === "string" && entry[2].startsWith("#")) {
            expect(paletteHex).toContain(entry[2]);
          }
        }
      }
    }
  });

  it("uses identical geometry for own and enemy units", () => {
    for (const type of Object.keys(ALL_UNIT_TYPES)) {
      expect(geometry(render(type, "enemy").log)).toEqual(geometry(render(type, "own").log));
    }
  });
});

describe("atlas canvas frame and typography", () => {
  it("draws a double neatline around the unchanged battlefield", () => {
    const { ctx, log } = recordingContext();
    drawNeatline(ctx);
    expect(log).toContainEqual(["strokeRect", 4, 4, W - 8, H - 8]);
    expect(log).toContainEqual(["strokeRect", 8, 8, W - 16, H - 16]);
    expect(log).toContainEqual(["set", "lineWidth", 1.5]);
    expect(log).toContainEqual(["set", "lineWidth", 0.75]);
  });

  it("uses serif typography for the scenario title and phase label", () => {
    const scenario = makeHammerAnvil();
    const { ctx, log } = recordingContext();
    drawScene(ctx, scenario, 0, { editor: false, gameId: "custom-battle", mapId: "parchment" });
    for (const text of [scenario.title, "Phase 1 \u00b7 Deployment"]) {
      const index = log.findIndex(function (entry) {
        return entry[0] === "fillText" && entry[1] === text;
      });
      expect(index).toBeGreaterThan(0);
      const fonts = log.slice(0, index).filter(function (entry) {
        return entry[0] === "set" && entry[1] === "font";
      });
      expect(fonts[fonts.length - 1][2]).toContain(ATLAS_FONT);
    }
  });
});
