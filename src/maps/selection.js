import { DEFAULT_MAP_ID, getMapById } from "./registry.js";
import { CUSTOM_MAP_ID } from "../model/customMap.js";

export const initialMapSelection = Object.freeze({});

export function mapIdForGame(state, gameId, customMapAvailable = false) {
  const mapId = state[gameId];
  if (customMapAvailable && mapId === CUSTOM_MAP_ID && getMapById(gameId, DEFAULT_MAP_ID)) return mapId;
  return getMapById(gameId, mapId) ? mapId : DEFAULT_MAP_ID;
}

export function mapSelectionReducer(state, action) {
  if (action.type !== "load-map") return state;
  if (action.mapId === CUSTOM_MAP_ID) {
    if (!action.customMapAvailable || !getMapById(action.gameId, DEFAULT_MAP_ID)) return state;
  } else if (!getMapById(action.gameId, action.mapId)) {
    return state;
  }
  if (state[action.gameId] === action.mapId) return state;
  if (!state[action.gameId] && mapIdForGame(state, action.gameId) === action.mapId) return state;
  return {
    ...state,
    [action.gameId]: action.mapId,
  };
}
