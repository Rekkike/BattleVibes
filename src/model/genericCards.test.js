import { describe, it, expect } from "vitest";
import { UNIT_TYPES } from "./scenario.js";
import { ALL_UNIT_TYPES, GENERIC_CARDS, unitTypeFor } from "./genericCards.js";
import { CUSTOM_ROSTER, FACTIONS } from "../armies/registry.js";

describe("generic unit cards", () => {
  it("pins the universal card set independently of faction rosters", () => {
    expect(GENERIC_CARDS.map(function (card) {
      return { id: card.id, name: card.name, type: card.type };
    })).toEqual([
      { id: "spearmen", name: "Spear infantry", type: "spearmen" },
      { id: "axe", name: "Axe infantry", type: "axe" },
      { id: "guard", name: "Guard infantry", type: "guard" },
      { id: "cavalry", name: "Cavalry", type: "cavalry" },
      { id: "general", name: "General", type: "general" },
    ]);
    for (const faction of FACTIONS) {
      expect(faction.roster.some(function (entry) {
        return entry.type === "axe" || entry.type === "guard";
      })).toBe(false);
    }
    expect(CUSTOM_ROSTER.some(function (entry) {
      return entry.type === "axe" || entry.type === "guard";
    })).toBe(false);
  });

  it("keeps the original five-type palette and rosters unchanged", () => {
    expect(Object.keys(UNIT_TYPES)).toEqual(["infantry", "spearmen", "archers", "cavalry", "general"]);
    expect(Object.keys(ALL_UNIT_TYPES)).toEqual([
      "infantry",
      "spearmen",
      "archers",
      "cavalry",
      "general",
      "axe",
      "guard",
    ]);
    for (const type of Object.keys(UNIT_TYPES)) {
      expect(ALL_UNIT_TYPES[type]).toBe(UNIT_TYPES[type]);
    }
  });

  it("pins the new unit geometries and fill patterns", () => {
    expect(ALL_UNIT_TYPES.axe).toEqual({ label: "Axe infantry", w: 64, h: 28, pattern: "crossed" });
    expect(ALL_UNIT_TYPES.guard).toEqual({ label: "Guard infantry", w: 64, h: 28, pattern: "shields" });
    expect(unitTypeFor("axe")).toBe(ALL_UNIT_TYPES.axe);
    expect(unitTypeFor("guard")).toBe(ALL_UNIT_TYPES.guard);
    expect(unitTypeFor("missing-type")).toBe(ALL_UNIT_TYPES.infantry);
  });
});
