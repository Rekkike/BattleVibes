import { describe, it, expect } from "vitest";
import { drawScene, drawUnit } from "../draw.js";
import { COL, PALETTE } from "../model/scenario.js";
import { makeHammerAnvil } from "../model/presets.js";
import { FACTIONS } from "./registry.js";
import { initialArmySelection, armySelectionReducer } from "./selection.js";
import { FACTION_TINTS, factionIdForArmyUnit, tintForUnit } from "./tints.js";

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

function scenarioFor(unit) {
  return {
    title: "Tint test",
    units: [unit],
    phases: [{
      name: "Deployment",
      units: { [unit.id]: { x: 340, y: 180 } },
      arrows: [],
    }],
  };
}

function renderScene(scenario, gameId, unitTints, includeTintOption) {
  const recording = recordingContext();
  const options = { gameId: gameId, mapId: "parchment" };
  if (includeTintOption) options.unitTints = unitTints;
  drawScene(recording.ctx, scenario, 0, options);
  return recording.log;
}

function renderUnit(unit, gameId, unitTints) {
  return renderScene(scenarioFor(unit), gameId, unitTints, true);
}

function paletteHex() {
  return PALETTE.map(function (rgb) {
    return "#" + rgb.map(function (channel) {
      return channel.toString(16).padStart(2, "0");
    }).join("");
  });
}

describe("Three Kingdoms faction tints", () => {
  it("pins the chosen faction colors", () => {
    expect(FACTION_TINTS).toEqual({
      wei: { fill: "#2563eb", dark: "#1e40af", light: "#dbeafe" },
      shu: { fill: "#fbbf24", dark: "#111827", light: "#ffffff" },
      wu: { fill: "#9ca3af", dark: "#111827", light: "#ffffff" },
    });
  });

  it("uses only original palette colors and keeps every faction distinct from enemy red", () => {
    const originalPalette = paletteHex();
    const fills = Object.values(FACTION_TINTS).map(function (tint) { return tint.fill; });
    expect(PALETTE).toHaveLength(12);
    expect(new Set(fills).size).toBe(3);
    expect(fills).not.toContain(COL.red);
    for (const tint of Object.values(FACTION_TINTS)) {
      expect(originalPalette).toContain(tint.fill);
      expect(originalPalette).toContain(tint.dark);
      expect(originalPalette).toContain(tint.light);
    }
  });

  for (const faction of FACTIONS) {
    it("renders units added from " + faction.name + " with the pinned tint", () => {
      const selection = armySelectionReducer(initialArmySelection, {
        type: "load-army",
        gameId: "three-kingdoms",
        factionId: faction.id,
      });
      const factionId = factionIdForArmyUnit("three-kingdoms", selection, "own");
      expect(factionId).toBe(faction.id);
      const unit = { id: "unit-" + faction.id, name: faction.name, type: "spearmen", side: "own" };
      const unitTints = { [unit.id]: factionId };
      expect(tintForUnit("three-kingdoms", unit, unitTints)).toEqual(FACTION_TINTS[faction.id]);
      const log = renderUnit(unit, "three-kingdoms", unitTints);
      expect(log).toContainEqual(["set", "fillStyle", FACTION_TINTS[faction.id].fill]);
      expect(log).toContainEqual(["set", "strokeStyle", FACTION_TINTS[faction.id].dark]);
      expect(log).toContainEqual(["set", "strokeStyle", FACTION_TINTS[faction.id].light]);
    });

    it("does not assign " + faction.name + " to enemy or Custom battle units", () => {
      const selection = armySelectionReducer(initialArmySelection, {
        type: "load-army",
        gameId: "three-kingdoms",
        factionId: faction.id,
      });
      expect(factionIdForArmyUnit("three-kingdoms", selection, "enemy")).toBeNull();
      expect(factionIdForArmyUnit("custom-battle", selection, "own")).toBeNull();
    });
  }

  it("keeps the exact original scene calls when no faction tint is loaded", () => {
    const scenario = makeHammerAnvil();
    const original = renderScene(scenario, "three-kingdoms", undefined, false);
    const noFaction = renderScene(scenario, "three-kingdoms", {}, true);
    expect(noFaction).toEqual(original);
    expect(factionIdForArmyUnit("three-kingdoms", initialArmySelection, "own")).toBeNull();
    const unit = scenario.units[0];
    expect(tintForUnit("three-kingdoms", unit, {})).toBeNull();
  });

  it("keeps enemy units red even if tint metadata is present", () => {
    const unit = { id: "enemy", name: "Enemy", type: "spearmen", side: "enemy" };
    const original = renderUnit(unit, "three-kingdoms", {});
    const withMetadata = renderUnit(unit, "three-kingdoms", { enemy: "shu" });
    expect(tintForUnit("three-kingdoms", unit, { enemy: "shu" })).toBeNull();
    expect(withMetadata).toEqual(original);
    expect(withMetadata).toContainEqual(["set", "fillStyle", COL.red]);
    expect(withMetadata).toContainEqual(["set", "strokeStyle", COL.redDark]);
    expect(withMetadata).toContainEqual(["set", "strokeStyle", COL.redLight]);
    expect(withMetadata).not.toContainEqual(["set", "fillStyle", COL.amber]);

    const directDefault = recordingContext();
    const directTint = recordingContext();
    drawUnit(directDefault.ctx, unit, 340, 180);
    drawUnit(directTint.ctx, unit, 340, 180, FACTION_TINTS.shu);
    expect(directTint.log).toEqual(directDefault.log);
  });

  it("keeps Custom battle and unknown tint metadata on the original palette", () => {
    const unit = { id: "own", name: "Own", type: "infantry", side: "own" };
    const original = renderUnit(unit, "custom-battle", {});
    const withMetadata = renderUnit(unit, "custom-battle", { own: "wei" });
    expect(withMetadata).toEqual(original);
    expect(tintForUnit("custom-battle", unit, { own: "wei" })).toBeNull();
    expect(tintForUnit("three-kingdoms", unit, { own: "unknown" })).toBeNull();
    expect(withMetadata).toContainEqual(["set", "fillStyle", COL.blue]);
  });
});
