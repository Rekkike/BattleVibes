import { describe, it, expect } from "vitest";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./presets.js";
import { DOCTRINES } from "../doctrines/registry.js";
import { createCustomMap, defaultTerrainShape, addTerrainShape, restyleTerrainShape } from "./customMap.js";
import { serializeScenario, parseScenario } from "./scenarioJson.js";
import { CURRENT_BATTLEFIELD, LEGACY_BATTLEFIELD } from "./scenario.js";

function authoredScenario() {
  let scenario = createCustomMap(makeHammerAnvil());
  const kinds = ["water", "field", "road", "forest", "hill"];
  for (let i = 0; i < kinds.length; i++) {
    scenario = addTerrainShape(scenario, defaultTerrainShape("xt" + i, kinds[i], i));
  }
  return restyleTerrainShape(scenario, "xt0", "road");
}

function legacyScenario() {
  return {
    title: "Legacy",
    units: [
      { id: "own", name: "Own", type: "infantry", side: "own" },
      { id: "enemy", name: "Enemy", type: "archers", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: { own: { x: 340, y: 270 }, enemy: { x: 100, y: 60 } },
        arrows: [],
      },
      {
        name: "Maneuver",
        units: { own: { x: 200, y: 100 } },
        arrows: [
          {
            id: "legacy-arrow",
            x1: 340,
            y1: 270,
            x2: 200,
            y2: 100,
            style: "charge",
            bend: 0.5,
            label: "1",
            fromUnit: null,
            toUnit: null,
          },
        ],
      },
    ],
    customMap: {
      version: 1,
      shapes: [{ id: "terrain", kind: "water", x: 40, y: 50, width: 160, height: 80 }],
    },
  };
}

describe("scenario JSON with an authored map", () => {
  it("preserves the complete current scenario and every authored shape through save and load", () => {
    const scenario = authoredScenario();
    const serialized = serializeScenario(scenario);
    expect(serialized).toContain("\"customMap\"");
    expect(JSON.parse(serialized).battlefield).toEqual(CURRENT_BATTLEFIELD);
    const loaded = parseScenario(serialized);
    expect(loaded).toEqual(scenario);
    expect(loaded.customMap.shapes).toHaveLength(5);
    expect(loaded.units).toEqual(scenario.units);
    expect(loaded.phases).toEqual(scenario.phases);
  });

  for (const makeScenario of [makeHammerAnvil, makeDoubleEnvelopment, makeBlank]) {
    it("keeps current scenarios without an authored map unchanged for " + makeScenario.name, () => {
      const scenario = makeScenario();
      const loaded = parseScenario(serializeScenario(scenario));
      expect(loaded).toEqual(scenario);
      expect(Object.prototype.hasOwnProperty.call(loaded, "customMap")).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(loaded, "battlefield")).toBe(false);
    });
  }

  for (const version of DOCTRINES.flatMap(function (entry) { return entry.versions; })) {
    it("round-trips the delivered version " + version.id + " through save and load", () => {
      const scenario = version.make();
      const loaded = parseScenario(serializeScenario(scenario));
      expect(loaded).toEqual(scenario);
      if (scenario.customMap) {
        expect(loaded.customMap.shapes).toEqual(scenario.customMap.shapes);
      } else {
        expect(Object.prototype.hasOwnProperty.call(loaded, "customMap")).toBe(false);
      }
    });
  }

  it("writes the new battlefield version on every save", () => {
    const saved = JSON.parse(serializeScenario(makeBlank()));
    expect(saved.battlefield).toEqual({ version: 2, width: 1020, height: 540 });
  });

  it("scales every legacy keyframe, arrow endpoint, and authored shape by 1.5", () => {
    const loaded = parseScenario(JSON.stringify(legacyScenario()));
    expect(loaded.phases[0].units).toEqual({
      own: { x: 510, y: 405 },
      enemy: { x: 150, y: 90 },
    });
    expect(loaded.phases[1].units).toEqual({ own: { x: 300, y: 150 } });
    expect(loaded.phases[1].arrows).toEqual([
      {
        id: "legacy-arrow",
        x1: 510,
        y1: 405,
        x2: 300,
        y2: 150,
        style: "charge",
        bend: 0.5,
        label: "1",
        fromUnit: null,
        toUnit: null,
      },
    ]);
    expect(loaded.customMap).toEqual({
      version: 1,
      shapes: [{ id: "terrain", kind: "water", x: 60, y: 75, width: 240, height: 120 }],
    });
    expect(parseScenario(JSON.stringify({ ...legacyScenario(), battlefield: LEGACY_BATTLEFIELD }))).toEqual(loaded);
    expect(parseScenario(serializeScenario(loaded))).toEqual(loaded);
  });

  it("does not rescale explicit current battlefield coordinates", () => {
    const current = {
      ...legacyScenario(),
      battlefield: CURRENT_BATTLEFIELD,
      phases: [{ name: "Current", units: { own: { x: 333.25, y: 222.5 } }, arrows: [] }],
      customMap: undefined,
    };
    const loaded = parseScenario(JSON.stringify(current));
    expect(loaded.phases[0].units.own).toEqual({ x: 333.25, y: 222.5 });
  });

  it("normalizes current authored map data during load without accepting arbitrary colors", () => {
    const scenario = makeBlank();
    const loaded = parseScenario(JSON.stringify({
      ...scenario,
      battlefield: CURRENT_BATTLEFIELD,
      customMap: {
        version: 1,
        shapes: [
          { id: "terrain", kind: "hill", x: -5, y: 10, width: 40, height: 30, fill: "#123456" },
          { id: "invalid", kind: "lava", x: 0, y: 0, width: 40, height: 30 },
        ],
      },
    }));
    expect(loaded.customMap).toEqual({
      version: 1,
      shapes: [{ id: "terrain", kind: "hill", x: 0, y: 10, width: 40, height: 30 }],
    });
    expect(serializeScenario(loaded)).not.toContain("#123456");
  });

  it("retains the existing unit and phase normalization", () => {
    const loaded = parseScenario(JSON.stringify({
      title: "Loaded",
      units: [{ id: 7, name: "", type: "unknown", side: "enemy" }],
      phases: [{ name: "", units: {}, arrows: null }],
    }));
    expect(loaded).toEqual({
      title: "Loaded",
      units: [{ id: "7", name: "Unit", type: "infantry", side: "enemy" }],
      phases: [{ name: "Phase 1", units: {}, arrows: [] }],
    });
  });

  it("rejects malformed JSON, invalid structures, and unknown battlefield versions", () => {
    expect(function () { parseScenario("not json"); }).toThrow();
    expect(function () { parseScenario(JSON.stringify({ units: [], phases: [] })); }).toThrow("Invalid tactic scenario.");
    expect(function () { parseScenario(JSON.stringify({ units: {}, phases: [{}] })); }).toThrow("Invalid tactic scenario.");
    expect(function () {
      parseScenario(JSON.stringify({
        units: [],
        phases: [{ units: {}, arrows: [] }],
        battlefield: { version: 99, width: 1020, height: 540 },
      }));
    }).toThrow("Invalid tactic scenario battlefield.");
  });
});
