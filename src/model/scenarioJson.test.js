import { describe, it, expect } from "vitest";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./presets.js";
import { createCustomMap, defaultTerrainShape, addTerrainShape, restyleTerrainShape } from "./customMap.js";
import { serializeScenario, parseScenario } from "./scenarioJson.js";

function authoredScenario() {
  let scenario = createCustomMap(makeHammerAnvil());
  const kinds = ["water", "field", "road", "forest", "hill"];
  for (let i = 0; i < kinds.length; i++) {
    scenario = addTerrainShape(scenario, defaultTerrainShape("xt" + i, kinds[i], i));
  }
  return restyleTerrainShape(scenario, "xt0", "road");
}

describe("scenario JSON with an authored map", () => {
  it("preserves the complete scenario and every authored shape through save and load", () => {
    const scenario = authoredScenario();
    const serialized = serializeScenario(scenario);
    expect(serialized).toContain("\"customMap\"");
    const loaded = parseScenario(serialized);
    expect(loaded).toEqual(scenario);
    expect(loaded.customMap.shapes).toHaveLength(5);
    expect(loaded.units).toEqual(scenario.units);
    expect(loaded.phases).toEqual(scenario.phases);
  });

  for (const makeScenario of [makeHammerAnvil, makeDoubleEnvelopment, makeBlank]) {
    it("keeps scenarios without an authored map unchanged for " + makeScenario.name, () => {
      const scenario = makeScenario();
      const loaded = parseScenario(serializeScenario(scenario));
      expect(loaded).toEqual(scenario);
      expect(Object.prototype.hasOwnProperty.call(loaded, "customMap")).toBe(false);
    });
  }

  it("normalizes authored map data during load without accepting arbitrary colors", () => {
    const scenario = makeBlank();
    const loaded = parseScenario(JSON.stringify({
      ...scenario,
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

  it("rejects malformed JSON and invalid scenario structures", () => {
    expect(function () { parseScenario("not json"); }).toThrow();
    expect(function () { parseScenario(JSON.stringify({ units: [], phases: [] })); }).toThrow("Invalid tactic scenario.");
    expect(function () { parseScenario(JSON.stringify({ units: {}, phases: [{}] })); }).toThrow("Invalid tactic scenario.");
  });
});
