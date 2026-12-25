import { unit as u, point as p, move as m, buildDeepScenario } from "./deepScenario.js";

function phase(name, moves) {
  return { name: name, moves: moves };
}

export function makeHammerAnvil() {
  return buildDeepScenario("Hammer and Anvil", [
    u("bi", "Infantry", "infantry", "own"),
    u("ba", "Archers", "archers", "own"),
    u("bg", "General", "general", "own"),
    u("cl", "Left Cav", "cavalry", "own"),
    u("cr", "Right Cav", "cavalry", "own"),
    u("support", "Support Spears", "spearmen", "own"),
    u("ri", "Enemy Inf", "infantry", "enemy"),
    u("ra", "Enemy Arch", "archers", "enemy"),
    u("rg", "Enemy Gen", "general", "enemy"),
    u("rl", "Enemy Left", "infantry", "enemy"),
    u("rr", "Enemy Right", "infantry", "enemy"),
    u("rs", "Enemy Spears", "spearmen", "enemy"),
  ], "hammer", [
    phase("Deployment", {
      bi: p(510, 390), ba: p(510, 460), bg: p(430, 460),
      cl: p(160, 420), cr: p(860, 420), support: p(630, 390),
      ri: p(510, 150), ra: p(510, 70), rg: p(430, 70),
      rl: p(330, 150), rr: p(690, 150), rs: p(870, 150),
    }),
    phase("Engage", {
      bi: m(510, 300, "charge"), support: m(630, 300, "charge"),
      ba: m(510, 390), bg: m(430, 410),
      ri: m(510, 190, "enemy"), rl: m(350, 190, "enemy"), rr: m(670, 190, "enemy"),
    }),
    phase("Outflank", {
      cl: m(100, 240, "maneuver", "1", 0.4),
      cr: m(960, 240, "maneuver", "1", -0.4),
      ri: m(510, 220, "enemy"), rl: m(270, 220, "enemy"), rs: m(900, 190, "enemy"),
    }),
    phase("Rear maneuver", {
      cl: m(100, 80, "maneuver", "1"),
      cr: m(960, 80, "maneuver", "1"),
      ri: m(510, 180, "enemy"), rl: m(300, 180, "enemy"), rs: m(880, 140, "enemy"),
    }),
    phase("Rear charge", {
      cl: m(450, 125, "charge", "2", 0.15),
      cr: m(570, 125, "charge", "2", -0.15),
      bi: m(510, 270, "charge", "2"),
      support: m(630, 270, "charge", "2"),
      ri: m(510, 150, "enemy"), rl: m(380, 160, "enemy"),
      rr: m(600, 160, "enemy"), rs: m(820, 170, "enemy"),
    }),
  ]);
}

export function makeDoubleEnvelopment() {
  return buildDeepScenario("Double Envelopment", [
    u("c", "Center", "spearmen", "own"),
    u("lw", "Left Wing", "infantry", "own"),
    u("rw", "Right Wing", "infantry", "own"),
    u("lc", "Left Cav", "cavalry", "own"),
    u("rc", "Right Cav", "cavalry", "own"),
    u("support", "Support Archers", "archers", "own"),
    u("el", "Enemy Left", "infantry", "enemy"),
    u("ec", "Enemy Core", "spearmen", "enemy"),
    u("er", "Enemy Right", "infantry", "enemy"),
    u("ea", "Enemy Arch", "archers", "enemy"),
    u("es1", "Enemy Far Left", "spearmen", "enemy"),
    u("es2", "Enemy Far Right", "infantry", "enemy"),
  ], "double", [
    phase("Deployment", {
      c: p(510, 400), lw: p(330, 420), rw: p(690, 420),
      lc: p(140, 450), rc: p(880, 450), support: p(510, 470),
      el: p(330, 170), ec: p(510, 170), er: p(690, 170),
      ea: p(510, 90), es1: p(210, 170), es2: p(810, 170),
    }),
    phase("Wings swing", {
      lw: m(220, 300, "maneuver", "1", 0.35),
      rw: m(800, 300, "maneuver", "1", -0.35),
      lc: m(100, 300, "maneuver", "1", 0.35),
      rc: m(920, 300, "maneuver", "1", -0.35),
      c: m(510, 320, "maneuver", "1"),
      ec: m(510, 210, "enemy"), el: m(350, 210, "enemy"), er: m(670, 210, "enemy"),
      es1: m(230, 210, "enemy"), es2: m(790, 210, "enemy"), ea: m(510, 120, "enemy"),
    }),
    phase("Outer flank", {
      lw: m(120, 180, "maneuver", "1"),
      rw: m(900, 180, "maneuver", "1"),
      lc: m(80, 100, "maneuver", "1"),
      rc: m(940, 100, "maneuver", "1"),
      es1: m(220, 150, "enemy"), es2: m(800, 150, "enemy"),
      el: m(330, 250, "enemy"), ec: m(510, 240, "enemy"), er: m(690, 250, "enemy"),
      ea: m(510, 150, "enemy"),
    }),
    phase("Cross the rear", {
      lw: m(120, 80, "maneuver", "1"),
      rw: m(900, 80, "maneuver", "1"),
      lc: m(80, 40, "maneuver", "1"),
      rc: m(940, 40, "maneuver", "1"),
      es1: m(260, 120, "enemy"), es2: m(760, 120, "enemy"),
      el: m(350, 180, "enemy"), ec: m(510, 200, "enemy"), er: m(690, 180, "enemy"),
      ea: m(540, 120, "enemy"),
    }),
    phase("Pincer", {
      lw: m(400, 120, "charge", "2", 0.15),
      rw: m(620, 120, "charge", "2", -0.15),
      lc: m(450, 60, "charge", "2", 0.2),
      rc: m(570, 60, "charge", "2", -0.2),
      c: m(510, 260, "charge", "2"),
      support: m(510, 390, "maneuver", "2"),
      el: m(400, 200, "enemy"), er: m(620, 200, "enemy"), ec: m(550, 200, "enemy"),
      es1: m(200, 180, "enemy"), es2: m(820, 180, "enemy"), ea: m(510, 90, "enemy"),
    }),
  ]);
}

export function makeReserveCountercharge() {
  return buildDeepScenario("Reserve Countercharge", [
    u("own-inf", "Infantry", "infantry", "own"),
    u("own-left", "Left Infantry", "infantry", "own"),
    u("own-right", "Right Infantry", "infantry", "own"),
    u("reserve", "Reserve Cav", "cavalry", "own"),
    u("own-archers", "Own Archers", "archers", "own"),
    u("own-general", "Own General", "general", "own"),
    u("enemy-inf", "Enemy Inf", "infantry", "enemy"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-reserve", "Enemy Reserve", "spearmen", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
    u("enemy-general", "Enemy General", "general", "enemy"),
  ], "reserve", [
    phase("Deployment", {
      "own-inf": p(510, 390), "own-left": p(350, 390), "own-right": p(670, 390),
      reserve: p(140, 510), "own-archers": p(510, 460), "own-general": p(430, 460),
      "enemy-inf": p(510, 170), "enemy-left": p(350, 170), "enemy-right": p(670, 170),
      "enemy-reserve": p(870, 170), "enemy-archers": p(510, 90), "enemy-general": p(430, 90),
    }),
    phase("Advance and flank", {
      "own-inf": m(510, 300, "charge", "1"),
      "own-left": m(350, 300, "maneuver", "1"),
      "own-right": m(670, 300, "maneuver", "1"),
      reserve: m(900, 510, "maneuver", "1", -0.25),
      "enemy-inf": m(510, 210, "enemy"), "enemy-left": m(350, 210, "enemy"),
      "enemy-right": m(670, 210, "enemy"), "enemy-reserve": m(900, 210, "enemy"),
      "enemy-archers": m(510, 120, "enemy"),
    }),
    phase("Reserve rises", {
      reserve: m(940, 300, "maneuver", "1", -0.35),
      "own-archers": m(510, 400, "maneuver", "1"),
      "enemy-inf": m(510, 240, "enemy"), "enemy-left": m(350, 240, "enemy"),
      "enemy-right": m(670, 240, "enemy"), "enemy-reserve": m(880, 170, "enemy"),
    }),
    phase("Reserve crosses rear", {
      reserve: m(940, 70, "maneuver", "1", -0.25),
      "own-archers": m(510, 350, "maneuver", "1"),
      "enemy-inf": m(550, 240, "enemy"), "enemy-left": m(310, 240, "enemy"),
      "enemy-right": m(710, 240, "enemy"), "enemy-reserve": m(820, 130, "enemy"),
      "enemy-archers": m(510, 150, "enemy"),
    }),
    phase("Countercharge", {
      reserve: m(800, 120, "charge", "2", 0.2),
      "own-inf": m(510, 250, "charge", "2"),
      "own-left": m(350, 250, "charge", "2"),
      "own-right": m(670, 250, "charge", "2"),
      "enemy-inf": m(590, 220, "enemy"), "enemy-left": m(270, 220, "enemy"),
      "enemy-right": m(750, 220, "enemy"), "enemy-reserve": m(740, 170, "enemy"),
      "enemy-archers": m(510, 180, "enemy"),
    }),
  ]);
}

export function makeCrescentWing() {
  return buildDeepScenario("Crescent Wing", [
    u("center", "Center", "spearmen", "own"),
    u("left", "Left Wing", "infantry", "own"),
    u("right", "Right Wing", "infantry", "own"),
    u("left-cav", "Left Cavalry", "cavalry", "own"),
    u("right-cav", "Right Cavalry", "cavalry", "own"),
    u("own-archers", "Own Archers", "archers", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-far-left", "Enemy Far Left", "infantry", "enemy"),
    u("enemy-far-right", "Enemy Far Right", "infantry", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
  ], "crescent", [
    phase("Deployment", {
      center: p(510, 400), left: p(350, 420), right: p(670, 420),
      "left-cav": p(180, 450), "right-cav": p(840, 450), "own-archers": p(510, 470),
      "enemy-left": p(350, 170), "enemy-center": p(510, 170), "enemy-right": p(670, 170),
      "enemy-far-left": p(230, 170), "enemy-far-right": p(790, 170), "enemy-archers": p(510, 90),
    }),
    phase("Wings advance", {
      left: m(250, 320, "maneuver", "1", 0.3),
      right: m(770, 320, "maneuver", "1", -0.3),
      "left-cav": m(120, 330, "maneuver", "1", 0.3),
      "right-cav": m(900, 330, "maneuver", "1", -0.3),
      center: m(510, 330, "maneuver", "1"),
      "enemy-center": m(510, 210, "enemy"), "enemy-left": m(300, 210, "enemy"),
      "enemy-right": m(720, 210, "enemy"), "enemy-far-left": m(180, 210, "enemy"),
      "enemy-far-right": m(840, 210, "enemy"), "enemy-archers": m(510, 120, "enemy"),
    }),
    phase("Crescent closes", {
      left: m(330, 250, "maneuver", "2", 0.2),
      right: m(690, 250, "maneuver", "2", -0.2),
      center: m(510, 260, "maneuver", "2"),
      "left-cav": m(220, 250, "maneuver", "2"),
      "right-cav": m(800, 250, "maneuver", "2"),
      "enemy-left": m(330, 220, "enemy"), "enemy-center": m(550, 220, "enemy"),
      "enemy-right": m(690, 220, "enemy"), "enemy-far-left": m(220, 220, "enemy"),
      "enemy-far-right": m(800, 220, "enemy"), "enemy-archers": m(510, 150, "enemy"),
    }),
    phase("Crescent strike", {
      left: m(380, 215, "charge", "3"),
      right: m(640, 215, "charge", "3"),
      center: m(510, 220, "charge", "3"),
      "left-cav": m(280, 210, "charge", "3"),
      "right-cav": m(740, 210, "charge", "3"),
      "own-archers": m(510, 390, "maneuver", "3"),
      "enemy-left": m(330, 180, "enemy"), "enemy-center": m(550, 180, "enemy"),
      "enemy-right": m(690, 180, "enemy"), "enemy-far-left": m(260, 180, "enemy"),
      "enemy-far-right": m(760, 180, "enemy"), "enemy-archers": m(470, 120, "enemy"),
    }),
  ]);
}

export function makeFeignedRetreat() {
  return buildDeepScenario("Feigned Retreat", [
    u("center", "Center", "infantry", "own"),
    u("left", "Left Wing", "infantry", "own"),
    u("right", "Right Wing", "infantry", "own"),
    u("cavalry", "Cavalry", "cavalry", "own"),
    u("support", "Support Spears", "spearmen", "own"),
    u("general", "General", "general", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-far-left", "Enemy Far Left", "infantry", "enemy"),
    u("enemy-far-right", "Enemy Far Right", "infantry", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
  ], "feigned", [
    phase("Deployment", {
      center: p(510, 390), left: p(350, 420), right: p(670, 420),
      cavalry: p(160, 450), support: p(610, 480), general: p(410, 480),
      "enemy-left": p(350, 170), "enemy-center": p(510, 170), "enemy-right": p(670, 170),
      "enemy-far-left": p(230, 170), "enemy-far-right": p(790, 170), "enemy-archers": p(510, 90),
    }),
    phase("Feigned withdrawal", {
      center: m(510, 450, "maneuver", "1"),
      left: m(300, 470, "maneuver", "1", 0.25),
      right: m(720, 470, "maneuver", "1", -0.25),
      "enemy-far-left": m(300, 240, "enemy"),
      "enemy-left": m(400, 240, "enemy"),
      "enemy-center": m(510, 240, "enemy"),
      "enemy-right": m(620, 240, "enemy"),
      "enemy-far-right": m(720, 240, "enemy"), "enemy-archers": m(510, 130, "enemy"),
    }),
    phase("Wings close", {
      left: m(260, 360, "maneuver", "2", -0.3),
      right: m(760, 360, "maneuver", "2", 0.3),
      cavalry: m(160, 330, "maneuver", "2"),
      "enemy-center": m(510, 280, "enemy"), "enemy-left": m(360, 270, "enemy"),
      "enemy-right": m(660, 270, "enemy"), "enemy-far-left": m(280, 270, "enemy"),
      "enemy-far-right": m(740, 270, "enemy"),
    }),
    phase("Flanks reveal", {
      left: m(240, 300, "maneuver", "2"),
      right: m(780, 300, "maneuver", "2"),
      cavalry: m(120, 220, "maneuver", "2", 0.35),
      "enemy-far-left": m(240, 250, "enemy"), "enemy-left": m(400, 250, "enemy"),
      "enemy-center": m(510, 320, "enemy"), "enemy-right": m(620, 250, "enemy"),
      "enemy-far-right": m(780, 250, "enemy"), "enemy-archers": m(550, 160, "enemy"),
    }),
    phase("Encirclement", {
      left: m(330, 290, "charge", "3"),
      right: m(690, 290, "charge", "3"),
      cavalry: m(400, 110, "charge", "3", 0.2),
      center: m(510, 350, "maneuver", "3"),
      support: m(610, 390, "maneuver", "3"),
      general: m(410, 390, "maneuver", "3"),
      "enemy-left": m(430, 270, "enemy"), "enemy-right": m(590, 270, "enemy"),
      "enemy-center": m(550, 320, "enemy"), "enemy-far-left": m(300, 230, "enemy"),
      "enemy-far-right": m(720, 230, "enemy"), "enemy-archers": m(510, 130, "enemy"),
    }),
  ]);
}

export function makeObliqueOrder() {
  return buildDeepScenario("Oblique Order", [
    u("refused", "Refused Flank", "infantry", "own"),
    u("refused-support", "Refused Support", "spearmen", "own"),
    u("lead", "Leading Wing", "infantry", "own"),
    u("support", "Echelon Support", "spearmen", "own"),
    u("cavalry", "Flank Cavalry", "cavalry", "own"),
    u("own-archers", "Own Archers", "archers", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-far-left", "Enemy Far Left", "infantry", "enemy"),
    u("enemy-far-right", "Enemy Far Right", "infantry", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
  ], "oblique", [
    phase("Deployment", {
      refused: p(180, 400), "refused-support": p(180, 470),
      lead: p(750, 400), support: p(630, 430), cavalry: p(880, 450), "own-archers": p(510, 470),
      "enemy-left": p(330, 170), "enemy-center": p(510, 170), "enemy-right": p(690, 170),
      "enemy-far-left": p(210, 170), "enemy-far-right": p(810, 170), "enemy-archers": p(510, 90),
    }),
    phase("Echelon advances", {
      lead: m(750, 300, "maneuver", "1"),
      support: m(630, 340, "maneuver", "1"),
      cavalry: m(880, 340, "maneuver", "1", -0.25),
      "own-archers": m(510, 390, "maneuver", "1"),
      "enemy-right": m(690, 210, "enemy"), "enemy-far-right": m(850, 210, "enemy"),
      "enemy-center": m(510, 210, "enemy"), "enemy-left": m(330, 210, "enemy"),
      "enemy-far-left": m(210, 210, "enemy"), "enemy-archers": m(510, 120, "enemy"),
    }),
    phase("Roll up the line", {
      lead: m(690, 240, "charge", "2"),
      support: m(600, 270, "charge", "2"),
      cavalry: m(810, 260, "charge", "2", -0.2),
      "own-archers": m(510, 320, "maneuver", "2"),
      "enemy-right": m(730, 190, "enemy"), "enemy-far-right": m(890, 180, "enemy"),
      "enemy-center": m(550, 240, "enemy"), "enemy-left": m(300, 240, "enemy"),
      "enemy-far-left": m(180, 240, "enemy"), "enemy-archers": m(510, 150, "enemy"),
    }),
    phase("Exploit the gap", {
      lead: m(750, 220, "charge", "3"),
      support: m(660, 230, "charge", "3"),
      cavalry: m(870, 200, "charge", "3", -0.2),
      "own-archers": m(510, 260, "maneuver", "3"),
      "enemy-right": m(770, 180, "enemy"), "enemy-far-right": m(930, 140, "enemy"),
      "enemy-center": m(550, 200, "enemy"), "enemy-left": m(340, 220, "enemy"),
      "enemy-far-left": m(180, 200, "enemy"), "enemy-archers": m(470, 120, "enemy"),
    }),
  ]);
}

export function makeAmbush() {
  return buildDeepScenario("Ambush", [
    u("forward-left", "Forward Left", "infantry", "own"),
    u("forward-right", "Forward Right", "spearmen", "own"),
    u("hidden-left", "Concealed Left", "cavalry", "own"),
    u("hidden-right", "Concealed Right", "cavalry", "own"),
    u("support", "Support Spears", "spearmen", "own"),
    u("general", "General", "general", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-far-left", "Enemy Far Left", "infantry", "enemy"),
    u("enemy-far-right", "Enemy Far Right", "infantry", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
  ], "ambush", [
    phase("Deployment", {
      "forward-left": p(450, 390), "forward-right": p(570, 390),
      "hidden-left": p(140, 480), "hidden-right": p(880, 480),
      support: p(510, 470), general: p(390, 470),
      "enemy-left": p(350, 170), "enemy-center": p(510, 170), "enemy-right": p(670, 170),
      "enemy-far-left": p(230, 170), "enemy-far-right": p(790, 170), "enemy-archers": p(510, 90),
    }),
    phase("Lure into the kill zone", {
      "forward-left": m(450, 300, "maneuver", "1"),
      "forward-right": m(570, 300, "maneuver", "1"),
      "enemy-far-left": m(300, 240, "enemy"),
      "enemy-left": m(400, 240, "enemy"),
      "enemy-center": m(510, 240, "enemy"),
      "enemy-right": m(620, 240, "enemy"),
      "enemy-far-right": m(720, 240, "enemy"), "enemy-archers": m(510, 130, "enemy"),
    }),
    phase("Flanks reveal", {
      "hidden-left": m(140, 330, "maneuver", "2"),
      "hidden-right": m(880, 330, "maneuver", "2"),
      "forward-left": m(420, 340, "maneuver", "2", 0.2),
      "forward-right": m(600, 340, "maneuver", "2", -0.2),
      "enemy-far-left": m(260, 270, "enemy"), "enemy-left": m(380, 270, "enemy"),
      "enemy-center": m(510, 280, "enemy"), "enemy-right": m(640, 270, "enemy"),
      "enemy-far-right": m(760, 270, "enemy"), "enemy-archers": m(550, 160, "enemy"),
    }),
    phase("Kill zone strike", {
      "hidden-left": m(300, 280, "charge", "3"),
      "hidden-right": m(720, 280, "charge", "3"),
      "forward-left": m(430, 280, "charge", "3"),
      "forward-right": m(590, 280, "charge", "3"),
      support: m(510, 390, "maneuver", "3"),
      general: m(390, 390, "maneuver", "3"),
      "enemy-far-left": m(300, 240, "enemy"), "enemy-left": m(430, 240, "enemy"),
      "enemy-center": m(510, 240, "enemy"), "enemy-right": m(590, 240, "enemy"),
      "enemy-far-right": m(720, 240, "enemy"), "enemy-archers": m(510, 130, "enemy"),
    }),
  ]);
}

export function makeFireAttack() {
  return buildDeepScenario("Fire Attack", [
    u("fire-wing", "Fire Assault", "cavalry", "own"),
    u("fire-support", "Fire Support", "cavalry", "own"),
    u("main-left", "Main Left", "infantry", "own"),
    u("main-center", "Main Center", "spearmen", "own"),
    u("main-right", "Main Right", "infantry", "own"),
    u("own-archers", "Own Archers", "archers", "own"),
    u("enemy-left", "Enemy Left", "infantry", "enemy"),
    u("enemy-center", "Enemy Core", "spearmen", "enemy"),
    u("enemy-right", "Enemy Right", "infantry", "enemy"),
    u("enemy-far-left", "Enemy Far Left", "infantry", "enemy"),
    u("enemy-far-right", "Enemy Far Right", "infantry", "enemy"),
    u("enemy-archers", "Enemy Archers", "archers", "enemy"),
  ], "fire", [
    phase("Deployment", {
      "fire-wing": p(850, 450), "fire-support": p(730, 470),
      "main-left": p(350, 450), "main-center": p(510, 450), "main-right": p(670, 450),
      "own-archers": p(510, 500),
      "enemy-left": p(350, 170), "enemy-center": p(510, 170), "enemy-right": p(670, 170),
      "enemy-far-left": p(230, 170), "enemy-far-right": p(790, 170), "enemy-archers": p(510, 90),
    }),
    phase("Fire assault", {
      "fire-wing": m(850, 300, "charge", "1", -0.25),
      "fire-support": m(730, 320, "charge", "1", -0.2),
      "main-left": m(350, 390, "maneuver", "1"),
      "main-center": m(510, 390, "maneuver", "1"),
      "main-right": m(670, 390, "maneuver", "1"),
      "enemy-far-left": m(180, 220, "enemy"),
      "enemy-left": m(330, 230, "enemy"),
      "enemy-center": m(510, 220, "enemy"),
      "enemy-right": m(700, 240, "enemy"),
      "enemy-far-right": m(840, 200, "enemy"), "enemy-archers": m(510, 130, "enemy"),
    }),
    phase("Main line assault", {
      "main-left": m(350, 300, "charge", "2"),
      "main-center": m(510, 300, "charge", "2"),
      "main-right": m(670, 300, "charge", "2"),
      "own-archers": m(510, 390, "maneuver", "2"),
      "enemy-left": m(350, 260, "enemy"), "enemy-center": m(510, 250, "enemy"),
      "enemy-right": m(670, 270, "enemy"), "enemy-far-left": m(220, 250, "enemy"),
      "enemy-far-right": m(800, 230, "enemy"), "enemy-archers": m(550, 160, "enemy"),
    }),
    phase("Exploit the disorder", {
      "fire-wing": m(800, 250, "charge", "3"),
      "fire-support": m(740, 270, "charge", "3"),
      "main-left": m(300, 260, "charge", "3"),
      "main-center": m(510, 260, "charge", "3"),
      "main-right": m(630, 260, "charge", "3"),
      "own-archers": m(510, 340, "maneuver", "3"),
      "enemy-left": m(300, 230, "enemy"), "enemy-center": m(510, 220, "enemy"),
      "enemy-right": m(750, 220, "enemy"), "enemy-far-left": m(180, 220, "enemy"),
      "enemy-far-right": m(800, 190, "enemy"), "enemy-archers": m(510, 130, "enemy"),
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
