import { describe, it, expect } from "vitest";
import { W, H } from "./scenario.js";
import { makeHammerAnvil } from "./presets.js";
import {
  CUSTOM_MAP_ID,
  CUSTOM_MAP_VERSION,
  MIN_TERRAIN_SIZE,
  TERRAIN_TYPES,
  normalizeTerrainShape,
  normalizeCustomMap,
  defaultTerrainShape,
  createCustomMap,
  addTerrainShape,
  moveTerrainShape,
  resizeTerrainShape,
  restyleTerrainShape,
  deleteTerrainShape,
} from "./customMap.js";

function scenarioWithShape() {
  return addTerrainShape(createCustomMap(makeHammerAnvil()), defaultTerrainShape("xt1", "water", 0));
}

describe("custom map authoring model", () => {
  it("pins the shape vocabulary, colors, and geometry limits", () => {
    expect(CUSTOM_MAP_ID).toBe("custom");
    expect(CUSTOM_MAP_VERSION).toBe(1);
    expect(MIN_TERRAIN_SIZE).toBe(12);
    expect(TERRAIN_TYPES).toEqual({
      water: { label: "Water", fill: "#dbeafe", stroke: null },
      field: { label: "Field", fill: "#fbbf24", stroke: null },
      road: { label: "Road", fill: "#9ca3af", stroke: null },
      forest: { label: "Forest", fill: "#111827", stroke: null },
      hill: { label: "Hill", fill: "#ffffff", stroke: "#9ca3af" },
    });
  });

  it("creates an optional custom map without changing units or phases", () => {
    const base = makeHammerAnvil();
    const created = createCustomMap(base);
    expect(created.customMap).toEqual({ version: 1, shapes: [] });
    expect(created.units).toBe(base.units);
    expect(created.phases).toBe(base.phases);
    expect(base.customMap).toBeUndefined();
    expect(createCustomMap(created)).toBe(created);
  });

  it("places deterministic default rectangles inside the battlefield", () => {
    expect(defaultTerrainShape("xt1", "water", 0)).toEqual({
      id: "xt1",
      kind: "water",
      x: 72,
      y: 72,
      width: 240,
      height: 120,
    });
    expect(defaultTerrainShape("xt2", "field", 1)).toEqual({
      id: "xt2",
      kind: "field",
      x: 96,
      y: 90,
      width: 240,
      height: 120,
    });
    expect(defaultTerrainShape("xt3", "unknown", 0)).toBeNull();
  });

  it("adds a shape immutably and rejects duplicate or invalid shapes", () => {
    const created = createCustomMap(makeHammerAnvil());
    const shape = defaultTerrainShape("xt1", "water", 0);
    const added = addTerrainShape(created, shape);
    expect(added.customMap.shapes).toEqual([shape]);
    expect(added.units).toBe(created.units);
    expect(added.phases).toBe(created.phases);
    expect(created.customMap.shapes).toEqual([]);
    expect(addTerrainShape(added, shape)).toBe(added);
    expect(addTerrainShape(added, { id: "bad", kind: "unknown" })).toBe(added);
  });

  it("moves a shape and clamps it to the battlefield", () => {
    const base = scenarioWithShape();
    const moved = moveTerrainShape(base, "xt1", 125, 140);
    expect(moved.customMap.shapes[0]).toMatchObject({ x: 125, y: 140, width: 240, height: 120 });
    expect(base.customMap.shapes[0]).toMatchObject({ x: 72, y: 72 });
    const clamped = moveTerrainShape(base, "xt1", W + 100, -100);
    expect(clamped.customMap.shapes[0]).toMatchObject({ x: W - 240, y: 0 });
    expect(moveTerrainShape(base, "missing", 10, 10)).toBe(base);
  });

  it("resizes a shape with minimum and battlefield bounds", () => {
    const base = scenarioWithShape();
    const resized = resizeTerrainShape(base, "xt1", 360, 180);
    expect(resized.customMap.shapes[0]).toMatchObject({ width: 360, height: 180 });
    expect(base.customMap.shapes[0]).toMatchObject({ width: 240, height: 120 });
    const clamped = resizeTerrainShape(base, "xt1", W + 100, 1);
    expect(clamped.customMap.shapes[0]).toMatchObject({
      x: 0,
      width: W,
      height: MIN_TERRAIN_SIZE,
    });
    expect(resizeTerrainShape(base, "missing", 20, 20)).toBe(base);
  });

  it("restyles every supported shape without changing its geometry", () => {
    const base = scenarioWithShape();
    for (const kind of Object.keys(TERRAIN_TYPES)) {
      const restyled = restyleTerrainShape(base, "xt1", kind);
      expect(restyled.customMap.shapes[0]).toEqual({
        ...base.customMap.shapes[0],
        kind: kind,
      });
    }
    expect(base.customMap.shapes[0].kind).toBe("water");
    expect(restyleTerrainShape(base, "xt1", "unknown")).toBe(base);
    expect(restyleTerrainShape(base, "missing", "field")).toBe(base);
  });

  it("deletes only the requested shape", () => {
    const first = scenarioWithShape();
    const base = addTerrainShape(first, defaultTerrainShape("xt2", "field", 1));
    const deleted = deleteTerrainShape(base, "xt1");
    expect(deleted.customMap.shapes.map(function (shape) { return shape.id; })).toEqual(["xt2"]);
    expect(base.customMap.shapes).toHaveLength(2);
    expect(deleteTerrainShape(base, "missing")).toBe(base);
  });

  it("normalizes loaded geometry and removes unsupported styles and duplicate ids", () => {
    const normalized = normalizeCustomMap({
      version: 99,
      shapes: [
        { id: "a", kind: "hill", x: -10, y: 20, width: 100, height: 50, color: "#123456" },
        { id: "a", kind: "field", x: 0, y: 0, width: 20, height: 20 },
        { id: "b", kind: "unknown", x: 0, y: 0, width: 20, height: 20 },
        { id: "c", kind: "road", x: W, y: H, width: 20, height: 20 },
      ],
    });
    expect(normalized).toEqual({
      version: 1,
      shapes: [
        { id: "a", kind: "hill", x: 0, y: 20, width: 100, height: 50 },
        { id: "c", kind: "road", x: W - 20, y: H - 20, width: 20, height: 20 },
      ],
    });
    expect(normalized.shapes[0].color).toBeUndefined();
    expect(normalizeCustomMap(null)).toBeNull();
    expect(normalizeCustomMap({})).toBeNull();
    expect(normalizeTerrainShape(null)).toBeNull();
  });

  it("keeps every editing operation a no-op without a custom map", () => {
    const base = makeHammerAnvil();
    const shape = defaultTerrainShape("xt1", "water", 0);
    expect(addTerrainShape(base, shape)).toBe(base);
    expect(moveTerrainShape(base, "xt1", 1, 2)).toBe(base);
    expect(resizeTerrainShape(base, "xt1", 20, 20)).toBe(base);
    expect(restyleTerrainShape(base, "xt1", "field")).toBe(base);
    expect(deleteTerrainShape(base, "xt1")).toBe(base);
    expect(base.customMap).toBeUndefined();
  });
});
