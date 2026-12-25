import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import App, { Animator, GameRoot } from "./App.jsx";
import { GAMES } from "./games/registry.js";
import { initialSelection } from "./games/selection.js";
import { W, H, UNIT_TYPES, ARROW_STYLES } from "./model/scenario.js";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./model/presets.js";

const PRESETS = [
  { label: "Preset: Hammer and Anvil", make: makeHammerAnvil, title: "Hammer and Anvil" },
  { label: "Preset: Double Envelopment", make: makeDoubleEnvelopment, title: "Double Envelopment" },
  { label: "Preset: Blank canvas", make: makeBlank, title: "Untitled Tactic" },
];

const EXPORT_CONTROLS = ["Export GIF", "Export PNG", "Save JSON", "Load JSON"];
const ARROW_STYLE_IDS = ["charge", "maneuver", "enemy"];

function renderSelection(selection) {
  return renderToStaticMarkup(React.createElement(GameRoot, {
    selection: selection,
    onSelect: function () {},
  }));
}

function selectedGameId(markup) {
  const select = markup.match(/<select id="active-game"[^>]*>([\s\S]*?)<\/select>/);
  expect(select).not.toBeNull();
  const options = select[1].match(/<option[^>]*>/g) || [];
  const selected = options.find(function (option) {
    return option.includes("selected=");
  });
  expect(selected).toBeDefined();
  return selected.match(/value="([^"]+)"/)[1];
}

function withoutGameControls(markup) {
  return markup
    .replace(/<label for="active-game"[\s\S]*?<\/select>/, "")
    .replace(/<label for="battle-map"[\s\S]*?<\/select>/, "")
    .replace(/<div class="flex items-center gap-1.5"><label for="online-map"[\s\S]*?<\/select><\/div>/, "")
    .replace(/<section data-army-panel[\s\S]*?<\/section>/, "")
    .replace(/<section data-doctrine-library[\s\S]*?<\/section>/, "")
    .replace(/value="tk-/g, "value=\"custom-");
}

describe("opening game selector", () => {
  it("is the initial application screen", () => {
    const markup = renderToStaticMarkup(React.createElement(App));
    expect(markup).toBe(renderSelection(initialSelection));
    expect(markup).toContain("Select a game to open the tactic animator.");
    expect(markup.match(/data-game-id=/g)).toHaveLength(2);
    expect(markup).not.toContain("<canvas");
    expect(markup).not.toContain("Export GIF");
    for (const game of GAMES) {
      expect(markup).toContain("data-game-id=\"" + game.id + "\"");
      expect(markup).toContain(game.name);
      expect(markup).toContain(game.description);
    }
  });

  for (const game of GAMES) {
    it("opens the animator with " + game.name + " active after selection", () => {
      const markup = renderSelection({ screen: "animator", activeGameId: game.id });
      expect(markup).toContain("<canvas");
      expect(markup).toContain("width=\"" + W + "\"");
      expect(markup).toContain("height=\"" + H + "\"");
      expect(markup).toContain("id=\"active-game\"");
      expect(selectedGameId(markup)).toBe(game.id);
      expect(markup).toContain(game.name);
    });
  }

  it("keeps the same unkeyed animator mounted when switching games", () => {
    const first = GameRoot({
      selection: { screen: "animator", activeGameId: "three-kingdoms" },
      onSelect: function () {},
    });
    const second = GameRoot({
      selection: { screen: "animator", activeGameId: "custom-battle" },
      onSelect: function () {},
    });
    expect(first.type).toBe(Animator);
    expect(second.type).toBe(Animator);
    expect(first.key).toBeNull();
    expect(second.key).toBeNull();
    expect(first.props.game.id).toBe("three-kingdoms");
    expect(second.props.game.id).toBe("custom-battle");
  });
});

describe("v0 feature parity", () => {
  const markupByGame = GAMES.map(function (game) {
    return renderSelection({ screen: "animator", activeGameId: game.id });
  });

  it("renders the same animator features under both games", () => {
    expect(withoutGameControls(markupByGame[1])).toBe(withoutGameControls(markupByGame[0]));
  });

  for (let i = 0; i < GAMES.length; i++) {
    const game = GAMES[i];
    const markup = markupByGame[i];

    describe(game.name, () => {
      it("offers every global unit type", () => {
        expect(Object.keys(UNIT_TYPES)).toEqual(["infantry", "spearmen", "archers", "cavalry", "general"]);
        for (const unitType of Object.values(UNIT_TYPES)) {
          expect(markup).toContain(unitType.label);
        }
      });

      it("offers all three global arrow styles and the arrow tool", () => {
        expect(Object.keys(ARROW_STYLES)).toEqual(ARROW_STYLE_IDS);
        expect(markup).toContain("Draw arrow");
      });

      it("offers the same three global presets", () => {
        for (const preset of PRESETS) {
          expect(markup).toContain(preset.label);
          expect(preset.make().title).toBe(preset.title);
        }
      });

      it("offers every export path", () => {
        for (const control of EXPORT_CONTROLS) {
          expect(markup).toContain(control);
        }
      });

      it("offers the v0 playback, speed, loop, and editing controls", () => {
        for (const control of ["Play", "Loop", "0.5x", "1x", "2x", "Hold s", "Move s", "Select / move"]) {
          expect(markup).toContain(control);
        }
        expect(markup).toContain("Drag a unit to set its position in the selected phase.");
      });
    });
  }
});
