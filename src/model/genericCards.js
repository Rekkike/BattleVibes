import { UNIT_TYPES } from "./scenario.js";

export const ALL_UNIT_TYPES = Object.freeze({
  ...UNIT_TYPES,
  axe: Object.freeze({ label: "Axe infantry", w: 64, h: 28, pattern: "crossed" }),
  guard: Object.freeze({ label: "Guard infantry", w: 64, h: 28, pattern: "shields" }),
});

export const GENERIC_CARDS = Object.freeze([
  Object.freeze({ id: "spearmen", name: "Spear infantry", type: "spearmen" }),
  Object.freeze({ id: "axe", name: "Axe infantry", type: "axe" }),
  Object.freeze({ id: "guard", name: "Guard infantry", type: "guard" }),
  Object.freeze({ id: "cavalry", name: "Cavalry", type: "cavalry" }),
  Object.freeze({ id: "general", name: "General", type: "general" }),
]);

export function unitTypeFor(type) {
  return ALL_UNIT_TYPES[type] || ALL_UNIT_TYPES.infantry;
}
