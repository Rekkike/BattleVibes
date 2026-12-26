import { makeHammerAnvilAnchor, makeHammerAnvilMinimal } from "../model/presets.js";
import {
  makeDoubleEnvelopmentMinimal,
  makeDoubleEnvelopmentAnchor,
  makeReserveCounterchargeMinimal,
  makeReserveCounterchargeAnchor,
  makeCrescentWingMinimal,
  makeCrescentWingAnchor,
  makeFeignedRetreatMinimal,
  makeFeignedRetreatAnchor,
  makeObliqueOrderMinimal,
  makeObliqueOrderAnchor,
  makeAmbushMinimal,
  makeAmbushAnchor,
  makeFireAttackMinimal,
  makeFireAttackAnchor,
} from "../model/doctrineFlows.js";

// Two versions of each doctrine: a Minimal version that showcases the maneuver
// itself and an Anchor version that shows how the tactic was actually used.
// Every version runs the battle-flow contract: four visible beats from
// deployment through the opening and the amplified stroke to the recorded
// victory.

function flowEntry(id, name, description, minimalDescription, anchorDescription, makeMinimal, makeAnchor) {
  return Object.freeze({
    id: id,
    name: name,
    description: description,
    make: makeAnchor,
    versions: Object.freeze([
      Object.freeze({
        id: id + "-minimal",
        label: "Minimal",
        name: name + " (Minimal)",
        description: minimalDescription,
        make: makeMinimal,
        legacy: false,
      }),
      Object.freeze({
        id: id + "-anchor",
        label: "Anchor",
        name: name + " (Anchor)",
        description: anchorDescription,
        make: makeAnchor,
        legacy: false,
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
  flowEntry(
    "double-envelopment",
    "Double Envelopment",
    "Swing both wings around the flanks with cavalry on the outer lanes.",
    "The maneuver alone, exaggerated for clarity. Four blocks run the flow from deployment through the wing swings to the destruction of the surrounded enemy.",
    "How the tactic was actually used at Cannae in 216 BC. The frozen pass 18 roster runs the recorded course of the battle from deployment to the rout of the Roman army.",
    makeDoubleEnvelopmentMinimal,
    makeDoubleEnvelopmentAnchor
  ),
  flowEntry(
    "reserve-countercharge",
    "Reserve Countercharge",
    "Fix the enemy while a flank reserve rises and countercharges.",
    "The maneuver alone, exaggerated for clarity. Three blocks run the flow from deployment through the fixing attack and the reserve countercharge to the enemy flight.",
    "How the tactic was actually used at Hohenfriedberg in 1745. The frozen pass 18 roster runs the recorded course of the battle from deployment to the Austrian retreat.",
    makeReserveCounterchargeMinimal,
    makeReserveCounterchargeAnchor
  ),
  flowEntry(
    "crescent-wing",
    "Crescent Wing",
    "Advance the center as both wings close in a crescent.",
    "The maneuver alone, exaggerated for clarity. Six blocks run the flow from deployment through the crescent advance to the collapse of the enveloped enemy.",
    "How the tactic was actually used at Cannae in 216 BC. The frozen pass 18 roster runs the recorded course of the battle from deployment to the rout.",
    makeCrescentWingMinimal,
    makeCrescentWingAnchor
  ),
  flowEntry(
    "feigned-retreat",
    "Feigned Retreat",
    "Feign a withdrawal, draw the enemy forward, then close both wings and cavalry.",
    "The maneuver alone, exaggerated for clarity. Six blocks run the flow from deployment through the feigned withdrawal, the enemy pursuit, and the counterstroke to the enemy rout.",
    "How the tactic was actually used at Hastings in 1066. The frozen pass 18 roster runs the recorded course of the battle from deployment to the fall of the English line.",
    makeFeignedRetreatMinimal,
    makeFeignedRetreatAnchor
  ),
  flowEntry(
    "oblique-order",
    "Oblique Order",
    "Refuse one flank while the weighted wing advances in echelon and rolls up the line.",
    "The maneuver alone, exaggerated for clarity. Eight blocks run the flow from deployment through the echelon advance and the roll-up to the enemy collapse.",
    "How the tactic was actually used at Leuthen in 1757. The frozen pass 18 roster runs the recorded course of the battle from deployment to the Austrian rout.",
    makeObliqueOrderMinimal,
    makeObliqueOrderAnchor
  ),
  flowEntry(
    "ambush",
    "Ambush",
    "Lure the enemy into a kill zone before concealed flanks reveal and strike.",
    "The maneuver alone, exaggerated for clarity. Six blocks run the flow from deployment through the lure, the reveal, and the seal to the destruction of the trapped enemy. Select the Custom map option to display the hillside and lake terrain.",
    "How the tactic was actually used at Lake Trasimene in 217 BC. The frozen pass 18 roster runs the recorded course of the battle from deployment to the rout. Select the Custom map option to display the hillside and lake terrain.",
    makeAmbushMinimal,
    makeAmbushAnchor
  ),
  flowEntry(
    "fire-attack",
    "Fire Attack",
    "Break the enemy formation with fire, then assault the disordered line.",
    "The maneuver alone, exaggerated for clarity. Eight blocks run the flow from deployment through the feigned surrender, the fireship strike, and the follow-up assault to the collapse of the lashed fleet. Select the Custom map option to display the river terrain.",
    "How the tactic was actually used at Red Cliffs in 208 AD. The frozen pass 18 roster runs the recorded course of the battle from deployment to the retreat of Cao Cao. Select the Custom map option to display the river terrain.",
    makeFireAttackMinimal,
    makeFireAttackAnchor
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
