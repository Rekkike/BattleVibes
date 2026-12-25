import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { GameRoot, MapAttribution } from "../App.jsx";
import { ONLINE_MAPS } from "./registry.js";

function renderAnimator(gameId) {
  return renderToStaticMarkup(React.createElement(GameRoot, {
    selection: { screen: "animator", activeGameId: gameId },
    onSelect: function () {},
  }));
}

function renderAttribution(map, status) {
  return renderToStaticMarkup(React.createElement(MapAttribution, {
    map: map,
    status: status,
  }));
}

describe("online map interface", () => {
  it("offers every catalog entry and the no-map choice under Three Kingdoms", () => {
    const markup = renderAnimator("three-kingdoms");
    const control = markup.match(/<select id="online-map"[^>]*>([\s\S]*?)<\/select>/);
    expect(control).not.toBeNull();
    expect(control[1]).toContain("<option value=\"\" selected=\"\">No online map</option>");
    for (const map of ONLINE_MAPS) {
      expect(control[1]).toContain("value=\"" + map.id + "\"");
      expect(control[1]).toContain(map.title);
    }
    expect(markup).toContain("<canvas");
    expect(markup).toContain("Export GIF");
    expect(markup).toContain("Export PNG");
  });

  it("keeps the online selector absent under Custom battle", () => {
    const markup = renderAnimator("custom-battle");
    expect(markup).not.toContain("id=\"online-map\"");
    expect(markup).not.toContain("data-map-attribution");
    expect(markup).toContain("id=\"battle-map\"");
    expect(markup).toContain("<canvas");
  });

  it("displays the title, author, license, and source page link", () => {
    const map = ONLINE_MAPS[0];
    const markup = renderAttribution(map, "ready");
    expect(markup).toContain("data-map-attribution");
    expect(markup).toContain(map.title);
    expect(markup).toContain(map.author);
    expect(markup).toContain("href=\"" + map.licenseUrl + "\"");
    expect(markup).toContain(">" + map.license + "</a>");
    expect(markup).toContain("href=\"" + map.sourcePageUrl + "\"");
    expect(markup).toContain("Source file page");
    expect(markup).not.toContain("data-map-loading");
    expect(markup).not.toContain("data-map-error");
  });

  it("shows the loading state while the mocked request is pending", () => {
    const markup = renderAttribution(ONLINE_MAPS[0], "loading");
    expect(markup).toContain("data-map-loading");
    expect(markup).toContain("Loading online map...");
    expect(markup).not.toContain("data-map-error");
  });

  it("shows the failure and blank-parchment fallback in the interface", () => {
    const markup = renderAttribution(ONLINE_MAPS[0], "error");
    expect(markup).toContain("role=\"alert\"");
    expect(markup).toContain("data-map-error");
    expect(markup).toContain("Online map failed to load. Blank parchment is shown.");
    expect(markup).toContain(ONLINE_MAPS[0].title);
    expect(markup).toContain(ONLINE_MAPS[0].author);
  });

  it("renders no attribution without an active online map", () => {
    expect(renderAttribution(null, "idle")).toBe("");
  });
});
