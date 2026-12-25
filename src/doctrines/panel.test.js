import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { DoctrineLibrary } from "../App.jsx";
import { GAMES, getGameById } from "../games/registry.js";
import { getDoctrinesForGame } from "./registry.js";
import { exportDoctrineScenario, replaceScenarioWithDoctrine } from "./loading.js";
import { makeBlank } from "../model/presets.js";

function findAll(node, predicate, results) {
  results = results || [];
  if (!node || typeof node !== "object") return results;
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, predicate, results);
    return results;
  }
  if (predicate(node)) results.push(node);
  if (node.props) findAll(node.props.children, predicate, results);
  return results;
}

describe("doctrine library panel", () => {
  for (const game of GAMES) {
    it("browses every doctrine and both actions under " + game.name, () => {
      const doctrines = getDoctrinesForGame(game.id);
      const markup = renderToStaticMarkup(React.createElement(DoctrineLibrary, {
        game: game,
        onLoad: function () {},
        onExport: function () {},
      }));
      expect(markup.match(/data-doctrine-load=/g)).toHaveLength(doctrines.length);
      expect(markup.match(/data-doctrine-export=/g)).toHaveLength(doctrines.length);
      for (const entry of doctrines) {
        expect(markup).toContain(entry.name);
        expect(markup).toContain(entry.description);
        expect(markup).toContain("data-doctrine-load=\"" + entry.id + "\"");
        expect(markup).toContain("data-doctrine-export=\"" + entry.id + "\"");
      }
    });
  }

  it("does not load on render or direct export, and loads only from the load action", () => {
    const game = getGameById("custom-battle");
    const entry = getDoctrinesForGame(game.id)[0];
    const onLoad = vi.fn();
    const onExport = vi.fn();
    const element = DoctrineLibrary({ game: game, onLoad: onLoad, onExport: onExport });
    expect(onLoad).not.toHaveBeenCalled();
    expect(onExport).not.toHaveBeenCalled();
    const exportButton = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-export"] === entry.id;
    })[0];
    exportButton.props.onClick();
    expect(onExport).toHaveBeenCalledWith(entry);
    expect(onLoad).not.toHaveBeenCalled();
    const loadButton = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-load"] === entry.id;
    })[0];
    loadButton.props.onClick();
    expect(onLoad).toHaveBeenCalledWith(entry);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it("disables direct export while an export is running without disabling load", () => {
    const game = getGameById("three-kingdoms");
    const element = DoctrineLibrary({
      game: game,
      onLoad: function () {},
      onExport: function () {},
      exporting: true,
    });
    const exportButtons = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-export"];
    });
    const loadButtons = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-load"];
    });
    expect(exportButtons.every(function (button) { return button.props.disabled; })).toBe(true);
    expect(loadButtons.every(function (button) { return !button.props.disabled; })).toBe(true);
  });
});

describe("doctrine scenario loading", () => {
  it("replaces the scenario only when the load helper is explicitly called", () => {
    const current = makeBlank();
    const doctrine = getDoctrinesForGame("custom-battle")[2];
    const loaded = replaceScenarioWithDoctrine(current, doctrine);
    expect(loaded).toEqual(doctrine.make());
    expect(loaded).not.toBe(current);
    expect(current).toEqual(makeBlank());
    expect(replaceScenarioWithDoctrine(current, doctrine)).not.toBe(loaded);
    expect(current).toEqual(makeBlank());
  });

  it("sends a fresh doctrine scenario to the existing GIF exporter", () => {
    const scenario = makeBlank();
    const doctrine = { make: vi.fn(function () { return scenario; }) };
    const exportGif = vi.fn();
    exportDoctrineScenario(doctrine, exportGif);
    expect(doctrine.make).toHaveBeenCalledTimes(1);
    expect(exportGif).toHaveBeenCalledWith(scenario);
    expect(exportGif).toHaveBeenCalledTimes(1);
  });
});
