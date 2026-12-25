import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { GameRoot, MapAuthoringPanel, MapSelectionOptions } from "../App.jsx";
import { GAMES } from "../games/registry.js";
import { CUSTOM_MAP_ID, TERRAIN_TYPES } from "../model/customMap.js";
import { getMapsForGame } from "./registry.js";

function renderPanel(customMap, selectedShapeId) {
  return renderToStaticMarkup(React.createElement(MapAuthoringPanel, {
    customMap: customMap,
    selectedShapeId: selectedShapeId || null,
    shapeKind: "water",
    onShapeKindChange: function () {},
    onCreateMap: function () {},
    onAddShape: function () {},
    onSelectShape: function () {},
    onMoveShape: function () {},
    onResizeShape: function () {},
    onRestyleShape: function () {},
    onDeleteShape: function () {},
  }));
}

function findNode(node, predicate) {
  if (Array.isArray(node)) {
    for (const child of node) {
      const match = findNode(child, predicate);
      if (match) return match;
    }
    return null;
  }
  if (!node || typeof node !== "object") return null;
  if (predicate(node)) return node;
  return findNode(node.props && node.props.children, predicate);
}

function textOf(node) {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (!node || typeof node !== "object") return "";
  return textOf(node.props && node.props.children);
}

function panelProps(overrides) {
  return {
    customMap: {
      version: 1,
      shapes: [{ id: "terrain", kind: "water", x: 10, y: 20, width: 100, height: 50 }],
    },
    selectedShapeId: "terrain",
    shapeKind: "water",
    onShapeKindChange: vi.fn(),
    onCreateMap: vi.fn(),
    onAddShape: vi.fn(),
    onSelectShape: vi.fn(),
    onMoveShape: vi.fn(),
    onResizeShape: vi.fn(),
    onRestyleShape: vi.fn(),
    onDeleteShape: vi.fn(),
    ...overrides,
  };
}

describe("map authoring interface", () => {
  it("shows the create action when the scenario has no authored map", () => {
    const markup = renderPanel(null);
    expect(markup).toContain("data-map-authoring");
    expect(markup).toContain("Create custom map");
    expect(markup).not.toContain("id=\"terrain-kind\"");
  });

  it("offers all five terrain styles and the empty-map guidance", () => {
    const markup = renderPanel({ version: 1, shapes: [] });
    expect(markup).toContain("+ Add terrain");
    expect(markup).toContain("No terrain shapes have been added.");
    for (const kind of Object.keys(TERRAIN_TYPES)) {
      expect(markup).toContain("value=\"" + kind + "\"");
      expect(markup).toContain(TERRAIN_TYPES[kind].label);
    }
  });

  it("shows selection, geometry, restyle, and delete controls for a shape", () => {
    const markup = renderPanel({
      version: 1,
      shapes: [{ id: "terrain", kind: "hill", x: 10, y: 20, width: 100, height: 50 }],
    }, "terrain");
    expect(markup).toContain("data-terrain-shape=\"terrain\"");
    expect(markup).toContain("data-selected-terrain");
    expect(markup).toContain("id=\"terrain-x\"");
    expect(markup).toContain("id=\"terrain-y\"");
    expect(markup).toContain("id=\"terrain-width\"");
    expect(markup).toContain("id=\"terrain-height\"");
    expect(markup).toContain("value=\"100\"");
    expect(markup).toContain("Delete terrain");
  });

  it("wires every panel editing control to its authoring callback", () => {
    const props = panelProps();
    const tree = MapAuthoringPanel(props);
    const x = findNode(tree, function (node) { return node.props && node.props.id === "terrain-x"; });
    const y = findNode(tree, function (node) { return node.props && node.props.id === "terrain-y"; });
    const width = findNode(tree, function (node) { return node.props && node.props.id === "terrain-width"; });
    const height = findNode(tree, function (node) { return node.props && node.props.id === "terrain-height"; });
    const style = findNode(tree, function (node) { return node.props && node.props.id === "terrain-style"; });
    const kind = findNode(tree, function (node) { return node.props && node.props.id === "terrain-kind"; });
    const shape = findNode(tree, function (node) { return node.props && node.props["data-terrain-shape"] === "terrain"; });
    const add = findNode(tree, function (node) { return textOf(node) === "+ Add terrain"; });
    const remove = findNode(tree, function (node) { return textOf(node).trim() === "Delete terrain"; });
    x.props.onChange({ target: { value: "125" } });
    y.props.onChange({ target: { value: "30" } });
    width.props.onChange({ target: { value: "200" } });
    height.props.onChange({ target: { value: "80" } });
    style.props.onChange({ target: { value: "field" } });
    kind.props.onChange({ target: { value: "road" } });
    shape.props.onClick();
    add.props.onClick();
    remove.props.onClick();
    expect(props.onMoveShape).toHaveBeenNthCalledWith(1, "terrain", 125, 20);
    expect(props.onMoveShape).toHaveBeenNthCalledWith(2, "terrain", 10, 30);
    expect(props.onResizeShape).toHaveBeenNthCalledWith(1, "terrain", 200, 50);
    expect(props.onResizeShape).toHaveBeenNthCalledWith(2, "terrain", 100, 80);
    expect(props.onRestyleShape).toHaveBeenCalledWith("terrain", "field");
    expect(props.onShapeKindChange).toHaveBeenCalledWith("road");
    expect(props.onSelectShape).toHaveBeenCalledWith("terrain");
    expect(props.onAddShape).toHaveBeenCalledOnce();
    expect(props.onDeleteShape).toHaveBeenCalledWith("terrain");
  });

  it("wires the create-map action", () => {
    const props = panelProps({ customMap: null, selectedShapeId: null });
    const tree = MapAuthoringPanel(props);
    const create = findNode(tree, function (node) { return textOf(node).trim() === "Create custom map"; });
    create.props.onClick();
    expect(props.onCreateMap).toHaveBeenCalledOnce();
  });

  for (const game of GAMES) {
    it("adds the custom option only when available under " + game.name, () => {
      const fixed = renderToStaticMarkup(React.createElement(MapSelectionOptions, {
        game: game,
        customMapAvailable: false,
      }));
      const authored = renderToStaticMarkup(React.createElement(MapSelectionOptions, {
        game: game,
        customMapAvailable: true,
      }));
      expect(fixed.match(/<option/g)).toHaveLength(getMapsForGame(game.id).length);
      expect(fixed).not.toContain("value=\"" + CUSTOM_MAP_ID + "\"");
      expect(authored.match(/<option/g)).toHaveLength(getMapsForGame(game.id).length + 1);
      expect(authored).toContain("value=\"" + CUSTOM_MAP_ID + "\"");
      expect(authored).toContain("Custom map");
    });

    it("opens in animate mode with the authoring action available under " + game.name, () => {
      const markup = renderToStaticMarkup(React.createElement(GameRoot, {
        selection: { screen: "animator", activeGameId: game.id },
        onSelect: function () {},
      }));
      expect(markup).toContain("data-mode=\"animate\"");
      expect(markup).toContain("data-mode=\"author\"");
      expect(markup).toContain("Author map");
      expect(markup).not.toContain("data-map-authoring");
      expect(markup).toContain("<canvas");
      expect(markup).toContain("Play");
    });
  }
});
