import { describe, expect, it, vi } from "vitest";
import { GAMES } from "../games/registry.js";
import { makeBlank } from "../model/presets.js";
import { getDoctrinesForGame } from "./registry.js";
import { exportDoctrineScenario, replaceScenarioWithDoctrine } from "./loading.js";
import { makeFeignedRetreat, makeObliqueOrder, makeAmbush, makeFireAttack } from "./expansion.js";

const DEFINITIONS = [
  {
    id: "feigned-retreat",
    name: "Feigned Retreat",
    description: "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
    make: makeFeignedRetreat,
  },
  {
    id: "oblique-order",
    name: "Oblique Order",
    description: "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
    make: makeObliqueOrder,
  },
  {
    id: "ambush",
    name: "Ambush",
    description: "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
    make: makeAmbush,
  },
  {
    id: "fire-attack",
    name: "Fire Attack",
    description: "Break the enemy formation with fire, then assault the disordered line.",
    make: makeFireAttack,
  },
];

describe("doctrine expansion integration", () => {
  for (const game of GAMES) {
    it("pins the four expansion registry entries under " + game.name, () => {
      const prefix = game.id === "three-kingdoms" ? "tk" : "custom";
      const entries = getDoctrinesForGame(game.id).slice(4);
      expect(entries).toHaveLength(4);
      expect(new Set(entries.map(function (entry) { return entry.make; })).size).toBe(4);
      for (let i = 0; i < DEFINITIONS.length; i++) {
        const definition = DEFINITIONS[i];
        expect(entries[i].id).toBe(prefix + "-" + definition.id);
        expect(entries[i].name).toBe(definition.name);
        expect(entries[i].description).toBe(definition.description);
        expect(entries[i].make).toBe(definition.make);
      }
    });

    for (const definition of DEFINITIONS) {
      it("loads and directly exports the deep " + definition.name + " layout under " + game.name, () => {
        const prefix = game.id === "three-kingdoms" ? "tk" : "custom";
        const entry = getDoctrinesForGame(game.id).find(function (doctrine) {
          return doctrine.id === prefix + "-" + definition.id;
        });
        const current = makeBlank();
        const loaded = replaceScenarioWithDoctrine(current, entry);
        expect(loaded).toEqual(definition.make());
        expect(loaded).not.toBe(current);
        expect(current).toEqual(makeBlank());
        const exportGif = vi.fn();
        exportDoctrineScenario(entry, exportGif);
        expect(exportGif).toHaveBeenCalledOnce();
        const exported = exportGif.mock.calls[0][0];
        expect(exported).toEqual(definition.make());
        expect(exported).not.toBe(loaded);
        expect(current).toEqual(makeBlank());
      });
    }
  }
});
