import { makeHammerAnvil, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
import { makeFeignedRetreat, makeObliqueOrder, makeAmbush, makeFireAttack } from "./expansion.js";

export const DOCTRINES = Object.freeze([
  Object.freeze({
    id: "hammer-anvil",
    name: "Hammer and Anvil",
    description: "Fix the enemy line, outflank with cavalry, then charge its rear.",
    make: makeHammerAnvil,
  }),
  Object.freeze({
    id: "double-envelopment",
    name: "Double Envelopment",
    description: "Swing both wings around the flanks with cavalry on the outer lanes.",
    make: makeDoubleEnvelopment,
  }),
  Object.freeze({
    id: "reserve-countercharge",
    name: "Reserve Countercharge",
    description: "Fix the enemy while a flank reserve rises and countercharges.",
    make: makeReserveCountercharge,
  }),
  Object.freeze({
    id: "crescent-wing",
    name: "Crescent Wing",
    description: "Advance the center as both wings close in a crescent.",
    make: makeCrescentWing,
  }),
  Object.freeze({
    id: "feigned-retreat",
    name: "Feigned Retreat",
    description: "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
    make: makeFeignedRetreat,
  }),
  Object.freeze({
    id: "oblique-order",
    name: "Oblique Order",
    description: "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
    make: makeObliqueOrder,
  }),
  Object.freeze({
    id: "ambush",
    name: "Ambush",
    description: "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
    make: makeAmbush,
  }),
  Object.freeze({
    id: "fire-attack",
    name: "Fire Attack",
    description: "Break the enemy formation with fire, then assault the disordered line.",
    make: makeFireAttack,
  }),
]);

export function getDoctrineById(doctrineId) {
  return DOCTRINES.find(function (doctrine) {
    return doctrine.id === doctrineId;
  }) || null;
}
