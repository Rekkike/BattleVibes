import { describe, it, expect } from "vitest";
import { CUSTOM_ROSTER } from "./registry.js";
import { UNIT_TYPES } from "../model/scenario.js";

const EXPECTED_CUSTOM_ROSTER = [
  { id: "infantry", name: "Sword infantry", type: "infantry" },
  { id: "spearmen", name: "Spearmen", type: "spearmen" },
  { id: "archers", name: "Archers", type: "archers" },
  { id: "cavalry", name: "Cavalry", type: "cavalry" },
  { id: "general", name: "General", type: "general" },
];

function content(entries) {
  return entries.map(function (entry) {
    return { id: entry.id, name: entry.name, type: entry.type };
  });
}

describe("custom army registry", () => {
  it("pins the faction-free Custom battle roster", () => {
    expect(content(CUSTOM_ROSTER)).toEqual(EXPECTED_CUSTOM_ROSTER);
    for (const entry of CUSTOM_ROSTER) {
      expect(UNIT_TYPES[entry.type]).toBeDefined();
    }
  });
});
