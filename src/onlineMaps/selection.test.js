import { describe, it, expect } from "vitest";
import { ONLINE_MAPS } from "./registry.js";
import { initialOnlineMapSelection, onlineMapIdForGame, onlineMapSelectionReducer } from "./selection.js";

describe("online map selection state", () => {
  it("starts without an online map", () => {
    expect(initialOnlineMapSelection).toEqual({});
    expect(onlineMapIdForGame(initialOnlineMapSelection, "three-kingdoms")).toBeNull();
    expect(onlineMapIdForGame(initialOnlineMapSelection, "custom-battle")).toBeNull();
  });

  for (const map of ONLINE_MAPS) {
    it("loads and clears " + map.id + " without mutating prior state", () => {
      const loaded = onlineMapSelectionReducer(initialOnlineMapSelection, {
        type: "load-online-map",
        gameId: "three-kingdoms",
        mapId: map.id,
      });
      expect(loaded).toEqual({ "three-kingdoms": map.id });
      expect(onlineMapIdForGame(loaded, "three-kingdoms")).toBe(map.id);
      expect(initialOnlineMapSelection).toEqual({});
      const cleared = onlineMapSelectionReducer(loaded, {
        type: "clear-online-map",
        gameId: "three-kingdoms",
      });
      expect(cleared).toEqual({});
      expect(onlineMapIdForGame(cleared, "three-kingdoms")).toBeNull();
      expect(loaded).toEqual({ "three-kingdoms": map.id });
    });
  }

  it("retains the Three Kingdoms choice while Custom battle is active", () => {
    const loaded = onlineMapSelectionReducer(initialOnlineMapSelection, {
      type: "load-online-map",
      gameId: "three-kingdoms",
      mapId: "red-cliffs-208",
    });
    expect(onlineMapIdForGame(loaded, "custom-battle")).toBeNull();
    expect(onlineMapIdForGame(loaded, "three-kingdoms")).toBe("red-cliffs-208");
  });

  it("ignores invalid loads and unknown actions without partial updates", () => {
    const loaded = onlineMapSelectionReducer(initialOnlineMapSelection, {
      type: "load-online-map",
      gameId: "three-kingdoms",
      mapId: "guandu-200",
    });
    const invalidActions = [
      { type: "load-online-map", gameId: "three-kingdoms", mapId: "missing-map" },
      { type: "load-online-map", gameId: "custom-battle", mapId: "guandu-200" },
      { type: "load-online-map", gameId: "missing-game", mapId: "guandu-200" },
      { type: "unknown", gameId: "three-kingdoms", mapId: "red-cliffs-208" },
    ];
    for (const action of invalidActions) {
      expect(onlineMapSelectionReducer(loaded, action)).toBe(loaded);
    }
    expect(onlineMapSelectionReducer(loaded, {
      type: "load-online-map",
      gameId: "three-kingdoms",
      mapId: "guandu-200",
    })).toBe(loaded);
    expect(onlineMapSelectionReducer(initialOnlineMapSelection, {
      type: "clear-online-map",
      gameId: "three-kingdoms",
    })).toBe(initialOnlineMapSelection);
  });
});
