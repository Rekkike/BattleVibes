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

describe("authored map selection", () => {
  it("accepts the custom entry only when the active scenario carries an authored map", () => {
    expect(loadCustom("three-kingdoms", false)).toBe(initialMapSelection);
    expect(loadCustom("custom-battle", false)).toBe(initialMapSelection);
    const loaded = loadCustom("three-kingdoms", true);
    expect(loaded).toEqual({ "three-kingdoms": CUSTOM_MAP_ID });
    expect(mapIdForGame(loaded, "three-kingdoms", true)).toBe(CUSTOM_MAP_ID);
    expect(mapIdForGame(loaded, "three-kingdoms", false)).toBe("parchment");
    expect(mapIdForGame(loaded, "custom-battle", true)).toBe("parchment");
  });

  it("rejects custom selection for an unknown game without partial updates", () => {
    expect(loadCustom("missing-game", true)).toBe(initialMapSelection);
    expect(mapIdForGame({ "missing-game": CUSTOM_MAP_ID }, "missing-game", true)).toBe("parchment");
  });

  it("keeps fixed maps available before and after custom selection", () => {
    const custom = loadCustom("three-kingdoms", true);
    const fixed = mapSelectionReducer(custom, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "guandu-plain",
      customMapAvailable: true,
    });
    expect(mapIdForGame(fixed, "three-kingdoms", true)).toBe("guandu-plain");
    const parchment = mapSelectionReducer(custom, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "parchment",
      customMapAvailable: true,
    });
    expect(parchment).toEqual({ "three-kingdoms": "parchment" });
    expect(mapIdForGame(parchment, "three-kingdoms", true)).toBe("parchment");
  });

  it("remembers custom and fixed selections independently by game", () => {
    const custom = loadCustom("three-kingdoms", true);
    const both = mapSelectionReducer(custom, {
      type: "load-map",
      gameId: "custom-battle",
      mapId: "parchment",
      customMapAvailable: true,
    });
    expect(mapIdForGame(both, "three-kingdoms", true)).toBe(CUSTOM_MAP_ID);
    expect(mapIdForGame(both, "custom-battle", true)).toBe("parchment");
  });
});
