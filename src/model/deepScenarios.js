import { unit as u, point as p, move as m, buildDeepScenario } from "./deepScenario.js";

function phase(name, moves) {
  return { name: name, moves: moves };
}

export function makeHammerAnvil() {
  return buildDeepScenario("Hammer and Anvil", [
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
      ally1: p(350, 490), ally2: p(670, 490),
      alex: p(750, 470), comp: p(830, 470),
      thess: p(270, 390), agr: p(270, 450), gar: p(270, 510),
      pi1: p(430, 210), pi2: p(510, 210), pi3: p(590, 210), pi4: p(670, 210),
      pi5: p(430, 140), pi6: p(510, 140), pi7: p(590, 140), pi8: p(670, 140),
      darius: p(510, 70), apple1: p(430, 70), apple2: p(590, 70),
      mar1: p(350, 70), mar2: p(270, 70),
      bact1: p(110, 210), bact2: p(190, 210),
      sat1: p(910, 210), sat2: p(990, 210),
    }),
    phase("The phalanx fixes the center", {
      ph1: m(430, 246, "charge", "1"), ph2: m(510, 246, "charge", "1"), ph3: m(590, 246, "charge", "1"),
      hyp1: m(350, 246, "charge", "1"), hyp2: m(670, 246, "charge", "1"),
      bact1: m(110, 290, "enemy"), bact2: m(190, 290, "enemy"),
      sat1: m(910, 290, "enemy"), sat2: m(990, 290, "enemy"),
    }),
    phase("Alexander draws the Persian left", {
      alex: m(750, 350, "maneuver", "2"), comp: m(830, 160, "maneuver", "2"), thess: m(270, 330, "maneuver", "2"),
      bact1: m(110, 330, "enemy"), bact2: m(190, 330, "enemy"),
      sat1: m(910, 330, "enemy"), sat2: m(990, 330, "enemy"),
    }),
    phase("The wedge forms", {
      comp: m(670, 60, "maneuver", "3"), alex: m(750, 120, "maneuver", "3"), thess: m(270, 270, "maneuver", "3"),
      bact1: m(110, 370, "enemy"), bact2: m(190, 370, "enemy"),
      sat1: m(910, 370, "enemy"), sat2: m(990, 370, "enemy"),
    }),
    phase("The Companion wedge charge", {
      comp: m(670, 103, "charge", "4"), alex: m(750, 180, "charge", "4"), thess: m(270, 210, "maneuver", "4"),
      bact1: m(110, 410, "enemy"), bact2: m(190, 410, "enemy"),
      sat1: m(910, 410, "enemy"), sat2: m(990, 410, "enemy"),
    }),
  ]);
}

export function makeDoubleEnvelopment() {
  return buildDeepScenario("Double Envelopment", [
    u("c", "Center", "spearmen", "own"),
    u("lw", "Left Wing", "infantry", "own"),
    u("rw", "Right Wing", "infantry", "own"),
    u("lc", "Cavalry Reserve", "cavalry", "own"),
    u("el", "Enemy Left", "infantry", "enemy"),
    u("ec", "Enemy Core", "spearmen", "enemy"),
    u("er", "Enemy Right", "infantry", "enemy"),
  ], "double", [
    phase("Deployment", {
      c: p(510, 290), lw: p(330, 340), rw: p(690, 340), lc: p(150, 450),
      el: p(390, 170), ec: p(510, 170), er: p(630, 170),
    }),
    phase("Clash of centers", {
      c: m(510, 250, "charge", "1"), lc: m(120, 250, "maneuver", "1"),
      el: m(390, 220, "enemy"), ec: m(510, 220, "enemy"), er: m(630, 220, "enemy"),
    }),
    phase("Controlled yield", {
      c: m(510, 300, "maneuver", "2"), lc: m(250, 100, "maneuver", "2"),
      el: m(390, 270, "enemy"), ec: m(510, 270, "enemy"), er: m(630, 270, "enemy"),
    }),
    phase("Wings wheel inward", {
      c: m(510, 340, "maneuver", "3"), lw: m(322, 310, "maneuver", "3"), rw: m(698, 310, "maneuver", "3"),
      el: m(390, 310, "enemy"), ec: m(510, 310, "enemy"), er: m(630, 310, "enemy"),
    }),
    phase("Seal the rear", {
      c: m(510, 380, "maneuver", "4"), lw: m(322, 350, "maneuver", "4"), rw: m(698, 350, "maneuver", "4"),
      lc: m(510, 310, "charge", "4"), el: m(390, 350, "enemy"), ec: m(510, 350, "enemy"), er: m(630, 350, "enemy"),
    }),
  ]);
}

export function makeReserveCountercharge() {
  return buildDeepScenario("Reserve Countercharge", [
    u("own-inf", "Line Infantry", "infantry", "own"),
    u("reserve", "Bayreuth Dragoons", "cavalry", "own"),
    u("enemy-inf", "Austrian Line", "infantry", "enemy"),
    u("enemy-right", "Exposed Grenadiers", "infantry", "enemy"),
  ], "reserve", [
    phase("Deployment", {
      "own-inf": p(510, 400), reserve: p(510, 490),
      "enemy-inf": p(510, 170), "enemy-right": p(710, 170),
    }),
    phase("Fix the front", {
      "own-inf": m(510, 290, "charge", "1"), reserve: m(600, 470, "maneuver", "1"),
      "enemy-inf": m(510, 260, "enemy"), "enemy-right": m(710, 240, "enemy"),
    }),
    phase("Dragoons ride the flank", {
      "own-inf": m(510, 330, "charge", "2"), reserve: m(900, 260, "maneuver", "2"),
      "enemy-inf": m(510, 300, "enemy"), "enemy-right": m(710, 280, "enemy"),
    }),
    phase("Countercharge", {
      "own-inf": m(510, 360, "charge", "3"), reserve: m(778, 280, "charge", "3"),
      "enemy-inf": m(510, 330, "enemy"),
    }),
  ]);
}

export function makeCrescentWing() {
  return buildDeepScenario("Crescent Wing", [
    u("center", "Center Bow", "spearmen", "own"),
    u("left", "Left Wing", "infantry", "own"),
    u("right", "Right Wing", "infantry", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
  ], "crescent", [
    phase("Deployment", {
      center: p(510, 280), left: p(330, 360), right: p(690, 360),
      "enemy-left": p(390, 170), "enemy-center": p(510, 170), "enemy-right": p(630, 170),
    }),
    phase("Convex clash", {
      center: m(510, 240, "charge", "1"), left: m(320, 340, "maneuver", "1"), right: m(700, 340, "maneuver", "1"),
      "enemy-left": m(390, 210, "enemy"), "enemy-center": m(510, 210, "enemy"), "enemy-right": m(630, 210, "enemy"),
    }),
    phase("Controlled yield", {
      center: m(510, 290, "maneuver", "2"), left: m(300, 300, "maneuver", "2"), right: m(800, 300, "maneuver", "2"),
      "enemy-left": m(390, 260, "enemy"), "enemy-center": m(510, 260, "enemy"), "enemy-right": m(630, 260, "enemy"),
    }),
    phase("The bow closes", {
      center: m(510, 350, "maneuver", "3"), left: m(322, 320, "charge", "3"), right: m(698, 320, "charge", "3"),
      "enemy-left": m(390, 320, "enemy"), "enemy-center": m(510, 320, "enemy"), "enemy-right": m(630, 320, "enemy"),
    }),
  ]);
}

export function makeFeignedRetreat() {
  return buildDeepScenario("Feigned Retreat", [
    u("center", "Feigning Element", "infantry", "own"),
    u("left", "Left Wing", "infantry", "own"),
    u("right", "Right Wing", "infantry", "own"),
    u("cavalry", "Turning Cavalry", "cavalry", "own"),
    u("enemy-left", "Left Pursuit", "infantry", "enemy"),
    u("enemy-right", "Right Pursuit", "infantry", "enemy"),
  ], "feigned", [
    phase("Deployment", {
      center: p(510, 340), cavalry: p(560, 300), left: p(320, 420), right: p(680, 420),
      "enemy-left": p(440, 160), "enemy-right": p(580, 160),
    }),
    phase("Feigned flight", {
      center: m(510, 440, "maneuver", "1"), cavalry: m(760, 390, "maneuver", "1"),
      "enemy-left": m(455, 280, "enemy"), "enemy-right": m(565, 280, "enemy"),
    }),
    phase("Pursuit commits deep", {
      center: m(510, 480, "maneuver", "2"), cavalry: m(760, 430, "maneuver", "2"),
      left: m(400, 430, "maneuver", "2"), right: m(650, 430, "maneuver", "2"),
      "enemy-left": m(475, 380, "enemy"), "enemy-right": m(585, 380, "enemy"),
    }),
    phase("The turn", {
      center: m(510, 450, "charge", "3"), cavalry: m(750, 480, "maneuver", "3"),
      "enemy-left": m(480, 420, "enemy"), "enemy-right": m(550, 420, "enemy"),
    }),
    phase("Cut off", {
      center: m(510, 480, "charge", "4"), cavalry: m(560, 510, "maneuver", "4"),
      left: m(400, 450, "charge", "4"), right: m(620, 450, "charge", "4"),
      "enemy-left": m(468, 450, "enemy"), "enemy-right": m(552, 450, "enemy"),
    }),
  ]);
}

export function makeObliqueOrder() {
  return buildDeepScenario("Oblique Order", [
    u("lead", "Leading Wing", "infantry", "own"),
    u("support", "Echelon Support", "spearmen", "own"),
    u("refused", "Refused Flank", "infantry", "own"),
    u("enemy-left", "Fixed Austrian Wing", "infantry", "enemy"),
    u("enemy-center", "Austrian Center", "spearmen", "enemy"),
    u("enemy-right", "Austrian Flank", "infantry", "enemy"),
  ], "oblique", [
    phase("Deployment", {
      lead: p(780, 400), support: p(660, 430), refused: p(330, 350),
      "enemy-left": p(330, 170), "enemy-center": p(510, 170), "enemy-right": p(690, 170),
    }),
    phase("Echelon advance", {
      lead: m(780, 300, "maneuver", "1"), support: m(660, 340, "maneuver", "1"), refused: m(330, 340, "maneuver", "1"),
      "enemy-left": m(330, 310, "enemy"), "enemy-center": m(510, 210, "enemy"), "enemy-right": m(690, 210, "enemy"),
    }),
    phase("Oblique strike", {
      lead: m(758, 240, "charge", "2"), support: m(760, 290, "maneuver", "2"), refused: m(330, 370, "maneuver", "2"),
      "enemy-left": m(330, 340, "enemy"), "enemy-center": m(510, 240, "enemy"), "enemy-right": m(690, 240, "enemy"),
    }),
    phase("Roll in detail", {
      lead: m(688, 270, "charge", "3"), support: m(770, 300, "maneuver", "3"), refused: m(330, 400, "maneuver", "3"),
      "enemy-left": m(330, 370, "enemy"), "enemy-center": m(510, 270, "enemy"), "enemy-right": m(620, 270, "enemy"),
    }),
    phase("Fold complete", {
      lead: m(642, 300, "charge", "4"), support: m(710, 330, "maneuver", "4"), refused: m(330, 430, "maneuver", "4"),
      "enemy-left": m(330, 400, "enemy"), "enemy-center": m(510, 300, "enemy"),
      "enemy-right": m(574, 300, "enemy"),
    }),
  ]);
}

export function makeAmbush() {
  return buildDeepScenario("Ambush", [
    u("forward", "Forward Screen", "infantry", "own"),
    u("hidden-left", "Concealed Left", "cavalry", "own"),
    u("hidden-right", "Concealed Right", "cavalry", "own"),
    u("blocker", "Defile Blocker", "spearmen", "own"),
    u("enemy-lead", "Roman Lead", "infantry", "enemy"),
    u("enemy-rear", "Roman Rear", "infantry", "enemy"),
  ], "ambush", [
    phase("Deployment", {
      forward: p(510, 400), "hidden-left": p(240, 340), "hidden-right": p(780, 340),
      blocker: p(320, 470), "enemy-lead": p(510, 180), "enemy-rear": p(510, 100),
    }),
    phase("Lure the column", {
      forward: m(510, 330, "maneuver", "1"), "hidden-left": m(240, 280, "maneuver", "1"),
      "hidden-right": m(780, 280, "maneuver", "1"), blocker: m(170, 320, "maneuver", "1"),
      "enemy-lead": m(510, 240, "enemy"), "enemy-rear": m(510, 180, "enemy"),
    }),
    phase("Spring the trap", {
      forward: m(510, 370, "maneuver", "2"), "hidden-left": m(420, 290, "charge", "2"),
      "hidden-right": m(600, 290, "charge", "2"), blocker: m(180, 180, "maneuver", "2"),
      "enemy-lead": m(510, 300, "enemy"), "enemy-rear": m(510, 240, "enemy"),
    }),
    phase("Seal and strike", {
      "hidden-left": m(442, 340, "charge", "3"), "hidden-right": m(578, 340, "charge", "3"),
      blocker: m(510, 252, "charge", "3"), "enemy-lead": m(510, 340, "enemy"),
      "enemy-rear": m(510, 290, "enemy"),
    }),
  ]);
}

export function makeFireAttack() {
  return buildDeepScenario("Fire Attack", [
    u("fire-wing", "Fire Assault", "cavalry", "own"),
    u("main-center", "Main Line", "spearmen", "own"),
    u("exploit", "Exploitation Element", "infantry", "own"),
    u("enemy-left", "Disordered Left", "infantry", "enemy"),
    u("enemy-right", "Disordered Right", "infantry", "enemy"),
  ], "fire", [
    phase("Deployment", {
      "fire-wing": p(850, 430), "main-center": p(510, 430), exploit: p(350, 460),
      "enemy-left": p(460, 190), "enemy-right": p(560, 190),
    }),
    phase("Fire assault lands", {
      "fire-wing": m(760, 300, "charge", "1"), "main-center": m(510, 340, "maneuver", "1"),
      exploit: m(420, 380, "maneuver", "1"),
      "enemy-left": m(470, 230, "enemy"), "enemy-right": m(550, 230, "enemy"),
    }),
    phase("Follow up at the height of confusion", {
      "main-center": m(510, 260, "charge", "2"), exploit: m(402, 230, "charge", "2"),
      "fire-wing": m(618, 230, "charge", "2"),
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
