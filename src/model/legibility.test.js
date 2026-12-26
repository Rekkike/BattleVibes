import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { drawArrow, drawUnit } from "../draw.js";
import { COL, posAtPhase } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { makeHammerAnvilMinimal } from "./deepScenarios.js";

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

const LONGEST_NAMES = {
  spearmen: "African spears",
  guard: "Apple Bearers",
  infantry: "Prussian line",
  general: "Alexander",
  cavalry: "Satrap horse",
  archers: "Fire archers",
};

const DECISIVE_UNITS = {
  "Hammer and Anvil": ["comp", "alex"],
  "Double Envelopment": ["h1", "h2"],
  "Reserve Countercharge": ["d1", "d2"],
  "Crescent Wing": ["b2", "b3", "b4", "b6", "w1", "w4"],
  "Feigned Retreat": ["n1", "n2"],
  "Oblique Order": ["o1", "o2"],
  Ambush: ["k1"],
  "Fire Attack": ["h1", "h2", "m1", "m2"],
};

function arrowsForUnit(scenario, id) {
  const out = [];
  for (let p = 1; p < scenario.phases.length; p++) {
    const start = posAtPhase(scenario, id, p - 1);
    const end = scenario.phases[p].units[id];
    if (!end) continue;
    for (const arrow of scenario.phases[p].arrows) {
      if (arrow.x1 === start.x && arrow.y1 === start.y && arrow.x2 === end.x && arrow.y2 === end.y) {
        out.push(arrow);
      }
    }
  }
  return out;
}

describe("pass 18 legibility gate", () => {
  for (const [type, name] of Object.entries(LONGEST_NAMES)) {
    it("fits the longest roster name \"" + name + "\" on the " + type + " nameplate without truncation or resize", () => {
      const t = unitTypeFor(type);
      const { ctx, log } = recordingContext();
      drawUnit(ctx, { id: "probe", name: name, type: type, side: "own" }, 340, 180);
      const x0 = 340 - t.w / 2;
      const y0 = 180 - t.h / 2;
      const plateHeight = Math.min(12, t.h - 4);
      const plateY = y0 + t.h - plateHeight - 2;
      expect(log).toContainEqual(["fillRect", x0, y0, t.w, t.h]);
      expect(log).toContainEqual(["fillRect", x0 + 2, plateY, t.w - 4, plateHeight]);
      const text = log.find(function (entry) {
        return entry[0] === "fillText" && entry[1] === name;
      });
      expect(text, "name is truncated").toBeDefined();
      expect(text[2]).toBe(340);
      expect(text[4]).toBe(t.w - 8);
      const fonts = log.filter(function (entry) {
        return entry[0] === "set" && entry[1] === "font";
      });
      const size = Number(fonts[fonts.length - 1][2].match(/([\d.]+)px/)[1]);
      expect(size).toBeGreaterThan(0);
      expect(size).toBeLessThanOrEqual(9);
      expect(name.length * size * 0.6).toBeLessThanOrEqual(t.w - 8 + 1e-9);
    });
  }

  it("draws the numbered arrow label in amber exactly as the arrow semantics prescribe", () => {
    const { ctx, log } = recordingContext();
    drawArrow(ctx, { x1: 100, y1: 100, x2: 200, y2: 100, cx: 150, cy: 100 }, "charge", 1, "4");
    expect(log).toContainEqual(["set", "fillStyle", COL.amber]);
    expect(log).toContainEqual(["arc", 150, 100, 8, 0, Math.PI * 2]);
    expect(log).toContainEqual(["fillText", "4", 150, 100.5]);
  });

  for (const doctrine of DOCTRINES) {
    it("keeps a numbered charge or maneuver arrow on every decisive-stroke unit for " + doctrine.name, () => {
      const scenario = doctrine.make();
      const ids = DECISIVE_UNITS[doctrine.name];
      expect(ids).toBeDefined();
      for (const id of ids) {
        const arrows = arrowsForUnit(scenario, id);
        const stroke = arrows.filter(function (arrow) {
          return (arrow.style === "charge" || arrow.style === "maneuver") && /^\d+$/.test(String(arrow.label));
        });
        expect(stroke.length, id + " has no numbered charge or maneuver arrow").toBeGreaterThanOrEqual(1);
      }
    });
  }

  it("keeps a numbered charge or maneuver arrow on the decisive-stroke unit for Hammer and Anvil (Minimal)", () => {
    const scenario = makeHammerAnvilMinimal();
    const arrows = arrowsForUnit(scenario, "hammer");
    const stroke = arrows.filter(function (arrow) {
      return (arrow.style === "charge" || arrow.style === "maneuver") && /^\d+$/.test(String(arrow.label));
    });
    expect(stroke.length, "hammer has no numbered charge or maneuver arrow").toBeGreaterThanOrEqual(1);
  });
});
