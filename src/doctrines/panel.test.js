import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { DoctrineLibrary } from "../App.jsx";
import { DOCTRINES } from "./registry.js";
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

const ALL_VERSIONS = DOCTRINES.flatMap(function (entry) { return entry.versions; });

describe("doctrine library panel", () => {
  it("browses every doctrine version and both actions", () => {
    const markup = renderToStaticMarkup(React.createElement(DoctrineLibrary, {
      onLoad: function () {},
      onExport: function () {},
    }));
    expect(markup.match(/data-doctrine-load=/g)).toHaveLength(ALL_VERSIONS.length);
    expect(markup.match(/data-doctrine-export=/g)).toHaveLength(ALL_VERSIONS.length);
    for (const entry of DOCTRINES) {
      expect(markup).toContain(entry.name);
      expect(markup).toContain(entry.description);
    }
    for (const version of ALL_VERSIONS) {
      expect(markup).toContain(version.name);
      expect(markup).toContain(version.description);
      expect(markup).toContain("data-doctrine-version=\"" + version.id + "\"");
      expect(markup).toContain("data-doctrine-load=\"" + version.id + "\"");
      expect(markup).toContain("data-doctrine-export=\"" + version.id + "\"");
    }
  });

  it("marks the seven legacy versions clearly and leaves the pilot versions unmarked", () => {
    const markup = renderToStaticMarkup(React.createElement(DoctrineLibrary, {
      onLoad: function () {},
      onExport: function () {},
    }));
    const legacyVersions = ALL_VERSIONS.filter(function (version) { return version.legacy; });
    const pilotVersions = ALL_VERSIONS.filter(function (version) { return !version.legacy; });
    expect(legacyVersions).toHaveLength(7);
    expect(pilotVersions.map(function (version) { return version.id; })).toEqual([
      "hammer-anvil-minimal",
      "hammer-anvil-anchor",
    ]);
    expect(markup.match(/data-legacy-marking/g)).toHaveLength(7);
    expect(markup.match(/data-legacy="true"/g)).toHaveLength(7);
    expect(markup.match(/data-legacy="false"/g)).toHaveLength(2);
    expect(markup).toContain("Legacy version. This scenario is unchanged.");
  });

  it("does not load on render or direct export, and loads only from the load action", () => {
    const version = DOCTRINES[0].versions[0];
    const onLoad = vi.fn();
    const onExport = vi.fn();
    const element = DoctrineLibrary({ onLoad: onLoad, onExport: onExport });
    expect(onLoad).not.toHaveBeenCalled();
    expect(onExport).not.toHaveBeenCalled();
    const exportButton = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-export"] === version.id;
    })[0];
    exportButton.props.onClick();
    expect(onExport).toHaveBeenCalledWith(version);
    expect(onLoad).not.toHaveBeenCalled();
    const loadButton = findAll(element, function (node) {
      return node.type === "button" && node.props["data-doctrine-load"] === version.id;
    })[0];
    loadButton.props.onClick();
    expect(onLoad).toHaveBeenCalledWith(version);
    expect(onLoad).toHaveBeenCalledTimes(1);
  });

  it("disables direct export while an export is running without disabling load", () => {
    const element = DoctrineLibrary({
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
    const doctrine = DOCTRINES[2];
    const loaded = replaceScenarioWithDoctrine(current, doctrine);
    expect(loaded).toEqual(doctrine.make());
    expect(loaded).not.toBe(current);
    expect(current).toEqual(makeBlank());
    expect(replaceScenarioWithDoctrine(current, doctrine)).not.toBe(loaded);
    expect(current).toEqual(makeBlank());
  });

  it("loads a version scenario through the same helper", () => {
    const current = makeBlank();
    const version = DOCTRINES[0].versions[1];
    const loaded = replaceScenarioWithDoctrine(current, version);
    expect(loaded).toEqual(version.make());
    expect(loaded.title).toBe("Hammer and Anvil (Anchor)");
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
