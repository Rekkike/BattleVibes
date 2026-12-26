import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  Animator,
  SINGLE_GAME,
  FullscreenButton,
  FullscreenControls,
  FullscreenMap,
  initialInterfaceState,
  interfaceReducer,
} from "./App.jsx";
import { makeHammerAnvil } from "./model/presets.js";
import { W, H } from "./model/scenario.js";

function renderAnimator() {
  return renderToStaticMarkup(React.createElement(Animator, { game: SINGLE_GAME }));
}

function panelTag(markup, panelId) {
  const match = markup.match(new RegExp("<div[^>]*data-panel=\"" + panelId + "\"[^>]*>"));
  expect(match).not.toBeNull();
  return match[0];
}

describe("dominant map interface", () => {
  it("pins three accessible tabs and keeps every existing feature mounted", () => {
    const markup = renderAnimator();
    expect(markup).toContain("data-panel-tabs");
    expect(markup).toContain("role=\"tablist\"");
    expect(markup.match(/data-panel-tab=/g)).toHaveLength(3);
    expect(markup.match(/role=\"tabpanel\"/g)).toHaveLength(3);
    for (const panelId of ["scenario", "forces", "doctrines"]) {
      expect(markup).toContain("id=\"tab-" + panelId + "\"");
      expect(markup).toContain("aria-controls=\"panel-" + panelId + "\"");
      expect(markup).toContain("id=\"panel-" + panelId + "\"");
      expect(markup).toContain("aria-labelledby=\"tab-" + panelId + "\"");
    }
    expect(panelTag(markup, "scenario")).not.toContain("hidden=");
    expect(panelTag(markup, "forces")).toContain("hidden=");
    expect(panelTag(markup, "doctrines")).toContain("hidden=");
    for (const feature of [
      "data-doctrine-library",
      "data-army-panel",
      "data-generic-cards",
      "data-mode=\"author\"",
      "Export GIF",
      "Export PNG",
      "Save JSON",
      "Load JSON",
      "id=\"battle-map\"",
      "Phases",
      "Units",
      "Arrows in phase",
      "Legend",
    ]) {
      expect(markup).toContain(feature);
    }
  });

  it("keeps the battle map dominant in the normal layout", () => {
    const markup = renderAnimator();
    expect(markup).toContain("data-map-dominant");
    const mapCard = markup.match(new RegExp("<div[^>]*data-map-dominant[^>]*>"))[0];
    expect(mapCard).toContain("lg:flex-1");
    expect(mapCard).toContain("w-full");
    const workspace = markup.match(new RegExp("<div[^>]*data-map-workspace[^>]*>"))[0];
    expect(workspace).toContain("lg:flex-row");
    expect(workspace).toContain("data-fullscreen-active=\"false\"");
  });

  it("changes tabs without discarding panel state", () => {
    const forces = interfaceReducer(initialInterfaceState, { type: "select-panel", panelId: "forces" });
    expect(forces).toEqual({ activePanel: "forces", fullscreen: false });
    const doctrines = interfaceReducer(forces, { type: "select-panel", panelId: "doctrines" });
    expect(doctrines.activePanel).toBe("doctrines");
    expect(interfaceReducer(doctrines, { type: "select-panel", panelId: "unknown" })).toBe(doctrines);
    expect(interfaceReducer(doctrines, { type: "unknown" })).toBe(doctrines);
  });

  it("toggles the fullscreen presentation and clears it for authoring", () => {
    const fullscreen = interfaceReducer(initialInterfaceState, { type: "toggle-fullscreen" });
    expect(fullscreen.fullscreen).toBe(true);
    expect(interfaceReducer(fullscreen, { type: "toggle-fullscreen" }).fullscreen).toBe(false);
    expect(interfaceReducer(fullscreen, { type: "enter-author-mode" })).toEqual({
      activePanel: "scenario",
      fullscreen: false,
    });
  });

  it("wires the fullscreen action in both states and keeps playback beside the map", () => {
    const markup = renderAnimator();
    expect(markup).toContain("data-map-workspace");
    expect(markup).toContain("Fullscreen");
    expect(markup).toContain("Play");
    expect(markup).toContain("aria-label=\"Playback position\"");
    expect(markup).not.toContain("data-fullscreen-overlay");
    const onToggle = vi.fn();
    const button = FullscreenButton({ fullscreen: true, disabled: false, onToggle: onToggle });
    expect(button.props.children).toBe("Exit fullscreen");
    expect(button.props["aria-pressed"]).toBe(true);
    button.props.onClick();
    expect(onToggle).toHaveBeenCalledOnce();
    const buttonMarkup = renderToStaticMarkup(React.createElement(FullscreenButton, {
      fullscreen: false,
      disabled: false,
      onToggle: function () {},
    }));
    expect(buttonMarkup).toContain("aria-pressed=\"false\"");
    expect(buttonMarkup).toContain("Fullscreen");
  });
});

describe("fullscreen presentation mode", () => {
  const scenario = makeHammerAnvil();
  const nPh = scenario.phases.length;

  function renderFullscreen(overrides) {
    return renderToStaticMarkup(React.createElement(FullscreenMap, {
      scenario: scenario,
      f: 0,
      playing: false,
      nPh: nPh,
      speed: 1,
      loopOn: true,
      gameId: "custom-battle",
      mapId: "parchment",
      onPlay: function () {},
      onScrub: function () {},
      onSpeedChange: function () {},
      onLoopChange: function () {},
      onExit: function () {},
      ...overrides,
    }));
  }

  it("renders the battlefield canvas at the native model resolution inside the overlay", () => {
    const markup = renderFullscreen();
    expect(markup).toContain("data-fullscreen-overlay");
    expect(markup).toContain("fixed inset-0");
    const canvas = markup.match(new RegExp("<canvas[^>]*data-fullscreen-canvas[^>]*>"))[0];
    expect(canvas).toContain("width=\"" + W + "\"");
    expect(canvas).toContain("height=\"" + H + "\"");
    expect(canvas).toContain("style=\"");
  });

  it("keeps playback controls and an explicit exit inside the fullscreen", () => {
    const markup = renderFullscreen();
    expect(markup).toContain("data-fullscreen-controls");
    expect(markup).toContain("Play");
    expect(markup).toContain("aria-label=\"Playback position\"");
    expect(markup).toContain("0.5x");
    expect(markup).toContain("Loop");
    expect(markup).toContain("data-fullscreen-exit");
    expect(markup).toContain("Exit fullscreen");
  });

  it("wires the exit action and the playback actions", () => {
    const onExit = vi.fn();
    const onPlay = vi.fn();
    const onScrub = vi.fn();
    const element = FullscreenControls({
      playing: true,
      f: 0,
      nPh: nPh,
      speed: 1,
      loopOn: true,
      onPlay: onPlay,
      onScrub: onScrub,
      onSpeedChange: function () {},
      onLoopChange: function () {},
      onExit: onExit,
    });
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
    const exit = findAll(element, function (node) {
      return node.type === "button" && node.props["data-fullscreen-exit"] !== undefined;
    })[0];
    expect(exit).toBeDefined();
    exit.props.onClick();
    expect(onExit).toHaveBeenCalledOnce();
    const play = findAll(element, function (node) {
      return node.type === "button" && node.props.children === "Pause";
    })[0];
    expect(play).toBeDefined();
    play.props.onClick();
    expect(onPlay).toHaveBeenCalledOnce();
    const scrub = findAll(element, function (node) {
      return node.type === "input" && node.props["aria-label"] === "Playback position";
    })[0];
    expect(scrub).toBeDefined();
    scrub.props.onChange({ target: { value: "2.5" } });
    expect(onScrub).toHaveBeenCalledWith(2.5);
  });
});
