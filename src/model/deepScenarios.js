import { unit as u, point as p, move as m, buildDeepScenario } from "./deepScenario.js";

function phase(name, moves) {
  return { name: name, moves: moves };
}

export function makeHammerAnvilAnchor() {
  return buildDeepScenario("Hammer and Anvil (Anchor)", [
    u("ph1", "Phalanx 1", "spearmen", "own"),
    u("ph2", "Phalanx 2", "spearmen", "own"),
    u("ph3", "Phalanx 3", "spearmen", "own"),
    u("ph4", "Phalanx 4", "spearmen", "own"),
    u("ph5", "Phalanx 5", "spearmen", "own"),
    u("ph6", "Phalanx 6", "spearmen", "own"),
    u("hyp1", "Hypaspists 1", "guard", "own"),
    u("hyp2", "Hypaspists 2", "guard", "own"),
    u("ally1", "Greek allies", "infantry", "own"),
    u("ally2", "Greek allies", "infantry", "own"),
    u("alex", "Alexander", "general", "own"),
    u("comp", "Companions", "cavalry", "own"),
    u("thess", "Thessalians", "cavalry", "own"),
    u("agr", "Agrianes", "archers", "own"),
    u("gar", "Greek bows", "archers", "own"),
    u("pi1", "Persian foot", "infantry", "enemy"),
    u("pi2", "Persian foot", "infantry", "enemy"),
    u("pi3", "Persian foot", "infantry", "enemy"),
    u("pi4", "Persian foot", "infantry", "enemy"),
    u("pi5", "Greek mercs", "infantry", "enemy"),
    u("pi6", "Greek mercs", "infantry", "enemy"),
    u("pi7", "Greek mercs", "infantry", "enemy"),
    u("pi8", "Greek mercs", "infantry", "enemy"),
    u("darius", "Darius", "general", "enemy"),
    u("apple1", "Apple Bearers", "guard", "enemy"),
    u("apple2", "Apple Bearers", "guard", "enemy"),
    u("bact1", "Bactrians", "cavalry", "enemy"),
    u("bact2", "Bactrians", "cavalry", "enemy"),
    u("sat1", "Satrap horse", "cavalry", "enemy"),
    u("sat2", "Satrap horse", "cavalry", "enemy"),
    u("mar1", "Mardians", "archers", "enemy"),
    u("mar2", "Mardians", "archers", "enemy"),
  ], "hammer", [
    phase("Deployment", {
      ph1: p(430, 420), ph2: p(510, 420), ph3: p(590, 420),
      ph4: p(430, 490), ph5: p(510, 490), ph6: p(590, 490),
      hyp1: p(350, 420), hyp2: p(670, 420),
      ally1: p(350, 490), ally2: p(190, 490),
      alex: p(990, 463), comp: p(911, 470),
      thess: p(270, 390), agr: p(270, 450), gar: p(270, 510),
      pi1: p(350, 210), pi2: p(430, 210), pi3: p(510, 210), pi4: p(590, 210),
      pi5: p(350, 140), pi6: p(430, 140), pi7: p(510, 140), pi8: p(590, 140),
      darius: p(510, 70), apple1: p(430, 70), apple2: p(590, 70),
      mar1: p(350, 70), mar2: p(270, 70),
      bact1: p(110, 210), bact2: p(190, 210),
      sat1: p(800, 210), sat2: p(740, 140),
    }),
    phase("The Persian line advances", {
      pi1: m(350, 260, "enemy"), pi2: m(430, 260, "enemy"),
      pi3: m(510, 260, "enemy"), pi4: m(590, 260, "enemy"),
      pi5: m(350, 190, "enemy"), pi6: m(430, 190, "enemy"),
      pi7: m(510, 190, "enemy"), pi8: m(590, 190, "enemy"),
      darius: m(510, 100, "enemy"), apple1: m(430, 100, "enemy"),
      apple2: m(590, 100, "enemy"), mar1: m(350, 100, "enemy"), mar2: m(270, 100, "enemy"),
      ph1: m(430, 380, "maneuver", "1"), ph2: m(510, 380, "maneuver", "1"),
      ph3: m(590, 380, "maneuver", "1"),
      ph4: m(430, 450, "maneuver", "1"), ph5: m(510, 450, "maneuver", "1"),
      ph6: m(590, 450, "maneuver", "1"),
      hyp1: m(350, 380, "maneuver", "1"), hyp2: m(670, 380, "maneuver", "1"),
      sat1: m(880, 280, "enemy"), sat2: m(830, 210, "enemy"),
      alex: m(960, 333, "maneuver", "1"), comp: m(881, 340, "maneuver", "1"),
    }),
    phase("The anvil pins and the Persian horse overextends", {
      ph1: m(430, 334, "charge", "2"), ph2: m(510, 334, "charge", "2"),
      ph3: m(590, 334, "charge", "2"),
      hyp1: m(350, 334, "charge", "2"), hyp2: m(670, 334, "charge", "2"),
      ph4: m(430, 394, "charge", "2"), ph5: m(510, 394, "charge", "2"),
      ph6: m(590, 394, "charge", "2"),
      pi1: m(350, 298, "enemy"), pi2: m(430, 298, "enemy"),
      pi3: m(510, 298, "enemy"), pi4: m(590, 298, "enemy"),
      pi5: m(350, 250, "enemy"), pi6: m(430, 250, "enemy"),
      pi7: m(510, 250, "enemy"), pi8: m(590, 250, "enemy"),
      sat1: m(950, 190, "enemy"), sat2: m(920, 120, "enemy"),
    }),
    phase("The wedge drives through the gap", {
      comp: m(701, 150, "maneuver", "3"), alex: m(780, 143, "maneuver", "3"),
    }),
    phase("The wedge strikes the center", {
      comp: m(511, 215, "charge", "4"), alex: m(590, 208, "charge", "4"),
    }),
    phase("The center collapses and Darius flees", {
      pi1: m(350, 168, "enemy"), pi2: m(430, 168, "enemy"),
      pi3: m(510, 168, "enemy"), pi4: m(590, 168, "enemy"),
      pi5: m(350, 120, "enemy"), pi6: m(430, 120, "enemy"),
      pi7: m(510, 120, "enemy"), pi8: m(590, 120, "enemy"),
      darius: m(510, 30, "enemy"), apple1: m(430, 30, "enemy"),
      apple2: m(590, 30, "enemy"), mar1: m(350, 30, "enemy"), mar2: m(270, 30, "enemy"),
      bact1: m(110, 120, "enemy"), bact2: m(190, 120, "enemy"),
      sat1: m(950, 90, "enemy"), sat2: m(920, 40, "enemy"),
      comp: m(511, 85, "charge", "5"), alex: m(590, 78, "charge", "5"),
    }),
  ]);
}

export const makeHammerAnvil = makeHammerAnvilAnchor;

export function makeHammerAnvilMinimal() {
  return buildDeepScenario("Hammer and Anvil (Minimal)", [
    u("anvil", "Anvil foot", "infantry", "own"),
    u("hammer", "Hammer horse", "cavalry", "own"),
    u("foe", "Enemy foot", "infantry", "enemy"),
  ], "minimal", [
    phase("Deployment", {
      anvil: p(510, 410), hammer: p(200, 480),
      foe: p(510, 130),
    }),
    phase("The enemy advances", {
      foe: m(510, 334, "enemy"),
    }),
    phase("The anvil pins", {
      anvil: m(510, 370, "maneuver", "2"), hammer: m(120, 240, "maneuver", "2"),
    }),
    phase("The hammer sweeps wide", {
      hammer: m(510, 190, "maneuver", "3"),
    }),
    phase("The hammer charges home", {
      hammer: m(510, 299, "charge", "4"),
    }),
    phase("The enemy breaks and flees", {
      foe: m(250, 90, "enemy"), hammer: m(250, 55, "charge", "5"),
    }),
  ]);
}

export function makeBlank() {
  return {
    title: "Untitled Tactic",
    units: [
      u("b1", "Your Unit", "infantry", "own"),
      u("r1", "Enemy", "infantry", "enemy"),
    ],
    phases: [
      { name: "Phase 1", units: { b1: p(510, 420), r1: p(510, 180) }, arrows: [] },
    ],
  };
}
