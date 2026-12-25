import { makeHammerAnvil, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";

function entries(prefix) {
  return Object.freeze([
    Object.freeze({
      id: prefix + "-hammer-anvil",
      name: "Hammer and Anvil",
      description: "Fix the enemy line, outflank with cavalry, then charge its rear.",
      make: makeHammerAnvil,
    }),
    Object.freeze({
      id: prefix + "-double-envelopment",
      name: "Double Envelopment",
      description: "Swing both wings around the flanks with cavalry on the outer lanes.",
      make: makeDoubleEnvelopment,
    }),
    Object.freeze({
      id: prefix + "-reserve-countercharge",
      name: "Reserve Countercharge",
      description: "Fix the enemy while a flank reserve rises and countercharges.",
      make: makeReserveCountercharge,
    }),
    Object.freeze({
      id: prefix + "-crescent-wing",
      name: "Crescent Wing",
      description: "Advance the center as both wings close in a crescent.",
      make: makeCrescentWing,
    }),
  ]);
}

export const DOCTRINES_BY_GAME = Object.freeze({
  "three-kingdoms": entries("tk"),
  "custom-battle": entries("custom"),
});

export function getDoctrinesForGame(gameId) {
  return DOCTRINES_BY_GAME[gameId] || [];
}

export function getDoctrineById(gameId, doctrineId) {
  return getDoctrinesForGame(gameId).find(function (doctrine) {
    return doctrine.id === doctrineId;
  }) || null;
}
