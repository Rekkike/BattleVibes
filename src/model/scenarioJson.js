import { ALL_UNIT_TYPES } from "./genericCards.js";
import { normalizeCustomMap } from "./customMap.js";

export function serializeScenario(scenario) {
  return JSON.stringify(scenario, null, 2);
}

export function parseScenario(text) {
  const sc = JSON.parse(text);
  if (!sc || !Array.isArray(sc.units) || !Array.isArray(sc.phases) || sc.phases.length < 1) {
    throw new Error("Invalid tactic scenario.");
  }
  const units = sc.units.map(function (u) {
    return {
      id: String(u.id),
      name: u.name || "Unit",
      type: ALL_UNIT_TYPES[u.type] ? u.type : "infantry",
      side: u.side === "enemy" ? "enemy" : "own",
    };
  });
  const phases = sc.phases.map(function (p, i) {
    return {
      name: p.name || "Phase " + (i + 1),
      units: p.units || {},
      arrows: Array.isArray(p.arrows) ? p.arrows : [],
    };
  });
  const scenario = { title: sc.title || "Untitled Tactic", units: units, phases: phases };
  const customMap = normalizeCustomMap(sc.customMap);
  if (customMap) scenario.customMap = customMap;
  return scenario;
}
