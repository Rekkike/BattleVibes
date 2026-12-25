import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  GameRoot,
  MapFocusButton,
  initialInterfaceState,
  interfaceReducer,
  mapWorkspaceClass,
} from "./App.jsx";

function renderAnimator() {
  return renderToStaticMarkup(React.createElement(GameRoot, {
    selection: { screen: "animator", activeGameId: "custom-battle" },
    onSelect: function () {},
  }));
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

  it("changes tabs without discarding panel state", () => {
    const forces = interfaceReducer(initialInterfaceState, { type: "select-panel", panelId: "forces" });
    expect(forces).toEqual({ activePanel: "forces", mapFocused: false });
    const doctrines = interfaceReducer(forces, { type: "select-panel", panelId: "doctrines" });
    expect(doctrines.activePanel).toBe("doctrines");
    expect(interfaceReducer(doctrines, { type: "select-panel", panelId: "unknown" })).toBe(doctrines);
    expect(interfaceReducer(doctrines, { type: "unknown" })).toBe(doctrines);
  });

  it("toggles a near-fullscreen workspace and clears focus for authoring", () => {
    const focused = interfaceReducer(initialInterfaceState, { type: "toggle-map-focus" });
    expect(focused.mapFocused).toBe(true);
    expect(mapWorkspaceClass(true)).toContain("fixed inset-0");
    expect(mapWorkspaceClass(true)).toContain("overflow-auto");
    expect(mapWorkspaceClass(false)).not.toContain("fixed inset-0");
    expect(mapWorkspaceClass(false)).toContain("lg:flex-row");
    expect(interfaceReducer(focused, { type: "toggle-map-focus" }).mapFocused).toBe(false);
    expect(interfaceReducer(focused, { type: "enter-author-mode" })).toEqual({
      activePanel: "scenario",
      mapFocused: false,
    });
  });

  it("keeps playback beside the map and wires the focus action in both states", () => {
    const markup = renderAnimator();
    expect(markup).toContain("data-focus-mode=\"inactive\"");
    expect(markup).toContain("data-map-workspace");
    expect(markup).toContain("Focus map");
    expect(markup).toContain("Play");
    expect(markup).toContain("aria-label=\"Playback position\"");
    const onToggle = vi.fn();
    const focusedButton = MapFocusButton({ focused: true, disabled: false, onToggle: onToggle });
    expect(focusedButton.props.children).toBe("Exit focus");
    expect(focusedButton.props["aria-pressed"]).toBe(true);
    focusedButton.props.onClick();
    expect(onToggle).toHaveBeenCalledOnce();
    const focusedMarkup = renderToStaticMarkup(React.createElement(MapFocusButton, {
      focused: true,
      disabled: false,
      onToggle: function () {},
    }));
    expect(focusedMarkup).toContain("aria-pressed=\"true\"");
    expect(focusedMarkup).toContain("Exit focus");
  });
});
