import { COL } from "../model/scenario.js";

export const DEFAULT_MAP_ID = "parchment";

const PARCHMENT = Object.freeze({
  id: "parchment",
  name: "Blank parchment",
  description: "The original parchment battlefield and grid.",
  colors: Object.freeze([COL.bg, COL.grid]),
});

const GUANDU_PLAIN = Object.freeze({
  id: "guandu-plain",
  name: "Guandu Plain",
  description: "A top-down plain with fields and a central road.",
  colors: Object.freeze([COL.bg, COL.grid, COL.blueLight, COL.amber, COL.gray]),
});

const CHI_BI_RIVER = Object.freeze({
  id: "chi-bi-river",
  name: "Chi Bi River",
  description: "A top-down river crossing with banks and boats.",
  colors: Object.freeze([COL.bg, COL.grid, COL.blueLight, COL.gray, COL.white]),
});

export const MAPS_BY_GAME = Object.freeze({
  "custom-battle": Object.freeze([PARCHMENT]),
  "three-kingdoms": Object.freeze([PARCHMENT, GUANDU_PLAIN, CHI_BI_RIVER]),
});

export function getMapsForGame(gameId) {
  return MAPS_BY_GAME[gameId] || [];
}

export function getMapById(gameId, mapId) {
  return getMapsForGame(gameId).find(function (map) {
    return map.id === mapId;
  }) || null;
}
