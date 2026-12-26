import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Animator, SINGLE_GAME, presetFactory } from "./App.jsx";
import { DOCTRINES } from "./doctrines/registry.js";
import { makeBlank } from "./model/presets.js";

function selectorOptions() {
  const markup = renderToStaticMarkup(React.createElement(Animator, { game: SINGLE_GAME }));
  const select = markup.match(/<select data-preset-selector[^>]*>([\s\S]*?)<\/select>/);
  expect(select).not.toBeNull();
  return Array.from(select[1].matchAll(/<option value="([^"]+)"[^>]*>([^<]+)<\/option>/g)).map(function (match) {
    return { value: match[1], label: match[2] };
  });
}

describe("expanded starting-scenario selector in the single game", () => {
  it("pins every option value and label", () => {
    expect(selectorOptions()).toEqual([
      { value: "hammer", label: "Preset: Hammer and Anvil" },
      { value: "double", label: "Preset: Double Envelopment" },
      { value: "blank", label: "Preset: Blank canvas" },
      ...DOCTRINES.slice(2).map(function (entry) {
        return { value: entry.id, label: "Preset: " + entry.name };
      }),
    ]);
  });

  it("uses the exact doctrine library factories", () => {
    for (let index = 0; index < DOCTRINES.length; index++) {
      const entry = DOCTRINES[index];
      const key = index === 0 ? "hammer" : index === 1 ? "double" : entry.id;
      const factory = presetFactory(key);
      expect(factory).toBe(entry.make);
      const first = factory();
      const second = factory();
      expect(first).toEqual(entry.make());
      expect(second).toEqual(first);
      expect(second).not.toBe(first);
    }
    expect(presetFactory("blank")).toBe(makeBlank);
    expect(presetFactory("missing")).toBeNull();
  });

  it("uses one unprefixed registry without game-specific mapping", () => {
    expect(DOCTRINES).toHaveLength(8);
    expect(new Set(DOCTRINES.map(function (entry) { return entry.id; })).size).toBe(8);
    for (const entry of DOCTRINES) {
      expect(entry.id).not.toMatch(/^(?:tk|custom)-/);
    }
  });
});
