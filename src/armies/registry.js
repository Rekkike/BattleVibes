import { UNIT_TYPES } from "../model/scenario.js";

export const CUSTOM_ROSTER = Object.freeze(Object.keys(UNIT_TYPES).map(function (type) {
  return Object.freeze({
    id: type,
    name: UNIT_TYPES[type].label,
    type: type,
  });
}));
