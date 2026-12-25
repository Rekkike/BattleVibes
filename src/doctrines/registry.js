import { makeHammerAnvil, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
import { makeFeignedRetreat, makeObliqueOrder, makeAmbush, makeFireAttack } from "./expansion.js";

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
    Object.freeze({
      id: prefix + "-feigned-retreat",
      name: "Feigned Retreat",
      description: "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
      make: makeFeignedRetreat,
    }),
    Object.freeze({
      id: prefix + "-oblique-order",
      name: "Oblique Order",
      description: "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
      make: makeObliqueOrder,
    }),
    Object.freeze({
      id: prefix + "-ambush",
      name: "Ambush",
      description: "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
      make: makeAmbush,
    }),
    Object.freeze({
      id: prefix + "-fire-attack",
      name: "Fire Attack",
      description: "Break the enemy formation with fire, then assault the disordered line.",
      make: makeFireAttack,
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
