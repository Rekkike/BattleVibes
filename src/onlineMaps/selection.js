import { getOnlineMapById } from "./registry.js";

export const initialOnlineMapSelection = Object.freeze({});

export function onlineMapIdForGame(state, gameId) {
  const mapId = state[gameId];
  return getOnlineMapById(gameId, mapId) ? mapId : null;
}

export function onlineMapSelectionReducer(state, action) {
  if (action.type === "load-online-map") {
    if (!getOnlineMapById(action.gameId, action.mapId)) return state;
    if (state[action.gameId] === action.mapId) return state;
    return { ...state, [action.gameId]: action.mapId };
  }
  if (action.type === "clear-online-map") {
    if (!state[action.gameId]) return state;
    const next = { ...state };
    delete next[action.gameId];
    return next;
  }
  return state;
}
