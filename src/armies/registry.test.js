import { describe, it, expect } from "vitest";
import { CUSTOM_ROSTER, FACTIONS, getFactionById } from "./registry.js";
import { UNIT_TYPES } from "../model/scenario.js";

const EXPECTED_FACTIONS = [
  {
    id: "wei",
    name: "Cao Wei",
    roster: [
      { id: "wei-infantry", name: "Wei Sword Infantry", type: "infantry" },
      { id: "wei-spearmen", name: "Wei Spearmen", type: "spearmen" },
      { id: "wei-archers", name: "Wei Archers", type: "archers" },
      { id: "wei-cavalry", name: "Wei Heavy Cavalry", type: "cavalry" },
      { id: "wei-general", name: "Wei General", type: "general" },
    ],
  },
  {
    id: "shu",
    name: "Shu Han",
    roster: [
      { id: "shu-infantry", name: "Shu Sword Infantry", type: "infantry" },
      { id: "shu-spearmen", name: "Shu Spearmen", type: "spearmen" },
      { id: "shu-archers", name: "Shu Archers", type: "archers" },
      { id: "shu-cavalry", name: "Shu Cavalry", type: "cavalry" },
      { id: "shu-general", name: "Shu General", type: "general" },
    ],
  },
  {
    id: "wu",
    name: "Sun Wu",
    roster: [
      { id: "wu-infantry", name: "Wu Sword Infantry", type: "infantry" },
      { id: "wu-spearmen", name: "Wu Spearmen", type: "spearmen" },
      { id: "wu-archers", name: "Wu Archers", type: "archers" },
      { id: "wu-cavalry", name: "Wu Cavalry", type: "cavalry" },
      { id: "wu-general", name: "Wu General", type: "general" },
    ],
  },
];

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

describe("faction and army registries", () => {
  it("pins the three factions and their exact rosters", () => {
    expect(FACTIONS.map(function (faction) {
      return { id: faction.id, name: faction.name, roster: content(faction.roster) };
    })).toEqual(EXPECTED_FACTIONS);
    for (const faction of FACTIONS) {
      expect(getFactionById(faction.id)).toBe(faction);
      expect(faction.roster.map(function (entry) { return entry.type; }))
        .toEqual(["infantry", "spearmen", "archers", "cavalry", "general"]);
    }
    expect(getFactionById("missing-faction")).toBeNull();
  });

  it("pins the faction-free Custom battle roster", () => {
    expect(content(CUSTOM_ROSTER)).toEqual(EXPECTED_CUSTOM_ROSTER);
    for (const entry of CUSTOM_ROSTER) {
      expect(UNIT_TYPES[entry.type]).toBeDefined();
    }
  });
});
