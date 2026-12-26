import { unit as u, point as p, move as m, buildDeepScenario } from "./deepScenario.js";

function phase(name, moves) {
  return { name: name, moves: moves };
}

export function makeHammerAnvil() {
  return buildDeepScenario("Hammer and Anvil", [
    u("bi", "Anvil Infantry", "infantry", "own"),
    u("cl", "Hammer Cavalry", "cavalry", "own"),
    u("ri", "Enemy Infantry", "infantry", "enemy"),
  ], "hammer", [
    phase("Deployment", {
      bi: p(510, 390), cl: p(160, 420), ri: p(510, 170),
    }),
    phase("Fix the front", {
      bi: m(510, 330, "charge"), cl: m(160, 360, "maneuver", "1"),
      ri: m(510, 210, "enemy"),
    }),
    phase("Single outflank", {
      bi: m(510, 300, "charge"), cl: m(100, 240, "maneuver", "1", 0.4),
      ri: m(580, 220, "enemy"),
    }),
    phase("Rear approach", {
      bi: m(510, 280, "charge"), cl: m(100, 80, "maneuver", "1"),
      ri: m(580, 270, "enemy"),
    }),
    phase("Rear charge", {
      cl: m(510, 260, "charge", "2", 0.15), bi: m(510, 300, "charge", "2"),
      ri: m(580, 300, "enemy"),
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
      c: p(510, 300), lw: p(350, 380), rw: p(670, 380), lc: p(140, 450),
      el: p(390, 170), ec: p(510, 170), er: p(630, 170),
    }),
    phase("Center yields", {
      c: m(510, 340, "maneuver", "1"), lw: m(330, 360, "maneuver", "1"),
      rw: m(690, 360, "maneuver", "1"),
      el: m(390, 210, "enemy"), ec: m(510, 220, "enemy"), er: m(630, 210, "enemy"),
    }),
    phase("Wings sweep", {
      c: m(510, 380, "maneuver", "1"), lw: m(220, 300, "maneuver", "1", 0.35),
      rw: m(800, 300, "maneuver", "1", -0.35), lc: m(80, 100, "maneuver", "1", 0.35),
      el: m(390, 250, "enemy"), ec: m(510, 260, "enemy"), er: m(630, 250, "enemy"),
    }),
    phase("Cross the rear", {
      c: m(510, 420, "maneuver", "1"), lw: m(120, 80, "maneuver", "1"),
      rw: m(900, 80, "maneuver", "1"), lc: m(500, 70, "maneuver", "1"),
      el: m(430, 300, "enemy"), ec: m(510, 310, "enemy"), er: m(590, 300, "enemy"),
    }),
    phase("Pincer", {
      c: m(510, 480, "maneuver", "2"), lw: m(334, 320, "charge", "2", 0.15),
      rw: m(686, 320, "charge", "2", -0.15), lc: m(510, 320, "charge", "2"),
      el: m(400, 320, "enemy"), ec: m(510, 360, "enemy"), er: m(620, 320, "enemy"),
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
      "own-inf": p(510, 390), reserve: p(510, 480),
      "enemy-inf": p(510, 170), "enemy-right": p(670, 170),
    }),
    phase("Fix the front", {
      "own-inf": m(510, 320, "charge", "1"), reserve: m(510, 430, "maneuver", "1"),
      "enemy-inf": m(510, 210, "enemy"), "enemy-right": m(670, 210, "enemy"),
    }),
    phase("Reserve passes through", {
      "own-inf": m(440, 300, "maneuver", "1"), reserve: m(610, 340, "maneuver", "1", -0.25),
      "enemy-inf": m(510, 240, "enemy"), "enemy-right": m(670, 250, "enemy"),
    }),
    phase("Countercharge", {
      "own-inf": m(440, 280, "charge", "2"), reserve: m(670, 310, "charge", "2"),
      "enemy-inf": m(510, 270, "enemy"), "enemy-right": m(670, 280, "enemy"),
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
      center: p(510, 300), left: p(350, 380), right: p(670, 380),
      "enemy-left": p(390, 170), "enemy-center": p(510, 170), "enemy-right": p(630, 170),
    }),
    phase("Convex center", {
      center: m(510, 330, "maneuver", "1"), left: m(330, 350, "maneuver", "1"),
      right: m(690, 350, "maneuver", "1"),
      "enemy-left": m(390, 210, "enemy"), "enemy-center": m(510, 220, "enemy"),
      "enemy-right": m(630, 210, "enemy"),
    }),
    phase("Controlled yield", {
      center: m(510, 390, "maneuver", "2"), left: m(280, 300, "maneuver", "2", 0.3),
      right: m(740, 300, "maneuver", "2", -0.3),
      "enemy-left": m(400, 260, "enemy"), "enemy-center": m(510, 280, "enemy"),
      "enemy-right": m(620, 260, "enemy"),
    }),
    phase("Crescent closes", {
      center: m(510, 400, "maneuver", "3"), left: m(334, 320, "charge", "3"),
      right: m(686, 320, "charge", "3"),
      "enemy-left": m(400, 320, "enemy"), "enemy-center": m(510, 360, "enemy"),
      "enemy-right": m(620, 320, "enemy"),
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
      center: p(510, 330), left: p(350, 380), right: p(670, 380), cavalry: p(610, 470),
      "enemy-left": p(440, 170), "enemy-right": p(580, 170),
    }),
    phase("First feigned flight", {
      center: m(510, 390, "maneuver", "1"), left: m(330, 400, "maneuver", "1"),
      right: m(690, 400, "maneuver", "1"), cavalry: m(610, 430, "maneuver", "1"),
      "enemy-left": m(440, 230, "enemy"), "enemy-right": m(580, 230, "enemy"),
    }),
    phase("First turn", {
      center: m(510, 350, "charge", "2"), left: m(300, 360, "maneuver", "2"),
      right: m(720, 360, "maneuver", "2"), cavalry: m(610, 370, "charge", "2"),
      "enemy-left": m(440, 290, "enemy"), "enemy-right": m(580, 290, "enemy"),
    }),
    phase("Second feigned flight", {
      center: m(510, 410, "maneuver", "3"), left: m(280, 400, "maneuver", "3"),
      right: m(740, 400, "maneuver", "3"), cavalry: m(610, 480, "maneuver", "3"),
      "enemy-left": m(440, 350, "enemy"), "enemy-right": m(580, 350, "enemy"),
    }),
    phase("Final turn", {
      center: m(510, 370, "charge", "4"), left: m(374, 410, "charge", "4"),
      right: m(646, 410, "charge", "4"), cavalry: m(580, 445, "charge", "4"),
      "enemy-left": m(440, 410, "enemy"), "enemy-right": m(580, 410, "enemy"),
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
      lead: p(750, 400), support: p(630, 430), refused: p(330, 330),
      "enemy-left": p(330, 170), "enemy-center": p(510, 170), "enemy-right": p(690, 170),
    }),
    phase("Echelon advances", {
      lead: m(750, 320, "maneuver", "1"), support: m(630, 390, "maneuver", "1"),
      "enemy-left": m(330, 210, "enemy"), "enemy-center": m(510, 210, "enemy"),
      "enemy-right": m(690, 210, "enemy"),
    }),
    phase("Roll the flank", {
      lead: m(770, 260, "charge", "2"), support: m(630, 350, "charge", "2"),
      "enemy-left": m(330, 250, "enemy"), "enemy-center": m(510, 240, "enemy"),
      "enemy-right": m(690, 250, "enemy"),
    }),
    phase("Exploit the collapse", {
      lead: m(720, 250, "charge", "3"), support: m(620, 320, "charge", "3"),
      "enemy-left": m(330, 290, "enemy"), "enemy-center": m(550, 290, "enemy"),
      "enemy-right": m(650, 280, "enemy"),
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
      forward: p(510, 430), "hidden-left": p(180, 450), "hidden-right": p(840, 450),
      blocker: p(180, 280), "enemy-lead": p(510, 180), "enemy-rear": p(510, 100),
    }),
    phase("Lure the column", {
      forward: m(510, 390, "maneuver", "1"), "hidden-left": m(180, 410, "maneuver", "1"),
      "hidden-right": m(840, 410, "maneuver", "1"),
      "enemy-lead": m(510, 240, "enemy"), "enemy-rear": m(510, 160, "enemy"),
    }),
    phase("Flanks reveal", {
      forward: m(510, 350, "maneuver", "2"), "hidden-left": m(260, 350, "maneuver", "2"),
      "hidden-right": m(760, 350, "maneuver", "2"), blocker: m(300, 280, "maneuver", "2"),
      "enemy-lead": m(510, 300, "enemy"), "enemy-rear": m(510, 220, "enemy"),
    }),
    phase("Seal and strike", {
      forward: m(510, 400, "charge", "3"), "hidden-left": m(444, 360, "charge", "3"),
      "hidden-right": m(576, 360, "charge", "3"), blocker: m(446, 240, "charge", "3"),
      "enemy-lead": m(510, 360, "enemy"), "enemy-rear": m(510, 280, "enemy"),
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
      "fire-wing": p(850, 450), "main-center": p(510, 450), exploit: p(350, 470),
      "enemy-left": p(450, 170), "enemy-right": p(570, 170),
    }),
    phase("Fire assault", {
      "fire-wing": m(850, 300, "charge", "1", -0.25), "main-center": m(510, 390, "maneuver", "1"),
      exploit: m(350, 430, "maneuver", "1"),
      "enemy-left": m(450, 220, "enemy"), "enemy-right": m(570, 220, "enemy"),
    }),
    phase("Follow up", {
      "fire-wing": m(800, 250, "charge", "2"), "main-center": m(510, 330, "charge", "2"),
      exploit: m(350, 390, "maneuver", "2"),
      "enemy-left": m(450, 270, "enemy"), "enemy-right": m(600, 260, "enemy"),
    }),
    phase("Exploit the disorder", {
      "fire-wing": m(700, 220, "charge", "3"), "main-center": m(510, 300, "charge", "3"),
      exploit: m(570, 340, "charge", "3"),
      "enemy-left": m(430, 320, "enemy"), "enemy-right": m(630, 310, "enemy"),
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
