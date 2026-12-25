import { describe, it, expect } from "vitest";
import { drawUnit } from "../draw.js";
import { COL, PALETTE } from "./scenario.js";
import { ALL_UNIT_TYPES } from "./genericCards.js";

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

function render(type, side) {
  const { ctx, log } = recordingContext();
  drawUnit(ctx, { id: type, name: type, type: type, side: side }, 340, 180);
  return log;
}

function geometry(log) {
  return log.filter(function (entry) { return entry[0] !== "set"; });
}

describe("generic unit rendering", () => {
  for (const side of ["own", "enemy"]) {
    it("renders Axe infantry with crossed strokes and correct " + side + " colors", () => {
      const log = render("axe", side);
      const type = ALL_UNIT_TYPES.axe;
      expect(log).toContainEqual(["fillRect", 340 - type.w / 2, 180 - type.h / 2, type.w, type.h]);
      expect(log).toContainEqual(["set", "fillStyle", side === "own" ? COL.blue : COL.red]);
      expect(log).toContainEqual(["set", "strokeStyle", side === "own" ? COL.blueLight : COL.redLight]);
      expect(log.filter(function (entry) { return entry[0] === "moveTo"; })).toHaveLength(6);
      expect(log.filter(function (entry) { return entry[0] === "lineTo"; })).toHaveLength(6);
      expect(log).toContainEqual(["moveTo", 319, 174]);
      expect(log).toContainEqual(["lineTo", 329, 186]);
      expect(log).toContainEqual(["moveTo", 329, 174]);
      expect(log).toContainEqual(["lineTo", 319, 186]);
    });

    it("renders Guard infantry with three shields and correct " + side + " colors", () => {
      const log = render("guard", side);
      const rectangles = log.filter(function (entry) { return entry[0] === "strokeRect"; });
      expect(rectangles).toHaveLength(4);
      expect(rectangles.slice(0, 3)).toEqual([
        ["strokeRect", 319, 174, 10, 12],
        ["strokeRect", 335, 174, 10, 12],
        ["strokeRect", 351, 174, 10, 12],
      ]);
      expect(rectangles[3]).toEqual(["strokeRect", 309, 167, 62, 26]);
      expect(log).toContainEqual(["set", "fillStyle", side === "own" ? COL.blue : COL.red]);
      expect(log).toContainEqual(["set", "strokeStyle", side === "own" ? COL.blueDark : COL.redDark]);
    });
  }

  it("uses only colors from the original flat palette", () => {
    const paletteHex = PALETTE.map(function (rgb) {
      return "#" + rgb.map(function (channel) {
        return channel.toString(16).padStart(2, "0");
      }).join("");
    });
    for (const type of ["axe", "guard"]) {
      for (const side of ["own", "enemy"]) {
        for (const entry of render(type, side)) {
          if (entry[0] === "set" && typeof entry[2] === "string" && entry[2].startsWith("#")) {
            expect(paletteHex).toContain(entry[2]);
          }
        }
      }
    }
  });

  it("uses identical geometry for own and enemy generic units", () => {
    for (const type of ["axe", "guard"]) {
      expect(geometry(render(type, "enemy"))).toEqual(geometry(render(type, "own")));
    }
  });

  it("keeps all new pattern geometry inside the unit block", () => {
    for (const type of ["axe", "guard"]) {
      const definition = ALL_UNIT_TYPES[type];
      const log = render(type, "own");
      const x0 = 340 - definition.w / 2;
      const x1 = 340 + definition.w / 2;
      const y0 = 180 - definition.h / 2;
      const y1 = 180 + definition.h / 2;
      for (const entry of log) {
        if (entry[0] === "moveTo" || entry[0] === "lineTo") {
          expect(entry[1]).toBeGreaterThanOrEqual(x0);
          expect(entry[1]).toBeLessThanOrEqual(x1);
          expect(entry[2]).toBeGreaterThanOrEqual(y0);
          expect(entry[2]).toBeLessThanOrEqual(y1);
        }
        if (entry[0] === "strokeRect" && entry[3] === 10) {
          expect(entry[1]).toBeGreaterThanOrEqual(x0);
          expect(entry[2]).toBeGreaterThanOrEqual(y0);
          expect(entry[1] + entry[3]).toBeLessThanOrEqual(x1);
          expect(entry[2] + entry[4]).toBeLessThanOrEqual(y1);
        }
      }
    }
  });
});
