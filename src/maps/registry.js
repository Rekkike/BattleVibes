import { COL } from "../model/scenario.js";

export const DEFAULT_MAP_ID = "parchment";

const PARCHMENT = Object.freeze({
  id: "parchment",
  name: "Blank parchment",
  description: "The original parchment battlefield and grid.",
  colors: Object.freeze([COL.bg, COL.grid]),
});

export const MAPS_BY_GAME = Object.freeze({
  "custom-battle": Object.freeze([PARCHMENT]),
});

export function getMapsForGame(gameId) {
  return MAPS_BY_GAME[gameId] || [];
}

export function getMapById(gameId, mapId) {
  return getMapsForGame(gameId).find(function (map) {
    return map.id === mapId;
  }) || null;
}
