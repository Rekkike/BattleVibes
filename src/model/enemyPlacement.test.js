import { describe, it, expect } from "vitest";
import { appendRosterUnitToScenario } from "./placement.js";
import { GENERIC_CARDS } from "./genericCards.js";
import { FACTIONS } from "../armies/registry.js";
import { makeHammerAnvil } from "./presets.js";
import { unitPos, posAtPhase, arrowGeom } from "./scenario.js";
import { buildFrameList } from "./timeline.js";
import { drawScene } from "../draw.js";

function noOpContext() {
  return new Proxy({}, {
    get: function (object, key) {
      if (!(key in object)) object[key] = function () {};
      return object[key];
    },
    set: function (object, key, value) {
      object[key] = value;
      return true;
    },
  });
}

function expectOrdinaryEnemyUnit(entry) {
  const base = makeHammerAnvil();
  const id = "enemy-" + entry.id;
  const next = appendRosterUnitToScenario(base, entry, id, "enemy");
  const added = next.units[next.units.length - 1];
  expect(added).toEqual({ id: id, name: entry.name, type: entry.type, side: "enemy" });
  expect(next.phases[0].units[id]).toEqual({ x: 259, y: 40 });
  expect(posAtPhase(next, id, 2)).toEqual({ x: 259, y: 40 });
  const animated = {
    ...next,
    phases: next.phases.map(function (phase, index) {
      if (index !== 1) return phase;
      return { ...phase, units: { ...phase.units, [id]: { x: 800, y: 120 } } };
    }),
  };
  expect(unitPos(animated, id, 0.5)).toEqual({ x: 529.5, y: 80 });
  const geometry = arrowGeom({
    x1: 0,
    y1: 0,
    x2: 0,
    y2: 0,
    bend: 0,
    fromUnit: id,
    toUnit: null,
  }, animated, 0.5);
  expect(geometry.x1).toBe(529.5);
  expect(geometry.y1).toBe(80);
  const exported = JSON.parse(JSON.stringify(animated));
  expect(exported.units[exported.units.length - 1]).toEqual(added);
  expect(base).toEqual(makeHammerAnvil());
}

describe("enemy-side placement", () => {
  it("supports every generic card as an ordinary animated enemy unit", () => {
    for (const card of GENERIC_CARDS) expectOrdinaryEnemyUnit(card);
  });

  it("supports faction roster units as enemies without changing the roster", () => {
    for (const faction of FACTIONS) {
      expectOrdinaryEnemyUnit(faction.roster[0]);
      expect(faction.roster[0].side).toBeUndefined();
    }
  });

  it("keeps an implied-enemy scenario valid without placing enemy units", () => {
    const scenario = {
      title: "Implied enemy",
      units: [{ id: "own", name: "Own", type: "infantry", side: "own" }],
      phases: [{ name: "Phase 1", units: { own: { x: 340, y: 280 } }, arrows: [] }],
    };
    expect(scenario.units.every(function (unit) { return unit.side === "own"; })).toBe(true);
    for (const f of buildFrameList(1, 0.8, 1.2, 12)) {
      expect(function () {
        drawScene(noOpContext(), scenario, f, { editor: false, gameId: "custom-battle", mapId: "parchment" });
      }).not.toThrow();
    }
  });
});
