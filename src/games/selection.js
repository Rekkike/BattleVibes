import { getGameById } from "./registry.js";

export const initialSelection = Object.freeze({
  screen: "selector",
  activeGameId: null,
});

export function selectionReducer(state, action) {
  if (action.type !== "select-game" || !getGameById(action.gameId)) return state;
  return {
    screen: "animator",
    activeGameId: action.gameId,
  };
}
