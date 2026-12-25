import { describe, it, expect } from "vitest";
import { appendRosterUnitToScenario, appendUnitToScenario } from "../model/placement.js";
import { UNIT_TYPES, unitPos, posAtPhase, arrowGeom } from "../model/scenario.js";
import { makeHammerAnvil } from "../model/presets.js";
import { CUSTOM_ROSTER, FACTIONS } from "./registry.js";

function expectOrdinaryOwnUnit(entry) {
  const base = makeHammerAnvil();
  const unit = { id: "xu-" + entry.id, name: entry.name, type: entry.type, side: "own" };
  const next = appendRosterUnitToScenario(base, entry, unit.id);
  expect(next.units).toHaveLength(base.units.length + 1);
  expect(next.units[next.units.length - 1]).toEqual(unit);
  expect(next.phases[0].units[unit.id]).toEqual({ x: 368, y: 280 });
  expect(next.phases[0].arrows).toBe(base.phases[0].arrows);
  for (let i = 1; i < base.phases.length; i++) {
    expect(next.phases[i]).toBe(base.phases[i]);
  }
  expect(posAtPhase(next, unit.id, 2)).toEqual({ x: 368, y: 280 });
  expect(unitPos(next, unit.id, 1.5)).toEqual({ x: 368, y: 280 });
  expect(UNIT_TYPES[unit.type]).toBeDefined();
  const geometry = arrowGeom({
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    bend: 0,
    fromUnit: unit.id,
    toUnit: null,
  }, next, 1.5);
  expect(geometry.x1).toBe(368);
  expect(geometry.y1).toBe(280);
  expect(base).toEqual(makeHammerAnvil());
}

describe("army unit placement integration", () => {
  for (const faction of FACTIONS) {
    it("adds every " + faction.name + " roster unit as an ordinary own unit", () => {
      for (const entry of faction.roster) expectOrdinaryOwnUnit(entry);
    });
  }

  it("adds every Custom battle roster unit with the same behavior", () => {
    for (const entry of CUSTOM_ROSTER) expectOrdinaryOwnUnit(entry);
  });

  it("appends rather than replacing the current scenario", () => {
    const base = makeHammerAnvil();
    const first = appendUnitToScenario(base, {
      id: "xu-first",
      name: "First",
      type: "infantry",
      side: "own",
    });
    const second = appendUnitToScenario(first, {
      id: "xu-second",
      name: "Second",
      type: "archers",
      side: "own",
    });
    expect(second.units.map(function (unit) { return unit.id; })).toEqual([
      ...base.units.map(function (unit) { return unit.id; }),
      "xu-first",
      "xu-second",
    ]);
    expect(second.phases).toHaveLength(base.phases.length);
    expect(first.units).toHaveLength(base.units.length + 1);
  });
});
