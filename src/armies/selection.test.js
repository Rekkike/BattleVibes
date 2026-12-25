import { describe, it, expect } from "vitest";
import { CUSTOM_ROSTER, FACTIONS } from "./registry.js";
import { initialArmySelection, armySelectionReducer, getLoadedFaction, getLoadedRoster } from "./selection.js";

describe("army loading state", () => {
  it("starts with no loaded army under either game", () => {
    expect(initialArmySelection).toEqual({});
    expect(getLoadedRoster("three-kingdoms", initialArmySelection)).toEqual([]);
    expect(getLoadedRoster("custom-battle", initialArmySelection)).toEqual([]);
  });

  for (const faction of FACTIONS) {
    it("loads " + faction.name + " and displays only its roster", () => {
      const loaded = armySelectionReducer(initialArmySelection, {
        type: "load-army",
        gameId: "three-kingdoms",
        factionId: faction.id,
      });
      expect(loaded).toEqual({ "three-kingdoms": { factionId: faction.id } });
      expect(getLoadedFaction("three-kingdoms", loaded)).toBe(faction);
      expect(getLoadedRoster("three-kingdoms", loaded)).toBe(faction.roster);
      expect(getLoadedRoster("custom-battle", loaded)).toEqual([]);
      expect(initialArmySelection).toEqual({});
    });
  }

  it("loads the Custom battle roster without a faction", () => {
    const loaded = armySelectionReducer(initialArmySelection, {
      type: "load-army",
      gameId: "custom-battle",
      factionId: null,
    });
    expect(loaded).toEqual({ "custom-battle": { factionId: null } });
    expect(getLoadedFaction("custom-battle", loaded)).toBeNull();
    expect(getLoadedRoster("custom-battle", loaded)).toBe(CUSTOM_ROSTER);
  });

  it("retains each game's loaded army when switching games", () => {
    const tk = armySelectionReducer(initialArmySelection, {
      type: "load-army",
      gameId: "three-kingdoms",
      factionId: "shu",
    });
    const both = armySelectionReducer(tk, {
      type: "load-army",
      gameId: "custom-battle",
      factionId: null,
    });
    expect(getLoadedFaction("three-kingdoms", both).id).toBe("shu");
    expect(getLoadedRoster("custom-battle", both)).toBe(CUSTOM_ROSTER);
    expect(tk).toEqual({ "three-kingdoms": { factionId: "shu" } });
  });

  it("ignores invalid loads without partial updates", () => {
    const loaded = armySelectionReducer(initialArmySelection, {
      type: "load-army",
      gameId: "three-kingdoms",
      factionId: "wei",
    });
    expect(armySelectionReducer(loaded, {
      type: "load-army",
      gameId: "three-kingdoms",
      factionId: "missing-faction",
    })).toBe(loaded);
    expect(armySelectionReducer(loaded, {
      type: "load-army",
      gameId: "missing-game",
      factionId: null,
    })).toBe(loaded);
    expect(armySelectionReducer(loaded, { type: "unknown" })).toBe(loaded);
  });
});
