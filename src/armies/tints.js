import { COL } from "../model/scenario.js";
import { getLoadedFaction } from "./selection.js";

export const FACTION_TINTS = Object.freeze({
  wei: Object.freeze({ fill: COL.blue, dark: COL.blueDark, light: COL.blueLight }),
  shu: Object.freeze({ fill: COL.amber, dark: COL.ink, light: COL.white }),
  wu: Object.freeze({ fill: COL.gray, dark: COL.ink, light: COL.white }),
});

export function factionIdForArmyUnit(gameId, selection, side) {
  if (gameId !== "three-kingdoms" || side !== "own") return null;
  const faction = getLoadedFaction(gameId, selection);
  return faction ? faction.id : null;
}

export function tintForUnit(gameId, unit, unitTints) {
  if (gameId !== "three-kingdoms" || unit.side !== "own" || !unitTints) return null;
  const factionId = unitTints[unit.id];
  return FACTION_TINTS[factionId] || null;
}
