import { describe, it, expect } from "vitest";
import { DEFAULT_MAP_ID, MAPS_BY_GAME, getMapById, getMapsForGame } from "./registry.js";
import { initialMapSelection, mapIdForGame } from "./selection.js";
import { PALETTE } from "../model/scenario.js";

function idsAndNames(maps) {
  return maps.map(function (map) {
    return { id: map.id, name: map.name };
  });
}

describe("single-game map library", () => {
  it("pins only the shared custom-battle parchment entry", () => {
    expect(Object.keys(MAPS_BY_GAME)).toEqual(["custom-battle"]);
    expect(idsAndNames(getMapsForGame("custom-battle"))).toEqual([
      { id: "parchment", name: "Blank parchment" },
    ]);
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

  it("provides the blank parchment default", () => {
    expect(DEFAULT_MAP_ID).toBe("parchment");
    expect(getMapById("custom-battle", DEFAULT_MAP_ID).name).toBe("Blank parchment");
    expect(mapIdForGame(initialMapSelection, "custom-battle")).toBe(DEFAULT_MAP_ID);
    expect(getMapById("custom-battle", "missing-map")).toBeNull();
  });
});
