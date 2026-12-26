import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { ArmyPanel, SINGLE_GAME } from "../App.jsx";
import { CUSTOM_ROSTER } from "./registry.js";
import { initialArmySelection } from "./selection.js";

function props(selection, overrides) {
  return {
    game: SINGLE_GAME,
    selection: selection,
    onLoad: function () {},
    onAddUnit: function () {},
    ...overrides,
  };
}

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

describe("custom army panel", () => {
  it("shows no faction control and offers custom army loading", () => {
    const markup = renderToStaticMarkup(React.createElement(ArmyPanel, props(initialArmySelection)));
    expect(markup).not.toContain("aria-label=\"Faction\"");
    expect(markup).not.toContain("Choose faction");
    expect(markup).toContain("Load army");
  });

  it("wires Custom battle loading without adding units", () => {
    const onLoad = vi.fn();
    const onAddUnit = vi.fn();
    const element = ArmyPanel(props(initialArmySelection, {
      onLoad: onLoad,
      onAddUnit: onAddUnit,
    }));
    const load = findAll(element, function (node) {
      return node.type === "button" && node.props.children === "Load army";
    })[0];
    load.props.onClick();
    expect(onLoad).toHaveBeenCalledWith("custom-battle");
    expect(onAddUnit).not.toHaveBeenCalled();
  });

  it("displays and adds every Custom battle roster entry without a faction", () => {
    const selection = { "custom-battle": { factionId: null } };
    const onAddUnit = vi.fn();
    const panelProps = props(selection, { onAddUnit: onAddUnit });
    const markup = renderToStaticMarkup(React.createElement(ArmyPanel, panelProps));
    expect(markup).toContain("Custom battle roster");
    expect(markup).not.toContain("aria-label=\"Faction\"");
    const buttons = findAll(ArmyPanel(panelProps), function (node) {
      return node.type === "button" && node.props["data-army-unit"];
    });
    expect(buttons).toHaveLength(CUSTOM_ROSTER.length);
    for (const entry of CUSTOM_ROSTER) expect(markup).toContain(entry.name);
    buttons[0].props.onClick();
    expect(onAddUnit).toHaveBeenCalledWith(CUSTOM_ROSTER[0]);
  });
});
