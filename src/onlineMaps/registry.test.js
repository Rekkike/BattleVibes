import { describe, it, expect } from "vitest";
import { ONLINE_MAPS, getOnlineMapById, getOnlineMapsForGame } from "./registry.js";

const EXPECTED_MAPS = [
  {
    id: "red-cliffs-208",
    title: "Battle of Red Cliffs, 208",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Battle_of_Red_Cliffs_208_map-en.svg/1280px-Battle_of_Red_Cliffs_208_map-en.svg.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Battle_of_Red_Cliffs_208_map-en.svg",
    author: "Sémhur / Wikimedia Commons",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseVerified: "2026-12-25",
  },
  {
    id: "red-cliffs-208-campaign",
    title: "Red Cliffs campaign sequence, 208",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Battle_of_Red_Cliffs_208_extended_map-en.svg/1280px-Battle_of_Red_Cliffs_208_extended_map-en.svg.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Battle_of_Red_Cliffs_208_extended_map-en.svg",
    author: "Sémhur / Wikimedia Commons",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseVerified: "2026-12-25",
  },
  {
    id: "guandu-200",
    title: "Battle of Guandu, 200",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/4/40/Guanduzhizhan_eng.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Guanduzhizhan_eng.png",
    author: "Zhuwq, with English derivation by Deadkid dk and Underbar dk / Wikimedia Commons",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    licenseVerified: "2026-12-25",
  },
];

describe("online historical map catalog", () => {
  it("pins the curated catalog metadata", () => {
    expect(ONLINE_MAPS).toEqual(EXPECTED_MAPS);
  });

  it("requires source metadata and an allowed open license for every entry", () => {
    for (const map of ONLINE_MAPS) {
      for (const field of ["imageUrl", "sourcePageUrl", "author", "license"]) {
        expect(map[field]).toBeTypeOf("string");
        expect(map[field].length).toBeGreaterThan(0);
      }
      expect(map.imageUrl).toMatch(/^https:\/\//);
      expect(map.sourcePageUrl).toMatch(/^https:\/\//);
      expect(map.license).toMatch(/^(?:Public domain|CC BY(?:-SA)? \d+\.\d+)$/);
      expect(map.licenseUrl).toMatch(/^https:\/\//);
      expect(map.licenseVerified).toBe("2026-12-25");
    }
  });

  it("covers Red Cliffs in 208 and Guandu in 200", () => {
    expect(ONLINE_MAPS.some(function (map) {
      return map.id === "red-cliffs-208" && map.title.includes("208");
    })).toBe(true);
    expect(ONLINE_MAPS.some(function (map) {
      return map.id === "guandu-200" && map.title.includes("200");
    })).toBe(true);
  });

  it("offers the catalog only to Three Kingdoms", () => {
    expect(getOnlineMapsForGame("three-kingdoms")).toBe(ONLINE_MAPS);
    expect(getOnlineMapsForGame("custom-battle")).toEqual([]);
    expect(getOnlineMapsForGame("missing-game")).toEqual([]);
    for (const map of ONLINE_MAPS) {
      expect(getOnlineMapById("three-kingdoms", map.id)).toBe(map);
      expect(getOnlineMapById("custom-battle", map.id)).toBeNull();
    }
    expect(getOnlineMapById("three-kingdoms", "missing-map")).toBeNull();
    expect(getOnlineMapById("three-kingdoms", null)).toBeNull();
  });
});
