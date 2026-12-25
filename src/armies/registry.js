import { UNIT_TYPES } from "../model/scenario.js";

const ROSTER_TYPES = ["infantry", "spearmen", "archers", "cavalry", "general"];

function makeRoster(factionId, names) {
  return Object.freeze(ROSTER_TYPES.map(function (type, index) {
    return Object.freeze({
      id: factionId + "-" + type,
      name: names[index],
      type: type,
    });
  }));
}

export const FACTIONS = Object.freeze([
  Object.freeze({
    id: "wei",
    name: "Cao Wei",
    roster: makeRoster("wei", ["Wei Sword Infantry", "Wei Spearmen", "Wei Archers", "Wei Heavy Cavalry", "Wei General"]),
  }),
  Object.freeze({
    id: "shu",
    name: "Shu Han",
    roster: makeRoster("shu", ["Shu Sword Infantry", "Shu Spearmen", "Shu Archers", "Shu Cavalry", "Shu General"]),
  }),
  Object.freeze({
    id: "wu",
    name: "Sun Wu",
    roster: makeRoster("wu", ["Wu Sword Infantry", "Wu Spearmen", "Wu Archers", "Wu Cavalry", "Wu General"]),
  }),
]);

export const CUSTOM_ROSTER = Object.freeze(Object.keys(UNIT_TYPES).map(function (type) {
  return Object.freeze({
    id: type,
    name: UNIT_TYPES[type].label,
    type: type,
  });
}));

export function getFactionById(factionId) {
  return FACTIONS.find(function (faction) {
    return faction.id === factionId;
  }) || null;
}
