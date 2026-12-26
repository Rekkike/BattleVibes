import { makeHammerAnvilAnchor, makeHammerAnvilMinimal, makeDoubleEnvelopment } from "../model/presets.js";
import { makeReserveCountercharge, makeCrescentWing } from "./scenarios.js";
import { makeFeignedRetreat, makeObliqueOrder, makeAmbush, makeFireAttack } from "./expansion.js";

// Two versions of each doctrine: a Minimal version that showcases the maneuver
// itself and an Anchor version that shows how the tactic was actually used.
// This pass delivers the structure and the Hammer and Anvil pilot in both
// versions; the other seven doctrines keep their current single scenarios as
// clearly marked legacy versions until their battle-flow re-founding.

function legacyEntry(id, name, description, make) {
  return Object.freeze({
    id: id,
    name: name,
    description: description,
    make: make,
    versions: Object.freeze([
      Object.freeze({
        id: id + "-legacy",
        label: "Legacy",
        name: name + " (Legacy)",
        description: description + " This legacy version keeps its current scenario unchanged until its battle-flow re-founding in a later pass.",
        make: make,
        legacy: true,
      }),
    ]),
  });
}

export const DOCTRINES = Object.freeze([
  Object.freeze({
    id: "hammer-anvil",
    name: "Hammer and Anvil",
    description: "Fix the enemy line, outflank with cavalry, then charge its rear.",
    make: makeHammerAnvilAnchor,
    versions: Object.freeze([
      Object.freeze({
        id: "hammer-anvil-minimal",
        label: "Minimal",
        name: "Hammer and Anvil (Minimal)",
        description: "The maneuver alone, exaggerated for clarity. One anvil infantry, one hammer cavalry, and one enemy infantry run the flow from deployment to the enemy flight.",
        make: makeHammerAnvilMinimal,
        legacy: false,
      }),
      Object.freeze({
        id: "hammer-anvil-anchor",
        label: "Anchor",
        name: "Hammer and Anvil (Anchor)",
        description: "How the tactic was actually used at Gaugamela in 331 BC. The full roster runs the recorded course of the battle from deployment to the rout.",
        make: makeHammerAnvilAnchor,
        legacy: false,
      }),
    ]),
  }),
  legacyEntry(
    "double-envelopment",
    "Double Envelopment",
    "Swing both wings around the flanks with cavalry on the outer lanes.",
    makeDoubleEnvelopment
  ),
  legacyEntry(
    "reserve-countercharge",
    "Reserve Countercharge",
    "Fix the enemy while a flank reserve rises and countercharges.",
    makeReserveCountercharge
  ),
  legacyEntry(
    "crescent-wing",
    "Crescent Wing",
    "Advance the center as both wings close in a crescent.",
    makeCrescentWing
  ),
  legacyEntry(
    "feigned-retreat",
    "Feigned Retreat",
    "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
    makeFeignedRetreat
  ),
  legacyEntry(
    "oblique-order",
    "Oblique Order",
    "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
    makeObliqueOrder
  ),
  legacyEntry(
    "ambush",
    "Ambush",
    "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
    makeAmbush
  ),
  legacyEntry(
    "fire-attack",
    "Fire Attack",
    "Break the enemy formation with fire, then assault the disordered line.",
    makeFireAttack
  ),
]);

export function getDoctrineById(doctrineId) {
  return DOCTRINES.find(function (doctrine) {
    return doctrine.id === doctrineId;
  }) || null;
}

export function getVersionById(versionId) {
  for (const doctrine of DOCTRINES) {
    const version = doctrine.versions.find(function (entry) {
      return entry.id === versionId;
    });
    if (version) return version;
  }
  return null;
}
