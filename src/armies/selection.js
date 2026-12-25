import { CUSTOM_ROSTER, getFactionById } from "./registry.js";

export const initialArmySelection = Object.freeze({});

export function armySelectionReducer(state, action) {
  if (action.type !== "load-army") return state;
  let factionId = null;
  if (action.gameId === "three-kingdoms") {
    const faction = getFactionById(action.factionId);
    if (!faction) return state;
    factionId = faction.id;
  } else if (action.gameId !== "custom-battle") {
    return state;
  }
  const current = state[action.gameId];
  if (current && current.factionId === factionId) return state;
  return {
    ...state,
    [action.gameId]: { factionId: factionId },
  };
}

export function getLoadedFaction(gameId, state) {
  const loaded = state[gameId];
  if (!loaded || gameId !== "three-kingdoms") return null;
  return getFactionById(loaded.factionId);
}

export function getLoadedRoster(gameId, state) {
  const loaded = state[gameId];
  if (!loaded) return [];
  if (gameId === "custom-battle") return CUSTOM_ROSTER;
  const faction = getLoadedFaction(gameId, state);
  return faction ? faction.roster : [];
}
