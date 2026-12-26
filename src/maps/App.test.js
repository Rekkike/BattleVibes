import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { Animator, SINGLE_GAME } from "../App.jsx";
import { getMapsForGame } from "./registry.js";

function renderAnimator() {
  return renderToStaticMarkup(React.createElement(Animator, { game: SINGLE_GAME }));
}

function mapControl(markup) {
  const match = markup.match(/<select id="battle-map"[^>]*>([\s\S]*?)<\/select>/);
  expect(match).not.toBeNull();
  return match[1];
}

describe("single-game map loader interface", () => {
  it("offers exactly the shared custom-battle maps", () => {
    const markup = renderAnimator();
    const control = mapControl(markup);
    const options = control.match(/<option[^>]*>[^<]*<\/option>/g) || [];
    const maps = getMapsForGame("custom-battle");
    expect(options).toHaveLength(maps.length);
    for (const map of maps) {
      expect(control).toContain("value=\"" + map.id + "\"");
      expect(control).toContain(map.name);
    }
    expect(control).toContain("value=\"parchment\" selected=\"\"");
    expect(control).not.toContain("guandu-plain");
    expect(control).not.toContain("chi-bi-river");
    expect(markup).not.toContain("id=\"online-map\"");
    for (const controlName of ["Export GIF", "Export PNG", "Save JSON", "Load JSON"]) {
      expect(markup).toContain(controlName);
    }
  });
});
