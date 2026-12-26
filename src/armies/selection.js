import { CUSTOM_ROSTER } from "./registry.js";

export const initialArmySelection = Object.freeze({});

export function armySelectionReducer(state, action) {
  if (action.type !== "load-army" || action.gameId !== "custom-battle") return state;
  const current = state[action.gameId];
  if (current && current.factionId === null) return state;
  return {
    ...state,
    [action.gameId]: { factionId: null },
  };
}

export function getLoadedRoster(gameId, state) {
  if (gameId !== "custom-battle" || !state[gameId]) return [];
  return CUSTOM_ROSTER;
}
