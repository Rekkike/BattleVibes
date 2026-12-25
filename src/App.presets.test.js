import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GameRoot, equivalentPresetId, presetFactory } from "./App.jsx";
import { GAMES } from "./games/registry.js";
import { getDoctrinesForGame } from "./doctrines/registry.js";
import { makeBlank } from "./model/presets.js";

function selectorOptions(gameId) {
  const markup = renderToStaticMarkup(React.createElement(GameRoot, {
    selection: { screen: "animator", activeGameId: gameId },
    onSelect: function () {},
  }));
  const select = markup.match(/<select data-preset-selector[^>]*>([\s\S]*?)<\/select>/);
  expect(select).not.toBeNull();
  return Array.from(select[1].matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)).map(function (match) {
    return { value: match[1], label: match[2] };
  });
}

describe("expanded starting-scenario selector", () => {
  for (const game of GAMES) {
    it("pins every option value and label under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      expect(selectorOptions(game.id)).toEqual([
        { value: "hammer", label: "Preset: Hammer and Anvil" },
        { value: "double", label: "Preset: Double Envelopment" },
        { value: "blank", label: "Preset: Blank canvas" },
        ...doctrines.slice(2).map(function (entry) {
          return { value: entry.id, label: "Preset: " + entry.name };
        }),
      ]);
    });

    it("uses the exact doctrine library factories under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      for (let index = 0; index < doctrines.length; index++) {
        const entry = doctrines[index];
        const key = index === 0 ? "hammer" : index === 1 ? "double" : entry.id;
        const factory = presetFactory(key, game.id);
        expect(factory).toBe(entry.make);
        const first = factory();
        const second = factory();
        expect(first).toEqual(entry.make());
        expect(second).toEqual(first);
        expect(second).not.toBe(first);
      }
      expect(presetFactory("blank", game.id)).toBe(makeBlank);
      expect(presetFactory("missing", game.id)).toBeNull();
    });
  }

  it("maps registry-specific selections between games without changing legacy or custom markers", () => {
    const tk = getDoctrinesForGame("three-kingdoms");
    const custom = getDoctrinesForGame("custom-battle");
    for (let index = 2; index < tk.length; index++) {
      expect(equivalentPresetId(tk[index].id, "custom-battle")).toBe(custom[index].id);
      expect(equivalentPresetId(custom[index].id, "three-kingdoms")).toBe(tk[index].id);
    }
    for (const marker of ["hammer", "double", "blank", "custom"]) {
      expect(equivalentPresetId(marker, "three-kingdoms")).toBe(marker);
      expect(equivalentPresetId(marker, "custom-battle")).toBe(marker);
    }
  });
});
