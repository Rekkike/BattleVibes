import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { GameRoot } from "../App.jsx";
import { GAMES } from "../games/registry.js";
import { getMapsForGame } from "./registry.js";

function renderAnimator(gameId) {
  return renderToStaticMarkup(React.createElement(GameRoot, {
    selection: { screen: "animator", activeGameId: gameId },
    onSelect: function () {},
  }));
}

function mapControl(markup) {
  const match = markup.match(/<select id="battle-map"[^>]*>([\s\S]*?)<\/select>/);
  expect(match).not.toBeNull();
  return match[1];
}

describe("map loader interface", () => {
  for (const game of GAMES) {
    it("offers exactly the active game's maps under " + game.name, () => {
      const markup = renderAnimator(game.id);
      const control = mapControl(markup);
      const options = control.match(/<option[^>]*>[^<]*<\/option>/g) || [];
      expect(options).toHaveLength(getMapsForGame(game.id).length);
      for (const map of getMapsForGame(game.id)) {
        expect(control).toContain("value=\"" + map.id + "\"");
        expect(control).toContain(map.name);
      }
      expect(control).toContain("value=\"parchment\" selected=\"\"");
      for (const controlName of ["Export GIF", "Export PNG", "Save JSON", "Load JSON"]) {
        expect(markup).toContain(controlName);
      }
    });
  }
});
