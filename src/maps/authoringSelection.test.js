import { describe, it, expect } from "vitest";
import { CUSTOM_MAP_ID } from "../model/customMap.js";
import { initialMapSelection, mapIdForGame, mapSelectionReducer } from "./selection.js";

function loadCustom(gameId, available) {
  return mapSelectionReducer(initialMapSelection, {
    type: "load-map",
    gameId: gameId,
    mapId: CUSTOM_MAP_ID,
    customMapAvailable: available,
  });
}

describe("authored map selection in the single game", () => {
  it("accepts the custom entry only when the active scenario carries an authored map", () => {
    expect(loadCustom("custom-battle", false)).toBe(initialMapSelection);
    const loaded = loadCustom("custom-battle", true);
    expect(loaded).toEqual({ "custom-battle": CUSTOM_MAP_ID });
    expect(mapIdForGame(loaded, "custom-battle", true)).toBe(CUSTOM_MAP_ID);
    expect(mapIdForGame(loaded, "custom-battle", false)).toBe("parchment");
  });

  it("rejects custom selection for an unknown game without partial updates", () => {
    expect(loadCustom("missing-game", true)).toBe(initialMapSelection);
    expect(mapIdForGame({ "missing-game": CUSTOM_MAP_ID }, "missing-game", true)).toBe("parchment");
  });

  it("keeps parchment available before and after custom selection", () => {
    const custom = loadCustom("custom-battle", true);
    const parchment = mapSelectionReducer(custom, {
      type: "load-map",
      gameId: "custom-battle",
      mapId: "parchment",
      customMapAvailable: true,
    });
    expect(parchment).toEqual({ "custom-battle": "parchment" });
    expect(mapIdForGame(parchment, "custom-battle", true)).toBe("parchment");
  });
});
