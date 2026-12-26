import { describe, it, expect } from "vitest";
import { CUSTOM_ROSTER } from "./registry.js";
import { initialArmySelection, armySelectionReducer, getLoadedRoster } from "./selection.js";

describe("custom army loading state", () => {
  it("starts with no loaded army", () => {
    expect(initialArmySelection).toEqual({});
    expect(getLoadedRoster("custom-battle", initialArmySelection)).toEqual([]);
    expect(getLoadedRoster("missing-game", initialArmySelection)).toEqual([]);
  });

  it("loads the Custom battle roster without a faction", () => {
    const loaded = armySelectionReducer(initialArmySelection, {
      type: "load-army",
      gameId: "custom-battle",
    });
    expect(loaded).toEqual({ "custom-battle": { factionId: null } });
    expect(getLoadedRoster("custom-battle", loaded)).toBe(CUSTOM_ROSTER);
    expect(initialArmySelection).toEqual({});
    expect(armySelectionReducer(loaded, {
      type: "load-army",
      gameId: "custom-battle",
    })).toBe(loaded);
  });

  it("ignores invalid loads without partial updates", () => {
    const loaded = armySelectionReducer(initialArmySelection, {
      type: "load-army",
      gameId: "custom-battle",
    });
    expect(armySelectionReducer(loaded, {
      type: "load-army",
      gameId: "missing-game",
    })).toBe(loaded);
    expect(armySelectionReducer(loaded, { type: "unknown" })).toBe(loaded);
  });
});
