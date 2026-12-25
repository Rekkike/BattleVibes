import { describe, it, expect } from "vitest";
import { GAMES, getGameById } from "./registry.js";
import { initialSelection, selectionReducer } from "./selection.js";

describe("game registry", () => {
  it("contains exactly the two agreed entries", () => {
    expect(GAMES.map(function (game) {
      return { id: game.id, name: game.name };
    })).toEqual([
      { id: "three-kingdoms", name: "Total War: Three Kingdoms" },
      { id: "custom-battle", name: "Custom battle" },
    ]);
  });

  it("gives every entry a stable unique id and a one-line description", () => {
    expect(new Set(GAMES.map(function (game) { return game.id; })).size).toBe(2);
    for (const game of GAMES) {
      expect(game.id.length).toBeGreaterThan(0);
      expect(game.description.trim().length).toBeGreaterThan(0);
      expect(game.description).not.toMatch(/[\r\n]/);
      expect(getGameById(game.id)).toBe(game);
    }
    expect(getGameById("missing-game")).toBeNull();
  });
});

describe("game selector state", () => {
  it("starts at the selector with no active game", () => {
    expect(initialSelection).toEqual({ screen: "selector", activeGameId: null });
  });

  for (const game of GAMES) {
    it("activates " + game.name + " when chosen", () => {
      expect(selectionReducer(initialSelection, {
        type: "select-game",
        gameId: game.id,
      })).toEqual({ screen: "animator", activeGameId: game.id });
    });
  }

  it("switches only the active game id", () => {
    const first = selectionReducer(initialSelection, {
      type: "select-game",
      gameId: "three-kingdoms",
    });
    const second = selectionReducer(first, {
      type: "select-game",
      gameId: "custom-battle",
    });
    expect(first).toEqual({ screen: "animator", activeGameId: "three-kingdoms" });
    expect(second).toEqual({ screen: "animator", activeGameId: "custom-battle" });
  });

  it("leaves state unchanged for an unknown game or action", () => {
    const selected = selectionReducer(initialSelection, {
      type: "select-game",
      gameId: "three-kingdoms",
    });
    expect(selectionReducer(selected, {
      type: "select-game",
      gameId: "missing-game",
    })).toBe(selected);
    expect(selectionReducer(selected, { type: "unknown-action" })).toBe(selected);
  });
});
