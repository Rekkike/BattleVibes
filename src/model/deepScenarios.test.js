import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { validateDoctrineGeometry } from "../doctrines/geometry.js";
import {
  W,
  H,
  PALETTE,
  CURRENT_BATTLEFIELD,
  LEGACY_W,
  LEGACY_H,
  posAtPhase,
} from "./scenario.js";
import {
  makeHammerAnvil,
  makeHammerAnvilAnchor,
  makeHammerAnvilMinimal,
  makeBlank,
} from "./deepScenarios.js";
import {
  makeDoubleEnvelopmentMinimal, makeDoubleEnvelopmentAnchor,
  makeReserveCounterchargeMinimal, makeReserveCounterchargeAnchor,
  makeCrescentWingMinimal, makeCrescentWingAnchor,
  makeFeignedRetreatMinimal, makeFeignedRetreatAnchor,
  makeObliqueOrderMinimal, makeObliqueOrderAnchor,
  makeAmbushMinimal, makeAmbushAnchor,
  makeFireAttackMinimal, makeFireAttackAnchor,
} from "./doctrineFlows.js";

const EXPECTED = {
  "hammer-anvil-anchor": {
    units: 32,
    roster: ["ph1", "ph2", "ph3", "ph4", "ph5", "ph6", "hyp1", "hyp2", "ally1", "ally2", "alex", "comp", "thess", "agr", "gar", "pi1", "pi2", "pi3", "pi4", "pi5", "pi6", "pi7", "pi8", "darius", "apple1", "apple2", "bact1", "bact2", "sat1", "sat2", "mar1", "mar2"],
    digest: "1024fdfbaaf3d54875c0dbf3924defe15bdfe66b7f29fcbaab1bc9a076f624b0",
    phases: ["Deployment", "The Persian line advances", "The anvil pins and the Persian horse overextends", "The wedge drives through the gap", "The wedge strikes the center", "The center collapses and Darius flees"],
    arrows: 66,
    maneuvers: 4,
  },
  "hammer-anvil-minimal": {
    units: 3,
    roster: ["anvil", "hammer", "foe"],
    digest: "9de923dcaaedc24e6a2833eca12871cefbd0763eb8b78bd74538bae7dd58cc9d",
    phases: ["Deployment", "The enemy advances", "The anvil pins", "The hammer sweeps wide", "The hammer charges home", "The enemy breaks and flees"],
    arrows: 7,
    maneuvers: 2,
  },
  "double-envelopment-minimal": {
    units: 4,
    roster: ["c", "wl", "wr", "e"],
    digest: "f19e8031fcbd380bac0aedaa5bdf0375d9554561bc95601f397c17dcb9e7b901",
    phases: ["Deployment", "The enemy presses the yielding center", "The wings ride the outer lanes", "The rear door closes", "The pocket seals and the mass breaks"],
    arrows: 11,
    maneuvers: 2,
  },
  "double-envelopment-anchor": {
    units: 28,
    roster: ["c1", "c2", "c3", "c4", "c5", "c6", "af1", "af2", "h1", "h2", "n1", "hannibal", "sling", "r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "r9", "r10", "consuls", "rc1", "rc2", "rc3", "rc4"],
    digest: "4c31e5697c90177dd326e2db92ddff584fc5e1c3071bc9e0bca2b7c10e8d78cb",
    phases: ["Deployment", "The Roman mass presses the crescent", "The crescent bends and the citizen horse breaks", "The heavy horse seals the rear and the Africans turn inward", "The pocket closes and the Roman mass collapses"],
    arrows: 69,
    maneuvers: 3,
  },
  "reserve-countercharge-minimal": {
    units: 3,
    roster: ["l", "d", "e"],
    digest: "e909895bc2db48af039f0c280521a5770eb9592034fc5f17cd784abd6e5e6727",
    phases: ["Deployment", "The enemy press creates the crisis", "The reserve countercharges the exposed flank", "The enemy wing breaks and flees"],
    arrows: 7,
    maneuvers: 1,
  },
  "reserve-countercharge-anchor": {
    units: 30,
    roster: ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "frederick", "rw1", "rw2", "d1", "d2", "lw1", "lw2", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "charles", "sx1", "sx2", "wh1", "wh2", "wh3", "wh4"],
    digest: "576c81cb31539ce97fb9554cca09f9e186146b42ade5f1d8f7a0021e840e9f6e",
    phases: ["Deployment", "The right-wing horse stalls against the Austrian left", "The Austrian infantry advances into the crisis", "The Bayreuth dragoons countercharge the exposed flank", "The Austrian wing collapses"],
    arrows: 55,
    maneuvers: 3,
  },
  "crescent-wing-minimal": {
    units: 6,
    roster: ["c1", "c2", "c3", "c4", "c5", "e"],
    digest: "3ff519c6351ac4d8b8950335030864573dbdbbb4cc44f5ca7884c33b2786201f",
    phases: ["Deployment", "The enemy charge crashes into the crescent", "The center yields and the bow bends", "The wings curve inward around the mass", "The crescent closes and the mass collapses inside"],
    arrows: 13,
    maneuvers: 1,
  },
  "crescent-wing-anchor": {
    units: 26,
    roster: ["b1", "b2", "b3", "b4", "b5", "b6", "af1", "af2", "w1", "w2", "w3", "w4", "hannibal", "m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "consuls", "e1", "e2", "e3", "e4"],
    digest: "1d87ac6bd4fccef03dc333c6fb77c5fac62b02a223977e250259fa0db61b432b",
    phases: ["Deployment", "The Roman charge crashes into the crescent", "The crescent bows back into the concave pocket", "The wings curve inward and the Africans close", "The crescent closes and the mass collapses inside"],
    arrows: 50,
    maneuvers: 1,
  },
  "feigned-retreat-minimal": {
    units: 6,
    roster: ["w", "c", "r", "e1", "e2", "e3"],
    digest: "753b1e2081281b1d48c49f061adc8e5290e4c613150048b99fa23b91d500b9e5",
    phases: ["Deployment", "The frontal assault breaks against the wall", "The feinting wing flees down the slope", "The wing turns and cuts down the pursuer", "The feint is drawn a second time", "The second turn and the final assault", "The depleted line breaks"],
    arrows: 19,
    maneuvers: 5,
  },
  "feigned-retreat-anchor": {
    units: 27,
    roster: ["n1", "n2", "n3", "n4", "n5", "n6", "a1", "a2", "a3", "k1", "k2", "k3", "k4", "william", "h1", "h2", "h3", "h4", "h5", "h6", "f1", "f2", "f3", "f4", "f5", "f6", "harold"],
    digest: "62b5a0d341d6aadd13f470f0f866df9e99b2e2877f5613193edde08fc6da38fc",
    phases: ["Deployment", "The archer and infantry assault breaks against the wall", "The Breton left gives way and flees down the slope", "The fleeing Normans turn and cut down the pursuers", "The feint is drawn a second time", "The second turn and the final assault begins", "The final combined assault breaks the line"],
    arrows: 47,
    maneuvers: 7,
  },
  "oblique-order-minimal": {
    units: 8,
    roster: ["f", "e1", "e2", "e3", "L1", "L2", "L3", "L4"],
    digest: "887a74fa53a2b7616932696218fface871cfcbac45c5dd3feceaf5446cad51fa",
    phases: ["Deployment", "The demonstration fixes the enemy right", "The weighted wing marches by the flank beyond the weak end", "The echelon rolls up the line from the left", "The rolled-up line collapses"],
    arrows: 21,
    maneuvers: 3,
  },
  "oblique-order-anchor": {
    units: 32,
    roster: ["fi1", "fi2", "fh1", "fh2", "o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "frederick", "z1", "z2", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "charles", "r1", "r2", "wh1", "wh2", "wh3", "wh4"],
    digest: "fe0e0b7ba1b70b39f7f2e859cc600e742908a0b6ff4e5247717f0a4857bb3c39",
    phases: ["Deployment", "The demonstration fixes the Austrian right", "The columns pass beyond the Austrian left", "The reinforced wing rolls up the Austrian left", "The roll-up continues along the line", "The line is rolled up and the army breaks"],
    arrows: 82,
    maneuvers: 27,
  },
  "ambush-minimal": {
    units: 6,
    roster: ["col1", "col2", "col3", "h1", "h2", "b1"],
    digest: "e36c02160389299e66899da86d476c7aefb8ebd438defcebf23bc6f2fcf9c39f",
    phases: ["Deployment", "The unscreened column marches deep into the corridor", "The hidden blocks strike the flank and the corridor is sealed", "The column collapses in the corridor"],
    arrows: 12,
    maneuvers: 0,
  },
  "ambush-anchor": {
    units: 26,
    roster: ["c1", "c2", "c3", "c4", "c5", "c6", "s1", "s2", "k1", "k2", "k3", "k4", "hannibal", "rm1", "rm2", "rm3", "rm4", "rm5", "rm6", "rm7", "rm8", "rm9", "rm10", "flaminius", "rg1", "rg2"],
    digest: "e77f0252d50f00317ca0118b91bd7d4f0bd7f96811557a2446f95457adbda5f7",
    phases: ["Deployment", "The unscreened column marches fully into the corridor", "The hillside strikes the flank and the cavalry seals the defile", "The column unable to form collapses in the defile"],
    arrows: 48,
    maneuvers: 3,
  },
  "fire-attack-minimal": {
    units: 8,
    roster: ["h1", "h2", "m1", "m2", "f1", "f2", "f3", "f4"],
    digest: "0764d8b5b9ea38576e8f40960fed28590bb617e444e880868c28d4c086c4af4a",
    phases: ["Deployment", "The fire squadron closes under the feigned surrender", "Fire strikes the mass and disorder spreads through it", "The follow-up assault rides in and the mass collapses"],
    arrows: 13,
    maneuvers: 2,
  },
  "fire-attack-anchor": {
    units: 22,
    roster: ["h1", "h2", "m1", "m2", "m3", "m4", "a1", "a2", "zhouyu", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "g1", "g2", "b1", "b2", "cao"],
    digest: "43c2af01d711352ebe64c37310b67d2b8d371d36bdc51de65312736d2795c5af",
    phases: ["Deployment", "The Huang Gai squadron feigns surrender and closes", "The fireships strike and the fire spreads through the fleet", "The follow-up assault hits the disordered fleet and the enemy retreats"],
    arrows: 29,
    maneuvers: 2,
  },
};

// Frozen pass 18 Anchor roster declarations (ids, names, types, sides, order) for the
// seven re-founded Anchors. The declarations are frozen; only the choreography moved.
const ANCHOR_ROSTERS = {
  "double-envelopment-anchor": [
    ["c1", "Gallic foot", "infantry", "own"],
    ["c2", "Gallic foot", "infantry", "own"],
    ["c3", "Gallic foot", "infantry", "own"],
    ["c4", "Gallic foot", "infantry", "own"],
    ["c5", "Gallic foot", "infantry", "own"],
    ["c6", "Gallic foot", "infantry", "own"],
    ["af1", "African vets", "guard", "own"],
    ["af2", "African vets", "guard", "own"],
    ["h1", "Heavy horse", "cavalry", "own"],
    ["h2", "Heavy horse", "cavalry", "own"],
    ["n1", "Numidians", "cavalry", "own"],
    ["hannibal", "Hannibal", "general", "own"],
    ["sling", "Balearics", "archers", "own"],
    ["r1", "Legion front", "infantry", "enemy"],
    ["r2", "Legion front", "infantry", "enemy"],
    ["r3", "Legion front", "infantry", "enemy"],
    ["r4", "Legion front", "infantry", "enemy"],
    ["r5", "Legion front", "infantry", "enemy"],
    ["r6", "Second line", "infantry", "enemy"],
    ["r7", "Second line", "infantry", "enemy"],
    ["r8", "Second line", "infantry", "enemy"],
    ["r9", "Second line", "infantry", "enemy"],
    ["r10", "Second line", "infantry", "enemy"],
    ["consuls", "Consuls", "general", "enemy"],
    ["rc1", "Citizen horse", "cavalry", "enemy"],
    ["rc2", "Citizen horse", "cavalry", "enemy"],
    ["rc3", "Allied horse", "cavalry", "enemy"],
    ["rc4", "Allied horse", "cavalry", "enemy"],
  ],
  "reserve-countercharge-anchor": [
    ["l1", "Prussian line", "infantry", "own"],
    ["l2", "Prussian line", "infantry", "own"],
    ["l3", "Prussian line", "infantry", "own"],
    ["l4", "Prussian line", "infantry", "own"],
    ["l5", "Prussian line", "infantry", "own"],
    ["l6", "Prussian line", "infantry", "own"],
    ["l7", "Prussian line", "infantry", "own"],
    ["l8", "Prussian line", "infantry", "own"],
    ["frederick", "Frederick", "general", "own"],
    ["rw1", "Right horse", "cavalry", "own"],
    ["rw2", "Right horse", "cavalry", "own"],
    ["d1", "Bayreuth", "cavalry", "own"],
    ["d2", "Bayreuth", "cavalry", "own"],
    ["lw1", "Left cover", "cavalry", "own"],
    ["lw2", "Left cover", "cavalry", "own"],
    ["a1", "Austrian line", "infantry", "enemy"],
    ["a2", "Austrian line", "infantry", "enemy"],
    ["a3", "Austrian line", "infantry", "enemy"],
    ["a4", "Austrian line", "infantry", "enemy"],
    ["a5", "Austrian line", "infantry", "enemy"],
    ["a6", "Austrian line", "infantry", "enemy"],
    ["a7", "Austrian line", "infantry", "enemy"],
    ["a8", "Austrian line", "infantry", "enemy"],
    ["charles", "Charles", "general", "enemy"],
    ["sx1", "Saxons", "guard", "enemy"],
    ["sx2", "Saxons", "guard", "enemy"],
    ["wh1", "Wing horse", "cavalry", "enemy"],
    ["wh2", "Wing horse", "cavalry", "enemy"],
    ["wh3", "Wing horse", "cavalry", "enemy"],
    ["wh4", "Wing horse", "cavalry", "enemy"],
  ],
  "crescent-wing-anchor": [
    ["b1", "Crescent foot", "infantry", "own"],
    ["b2", "Crescent foot", "infantry", "own"],
    ["b3", "Crescent foot", "infantry", "own"],
    ["b4", "Crescent foot", "infantry", "own"],
    ["b5", "Crescent foot", "infantry", "own"],
    ["b6", "Crescent foot", "infantry", "own"],
    ["af1", "African vets", "guard", "own"],
    ["af2", "African vets", "guard", "own"],
    ["w1", "Punic horse", "cavalry", "own"],
    ["w2", "Punic horse", "cavalry", "own"],
    ["w3", "Punic horse", "cavalry", "own"],
    ["w4", "Punic horse", "cavalry", "own"],
    ["hannibal", "Hannibal", "general", "own"],
    ["m1", "Legion front", "infantry", "enemy"],
    ["m2", "Legion front", "infantry", "enemy"],
    ["m3", "Legion front", "infantry", "enemy"],
    ["m4", "Legion front", "infantry", "enemy"],
    ["m5", "Second line", "infantry", "enemy"],
    ["m6", "Second line", "infantry", "enemy"],
    ["m7", "Second line", "infantry", "enemy"],
    ["m8", "Second line", "infantry", "enemy"],
    ["consuls", "Consuls", "general", "enemy"],
    ["e1", "Roman horse", "cavalry", "enemy"],
    ["e2", "Roman horse", "cavalry", "enemy"],
    ["e3", "Roman horse", "cavalry", "enemy"],
    ["e4", "Roman horse", "cavalry", "enemy"],
  ],
  "feigned-retreat-anchor": [
    ["n1", "Breton foot", "infantry", "own"],
    ["n2", "Breton foot", "infantry", "own"],
    ["n3", "Norman foot", "infantry", "own"],
    ["n4", "Norman foot", "infantry", "own"],
    ["n5", "Flemish foot", "infantry", "own"],
    ["n6", "Flemish foot", "infantry", "own"],
    ["a1", "Norman bows", "archers", "own"],
    ["a2", "Norman bows", "archers", "own"],
    ["a3", "Norman bows", "archers", "own"],
    ["k1", "Knights", "cavalry", "own"],
    ["k2", "Knights", "cavalry", "own"],
    ["k3", "Knights", "cavalry", "own"],
    ["k4", "Knights", "cavalry", "own"],
    ["william", "William", "general", "own"],
    ["h1", "Housecarls", "guard", "enemy"],
    ["h2", "Housecarls", "guard", "enemy"],
    ["h3", "Housecarls", "guard", "enemy"],
    ["h4", "Housecarls", "guard", "enemy"],
    ["h5", "Housecarls", "guard", "enemy"],
    ["h6", "Housecarls", "guard", "enemy"],
    ["f1", "Fyrd levy", "infantry", "enemy"],
    ["f2", "Fyrd levy", "infantry", "enemy"],
    ["f3", "Fyrd levy", "infantry", "enemy"],
    ["f4", "Fyrd levy", "infantry", "enemy"],
    ["f5", "Fyrd levy", "infantry", "enemy"],
    ["f6", "Fyrd levy", "infantry", "enemy"],
    ["harold", "Harold", "general", "enemy"],
  ],
  "oblique-order-anchor": [
    ["fi1", "Refused flank", "infantry", "own"],
    ["fi2", "Refused flank", "infantry", "own"],
    ["fh1", "Feint horse", "cavalry", "own"],
    ["fh2", "Feint horse", "cavalry", "own"],
    ["o1", "Oblique mass", "infantry", "own"],
    ["o2", "Oblique mass", "infantry", "own"],
    ["o3", "Oblique mass", "infantry", "own"],
    ["o4", "Oblique mass", "infantry", "own"],
    ["o5", "Oblique mass", "infantry", "own"],
    ["o6", "Oblique mass", "infantry", "own"],
    ["o7", "Oblique mass", "infantry", "own"],
    ["o8", "Oblique mass", "infantry", "own"],
    ["frederick", "Frederick", "general", "own"],
    ["z1", "Zieten horse", "cavalry", "own"],
    ["z2", "Zieten horse", "cavalry", "own"],
    ["a1", "Austrian line", "infantry", "enemy"],
    ["a2", "Austrian line", "infantry", "enemy"],
    ["a3", "Austrian line", "infantry", "enemy"],
    ["a4", "Austrian line", "infantry", "enemy"],
    ["a5", "Austrian line", "infantry", "enemy"],
    ["a6", "Austrian line", "infantry", "enemy"],
    ["a7", "Austrian line", "infantry", "enemy"],
    ["a8", "Austrian line", "infantry", "enemy"],
    ["a9", "Austrian line", "infantry", "enemy"],
    ["a10", "Austrian line", "infantry", "enemy"],
    ["charles", "Charles", "general", "enemy"],
    ["r1", "Reserve guard", "guard", "enemy"],
    ["r2", "Reserve guard", "guard", "enemy"],
    ["wh1", "Wing horse", "cavalry", "enemy"],
    ["wh2", "Wing horse", "cavalry", "enemy"],
    ["wh3", "Wing horse", "cavalry", "enemy"],
    ["wh4", "Wing horse", "cavalry", "enemy"],
  ],
  "ambush-anchor": [
    ["c1", "Gallic foot", "infantry", "own"],
    ["c2", "Gallic foot", "infantry", "own"],
    ["c3", "Gallic foot", "infantry", "own"],
    ["c4", "Libyan foot", "infantry", "own"],
    ["c5", "Libyan foot", "infantry", "own"],
    ["c6", "Libyan foot", "infantry", "own"],
    ["s1", "African spears", "spearmen", "own"],
    ["s2", "African spears", "spearmen", "own"],
    ["k1", "Numidian", "cavalry", "own"],
    ["k2", "Numidian", "cavalry", "own"],
    ["k3", "Spanish", "cavalry", "own"],
    ["k4", "Spanish", "cavalry", "own"],
    ["hannibal", "Hannibal", "general", "own"],
    ["rm1", "Roman column", "infantry", "enemy"],
    ["rm2", "Roman column", "infantry", "enemy"],
    ["rm3", "Roman column", "infantry", "enemy"],
    ["rm4", "Roman column", "infantry", "enemy"],
    ["rm5", "Roman column", "infantry", "enemy"],
    ["rm6", "Roman column", "infantry", "enemy"],
    ["rm7", "Roman column", "infantry", "enemy"],
    ["rm8", "Roman column", "infantry", "enemy"],
    ["rm9", "Roman column", "infantry", "enemy"],
    ["rm10", "Roman column", "infantry", "enemy"],
    ["flaminius", "Flaminius", "general", "enemy"],
    ["rg1", "Rear guard", "cavalry", "enemy"],
    ["rg2", "Rear guard", "cavalry", "enemy"],
  ],
  "fire-attack-anchor": [
    ["h1", "Fireships", "cavalry", "own"],
    ["h2", "Fireships", "cavalry", "own"],
    ["m1", "Marines", "infantry", "own"],
    ["m2", "Marines", "infantry", "own"],
    ["m3", "Marines", "infantry", "own"],
    ["m4", "Marines", "infantry", "own"],
    ["a1", "Fire archers", "archers", "own"],
    ["a2", "Fire archers", "archers", "own"],
    ["zhouyu", "Zhou Yu", "general", "own"],
    ["f1", "Cao fleet", "infantry", "enemy"],
    ["f2", "Cao fleet", "infantry", "enemy"],
    ["f3", "Cao fleet", "infantry", "enemy"],
    ["f4", "Cao fleet", "infantry", "enemy"],
    ["f5", "Cao fleet", "infantry", "enemy"],
    ["f6", "Cao fleet", "infantry", "enemy"],
    ["f7", "Cao fleet", "infantry", "enemy"],
    ["f8", "Cao fleet", "infantry", "enemy"],
    ["g1", "Guard ships", "guard", "enemy"],
    ["g2", "Guard ships", "guard", "enemy"],
    ["b1", "Fleet bows", "archers", "enemy"],
    ["b2", "Fleet bows", "archers", "enemy"],
    ["cao", "Cao Cao", "general", "enemy"],
  ],};

function digest(scenario) {
  return createHash("sha256").update(JSON.stringify(scenario)).digest("hex");
}

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
}

function expectDeepLayout(scenario, expected) {
  const arrows = scenario.phases.flatMap(function (phase) { return phase.arrows; });
  expect(scenario.units).toHaveLength(expected.units);
  expect(scenario.units.map(function (unit) { return unit.id; })).toEqual(expected.roster);
  expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(expected.phases);
  expect(new Set(scenario.units.map(function (unit) { return unit.id; })).size).toBe(expected.units);
  expect(Object.keys(scenario.phases[0].units).sort()).toEqual(scenario.units.map(function (unit) { return unit.id; }).sort());
  expect(digest(scenario)).toBe(expected.digest);
  expect(arrows).toHaveLength(expected.arrows);
  expect(arrows.filter(function (arrow) {
    return arrow.style === "maneuver" && arrowLength(arrow) >= 60;
  })).toHaveLength(expected.maneuvers);
  expect(validateDoctrineGeometry(scenario)).toEqual([]);
  for (let phaseIndex = 1; phaseIndex < scenario.phases.length; phaseIndex++) {
    const phase = scenario.phases[phaseIndex];
    expect(phase.arrows).toHaveLength(Object.keys(phase.units).length);
    for (const arrow of phase.arrows) {
      const matches = Object.entries(phase.units).filter(function ([id, end]) {
        const start = posAtPhase(scenario, id, phaseIndex - 1);
        return arrow.x1 === start.x && arrow.y1 === start.y && arrow.x2 === end.x && arrow.y2 === end.y;
      });
      expect(matches, arrow.id).toHaveLength(1);
      expect(arrowLength(arrow)).toBeGreaterThan(0);
    }
  }
}

describe("enlarged battlefield and deep doctrine layouts", () => {
  it("pins dimensions at one and a half times the legacy axes with the same palette", () => {
    expect(W).toBe(1020);
    expect(H).toBe(540);
    expect(W / LEGACY_W).toBe(1.5);
    expect(H / LEGACY_H).toBe(1.5);
    expect(CURRENT_BATTLEFIELD).toEqual({ version: 2, width: 1020, height: 540 });
    expect(PALETTE).toHaveLength(12);
  });

  for (const doctrine of DOCTRINES) {
    for (const version of doctrine.versions) {
      it("pins the complete deep layout and derived arrows for " + version.id, () => {
        const scenario = version.make();
        expectDeepLayout(scenario, EXPECTED[version.id]);
        const fresh = version.make();
        expect(fresh).toEqual(scenario);
        expect(fresh).not.toBe(scenario);
        expect(fresh.units).not.toBe(scenario.units);
        expect(fresh.phases).not.toBe(scenario.phases);
      });
    }
  }

  it("keeps the Anchor roster declarations frozen from pass 18", () => {
    for (const doctrine of DOCTRINES) {
      const anchor = doctrine.versions.find(function (version) { return version.label === "Anchor"; });
      const scenario = anchor.make();
      const declared = scenario.units.map(function (unit) {
        return [unit.id, unit.name, unit.type, unit.side];
      });
      if (doctrine.id === "hammer-anvil") {
        expect(declared).toEqual([
          ["ph1", "Phalanx 1", "spearmen", "own"],
          ["ph2", "Phalanx 2", "spearmen", "own"],
          ["ph3", "Phalanx 3", "spearmen", "own"],
          ["ph4", "Phalanx 4", "spearmen", "own"],
          ["ph5", "Phalanx 5", "spearmen", "own"],
          ["ph6", "Phalanx 6", "spearmen", "own"],
          ["hyp1", "Hypaspists 1", "guard", "own"],
          ["hyp2", "Hypaspists 2", "guard", "own"],
          ["ally1", "Greek allies", "infantry", "own"],
          ["ally2", "Greek allies", "infantry", "own"],
          ["alex", "Alexander", "general", "own"],
          ["comp", "Companions", "cavalry", "own"],
          ["thess", "Thessalians", "cavalry", "own"],
          ["agr", "Agrianes", "archers", "own"],
          ["gar", "Greek bows", "archers", "own"],
          ["pi1", "Persian foot", "infantry", "enemy"],
          ["pi2", "Persian foot", "infantry", "enemy"],
          ["pi3", "Persian foot", "infantry", "enemy"],
          ["pi4", "Persian foot", "infantry", "enemy"],
          ["pi5", "Greek mercs", "infantry", "enemy"],
          ["pi6", "Greek mercs", "infantry", "enemy"],
          ["pi7", "Greek mercs", "infantry", "enemy"],
          ["pi8", "Greek mercs", "infantry", "enemy"],
          ["darius", "Darius", "general", "enemy"],
          ["apple1", "Apple Bearers", "guard", "enemy"],
          ["apple2", "Apple Bearers", "guard", "enemy"],
          ["bact1", "Bactrians", "cavalry", "enemy"],
          ["bact2", "Bactrians", "cavalry", "enemy"],
          ["sat1", "Satrap horse", "cavalry", "enemy"],
          ["sat2", "Satrap horse", "cavalry", "enemy"],
          ["mar1", "Mardians", "archers", "enemy"],
          ["mar2", "Mardians", "archers", "enemy"],
        ]);
        expect(makeHammerAnvil()).toEqual(scenario);
        continue;
      }
      expect(declared, doctrine.id + " anchor roster").toEqual(ANCHOR_ROSTERS[doctrine.id + "-anchor"]);
    }
  });

  it("re-authors the blank preset at the new center and opposing deployment lines", () => {
    const scenario = makeBlank();
    expect(scenario).toEqual({
      title: "Untitled Tactic",
      units: [
        { id: "b1", name: "Your Unit", type: "infantry", side: "own" },
        { id: "r1", name: "Enemy", type: "infantry", side: "enemy" },
      ],
      phases: [
        { name: "Phase 1", units: { b1: { x: 510, y: 420 }, r1: { x: 510, y: 180 } }, arrows: [] },
      ],
    });
    expect(digest(scenario)).toBe("cfb77c3fcc0f1de85ce167ff3930930bc306f76c3fb4c5a51975fc45dbe321ff");
  });
});

describe("deep doctrine tactical intent", () => {
  it("runs the Anchor flow from the Persian advance through the pin and the wedge strike to the rout", () => {
    const scenario = makeHammerAnvil();
    expect(scenario.units).toHaveLength(32);
    expect(posAtPhase(scenario, "pi1", 1)).toEqual({ x: 350, y: 260 });
    expect(posAtPhase(scenario, "sat1", 1)).toEqual({ x: 880, y: 280 });
    expect(posAtPhase(scenario, "sat1", 2)).toEqual({ x: 950, y: 190 });
    expect(posAtPhase(scenario, "ph1", 2)).toEqual({ x: 430, y: 334 });
    expect(posAtPhase(scenario, "pi2", 2)).toEqual({ x: 430, y: 298 });
    expect(posAtPhase(scenario, "comp", 3)).toEqual({ x: 701, y: 150 });
    expect(posAtPhase(scenario, "alex", 3)).toEqual({ x: 780, y: 143 });
    expect(posAtPhase(scenario, "comp", 4)).toEqual({ x: 511, y: 215 });
    expect(posAtPhase(scenario, "alex", 4)).toEqual({ x: 590, y: 208 });
    expect(posAtPhase(scenario, "pi7", 4)).toEqual({ x: 510, y: 250 });
    expect(posAtPhase(scenario, "darius", 5)).toEqual({ x: 510, y: 30 });
    expect(posAtPhase(scenario, "pi7", 5)).toEqual({ x: 510, y: 120 });
    expect(posAtPhase(scenario, "comp", 5)).toEqual({ x: 511, y: 85 });
  });

  it("runs the Minimal flow from the enemy advance through the pin and the rear charge to the flight", () => {
    const scenario = makeHammerAnvilMinimal();
    expect(scenario.units).toHaveLength(3);
    expect(posAtPhase(scenario, "foe", 1)).toEqual({ x: 510, y: 334 });
    expect(posAtPhase(scenario, "anvil", 2)).toEqual({ x: 510, y: 370 });
    expect(posAtPhase(scenario, "hammer", 2)).toEqual({ x: 120, y: 240 });
    expect(posAtPhase(scenario, "hammer", 3)).toEqual({ x: 510, y: 190 });
    expect(posAtPhase(scenario, "hammer", 4)).toEqual({ x: 510, y: 299 });
    expect(posAtPhase(scenario, "foe", 5)).toEqual({ x: 250, y: 90 });
    expect(posAtPhase(scenario, "hammer", 5)).toEqual({ x: 250, y: 55 });
  });

  it("swings both wings around the flanks and seals the pocket on the breaking mass", () => {
    const scenario = makeDoubleEnvelopmentMinimal();
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "c", 1)).toEqual({ x: 510, y: 430 });
    expect(posAtPhase(scenario, "wl", 2)).toEqual({ x: 110, y: 120 });
    expect(posAtPhase(scenario, "wl", 3)).toEqual({ x: 460, y: 305 });
    expect(posAtPhase(scenario, "e", 4)).toEqual({ x: 510, y: 120 });
    expect(posAtPhase(scenario, "wl", 4)).toEqual({ x: 460, y: 85 });
  });

  it("bends the crescent, breaks the citizen horse, and seals the rear on the Roman mass", () => {
    const scenario = makeDoubleEnvelopmentAnchor();
    expect(posAtPhase(scenario, "r3", 2)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "c3", 2)).toEqual({ x: 510, y: 445 });
    expect(posAtPhase(scenario, "rc1", 2)).toEqual({ x: 60, y: 60 });
    expect(posAtPhase(scenario, "h1", 3)).toEqual({ x: 430, y: 245 });
    expect(posAtPhase(scenario, "af1", 3)).toEqual({ x: 278, y: 280 });
    expect(posAtPhase(scenario, "r1", 4)).toEqual({ x: 250, y: 330 });
    expect(posAtPhase(scenario, "consuls", 4)).toEqual({ x: 510, y: 40 });
  });

  it("fixes the enemy, then countercharges the exposed flank with the reserve", () => {
    const scenario = makeReserveCounterchargeMinimal();
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 350 });
    expect(posAtPhase(scenario, "l", 1)).toEqual({ x: 430, y: 440 });
    expect(posAtPhase(scenario, "d", 2)).toEqual({ x: 578, y: 470 });
    expect(posAtPhase(scenario, "d", 3)).toEqual({ x: 578, y: 300 });
    expect(posAtPhase(scenario, "e", 3)).toEqual({ x: 510, y: 300 });
  });

  it("stalls the right-wing horse, draws the Austrian advance, and countercharges with the Bayreuth dragoons", () => {
    const scenario = makeReserveCounterchargeAnchor();
    expect(posAtPhase(scenario, "rw1", 1)).toEqual({ x: 990, y: 174 });
    expect(posAtPhase(scenario, "a1", 2)).toEqual({ x: 270, y: 310 });
    expect(posAtPhase(scenario, "d1", 2)).toEqual({ x: 990, y: 500 });
    expect(posAtPhase(scenario, "d1", 3)).toEqual({ x: 898, y: 363 });
    expect(posAtPhase(scenario, "d2", 4)).toEqual({ x: 818, y: 303 });
    expect(posAtPhase(scenario, "a8", 4)).toEqual({ x: 910, y: 250 });
    expect(posAtPhase(scenario, "charles", 4)).toEqual({ x: 510, y: 40 });
  });

  it("receives the charge on the crescent, bends the center, and closes the wings inside", () => {
    const scenario = makeCrescentWingMinimal();
    expect(posAtPhase(scenario, "e", 1)).toEqual({ x: 510, y: 329 });
    expect(posAtPhase(scenario, "c3", 2)).toEqual({ x: 510, y: 425 });
    expect(posAtPhase(scenario, "c1", 3)).toEqual({ x: 390, y: 340 });
    expect(posAtPhase(scenario, "c1", 4)).toEqual({ x: 438, y: 359 });
    expect(posAtPhase(scenario, "e", 4)).toEqual({ x: 510, y: 359 });
  });

  it("receives the Roman charge on the crescent, bows into the pocket, and closes inside", () => {
    const scenario = makeCrescentWingAnchor();
    expect(posAtPhase(scenario, "m1", 1)).toEqual({ x: 390, y: 354 });
    expect(posAtPhase(scenario, "b3", 2)).toEqual({ x: 510, y: 435 });
    expect(posAtPhase(scenario, "w1", 1)).toEqual({ x: 190, y: 244 });
    expect(posAtPhase(scenario, "af1", 3)).toEqual({ x: 318, y: 430 });
    expect(posAtPhase(scenario, "b1", 3)).toEqual({ x: 320, y: 310 });
    expect(posAtPhase(scenario, "m5", 4)).toEqual({ x: 390, y: 260 });
    expect(posAtPhase(scenario, "e1", 4)).toEqual({ x: 190, y: 120 });
  });

  it("feigns the flight twice, turns on the pursuers, and breaks the depleted line", () => {
    const scenario = makeFeignedRetreatMinimal();
    expect(posAtPhase(scenario, "c", 1)).toEqual({ x: 510, y: 216 });
    expect(posAtPhase(scenario, "w", 2)).toEqual({ x: 350, y: 500 });
    expect(posAtPhase(scenario, "w", 3)).toEqual({ x: 350, y: 376 });
    expect(posAtPhase(scenario, "e1", 2)).toEqual({ x: 350, y: 340 });
    expect(posAtPhase(scenario, "c", 5)).toEqual({ x: 430, y: 376 });
    expect(posAtPhase(scenario, "e2", 6)).toEqual({ x: 430, y: 240 });
  });

  it("breaks the assault on the wall, feigns twice, and turns on the pursuers at Hastings", () => {
    const scenario = makeFeignedRetreatAnchor();
    expect(posAtPhase(scenario, "n3", 1)).toEqual({ x: 350, y: 246 });
    expect(posAtPhase(scenario, "n1", 2)).toEqual({ x: 190, y: 500 });
    expect(posAtPhase(scenario, "n1", 3)).toEqual({ x: 190, y: 376 });
    expect(posAtPhase(scenario, "f2", 2)).toEqual({ x: 190, y: 340 });
    expect(posAtPhase(scenario, "k2", 5)).toEqual({ x: 590, y: 246 });
    expect(posAtPhase(scenario, "h1", 6)).toEqual({ x: 270, y: 130 });
    expect(posAtPhase(scenario, "harold", 6)).toEqual({ x: 430, y: 120 });
  });

  it("fixes the enemy right, marches beyond the weak end, and rolls up the line in echelon", () => {
    const scenario = makeObliqueOrderMinimal();
    expect(posAtPhase(scenario, "f", 1)).toEqual({ x: 830, y: 216 });
    expect(posAtPhase(scenario, "e1", 2)).toEqual({ x: 150, y: 300 });
    expect(posAtPhase(scenario, "e1", 3)).toEqual({ x: 198, y: 180 });
    expect(posAtPhase(scenario, "e2", 3)).toEqual({ x: 430, y: 216 });
    expect(posAtPhase(scenario, "e3", 3)).toEqual({ x: 598, y: 180 });
    expect(posAtPhase(scenario, "L1", 4)).toEqual({ x: 190, y: 100 });
    expect(posAtPhase(scenario, "e2", 4)).toEqual({ x: 350, y: 136 });
  });

  it("fixes the Austrian right, marches the columns beyond the left, and rolls up the line at Leuthen", () => {
    const scenario = makeObliqueOrderAnchor();
    expect(posAtPhase(scenario, "fi1", 1)).toEqual({ x: 830, y: 246 });
    expect(posAtPhase(scenario, "o1", 2)).toEqual({ x: 198, y: 330 });
    expect(posAtPhase(scenario, "o1", 3)).toEqual({ x: 190, y: 246 });
    expect(posAtPhase(scenario, "z1", 3)).toEqual({ x: 118, y: 222 });
    expect(posAtPhase(scenario, "a1", 4)).toEqual({ x: 190, y: 170 });
    expect(posAtPhase(scenario, "o1", 5)).toEqual({ x: 110, y: 126 });
    expect(posAtPhase(scenario, "charles", 5)).toEqual({ x: 430, y: 40 });
  });

  it("lures the column into the corridor, strikes the flank, and seals the exit", () => {
    const scenario = makeAmbushMinimal();
    expect(posAtPhase(scenario, "col1", 1)).toEqual({ x: 510, y: 240 });
    expect(posAtPhase(scenario, "h1", 2)).toEqual({ x: 438, y: 240 });
    expect(posAtPhase(scenario, "b1", 2)).toEqual({ x: 510, y: 204 });
    expect(posAtPhase(scenario, "col1", 3)).toEqual({ x: 590, y: 240 });
    expect(posAtPhase(scenario, "h1", 3)).toEqual({ x: 518, y: 240 });
  });

  it("lures the Roman column into the defile, strikes from the hillside, and seals it at Trasimene", () => {
    const scenario = makeAmbushAnchor();
    expect(posAtPhase(scenario, "rm1", 1)).toEqual({ x: 430, y: 210 });
    expect(posAtPhase(scenario, "flaminius", 1)).toEqual({ x: 510, y: 350 });
    expect(posAtPhase(scenario, "c1", 2)).toEqual({ x: 358, y: 210 });
    expect(posAtPhase(scenario, "k1", 2)).toEqual({ x: 350, y: 175 });
    expect(posAtPhase(scenario, "rm8", 2)).toEqual({ x: 670, y: 350 });
    expect(posAtPhase(scenario, "rm1", 3)).toEqual({ x: 510, y: 210 });
    expect(posAtPhase(scenario, "c1", 3)).toEqual({ x: 438, y: 210 });
    expect(posAtPhase(scenario, "rg1", 3)).toEqual({ x: 190, y: 30 });
  });

  it("closes under the feigned surrender, strikes the lashed mass, and rides into the disorder", () => {
    const scenario = makeFireAttackMinimal();
    expect(posAtPhase(scenario, "h1", 1)).toEqual({ x: 470, y: 360 });
    expect(posAtPhase(scenario, "h1", 2)).toEqual({ x: 400, y: 275 });
    expect(posAtPhase(scenario, "f3", 2)).toEqual({ x: 400, y: 240 });
    expect(posAtPhase(scenario, "m1", 3)).toEqual({ x: 472, y: 240 });
    expect(posAtPhase(scenario, "m2", 3)).toEqual({ x: 588, y: 206 });
    expect(posAtPhase(scenario, "f4", 3)).toEqual({ x: 688, y: 200 });
    expect(posAtPhase(scenario, "h2", 3)).toEqual({ x: 688, y: 235 });
  });

  it("feigns surrender, strikes the lashed fleet, and follows up as Cao Cao retreats at Red Cliffs", () => {
    const scenario = makeFireAttackAnchor();
    expect(posAtPhase(scenario, "h1", 1)).toEqual({ x: 750, y: 360 });
    expect(posAtPhase(scenario, "g2", 1)).toEqual({ x: 870, y: 245 });
    expect(posAtPhase(scenario, "h1", 2)).toEqual({ x: 662, y: 290 });
    expect(posAtPhase(scenario, "h2", 2)).toEqual({ x: 662, y: 210 });
    expect(posAtPhase(scenario, "f1", 2)).toEqual({ x: 280, y: 170 });
    expect(posAtPhase(scenario, "m1", 3)).toEqual({ x: 280, y: 356 });
    expect(posAtPhase(scenario, "m4", 3)).toEqual({ x: 590, y: 316 });
    expect(posAtPhase(scenario, "cao", 3)).toEqual({ x: 430, y: 30 });
  });
});
