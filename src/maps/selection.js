import { DEFAULT_MAP_ID, getMapById } from "./registry.js";

export const initialMapSelection = Object.freeze({});

export function mapIdForGame(state, gameId) {
  const mapId = state[gameId];
  return getMapById(gameId, mapId) ? mapId : DEFAULT_MAP_ID;
}

export function mapSelectionReducer(state, action) {
  if (action.type !== "load-map") return state;
  if (!getMapById(action.gameId, action.mapId)) return state;
  if (mapIdForGame(state, action.gameId) === action.mapId) return state;
  return {
    ...state,
    [action.gameId]: action.mapId,
  };
}
