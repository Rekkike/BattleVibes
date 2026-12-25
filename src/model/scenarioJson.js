import { ALL_UNIT_TYPES } from "./genericCards.js";
import { normalizeCustomMap } from "./customMap.js";
import {
  W,
  H,
  LEGACY_W,
  LEGACY_H,
  BATTLEFIELD_VERSION,
  LEGACY_BATTLEFIELD_VERSION,
  CURRENT_BATTLEFIELD,
} from "./scenario.js";

export function serializeScenario(scenario) {
  return JSON.stringify({ ...scenario, battlefield: CURRENT_BATTLEFIELD }, null, 2);
}

function battlefieldScale(sc) {
  if (sc.battlefield === undefined) {
    return { x: W / LEGACY_W, y: H / LEGACY_H };
  }
  const battlefield = sc.battlefield;
  if (
    battlefield
    && battlefield.version === BATTLEFIELD_VERSION
    && battlefield.width === W
    && battlefield.height === H
  ) {
    return { x: 1, y: 1 };
  }
  if (
    battlefield
    && battlefield.version === LEGACY_BATTLEFIELD_VERSION
    && battlefield.width === LEGACY_W
    && battlefield.height === LEGACY_H
  ) {
    return { x: W / LEGACY_W, y: H / LEGACY_H };
  }
  throw new Error("Invalid tactic scenario battlefield.");
}

function scalePoint(point, fields, scale) {
  if (!point || typeof point !== "object") return point;
  const scaled = { ...point };
  for (const field of fields) {
    const axis = field === "width" || field[0] === "x" ? "x" : "y";
    if (Number.isFinite(point[field])) scaled[field] = point[field] * scale[axis];
  }
  return scaled;
}

function scalePhaseUnits(units, scale) {
  if (!units || typeof units !== "object" || Array.isArray(units)) return units;
  return Object.fromEntries(Object.entries(units).map(function ([id, point]) {
    return [id, scalePoint(point, ["x", "y"], scale)];
  }));
}

function scaleArrows(arrows, scale) {
  if (!Array.isArray(arrows)) return arrows;
  return arrows.map(function (arrow) {
    return scalePoint(arrow, ["x1", "y1", "x2", "y2"], scale);
  });
}

function scaleCustomMap(customMap, scale) {
  if (!customMap || typeof customMap !== "object" || !Array.isArray(customMap.shapes)) return customMap;
  return {
    ...customMap,
    shapes: customMap.shapes.map(function (shape) {
      return scalePoint(shape, ["x", "y", "width", "height"], scale);
    }),
  };
}

export function parseScenario(text) {
  const sc = JSON.parse(text);
  if (!sc || !Array.isArray(sc.units) || !Array.isArray(sc.phases) || sc.phases.length < 1) {
    throw new Error("Invalid tactic scenario.");
  }
  const scale = battlefieldScale(sc);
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
      units: scalePhaseUnits(p.units || {}, scale),
      arrows: scaleArrows(Array.isArray(p.arrows) ? p.arrows : [], scale),
    };
  });
  const scenario = { title: sc.title || "Untitled Tactic", units: units, phases: phases };
  const customMap = normalizeCustomMap(scaleCustomMap(sc.customMap, scale));
  if (customMap) scenario.customMap = customMap;
  return scenario;
}
