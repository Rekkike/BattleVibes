import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi } from "vitest";
import { ArmyPanel, Animator, SINGLE_GAME, GenericCardPanel } from "./App.jsx";
import { GENERIC_CARDS } from "./model/genericCards.js";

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

describe("universal generic card panel in the single game", () => {
  it("is available with every card and export path", () => {
    const markup = renderToStaticMarkup(React.createElement(Animator, { game: SINGLE_GAME }));
    expect(markup).toContain("data-generic-cards");
    expect(markup.match(/data-generic-card=/g)).toHaveLength(GENERIC_CARDS.length);
    for (const card of GENERIC_CARDS) expect(markup).toContain(card.name);
    for (const control of ["Export GIF", "Export PNG", "Save JSON", "Load JSON"]) {
      expect(markup).toContain(control);
    }
  });

  it("remains independent of the loaded custom army roster", () => {
    const markup = renderToStaticMarkup(React.createElement(React.Fragment, null,
      React.createElement(ArmyPanel, {
        game: SINGLE_GAME,
        selection: { "custom-battle": { factionId: null } },
        onLoad: function () {},
        onAddUnit: function () {},
      }),
      React.createElement(GenericCardPanel, { onAddUnit: function () {} })
    ));
    expect(markup).toContain("Custom battle roster");
    for (const card of GENERIC_CARDS) expect(markup).toContain(card.name);
  });

  it("offers enemy and own sides in the army panel", () => {
    const onSideChange = vi.fn();
    const element = ArmyPanel({
      game: SINGLE_GAME,
      selection: { "custom-battle": { factionId: null } },
      onLoad: function () {},
      onAddUnit: function () {},
      side: "enemy",
      onSideChange: onSideChange,
    });
    const select = findAll(element, function (node) {
      return node.type === "select" && node.props.id === "army-side";
    })[0];
    expect(select.props.value).toBe("enemy");
    select.props.onChange({ target: { value: "own" } });
    expect(onSideChange).toHaveBeenCalledWith("own");
  });

  it("offers side selection and every generic card callback", () => {
    const onSideChange = vi.fn();
    const onAddUnit = vi.fn();
    const element = GenericCardPanel({
      side: "enemy",
      onSideChange: onSideChange,
      onAddUnit: onAddUnit,
    });
    const select = findAll(element, function (node) {
      return node.type === "select" && node.props.id === "generic-side";
    })[0];
    expect(select.props.value).toBe("enemy");
    select.props.onChange({ target: { value: "own" } });
    expect(onSideChange).toHaveBeenCalledWith("own");
    const buttons = findAll(element, function (node) {
      return node.type === "button" && node.props["data-generic-card"];
    });
    expect(buttons).toHaveLength(GENERIC_CARDS.length);
    buttons[1].props.onClick();
    expect(onAddUnit).toHaveBeenCalledWith(GENERIC_CARDS[1]);
  });
});
