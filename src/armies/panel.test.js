import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { ArmyPanel } from "../App.jsx";
import { getGameById } from "../games/registry.js";
import { CUSTOM_ROSTER, FACTIONS } from "./registry.js";
import { initialArmySelection } from "./selection.js";

function props(gameId, selection, overrides) {
  return {
    game: getGameById(gameId),
    selection: selection,
    factionChoice: "",
    onFactionChoice: function () {},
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

describe("army panel", () => {
  it("shows faction choice for Three Kingdoms and no faction control for Custom battle", () => {
    const tk = renderToStaticMarkup(React.createElement(ArmyPanel, props("three-kingdoms", initialArmySelection)));
    const custom = renderToStaticMarkup(React.createElement(ArmyPanel, props("custom-battle", initialArmySelection)));
    expect(tk).toContain("aria-label=\"Faction\"");
    expect(tk).toContain("Choose faction");
    for (const faction of FACTIONS) expect(tk).toContain(faction.name);
    expect(tk).toContain("Load army");
    expect(custom).not.toContain("aria-label=\"Faction\"");
    expect(custom).toContain("Load army");
  });

  it("wires faction choice and army loading without adding units", () => {
    const onFactionChoice = vi.fn();
    const onLoad = vi.fn();
    const onAddUnit = vi.fn();
    const element = ArmyPanel(props("three-kingdoms", initialArmySelection, {
      factionChoice: "shu",
      onFactionChoice: onFactionChoice,
      onLoad: onLoad,
      onAddUnit: onAddUnit,
    }));
    const select = findAll(element, function (node) { return node.type === "select"; })[0];
    select.props.onChange({ target: { value: "wu" } });
    expect(onFactionChoice).toHaveBeenCalledWith("wu");
    const load = findAll(element, function (node) {
      return node.type === "button" && node.props.children === "Load army";
    })[0];
    expect(load.props.disabled).toBe(false);
    load.props.onClick();
    expect(onLoad).toHaveBeenCalledWith("three-kingdoms", "shu");
    expect(onAddUnit).not.toHaveBeenCalled();
  });

  it("wires Custom battle loading without a faction", () => {
    const onLoad = vi.fn();
    const element = ArmyPanel(props("custom-battle", initialArmySelection, { onLoad: onLoad }));
    const load = findAll(element, function (node) {
      return node.type === "button" && node.props.children === "Load army";
    })[0];
    load.props.onClick();
    expect(onLoad).toHaveBeenCalledWith("custom-battle", null);
  });

  for (const faction of FACTIONS) {
    it("displays and adds units from the " + faction.name + " roster", () => {
      const selection = { "three-kingdoms": { factionId: faction.id } };
      const onAddUnit = vi.fn();
      const panelProps = props("three-kingdoms", selection, {
        factionChoice: faction.id,
        onAddUnit: onAddUnit,
      });
      const markup = renderToStaticMarkup(React.createElement(ArmyPanel, panelProps));
      expect(markup).toContain(faction.name + " roster");
      const element = ArmyPanel(panelProps);
      const buttons = findAll(element, function (node) {
        return node.type === "button" && node.props["data-army-unit"];
      });
      expect(buttons).toHaveLength(faction.roster.length);
      for (const entry of faction.roster) expect(markup).toContain(entry.name);
      buttons[0].props.onClick();
      expect(onAddUnit).toHaveBeenCalledWith(faction.roster[0]);
    });
  }

  it("displays and adds every Custom battle roster entry without a faction", () => {
    const selection = { "custom-battle": { factionId: null } };
    const onAddUnit = vi.fn();
    const panelProps = props("custom-battle", selection, { onAddUnit: onAddUnit });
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
