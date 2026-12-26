import { unit as u, point as p, move as m, buildDeepScenario } from "./deepScenario.js";

function phase(name, moves) {
  return { name: name, moves: moves };
}

// Pass 22 doctrine flows: the seven remaining doctrines re-founded as battle
// flows in Minimal and Anchor versions. The Anchor rosters reuse the frozen
// pass 18 declarations verbatim; the Minimal rosters are new and delegated.

export function makeDoubleEnvelopmentMinimal() {
  return buildDeepScenario("Double Envelopment (Minimal)", [
    u("c", "Center foot", "infantry", "own"),
    u("wl", "Left horse", "cavalry", "own"),
    u("wr", "Right horse", "cavalry", "own"),
    u("e", "Enemy mass", "infantry", "enemy"),
  ], "doublemin", [
    phase("Deployment", {
      c: p(510, 380), wl: p(110, 470), wr: p(910, 470),
      e: p(510, 140),
    }),
    phase("The enemy presses the yielding center", {
      e: m(510, 300, "enemy"), c: m(510, 430, "maneuver", "1"),
    }),
    phase("The wings ride the outer lanes", {
      wl: m(110, 120, "maneuver", "2"), wr: m(910, 120, "maneuver", "2"),
      e: m(510, 340, "enemy"),
    }),
    phase("The rear door closes", {
      wl: m(460, 305, "charge", "3"), wr: m(560, 305, "charge", "3"),
      c: m(510, 376, "charge", "3"),
    }),
    phase("The pocket seals and the mass breaks", {
      e: m(510, 120, "enemy"),
      wl: m(460, 85, "charge", "4"), wr: m(560, 85, "charge", "4"),
    }),
  ]);
}

export function makeDoubleEnvelopmentAnchor() {
  return buildDeepScenario("Double Envelopment (Anchor)", [
    u("c1", "Gallic foot", "infantry", "own"),
    u("c2", "Gallic foot", "infantry", "own"),
    u("c3", "Gallic foot", "infantry", "own"),
    u("c4", "Gallic foot", "infantry", "own"),
    u("c5", "Gallic foot", "infantry", "own"),
    u("c6", "Gallic foot", "infantry", "own"),
    u("af1", "African vets", "guard", "own"),
    u("af2", "African vets", "guard", "own"),
    u("h1", "Heavy horse", "cavalry", "own"),
    u("h2", "Heavy horse", "cavalry", "own"),
    u("n1", "Numidians", "cavalry", "own"),
    u("hannibal", "Hannibal", "general", "own"),
    u("sling", "Balearics", "archers", "own"),
    u("r1", "Legion front", "infantry", "enemy"),
    u("r2", "Legion front", "infantry", "enemy"),
    u("r3", "Legion front", "infantry", "enemy"),
    u("r4", "Legion front", "infantry", "enemy"),
    u("r5", "Legion front", "infantry", "enemy"),
    u("r6", "Second line", "infantry", "enemy"),
    u("r7", "Second line", "infantry", "enemy"),
    u("r8", "Second line", "infantry", "enemy"),
    u("r9", "Second line", "infantry", "enemy"),
    u("r10", "Second line", "infantry", "enemy"),
    u("consuls", "Consuls", "general", "enemy"),
    u("rc1", "Citizen horse", "cavalry", "enemy"),
    u("rc2", "Citizen horse", "cavalry", "enemy"),
    u("rc3", "Allied horse", "cavalry", "enemy"),
    u("rc4", "Allied horse", "cavalry", "enemy"),
  ], "double", [
    phase("Deployment", {
      c1: p(350, 400), c2: p(430, 375), c3: p(510, 365), c4: p(590, 375), c5: p(670, 400),
      c6: p(510, 435),
      af1: p(270, 400), af2: p(750, 400),
      h1: p(110, 450), h2: p(110, 510), n1: p(830, 450),
      hannibal: p(590, 490), sling: p(430, 490),
      r1: p(350, 210), r2: p(430, 210), r3: p(510, 210), r4: p(590, 210), r5: p(670, 210),
      r6: p(350, 140), r7: p(430, 140), r8: p(510, 140), r9: p(590, 140), r10: p(670, 140),
      consuls: p(510, 70),
      rc1: p(190, 210), rc2: p(270, 210), rc3: p(750, 210), rc4: p(830, 210),
    }),
    phase("The Roman mass presses the crescent", {
      r1: m(350, 260, "enemy"), r2: m(430, 260, "enemy"), r3: m(510, 260, "enemy"),
      r4: m(590, 260, "enemy"), r5: m(670, 260, "enemy"),
      r6: m(350, 190, "enemy"), r7: m(430, 190, "enemy"), r8: m(510, 190, "enemy"),
      r9: m(590, 190, "enemy"), r10: m(670, 190, "enemy"),
      consuls: m(510, 100, "enemy"),
      c1: m(350, 410, "maneuver", "1"), c2: m(430, 390, "maneuver", "1"),
      c3: m(510, 395, "maneuver", "1"), c4: m(590, 390, "maneuver", "1"),
      c5: m(670, 410, "maneuver", "1"), c6: m(510, 455, "maneuver", "1"),
      h1: m(190, 244, "charge", "1"), h2: m(110, 320, "maneuver", "1"),
      n1: m(790, 244, "charge", "1"),
    }),
    phase("The crescent bends and the citizen horse breaks", {
      c1: m(350, 415, "maneuver", "2"), c2: m(430, 425, "maneuver", "2"),
      c3: m(510, 445, "maneuver", "2"), c4: m(590, 425, "maneuver", "2"),
      c5: m(670, 415, "maneuver", "2"), c6: m(510, 495, "maneuver", "2"),
      r1: m(350, 300, "enemy"), r2: m(430, 300, "enemy"), r3: m(510, 300, "enemy"),
      r4: m(590, 300, "enemy"), r5: m(670, 300, "enemy"),
      r6: m(350, 230, "enemy"), r7: m(430, 230, "enemy"), r8: m(510, 230, "enemy"),
      r9: m(590, 230, "enemy"), r10: m(670, 230, "enemy"),
      consuls: m(510, 130, "enemy"),
      rc1: m(60, 60, "enemy"), rc2: m(250, 60, "enemy"),
      h1: m(190, 180, "maneuver", "2"), h2: m(110, 120, "maneuver", "2"),
    }),
    phase("The heavy horse seals the rear and the Africans turn inward", {
      r1: m(350, 379, "enemy"), r2: m(430, 389, "enemy"), r3: m(510, 409, "enemy"),
      r4: m(590, 389, "enemy"), r5: m(670, 379, "enemy"),
      r6: m(350, 280, "enemy"), r7: m(430, 280, "enemy"), r8: m(510, 280, "enemy"),
      r9: m(590, 280, "enemy"), r10: m(670, 280, "enemy"),
      consuls: m(510, 100, "enemy"),
      h1: m(430, 245, "charge", "3"), h2: m(670, 245, "charge", "3"),
      af1: m(278, 280, "charge", "3"), af2: m(742, 280, "charge", "3"),
    }),
    phase("The pocket closes and the Roman mass collapses", {
      r6: m(350, 310, "enemy"), r7: m(430, 310, "enemy"), r8: m(510, 310, "enemy"),
      r9: m(590, 310, "enemy"), r10: m(670, 310, "enemy"),
      r1: m(250, 330, "enemy"), r5: m(770, 330, "enemy"),
      consuls: m(510, 40, "enemy"),
      rc3: m(830, 120, "enemy"), rc4: m(910, 120, "enemy"),
      h1: m(430, 275, "charge", "4"), h2: m(670, 275, "charge", "4"),
      n1: m(870, 154, "charge", "4"),
    }),
  ]);
}

export function makeReserveCounterchargeMinimal() {
  return buildDeepScenario("Reserve Countercharge (Minimal)", [
    u("l", "Own line", "infantry", "own"),
    u("d", "Mounted reserve", "cavalry", "own"),
    u("e", "Enemy line", "infantry", "enemy"),
  ], "reservemin", [
    phase("Deployment", {
      e: p(510, 140), l: p(430, 380), d: p(760, 500),
    }),
    phase("The enemy press creates the crisis", {
      e: m(510, 350, "enemy"), l: m(430, 440, "maneuver", "1"),
    }),
    phase("The reserve countercharges the exposed flank", {
      e: m(510, 470, "enemy"), d: m(578, 470, "charge", "2"),
    }),
    phase("The enemy wing breaks and flees", {
      e: m(510, 300, "enemy"), d: m(578, 300, "charge", "3"),
      l: m(430, 400, "maneuver", "3"),
    }),
  ]);
}

export function makeReserveCounterchargeAnchor() {
  return buildDeepScenario("Reserve Countercharge (Anchor)", [
    u("l1", "Prussian line", "infantry", "own"),
    u("l2", "Prussian line", "infantry", "own"),
    u("l3", "Prussian line", "infantry", "own"),
    u("l4", "Prussian line", "infantry", "own"),
    u("l5", "Prussian line", "infantry", "own"),
    u("l6", "Prussian line", "infantry", "own"),
    u("l7", "Prussian line", "infantry", "own"),
    u("l8", "Prussian line", "infantry", "own"),
    u("frederick", "Frederick", "general", "own"),
    u("rw1", "Right horse", "cavalry", "own"),
    u("rw2", "Right horse", "cavalry", "own"),
    u("d1", "Bayreuth", "cavalry", "own"),
    u("d2", "Bayreuth", "cavalry", "own"),
    u("lw1", "Left cover", "cavalry", "own"),
    u("lw2", "Left cover", "cavalry", "own"),
    u("a1", "Austrian line", "infantry", "enemy"),
    u("a2", "Austrian line", "infantry", "enemy"),
    u("a3", "Austrian line", "infantry", "enemy"),
    u("a4", "Austrian line", "infantry", "enemy"),
    u("a5", "Austrian line", "infantry", "enemy"),
    u("a6", "Austrian line", "infantry", "enemy"),
    u("a7", "Austrian line", "infantry", "enemy"),
    u("a8", "Austrian line", "infantry", "enemy"),
    u("charles", "Charles", "general", "enemy"),
    u("sx1", "Saxons", "guard", "enemy"),
    u("sx2", "Saxons", "guard", "enemy"),
    u("wh1", "Wing horse", "cavalry", "enemy"),
    u("wh2", "Wing horse", "cavalry", "enemy"),
    u("wh3", "Wing horse", "cavalry", "enemy"),
    u("wh4", "Wing horse", "cavalry", "enemy"),
  ], "reserve", [
    phase("Deployment", {
      l1: p(270, 420), l2: p(350, 420), l3: p(430, 420), l4: p(510, 420),
      l5: p(590, 420), l6: p(670, 420), l7: p(750, 420), l8: p(830, 420),
      frederick: p(510, 470),
      rw1: p(990, 430), rw2: p(990, 510),
      d1: p(700, 510), d2: p(780, 460),
      lw1: p(110, 450), lw2: p(190, 450),
      a1: p(270, 210), a2: p(350, 210), a3: p(430, 210), a4: p(510, 210),
      a5: p(590, 210), a6: p(670, 210), a7: p(750, 210), a8: p(830, 210),
      charles: p(590, 70),
      sx1: p(830, 130), sx2: p(750, 130),
      wh1: p(110, 210), wh2: p(190, 210), wh3: p(910, 140), wh4: p(990, 140),
    }),
    phase("The right-wing horse stalls against the Austrian left", {
      rw1: m(990, 174, "charge", "1"), rw2: m(990, 300, "maneuver", "1"),
      l1: m(270, 380, "maneuver", "1"), l2: m(350, 380, "maneuver", "1"),
      l3: m(430, 380, "maneuver", "1"), l4: m(510, 380, "maneuver", "1"),
      l5: m(590, 380, "maneuver", "1"), l6: m(670, 380, "maneuver", "1"),
      l7: m(750, 380, "maneuver", "1"), l8: m(830, 380, "maneuver", "1"),
      a1: m(270, 270, "enemy"), a2: m(350, 270, "enemy"), a3: m(430, 270, "enemy"),
      a4: m(510, 270, "enemy"), a5: m(590, 270, "enemy"), a6: m(670, 270, "enemy"),
      a7: m(750, 270, "enemy"), a8: m(830, 290, "enemy"),
      wh1: m(110, 260, "enemy"), wh2: m(190, 260, "enemy"),
    }),
    phase("The Austrian infantry advances into the crisis", {
      a1: m(270, 310, "enemy"), a2: m(350, 310, "enemy"), a3: m(430, 310, "enemy"),
      a4: m(510, 310, "enemy"), a5: m(590, 310, "enemy"), a6: m(670, 310, "enemy"),
      a7: m(750, 310, "enemy"), a8: m(830, 330, "enemy"),
      l1: m(270, 346, "maneuver", "2"), l2: m(350, 346, "maneuver", "2"),
      l3: m(430, 346, "maneuver", "2"), l4: m(510, 346, "maneuver", "2"),
      l5: m(590, 346, "maneuver", "2"), l6: m(670, 346, "maneuver", "2"),
      l7: m(750, 346, "maneuver", "2"), l8: m(830, 366, "maneuver", "2"),
      rw2: m(910, 174, "charge", "2"),
      lw1: m(110, 400, "maneuver", "2"), lw2: m(190, 400, "maneuver", "2"),
      d1: m(990, 500, "maneuver", "2"),
    }),
    phase("The Bayreuth dragoons countercharge the exposed flank", {
      a8: m(830, 360, "enemy"),
      l8: m(790, 396, "maneuver", "3"),
      d1: m(898, 363, "charge", "3"),
      d2: m(960, 500, "maneuver", "3"),
    }),
    phase("The Austrian wing collapses", {
      a8: m(910, 250, "enemy"), a6: m(640, 190, "enemy"),
      wh3: m(830, 60, "enemy"), wh4: m(910, 60, "enemy"),
      sx1: m(750, 60, "enemy"), sx2: m(670, 60, "enemy"),
      charles: m(510, 40, "enemy"),
      d1: m(978, 253, "charge", "4"), d2: m(818, 303, "charge", "4"),
      rw1: m(910, 94, "charge", "4"), rw2: m(830, 94, "charge", "4"),
    }),
  ]);
}

export function makeCrescentWingMinimal() {
  return buildDeepScenario("Crescent Wing (Minimal)", [
    u("c1", "Crescent wing", "infantry", "own"),
    u("c2", "Crescent foot", "infantry", "own"),
    u("c3", "Crescent foot", "infantry", "own"),
    u("c4", "Crescent foot", "infantry", "own"),
    u("c5", "Crescent wing", "infantry", "own"),
    u("e", "Enemy mass", "infantry", "enemy"),
  ], "crescentmin", [
    phase("Deployment", {
      c1: p(350, 400), c2: p(430, 375), c3: p(510, 365), c4: p(590, 375),
      c5: p(670, 400),
      e: p(510, 140),
    }),
    phase("The enemy charge crashes into the crescent", {
      e: m(510, 329, "enemy"),
    }),
    phase("The center yields and the bow bends", {
      c2: m(430, 405, "maneuver", "2"), c3: m(510, 425, "maneuver", "2"),
      c4: m(590, 405, "maneuver", "2"),
      e: m(510, 389, "enemy"),
    }),
    phase("The wings curve inward around the mass", {
      c1: m(390, 340, "charge", "3"), c5: m(630, 340, "charge", "3"),
      c3: m(510, 455, "maneuver", "3"),
      e: m(510, 419, "enemy"),
    }),
    phase("The crescent closes and the mass collapses inside", {
      e: m(510, 359, "enemy"),
      c1: m(438, 359, "charge", "4"), c5: m(582, 359, "charge", "4"),
      c3: m(510, 395, "charge", "4"),
    }),
  ]);
}

export function makeCrescentWingAnchor() {
  return buildDeepScenario("Crescent Wing (Anchor)", [
    u("b1", "Crescent foot", "infantry", "own"),
    u("b2", "Crescent foot", "infantry", "own"),
    u("b3", "Crescent foot", "infantry", "own"),
    u("b4", "Crescent foot", "infantry", "own"),
    u("b5", "Crescent foot", "infantry", "own"),
    u("b6", "Crescent foot", "infantry", "own"),
    u("af1", "African vets", "guard", "own"),
    u("af2", "African vets", "guard", "own"),
    u("w1", "Punic horse", "cavalry", "own"),
    u("w2", "Punic horse", "cavalry", "own"),
    u("w3", "Punic horse", "cavalry", "own"),
    u("w4", "Punic horse", "cavalry", "own"),
    u("hannibal", "Hannibal", "general", "own"),
    u("m1", "Legion front", "infantry", "enemy"),
    u("m2", "Legion front", "infantry", "enemy"),
    u("m3", "Legion front", "infantry", "enemy"),
    u("m4", "Legion front", "infantry", "enemy"),
    u("m5", "Second line", "infantry", "enemy"),
    u("m6", "Second line", "infantry", "enemy"),
    u("m7", "Second line", "infantry", "enemy"),
    u("m8", "Second line", "infantry", "enemy"),
    u("consuls", "Consuls", "general", "enemy"),
    u("e1", "Roman horse", "cavalry", "enemy"),
    u("e2", "Roman horse", "cavalry", "enemy"),
    u("e3", "Roman horse", "cavalry", "enemy"),
    u("e4", "Roman horse", "cavalry", "enemy"),
  ], "crescent", [
    phase("Deployment", {
      b1: p(300, 420), b2: p(390, 390), b3: p(510, 375), b4: p(630, 390),
      b5: p(720, 420), b6: p(510, 480),
      af1: p(230, 490), af2: p(790, 490),
      w1: p(110, 450), w2: p(190, 450), w3: p(830, 450), w4: p(910, 450),
      hannibal: p(590, 490),
      m1: p(390, 210), m2: p(470, 210), m3: p(550, 210), m4: p(630, 210),
      m5: p(390, 140), m6: p(470, 140), m7: p(550, 140), m8: p(630, 140),
      consuls: p(510, 70),
      e1: p(270, 210), e2: p(190, 210), e3: p(750, 210), e4: p(830, 210),
    }),
    phase("The Roman charge crashes into the crescent", {
      m1: m(390, 354, "enemy"), m2: m(470, 339, "enemy"), m3: m(550, 339, "enemy"),
      m4: m(630, 354, "enemy"),
      m5: m(390, 180, "enemy"), m6: m(470, 180, "enemy"), m7: m(550, 180, "enemy"),
      m8: m(630, 180, "enemy"),
      consuls: m(510, 100, "enemy"),
      w1: m(190, 244, "charge", "1"), w2: m(270, 244, "charge", "1"),
      w3: m(750, 244, "charge", "1"), w4: m(830, 244, "charge", "1"),
    }),
    phase("The crescent bows back into the concave pocket", {
      b2: m(390, 420, "maneuver", "2"), b3: m(510, 435, "maneuver", "2"),
      b4: m(630, 420, "maneuver", "2"), b6: m(510, 512, "maneuver", "2"),
      m1: m(390, 384, "enemy"), m2: m(470, 399, "enemy"), m3: m(550, 399, "enemy"),
      m4: m(630, 384, "enemy"),
      m5: m(390, 230, "enemy"), m6: m(470, 230, "enemy"), m7: m(550, 230, "enemy"),
      m8: m(630, 230, "enemy"),
      consuls: m(510, 130, "enemy"),
    }),
    phase("The wings curve inward and the Africans close", {
      b1: m(350, 310, "charge", "3"), b5: m(670, 310, "charge", "3"),
      af1: m(318, 430, "charge", "3"), af2: m(702, 430, "charge", "3"),
      b2: m(390, 450, "maneuver", "3"), b3: m(510, 465, "maneuver", "3"),
      b4: m(630, 450, "maneuver", "3"),
      m1: m(390, 414, "enemy"), m2: m(470, 429, "enemy"), m3: m(550, 429, "enemy"),
      m4: m(630, 414, "enemy"),
    }),
    phase("The crescent closes and the mass collapses inside", {
      m5: m(390, 260, "enemy"), m6: m(470, 260, "enemy"), m7: m(550, 260, "enemy"),
      m8: m(630, 260, "enemy"),
      consuls: m(510, 60, "enemy"),
      e1: m(190, 120, "enemy"), e2: m(110, 120, "enemy"),
      e3: m(830, 120, "enemy"), e4: m(910, 120, "enemy"),
      w1: m(110, 154, "charge", "4"), w2: m(190, 154, "charge", "4"),
      w3: m(830, 154, "charge", "4"), w4: m(910, 154, "charge", "4"),
    }),
  ]);
}

export function makeFeignedRetreatMinimal() {
  return buildDeepScenario("Feigned Retreat (Minimal)", [
    u("w", "Feinting wing", "infantry", "own"),
    u("c", "Center foot", "infantry", "own"),
    u("r", "Right wing", "infantry", "own"),
    u("e1", "Wall foot", "infantry", "enemy"),
    u("e2", "Wall foot", "infantry", "enemy"),
    u("e3", "Wall foot", "infantry", "enemy"),
  ], "feignedmin", [
    phase("Deployment", {
      w: p(350, 400), c: p(510, 400), r: p(670, 400),
      e1: p(350, 180), e2: p(510, 180), e3: p(670, 180),
    }),
    phase("The frontal assault breaks against the wall", {
      c: m(510, 216, "charge", "1"), r: m(670, 216, "charge", "1"),
    }),
    phase("The feinting wing flees down the slope", {
      w: m(350, 500, "maneuver", "2"),
      e1: m(350, 340, "enemy"),
      c: m(510, 300, "maneuver", "2"), r: m(670, 300, "maneuver", "2"),
    }),
    phase("The wing turns and cuts down the pursuer", {
      w: m(350, 376, "charge", "3"),
    }),
    phase("The feint is drawn a second time", {
      r: m(670, 460, "maneuver", "4"),
      e3: m(670, 340, "enemy"), e2: m(430, 340, "enemy"),
      c: m(430, 440, "maneuver", "4"),
    }),
    phase("The second turn and the final assault", {
      r: m(670, 376, "charge", "5"), c: m(430, 376, "charge", "5"),
      e1: m(270, 260, "enemy"), w: m(270, 296, "charge", "5"),
    }),
    phase("The depleted line breaks", {
      e2: m(430, 240, "enemy"), c: m(430, 276, "charge", "6"),
      e3: m(750, 260, "enemy"), r: m(750, 296, "charge", "6"),
    }),
  ]);
}

export function makeFeignedRetreatAnchor() {
  return buildDeepScenario("Feigned Retreat (Anchor)", [
    u("n1", "Breton foot", "infantry", "own"),
    u("n2", "Breton foot", "infantry", "own"),
    u("n3", "Norman foot", "infantry", "own"),
    u("n4", "Norman foot", "infantry", "own"),
    u("n5", "Flemish foot", "infantry", "own"),
    u("n6", "Flemish foot", "infantry", "own"),
    u("a1", "Norman bows", "archers", "own"),
    u("a2", "Norman bows", "archers", "own"),
    u("a3", "Norman bows", "archers", "own"),
    u("k1", "Knights", "cavalry", "own"),
    u("k2", "Knights", "cavalry", "own"),
    u("k3", "Knights", "cavalry", "own"),
    u("k4", "Knights", "cavalry", "own"),
    u("william", "William", "general", "own"),
    u("h1", "Housecarls", "guard", "enemy"),
    u("h2", "Housecarls", "guard", "enemy"),
    u("h3", "Housecarls", "guard", "enemy"),
    u("h4", "Housecarls", "guard", "enemy"),
    u("h5", "Housecarls", "guard", "enemy"),
    u("h6", "Housecarls", "guard", "enemy"),
    u("f1", "Fyrd levy", "infantry", "enemy"),
    u("f2", "Fyrd levy", "infantry", "enemy"),
    u("f3", "Fyrd levy", "infantry", "enemy"),
    u("f4", "Fyrd levy", "infantry", "enemy"),
    u("f5", "Fyrd levy", "infantry", "enemy"),
    u("f6", "Fyrd levy", "infantry", "enemy"),
    u("harold", "Harold", "general", "enemy"),
  ], "feigned", [
    phase("Deployment", {
      n1: p(190, 410), n2: p(270, 410), n3: p(350, 420), n4: p(430, 420),
      n5: p(830, 410), n6: p(910, 410),
      a1: p(430, 480), a2: p(750, 480), a3: p(990, 480),
      k1: p(350, 480), k2: p(590, 480), k3: p(670, 480), k4: p(510, 480),
      william: p(750, 440),
      h1: p(350, 210), h2: p(430, 210), h3: p(510, 210), h4: p(590, 210),
      h5: p(670, 210), h6: p(750, 210),
      f1: p(110, 210), f2: p(190, 210), f3: p(270, 210),
      f4: p(830, 210), f5: p(910, 210), f6: p(110, 140),
      harold: p(510, 70),
    }),
    phase("The archer and infantry assault breaks against the wall", {
      n3: m(350, 246, "charge", "1"), n4: m(430, 246, "charge", "1"),
    }),
    phase("The Breton left gives way and flees down the slope", {
      n1: m(190, 500, "maneuver", "2"), n2: m(270, 500, "maneuver", "2"),
      f2: m(190, 340, "enemy"), f3: m(270, 340, "enemy"),
      n3: m(350, 320, "maneuver", "2"), n4: m(430, 320, "maneuver", "2"),
    }),
    phase("The fleeing Normans turn and cut down the pursuers", {
      n1: m(190, 376, "charge", "3"), n2: m(270, 376, "charge", "3"),
    }),
    phase("The feint is drawn a second time", {
      n5: m(830, 500, "maneuver", "4"), n6: m(910, 500, "maneuver", "4"),
      f4: m(830, 340, "enemy"), f5: m(910, 340, "enemy"), h6: m(750, 340, "enemy"),
      k2: m(590, 440, "maneuver", "4"), k3: m(670, 440, "maneuver", "4"),
    }),
    phase("The second turn and the final assault begins", {
      n5: m(830, 376, "charge", "5"), n6: m(910, 376, "charge", "5"),
      k2: m(590, 246, "charge", "5"), k3: m(670, 246, "charge", "5"),
      k4: m(510, 246, "charge", "5"), k1: m(350, 380, "maneuver", "5"),
      william: m(750, 400, "maneuver", "5"),
      f2: m(110, 260, "enemy"), f3: m(190, 260, "enemy"),
      n1: m(110, 296, "charge", "5"), n2: m(190, 296, "charge", "5"),
    }),
    phase("The final combined assault breaks the line", {
      a1: m(430, 440, "maneuver", "6"), a2: m(750, 440, "maneuver", "6"),
      a3: m(990, 440, "maneuver", "6"),
      h1: m(270, 130, "enemy"), h2: m(350, 130, "enemy"),
      h3: m(510, 120, "enemy"), h4: m(670, 130, "enemy"), h5: m(750, 130, "enemy"),
      h6: m(670, 260, "enemy"),
      f1: m(110, 130, "enemy"), f4: m(750, 260, "enemy"), f5: m(830, 260, "enemy"),
      f6: m(110, 80, "enemy"),
      harold: m(430, 120, "enemy"),
      k4: m(510, 156, "charge", "6"), k2: m(670, 166, "charge", "6"),
      k3: m(750, 166, "charge", "6"),
      n5: m(750, 296, "charge", "6"), n6: m(830, 296, "charge", "6"),
    }),
  ]);
}

export function makeObliqueOrderMinimal() {
  return buildDeepScenario("Oblique Order (Minimal)", [
    u("f", "Refused flank", "infantry", "own"),
    u("e1", "Echelon lead", "infantry", "own"),
    u("e2", "Echelon center", "infantry", "own"),
    u("e3", "Echelon rear", "infantry", "own"),
    u("L1", "Enemy line", "infantry", "enemy"),
    u("L2", "Enemy line", "infantry", "enemy"),
    u("L3", "Enemy line", "infantry", "enemy"),
    u("L4", "Enemy line", "infantry", "enemy"),
  ], "obliquemin", [
    phase("Deployment", {
      f: p(830, 400),
      e1: p(190, 420), e2: p(270, 460), e3: p(350, 500),
      L1: p(270, 180), L2: p(430, 180), L3: p(590, 180), L4: p(750, 180),
    }),
    phase("The demonstration fixes the enemy right", {
      f: m(830, 216, "charge", "1"),
      L4: m(830, 180, "enemy"), L3: m(670, 180, "enemy"),
      e1: m(150, 420, "maneuver", "1"), e2: m(230, 460, "maneuver", "1"),
      e3: m(310, 500, "maneuver", "1"),
    }),
    phase("The weighted wing marches by the flank beyond the weak end", {
      e1: m(150, 300, "maneuver", "2"), e2: m(230, 340, "maneuver", "2"),
      e3: m(310, 380, "maneuver", "2"),
    }),
    phase("The echelon rolls up the line from the left", {
      e1: m(198, 180, "charge", "3"), e2: m(358, 180, "charge", "3"),
      e3: m(598, 180, "charge", "3"),
      L4: m(910, 180, "enemy"),
    }),
    phase("The rolled-up line collapses", {
      L1: m(190, 100, "enemy"), e1: m(118, 100, "charge", "4"),
      L2: m(350, 100, "enemy"), e2: m(278, 100, "charge", "4"),
      L3: m(590, 100, "enemy"), e3: m(518, 100, "charge", "4"),
      L4: m(830, 100, "enemy"), f: m(750, 136, "charge", "4"),
    }),
  ]);
}

export function makeObliqueOrderAnchor() {
  return buildDeepScenario("Oblique Order (Anchor)", [
    u("fi1", "Refused flank", "infantry", "own"),
    u("fi2", "Refused flank", "infantry", "own"),
    u("fh1", "Feint horse", "cavalry", "own"),
    u("fh2", "Feint horse", "cavalry", "own"),
    u("o1", "Oblique mass", "infantry", "own"),
    u("o2", "Oblique mass", "infantry", "own"),
    u("o3", "Oblique mass", "infantry", "own"),
    u("o4", "Oblique mass", "infantry", "own"),
    u("o5", "Oblique mass", "infantry", "own"),
    u("o6", "Oblique mass", "infantry", "own"),
    u("o7", "Oblique mass", "infantry", "own"),
    u("o8", "Oblique mass", "infantry", "own"),
    u("frederick", "Frederick", "general", "own"),
    u("z1", "Zieten horse", "cavalry", "own"),
    u("z2", "Zieten horse", "cavalry", "own"),
    u("a1", "Austrian line", "infantry", "enemy"),
    u("a2", "Austrian line", "infantry", "enemy"),
    u("a3", "Austrian line", "infantry", "enemy"),
    u("a4", "Austrian line", "infantry", "enemy"),
    u("a5", "Austrian line", "infantry", "enemy"),
    u("a6", "Austrian line", "infantry", "enemy"),
    u("a7", "Austrian line", "infantry", "enemy"),
    u("a8", "Austrian line", "infantry", "enemy"),
    u("a9", "Austrian line", "infantry", "enemy"),
    u("a10", "Austrian line", "infantry", "enemy"),
    u("charles", "Charles", "general", "enemy"),
    u("r1", "Reserve guard", "guard", "enemy"),
    u("r2", "Reserve guard", "guard", "enemy"),
    u("wh1", "Wing horse", "cavalry", "enemy"),
    u("wh2", "Wing horse", "cavalry", "enemy"),
    u("wh3", "Wing horse", "cavalry", "enemy"),
    u("wh4", "Wing horse", "cavalry", "enemy"),
  ], "oblique", [
    phase("Deployment", {
      fi1: p(830, 420), fi2: p(910, 420),
      fh1: p(830, 490), fh2: p(910, 490),
      o1: p(430, 330), o2: p(500, 366), o3: p(430, 375), o4: p(360, 352),
      o5: p(430, 420), o6: p(360, 397), o7: p(430, 465), o8: p(360, 442),
      frederick: p(590, 490),
      z1: p(360, 487), z2: p(430, 510),
      a1: p(190, 210), a2: p(270, 210), a3: p(350, 210), a4: p(430, 210),
      a5: p(510, 210), a6: p(590, 210), a7: p(670, 210), a8: p(750, 210),
      a9: p(830, 210), a10: p(910, 210),
      charles: p(510, 70),
      r1: p(430, 140), r2: p(510, 140),
      wh1: p(110, 70), wh2: p(190, 70), wh3: p(830, 70), wh4: p(910, 70),
    }),
    phase("The demonstration fixes the Austrian right", {
      fi1: m(830, 246, "charge", "1"), fi2: m(910, 246, "charge", "1"),
      fh1: m(830, 430, "maneuver", "1"), fh2: m(910, 430, "maneuver", "1"),
      r1: m(590, 140, "enemy"), r2: m(670, 140, "enemy"),
      o1: m(318, 330, "maneuver", "1"), o2: m(388, 366, "maneuver", "1"),
      o3: m(318, 375, "maneuver", "1"), o4: m(248, 352, "maneuver", "1"),
      o5: m(318, 420, "maneuver", "1"), o6: m(248, 397, "maneuver", "1"),
      o7: m(318, 465, "maneuver", "1"), o8: m(248, 442, "maneuver", "1"),
      z1: m(248, 487, "maneuver", "1"), z2: m(318, 510, "maneuver", "1"),
    }),
    phase("The columns pass beyond the Austrian left", {
      o1: m(198, 330, "maneuver", "2"), o2: m(268, 366, "maneuver", "2"),
      o3: m(198, 375, "maneuver", "2"), o4: m(48, 352, "maneuver", "2"),
      o5: m(198, 420, "maneuver", "2"), o6: m(48, 397, "maneuver", "2"),
      o7: m(198, 465, "maneuver", "2"), o8: m(48, 442, "maneuver", "2"),
      z1: m(128, 487, "maneuver", "2"), z2: m(278, 510, "maneuver", "2"),
      wh1: m(110, 110, "enemy"), wh2: m(190, 110, "enemy"),
    }),
    phase("The reinforced wing rolls up the Austrian left", {
      o1: m(190, 246, "charge", "3"), o2: m(270, 246, "charge", "3"),
      o3: m(198, 291, "maneuver", "3"), o4: m(48, 268, "maneuver", "3"),
      o5: m(198, 336, "maneuver", "3"), o6: m(48, 313, "maneuver", "3"),
      o7: m(198, 381, "maneuver", "3"), o8: m(48, 358, "maneuver", "3"),
      z1: m(118, 222, "charge", "3"), z2: m(430, 290, "charge", "3"),
      wh3: m(830, 110, "enemy"), wh4: m(910, 110, "enemy"),
    }),
    phase("The roll-up continues along the line", {
      a1: m(190, 170, "enemy"), o1: m(190, 206, "charge", "4"),
      a2: m(270, 170, "enemy"), o2: m(270, 206, "charge", "4"),
      a3: m(350, 170, "enemy"),
      z1: m(118, 182, "charge", "4"),
      o3: m(198, 251, "charge", "4"), o4: m(48, 228, "charge", "4"),
      o5: m(198, 296, "charge", "4"), o6: m(48, 273, "charge", "4"),
      o7: m(198, 341, "charge", "4"), o8: m(48, 318, "charge", "4"),
      z2: m(430, 250, "charge", "4"),
      r2: m(750, 140, "enemy"), wh1: m(30, 60, "enemy"),
    }),
    phase("The line is rolled up and the army breaks", {
      a1: m(110, 90, "enemy"), o1: m(110, 126, "charge", "5"),
      a2: m(190, 90, "enemy"), o2: m(190, 126, "charge", "5"),
      a3: m(270, 90, "enemy"),
      z1: m(38, 102, "charge", "5"),
      a4: m(430, 170, "enemy"), z2: m(430, 210, "charge", "5"),
      a5: m(510, 170, "enemy"),
      o3: m(198, 211, "charge", "5"), o4: m(48, 188, "charge", "5"),
      o5: m(198, 256, "charge", "5"), o6: m(48, 233, "charge", "5"),
      o7: m(198, 301, "charge", "5"), o8: m(48, 278, "charge", "5"),
      a9: m(830, 120, "enemy"), fi1: m(830, 156, "charge", "5"),
      a10: m(910, 120, "enemy"), fi2: m(910, 156, "charge", "5"),
      wh2: m(290, 40, "enemy"), wh3: m(750, 50, "enemy"), wh4: m(830, 50, "enemy"),
      charles: m(430, 40, "enemy"), r1: m(510, 40, "enemy"), r2: m(670, 60, "enemy"),
      fh1: m(830, 390, "maneuver", "5"), fh2: m(910, 390, "maneuver", "5"),
    }),
  ]);
}

function withTerrain(sc, shapes) {
  sc.customMap = { version: 1, shapes: shapes };
  return sc;
}

function trasimeneTerrain() {
  return [
    { id: "hill-n", kind: "hill", x: 0, y: 60, width: 170, height: 130 },
    { id: "hill-c", kind: "hill", x: 0, y: 210, width: 170, height: 130 },
    { id: "hill-s", kind: "hill", x: 0, y: 360, width: 170, height: 140 },
    { id: "lake", kind: "water", x: 850, y: 60, width: 170, height: 440 },
  ];
}

export function makeAmbushMinimal() {
  return withTerrain(buildDeepScenario("Ambush (Minimal)", [
    u("col1", "Column tail", "infantry", "enemy"),
    u("col2", "Column center", "infantry", "enemy"),
    u("col3", "Column head", "infantry", "enemy"),
    u("h1", "Hidden foot", "infantry", "own"),
    u("h2", "Hidden foot", "infantry", "own"),
    u("b1", "Blocking horse", "cavalry", "own"),
  ], "ambushmin", [
    phase("Deployment", {
      col1: p(510, 120), col2: p(510, 200), col3: p(510, 280),
      h1: p(250, 200), h2: p(250, 320),
      b1: p(510, 40),
    }),
    phase("The unscreened column marches deep into the corridor", {
      col1: m(510, 240, "enemy"), col2: m(510, 320, "enemy"), col3: m(510, 400, "enemy"),
    }),
    phase("The hidden blocks strike the flank and the corridor is sealed", {
      h1: m(438, 240, "charge", "2"), h2: m(438, 320, "charge", "2"),
      b1: m(510, 204, "charge", "2"),
      col3: m(590, 400, "enemy"),
    }),
    phase("The column collapses in the corridor", {
      col1: m(590, 240, "enemy"), h1: m(518, 240, "charge", "3"),
      col2: m(590, 400, "enemy"), h2: m(518, 400, "charge", "3"),
      col3: m(670, 440, "enemy"),
    }),
  ]), trasimeneTerrain());
}

export function makeAmbushAnchor() {
  return withTerrain(buildDeepScenario("Ambush (Anchor)", [
    u("c1", "Gallic foot", "infantry", "own"),
    u("c2", "Gallic foot", "infantry", "own"),
    u("c3", "Gallic foot", "infantry", "own"),
    u("c4", "Libyan foot", "infantry", "own"),
    u("c5", "Libyan foot", "infantry", "own"),
    u("c6", "Libyan foot", "infantry", "own"),
    u("s1", "African spears", "spearmen", "own"),
    u("s2", "African spears", "spearmen", "own"),
    u("k1", "Numidian", "cavalry", "own"),
    u("k2", "Numidian", "cavalry", "own"),
    u("k3", "Spanish", "cavalry", "own"),
    u("k4", "Spanish", "cavalry", "own"),
    u("hannibal", "Hannibal", "general", "own"),
    u("rm1", "Roman column", "infantry", "enemy"),
    u("rm2", "Roman column", "infantry", "enemy"),
    u("rm3", "Roman column", "infantry", "enemy"),
    u("rm4", "Roman column", "infantry", "enemy"),
    u("rm5", "Roman column", "infantry", "enemy"),
    u("rm6", "Roman column", "infantry", "enemy"),
    u("rm7", "Roman column", "infantry", "enemy"),
    u("rm8", "Roman column", "infantry", "enemy"),
    u("rm9", "Roman column", "infantry", "enemy"),
    u("rm10", "Roman column", "infantry", "enemy"),
    u("flaminius", "Flaminius", "general", "enemy"),
    u("rg1", "Rear guard", "cavalry", "enemy"),
    u("rg2", "Rear guard", "cavalry", "enemy"),
  ], "ambush", [
    phase("Deployment", {
      c1: p(110, 150), c2: p(110, 220), c3: p(110, 290),
      c4: p(110, 360), c5: p(110, 430), c6: p(110, 500),
      s1: p(190, 380), s2: p(190, 450),
      k1: p(350, 45), k2: p(430, 45), k3: p(510, 45), k4: p(590, 45),
      hannibal: p(110, 80),
      rm1: p(430, 90), rm2: p(430, 160), rm3: p(430, 230), rm4: p(430, 300), rm5: p(430, 370),
      rm6: p(590, 90), rm7: p(590, 160), rm8: p(590, 230), rm9: p(590, 300), rm10: p(590, 370),
      flaminius: p(510, 230),
      rg1: p(270, 90), rg2: p(750, 90),
    }),
    phase("The unscreened column marches fully into the corridor", {
      rm1: m(430, 210, "enemy"), rm2: m(430, 280, "enemy"), rm3: m(430, 350, "enemy"),
      rm4: m(430, 420, "enemy"), rm5: m(430, 490, "enemy"),
      rm6: m(590, 210, "enemy"), rm7: m(590, 280, "enemy"), rm8: m(590, 350, "enemy"),
      rm9: m(590, 420, "enemy"), rm10: m(590, 490, "enemy"),
      flaminius: m(510, 350, "enemy"),
      k1: m(350, 75, "maneuver", "1"), k2: m(430, 75, "maneuver", "1"),
      k3: m(510, 75, "maneuver", "1"), k4: m(590, 75, "maneuver", "1"),
    }),
    phase("The hillside strikes the flank and the cavalry seals the defile", {
      c1: m(358, 210, "charge", "2"), c2: m(358, 280, "charge", "2"),
      c3: m(358, 350, "charge", "2"),
      s1: m(358, 420, "charge", "2"), s2: m(358, 490, "charge", "2"),
      c4: m(278, 390, "maneuver", "2"), c5: m(278, 460, "maneuver", "2"),
      c6: m(198, 500, "maneuver", "2"),
      k1: m(350, 175, "charge", "2"), k2: m(430, 175, "charge", "2"),
      k3: m(510, 175, "charge", "2"), k4: m(590, 175, "charge", "2"),
      rm8: m(670, 350, "enemy"),
    }),
    phase("The column unable to form collapses in the defile", {
      rm1: m(510, 210, "enemy"), c1: m(438, 210, "charge", "3"),
      rm2: m(510, 280, "enemy"), c2: m(438, 280, "charge", "3"),
      rm3: m(510, 350, "enemy"), c3: m(438, 350, "charge", "3"),
      rm8: m(750, 350, "enemy"),
      rm4: m(510, 420, "enemy"), s1: m(438, 420, "charge", "3"),
      rm5: m(510, 490, "enemy"), s2: m(438, 490, "charge", "3"),
      rm6: m(670, 210, "enemy"), rm7: m(670, 280, "enemy"), rm8: m(670, 350, "enemy"),
      rm9: m(670, 420, "enemy"), rm10: m(670, 490, "enemy"),
      flaminius: m(590, 350, "enemy"),
      c4: m(358, 390, "charge", "3"), c5: m(358, 460, "charge", "3"),
      c6: m(278, 500, "charge", "3"),
      rg1: m(190, 30, "enemy"), rg2: m(830, 30, "enemy"),
    }),
  ]), trasimeneTerrain());
}

function riverTerrain() {
  return [
    { id: "far-bank", kind: "water", x: 0, y: 60, width: 1020, height: 50 },
    { id: "near-bank", kind: "water", x: 0, y: 490, width: 1020, height: 50 },
  ];
}

export function makeFireAttackMinimal() {
  return withTerrain(buildDeepScenario("Fire Attack (Minimal)", [
    u("h1", "Fireships", "cavalry", "own"),
    u("h2", "Fireships", "cavalry", "own"),
    u("m1", "Marines", "infantry", "own"),
    u("m2", "Marines", "infantry", "own"),
    u("f1", "Lashed fleet", "infantry", "enemy"),
    u("f2", "Lashed fleet", "infantry", "enemy"),
    u("f3", "Lashed fleet", "infantry", "enemy"),
    u("f4", "Lashed fleet", "infantry", "enemy"),
  ], "firemin", [
    phase("Deployment", {
      h1: p(470, 420), h2: p(538, 420),
      m1: p(480, 480), m2: p(610, 480),
      f1: p(470, 200), f2: p(538, 200), f3: p(470, 268), f4: p(538, 268),
    }),
    phase("The fire squadron closes under the feigned surrender", {
      h1: m(470, 360, "maneuver", "1"), h2: m(538, 360, "maneuver", "1"),
    }),
    phase("Fire strikes the mass and disorder spreads through it", {
      h1: m(400, 275, "charge", "2"), h2: m(608, 275, "charge", "2"),
      f1: m(420, 170, "enemy"), f2: m(588, 170, "enemy"),
      f3: m(400, 240, "enemy"), f4: m(608, 240, "enemy"),
    }),
    phase("The follow-up assault rides in and the mass collapses", {
      m1: m(472, 240, "charge", "3"), m2: m(588, 206, "charge", "3"),
      f1: m(340, 130, "enemy"), f4: m(688, 200, "enemy"),
      h2: m(688, 235, "charge", "3"),
    }),
  ]), riverTerrain());
}

export function makeFireAttackAnchor() {
  return withTerrain(buildDeepScenario("Fire Attack (Anchor)", [
    u("h1", "Fireships", "cavalry", "own"),
    u("h2", "Fireships", "cavalry", "own"),
    u("m1", "Marines", "infantry", "own"),
    u("m2", "Marines", "infantry", "own"),
    u("m3", "Marines", "infantry", "own"),
    u("m4", "Marines", "infantry", "own"),
    u("a1", "Fire archers", "archers", "own"),
    u("a2", "Fire archers", "archers", "own"),
    u("zhouyu", "Zhou Yu", "general", "own"),
    u("f1", "Cao fleet", "infantry", "enemy"),
    u("f2", "Cao fleet", "infantry", "enemy"),
    u("f3", "Cao fleet", "infantry", "enemy"),
    u("f4", "Cao fleet", "infantry", "enemy"),
    u("f5", "Cao fleet", "infantry", "enemy"),
    u("f6", "Cao fleet", "infantry", "enemy"),
    u("f7", "Cao fleet", "infantry", "enemy"),
    u("f8", "Cao fleet", "infantry", "enemy"),
    u("g1", "Guard ships", "guard", "enemy"),
    u("g2", "Guard ships", "guard", "enemy"),
    u("b1", "Fleet bows", "archers", "enemy"),
    u("b2", "Fleet bows", "archers", "enemy"),
    u("cao", "Cao Cao", "general", "enemy"),
  ], "fire", [
    phase("Deployment", {
      h1: p(750, 450), h2: p(910, 450),
      m1: p(350, 420), m2: p(430, 420), m3: p(510, 420), m4: p(590, 420),
      a1: p(270, 490), a2: p(430, 490),
      zhouyu: p(350, 490),
      f1: p(350, 210), f2: p(430, 210), f3: p(510, 210), f4: p(590, 210),
      f5: p(350, 280), f6: p(430, 280), f7: p(510, 280), f8: p(590, 280),
      g1: p(270, 210), g2: p(670, 210),
      b1: p(430, 140), b2: p(510, 140),
      cao: p(510, 70),
    }),
    phase("The Huang Gai squadron feigns surrender and closes", {
      h1: m(750, 360, "maneuver", "1"), h2: m(910, 360, "maneuver", "1"),
      g1: m(270, 245, "enemy"), g2: m(830, 245, "enemy"),
    }),
    phase("The fireships strike and the fire spreads through the fleet", {
      h1: m(662, 290, "charge", "2"), h2: m(662, 210, "charge", "2"),
      f1: m(280, 170, "enemy"), f2: m(360, 170, "enemy"), f3: m(440, 170, "enemy"),
      f5: m(280, 320, "enemy"), f6: m(360, 320, "enemy"), f7: m(440, 320, "enemy"),
    }),
    phase("The follow-up assault hits the disordered fleet and the enemy retreats", {
      m1: m(352, 320, "charge", "3"), m2: m(432, 296, "charge", "3"),
      m3: m(510, 296, "charge", "3"), m4: m(590, 316, "charge", "3"),
      a1: m(270, 450, "maneuver", "3"), a2: m(430, 450, "maneuver", "3"),
      zhouyu: m(350, 450, "maneuver", "3"),
      f1: m(210, 130, "enemy"), f2: m(290, 130, "enemy"), f3: m(370, 130, "enemy"),
      f6: m(430, 260, "enemy"), f7: m(510, 260, "enemy"),
      g1: m(190, 185, "enemy"), g2: m(910, 185, "enemy"),
      b1: m(350, 80, "enemy"), b2: m(430, 80, "enemy"),
      cao: m(430, 30, "enemy"),
    }),
  ]), riverTerrain());
}
