import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import App, { Animator, SINGLE_GAME } from "./App.jsx";
import { W, H, UNIT_TYPES, ARROW_STYLES } from "./model/scenario.js";
import { makeHammerAnvil, makeDoubleEnvelopment, makeBlank } from "./model/presets.js";

const PRESETS = [
  { label: "Preset: Hammer and Anvil", make: makeHammerAnvil, title: "Hammer and Anvil (Anchor)" },
  { label: "Preset: Double Envelopment", make: makeDoubleEnvelopment, title: "Double Envelopment (Anchor)" },
  { label: "Preset: Blank canvas", make: makeBlank, title: "Untitled Tactic" },
];

const EXPORT_CONTROLS = ["Export GIF", "Export PNG", "Save JSON", "Load JSON"];
const ARROW_STYLE_IDS = ["charge", "maneuver", "enemy"];

function renderAnimator() {
  return renderToStaticMarkup(React.createElement(Animator, { game: SINGLE_GAME }));
}

describe("single-game opening", () => {
  it("opens directly into the animator without game options", () => {
    const markup = renderToStaticMarkup(React.createElement(App));
    expect(markup).toBe(renderAnimator());
    expect(markup).toContain("<canvas");
    expect(markup).toContain("width=\"" + W + "\"");
    expect(markup).toContain("height=\"" + H + "\"");
    expect(markup).toContain("Export GIF");
    expect(markup).not.toContain("Select a game to open the tactic animator.");
    expect(markup).not.toContain("data-game-id=");
    expect(markup).not.toContain("id=\"active-game\"");
    expect(markup).not.toContain("Total War: Three Kingdoms");
  });

  it("removes the online-map and faction controls", () => {
    const markup = renderAnimator();
    expect(markup).not.toContain("id=\"online-map\"");
    expect(markup).not.toContain("data-map-attribution");
    expect(markup).not.toContain("aria-label=\"Faction\"");
    expect(markup).not.toContain("Choose faction");
  });
});

describe("v0 feature parity in the single game", () => {
  const markup = renderAnimator();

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
