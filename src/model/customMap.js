import { W, H, COL } from "./scenario.js";

export const CUSTOM_MAP_ID = "custom";
export const CUSTOM_MAP_VERSION = 1;
export const MIN_TERRAIN_SIZE = 12;

export const TERRAIN_TYPES = Object.freeze({
  water: Object.freeze({ label: "Water", fill: COL.blueLight, stroke: null }),
  field: Object.freeze({ label: "Field", fill: COL.amber, stroke: null }),
  road: Object.freeze({ label: "Road", fill: COL.gray, stroke: null }),
  forest: Object.freeze({ label: "Forest", fill: COL.ink, stroke: null }),
  hill: Object.freeze({ label: "Hill", fill: COL.white, stroke: COL.gray }),
});

function numberOr(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

export function normalizeTerrainShape(shape) {
  if (!shape || typeof shape !== "object") return null;
  const id = String(shape.id || "").trim();
  const kind = String(shape.kind || "");
  if (!id || !TERRAIN_TYPES[kind]) return null;
  const width = clamp(Math.round(numberOr(shape.width, 120)), MIN_TERRAIN_SIZE, W);
  const height = clamp(Math.round(numberOr(shape.height, 120)), MIN_TERRAIN_SIZE, H);
  const x = clamp(Math.round(numberOr(shape.x, 0)), 0, W - width);
  const y = clamp(Math.round(numberOr(shape.y, 0)), 0, H - height);
  return { id: id, kind: kind, x: x, y: y, width: width, height: height };
}

export function normalizeCustomMap(customMap) {
  if (!customMap || typeof customMap !== "object" || !Array.isArray(customMap.shapes)) return null;
  const ids = new Set();
  const shapes = [];
  for (const raw of customMap.shapes) {
    const shape = normalizeTerrainShape(raw);
    if (!shape || ids.has(shape.id)) continue;
    ids.add(shape.id);
    shapes.push(shape);
  }
  return { version: CUSTOM_MAP_VERSION, shapes: shapes };
}

export function defaultTerrainShape(id, kind, index) {
  const step = Math.max(0, Math.floor(numberOr(index, 0))) % 8;
  return normalizeTerrainShape({
    id: id,
    kind: kind,
    x: 72 + step * 24,
    y: 72 + step * 18,
    width: 240,
    height: 120,
  });
}

export function createCustomMap(scenario) {
  if (normalizeCustomMap(scenario.customMap)) return scenario;
  return {
    ...scenario,
    customMap: { version: CUSTOM_MAP_VERSION, shapes: [] },
  };
}

function updateCustomMap(scenario, update) {
  const current = normalizeCustomMap(scenario.customMap);
  if (!current) return scenario;
  const next = update(current);
  if (next === current) return scenario;
  return { ...scenario, customMap: next };
}

export function addTerrainShape(scenario, shape) {
  const normalized = normalizeTerrainShape(shape);
  if (!normalized) return scenario;
  return updateCustomMap(scenario, function (current) {
    if (current.shapes.some(function (entry) { return entry.id === normalized.id; })) return current;
    return { version: CUSTOM_MAP_VERSION, shapes: [...current.shapes, normalized] };
  });
}

export function moveTerrainShape(scenario, shapeId, x, y) {
  return updateCustomMap(scenario, function (current) {
    if (!current.shapes.some(function (shape) { return shape.id === shapeId; })) return current;
    return {
      version: CUSTOM_MAP_VERSION,
      shapes: current.shapes.map(function (shape) {
        return shape.id === shapeId ? normalizeTerrainShape({ ...shape, x: x, y: y }) : shape;
      }),
    };
  });
}

export function resizeTerrainShape(scenario, shapeId, width, height) {
  return updateCustomMap(scenario, function (current) {
    if (!current.shapes.some(function (shape) { return shape.id === shapeId; })) return current;
    return {
      version: CUSTOM_MAP_VERSION,
      shapes: current.shapes.map(function (shape) {
        return shape.id === shapeId ? normalizeTerrainShape({ ...shape, width: width, height: height }) : shape;
      }),
    };
  });
}

export function restyleTerrainShape(scenario, shapeId, kind) {
  if (!TERRAIN_TYPES[kind]) return scenario;
  return updateCustomMap(scenario, function (current) {
    const selected = current.shapes.find(function (shape) { return shape.id === shapeId; });
    if (!selected || selected.kind === kind) return current;
    return {
      version: CUSTOM_MAP_VERSION,
      shapes: current.shapes.map(function (shape) {
        return shape.id === shapeId ? { ...shape, kind: kind } : shape;
      }),
    };
  });
}

export function deleteTerrainShape(scenario, shapeId) {
  return updateCustomMap(scenario, function (current) {
    if (!current.shapes.some(function (shape) { return shape.id === shapeId; })) return current;
    return {
      version: CUSTOM_MAP_VERSION,
      shapes: current.shapes.filter(function (shape) { return shape.id !== shapeId; }),
    };
  });
}
