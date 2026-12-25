import { describe, it, expect } from "vitest";
import { DEFAULT_MAP_ID, MAPS_BY_GAME, getMapById, getMapsForGame } from "./registry.js";
import { initialMapSelection, mapIdForGame, mapSelectionReducer } from "./selection.js";
import { PALETTE } from "../model/scenario.js";

const EXPECTED_LIBRARIES = {
  "custom-battle": [
    { id: "parchment", name: "Blank parchment" },
  ],
  "three-kingdoms": [
    { id: "parchment", name: "Blank parchment" },
    { id: "guandu-plain", name: "Guandu Plain" },
    { id: "chi-bi-river", name: "Chi Bi River" },
  ],
};

function idsAndNames(maps) {
  return maps.map(function (map) {
    return { id: map.id, name: map.name };
  });
}

describe("per-game map libraries", () => {
  it("pins the chosen ids and names for each game", () => {
    expect(Object.keys(MAPS_BY_GAME).sort()).toEqual(["custom-battle", "three-kingdoms"]);
    for (const gameId of Object.keys(EXPECTED_LIBRARIES)) {
      expect(idsAndNames(getMapsForGame(gameId))).toEqual(EXPECTED_LIBRARIES[gameId]);
    }
    expect(getMapsForGame("missing-game")).toEqual([]);
  });

  it("uses only colors from the existing twelve-color palette", () => {
    const paletteHex = PALETTE.map(function (rgb) {
      return "#" + rgb.map(function (channel) {
        return channel.toString(16).padStart(2, "0");
      }).join("");
    });
    for (const maps of Object.values(MAPS_BY_GAME)) {
      for (const map of maps) {
        expect(map.description.trim().length).toBeGreaterThan(0);
        for (const color of map.colors) {
          expect(paletteHex).toContain(color);
        }
      }
    }
  });

  it("provides the blank parchment default under both games", () => {
    expect(DEFAULT_MAP_ID).toBe("parchment");
    for (const gameId of Object.keys(EXPECTED_LIBRARIES)) {
      expect(getMapById(gameId, DEFAULT_MAP_ID).name).toBe("Blank parchment");
      expect(mapIdForGame(initialMapSelection, gameId)).toBe(DEFAULT_MAP_ID);
    }
    expect(getMapById("three-kingdoms", "missing-map")).toBeNull();
  });
});

describe("map loading state", () => {
  it("changes only the background selection for the active game", () => {
    const loaded = mapSelectionReducer(initialMapSelection, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "guandu-plain",
    });
    expect(loaded).toEqual({ "three-kingdoms": "guandu-plain" });
    expect(initialMapSelection).toEqual({});
    expect(mapIdForGame(loaded, "three-kingdoms")).toBe("guandu-plain");
    expect(mapIdForGame(loaded, "custom-battle")).toBe("parchment");
  });

  it("remembers maps independently when switching games", () => {
    const tk = mapSelectionReducer(initialMapSelection, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "chi-bi-river",
    });
    const both = mapSelectionReducer(tk, {
      type: "load-map",
      gameId: "custom-battle",
      mapId: "parchment",
    });
    expect(mapIdForGame(both, "three-kingdoms")).toBe("chi-bi-river");
    expect(mapIdForGame(both, "custom-battle")).toBe("parchment");
    expect(tk).toEqual({ "three-kingdoms": "chi-bi-river" });
  });

  it("ignores unknown maps, games, and actions without partial updates", () => {
    const loaded = mapSelectionReducer(initialMapSelection, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "guandu-plain",
    });
    expect(mapSelectionReducer(loaded, {
      type: "load-map",
      gameId: "three-kingdoms",
      mapId: "missing-map",
    })).toBe(loaded);
    expect(mapSelectionReducer(loaded, {
      type: "load-map",
      gameId: "missing-game",
      mapId: "parchment",
    })).toBe(loaded);
    expect(mapSelectionReducer(loaded, { type: "unknown" })).toBe(loaded);
  });
});
