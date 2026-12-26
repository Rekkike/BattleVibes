import { describe, expect, it, vi } from "vitest";
import { makeBlank } from "../model/presets.js";
import { DOCTRINES } from "./registry.js";
import { exportDoctrineScenario, replaceScenarioWithDoctrine } from "./loading.js";

const ALL_VERSIONS = DOCTRINES.flatMap(function (entry) { return entry.versions; });

describe("doctrine versions integration", () => {
  it("pins sixteen versions across the eight doctrines", () => {
    expect(ALL_VERSIONS).toHaveLength(16);
    expect(new Set(ALL_VERSIONS.map(function (version) { return version.id; })).size).toBe(16);
    expect(new Set(ALL_VERSIONS.map(function (version) { return version.make; })).size).toBe(16);
  });

  for (const version of ALL_VERSIONS) {
    it("loads and directly exports the deep " + version.name + " layout", () => {
      const current = makeBlank();
      const loaded = replaceScenarioWithDoctrine(current, version);
      expect(loaded).toEqual(version.make());
      expect(loaded).not.toBe(current);
      expect(current).toEqual(makeBlank());
      const exportGif = vi.fn();
      exportDoctrineScenario(version, exportGif);
      expect(exportGif).toHaveBeenCalledOnce();
      const exported = exportGif.mock.calls[0][0];
      expect(exported).toEqual(version.make());
      expect(exported).not.toBe(loaded);
      expect(current).toEqual(makeBlank());
    });
  }
});
