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
