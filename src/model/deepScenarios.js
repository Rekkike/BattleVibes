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
    u("rc1", "Roman horse", "cavalry", "enemy"),
    u("rc2", "Roman horse", "cavalry", "enemy"),
    u("rc3", "Roman horse", "cavalry", "enemy"),
    u("rc4", "Roman horse", "cavalry", "enemy"),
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
    phase("The legions press the crescent", {
      r1: m(350, 364, "enemy"), r2: m(430, 339, "enemy"), r3: m(510, 329, "enemy"),
      r4: m(590, 339, "enemy"), r5: m(670, 364, "enemy"),
      h1: m(110, 330, "maneuver", "1"), h2: m(110, 390, "maneuver", "1"), n1: m(830, 390, "maneuver", "1"),
    }),
    phase("The crescent yields", {
      c3: m(510, 395, "maneuver", "2"), r3: m(510, 359, "enemy"),
      r6: m(350, 220, "enemy"), r7: m(430, 220, "enemy"), r8: m(510, 220, "enemy"),
      r9: m(590, 220, "enemy"), r10: m(670, 220, "enemy"),
      h1: m(110, 90, "maneuver", "2"), h2: m(110, 150, "maneuver", "2"),
    }),
    phase("The horse crosses the rear", {
      c2: m(430, 405, "maneuver", "3"), r2: m(430, 369, "enemy"),
      c4: m(590, 405, "maneuver", "3"), r4: m(590, 369, "enemy"),
      r6: m(350, 270, "enemy"), r7: m(430, 270, "enemy"), r8: m(510, 270, "enemy"),
      r9: m(590, 270, "enemy"), r10: m(670, 270, "enemy"),
      h1: m(350, 120, "maneuver", "3"), h2: m(430, 150, "maneuver", "3"),
    }),
    phase("The pocket sealed", {
      h1: m(350, 283, "charge", "4"), h2: m(430, 283, "charge", "4"), n1: m(830, 330, "maneuver", "4"),
      r6: m(350, 320, "enemy"), r7: m(430, 320, "enemy"), r8: m(510, 320, "enemy"),
      r9: m(590, 320, "enemy"), r10: m(670, 320, "enemy"),
    }),
  ]);
}

export function makeReserveCountercharge() {
  return buildDeepScenario("Reserve Countercharge", [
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
      rw1: p(910, 510), rw2: p(990, 510),
      d1: p(590, 490), d2: p(830, 510),
      lw1: p(110, 450), lw2: p(190, 450),
      a1: p(270, 210), a2: p(350, 210), a3: p(430, 210), a4: p(510, 210),
      a5: p(590, 210), a6: p(670, 210), a7: p(750, 210), a8: p(830, 210),
      charles: p(590, 70),
      sx1: p(910, 310), sx2: p(910, 390),
      wh1: p(110, 210), wh2: p(190, 210), wh3: p(910, 140), wh4: p(990, 140),
    }),
    phase("The line fixes the center", {
      l1: m(270, 246, "charge", "1"), l2: m(350, 246, "charge", "1"), l3: m(430, 246, "charge", "1"),
      l4: m(510, 246, "charge", "1"), l5: m(590, 246, "charge", "1"), l6: m(670, 246, "charge", "1"),
      l7: m(750, 246, "charge", "1"), l8: m(830, 246, "charge", "1"),
      d1: m(990, 450, "maneuver", "1"),
      wh1: m(110, 290, "enemy"), wh2: m(190, 290, "enemy"),
    }),
    phase("The dragoons ride the flank", {
      d1: m(990, 210, "maneuver", "2"), d2: m(770, 310, "maneuver", "2"),
      wh1: m(110, 330, "enemy"), wh2: m(190, 330, "enemy"),
    }),
    phase("The Bayreuth countercharge", {
      d1: m(902, 210, "charge", "3"), d2: m(838, 310, "charge", "3"),
      wh1: m(110, 370, "enemy"), wh2: m(190, 370, "enemy"),
    }),
  ]);
}

export function makeCrescentWing() {
  return buildDeepScenario("Crescent Wing", [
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
      b1: p(350, 400), b2: p(430, 375), b3: p(510, 365), b4: p(590, 375), b5: p(670, 400),
      b6: p(510, 435),
      af1: p(270, 400), af2: p(750, 400),
      w1: p(110, 450), w2: p(190, 450), w3: p(830, 450), w4: p(910, 450),
      hannibal: p(590, 490),
      m1: p(430, 210), m2: p(510, 210), m3: p(590, 210), m4: p(670, 210),
      m5: p(430, 140), m6: p(510, 140), m7: p(590, 140), m8: p(670, 140),
      consuls: p(510, 70),
      e1: p(270, 210), e2: p(190, 210), e3: p(750, 210), e4: p(830, 210),
    }),
    phase("The convex bow receives the charge", {
      m1: m(430, 339, "enemy"), m2: m(510, 329, "enemy"), m3: m(590, 339, "enemy"), m4: m(670, 364, "enemy"),
      w1: m(110, 390, "maneuver", "1"), w2: m(190, 390, "maneuver", "1"),
      w3: m(830, 390, "maneuver", "1"), w4: m(910, 390, "maneuver", "1"),
    }),
    phase("The center bends", {
      b2: m(430, 415, "maneuver", "2"), m1: m(430, 379, "enemy"),
      b3: m(510, 425, "maneuver", "2"), m2: m(510, 389, "enemy"),
      b4: m(590, 415, "maneuver", "2"), m3: m(590, 379, "enemy"),
      b6: m(510, 495, "maneuver", "2"),
    }),
    phase("The wings wheel inward", {
      w1: m(42, 210, "maneuver", "3"), w2: m(150, 330, "maneuver", "3"),
      w3: m(870, 330, "maneuver", "3"), w4: m(978, 210, "maneuver", "3"),
      m5: m(430, 180, "enemy"), m6: m(510, 180, "enemy"), m7: m(590, 180, "enemy"), m8: m(670, 180, "enemy"),
    }),
    phase("The bow closes", {
      w1: m(122, 210, "charge", "4"), w4: m(898, 210, "charge", "4"),
      m5: m(430, 220, "enemy"), m6: m(510, 220, "enemy"), m7: m(590, 220, "enemy"), m8: m(670, 220, "enemy"),
    }),
  ]);
}

export function makeFeignedRetreat() {
  return buildDeepScenario("Feigned Retreat", [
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
      n1: p(270, 420), n2: p(350, 420), n3: p(430, 420), n4: p(510, 420), n5: p(590, 420), n6: p(670, 420),
      a1: p(430, 490), a2: p(510, 490), a3: p(590, 490),
      k1: p(110, 450), k2: p(190, 450), k3: p(750, 450), k4: p(830, 450),
      william: p(670, 490),
      h1: p(350, 210), h2: p(430, 210), h3: p(510, 210), h4: p(590, 210), h5: p(670, 210), h6: p(750, 210),
      f1: p(110, 210), f2: p(190, 210), f3: p(270, 210), f4: p(830, 210), f5: p(910, 210), f6: p(110, 140),
      harold: p(510, 70),
    }),
    phase("The assaults break on the wall", {
      n1: m(270, 330, "maneuver", "1"), n2: m(350, 330, "maneuver", "1"),
      n3: m(430, 276, "charge", "1"), n4: m(510, 276, "charge", "1"),
      n5: m(590, 276, "charge", "1"), n6: m(670, 276, "charge", "1"),
      h1: m(350, 240, "enemy"), h2: m(430, 240, "enemy"), h3: m(510, 240, "enemy"),
      h4: m(590, 240, "enemy"), h5: m(670, 240, "enemy"), h6: m(750, 240, "enemy"),
    }),
    phase("The Bretons feign flight", {
      n1: m(270, 430, "maneuver", "2"), n2: m(350, 430, "maneuver", "2"),
      k1: m(110, 390, "maneuver", "2"), k2: m(190, 390, "maneuver", "2"),
      f3: m(270, 310, "enemy"), h1: m(350, 340, "enemy"),
    }),
    phase("The turn upon the pursuers", {
      n1: m(270, 346, "charge", "3"), n2: m(350, 376, "charge", "3"),
      a1: m(430, 450, "maneuver", "3"),
      f2: m(190, 250, "enemy"), f4: m(830, 250, "enemy"),
    }),
    phase("The final assault", {
      k1: m(110, 330, "charge", "4"), k2: m(190, 330, "charge", "4"),
      a2: m(510, 450, "maneuver", "4"), a3: m(590, 450, "maneuver", "4"),
      h6: m(750, 270, "enemy"), f2: m(190, 280, "enemy"), f4: m(830, 280, "enemy"),
    }),
  ]);
}

export function makeObliqueOrder() {
  return buildDeepScenario("Oblique Order", [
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
      o1: p(270, 420), o2: p(350, 420), o3: p(430, 420), o4: p(510, 420),
      o5: p(270, 490), o6: p(350, 490), o7: p(430, 490), o8: p(510, 490),
      frederick: p(590, 490),
      z1: p(670, 490), z2: p(750, 490),
      a1: p(190, 210), a2: p(270, 210), a3: p(350, 210), a4: p(430, 210), a5: p(510, 210),
      a6: p(590, 210), a7: p(670, 210), a8: p(750, 210), a9: p(830, 210), a10: p(910, 210),
      charles: p(510, 70),
      r1: p(430, 140), r2: p(510, 140),
      wh1: p(110, 70), wh2: p(190, 70), wh3: p(830, 70), wh4: p(910, 70),
    }),
    phase("The feint fixes the right", {
      fi1: m(830, 246, "charge", "1"), fi2: m(910, 246, "charge", "1"),
      fh1: m(830, 430, "maneuver", "1"), fh2: m(910, 430, "maneuver", "1"),
      z1: m(670, 430, "maneuver", "1"), z2: m(750, 430, "maneuver", "1"),
      r1: m(510, 140, "enemy"), r2: m(590, 140, "enemy"),
    }),
    phase("The oblique march", {
      o1: m(42, 490, "maneuver", "2"), o2: m(116, 490, "maneuver", "2"),
      r1: m(590, 140, "enemy"), r2: m(670, 140, "enemy"),
    }),
    phase("The mass forms on the flank", {
      o1: m(42, 210, "maneuver", "3"), o2: m(116, 290, "maneuver", "3"),
      r1: m(670, 140, "enemy"), r2: m(750, 140, "enemy"),
    }),
    phase("The roll-up", {
      o1: m(116, 210, "charge", "4"), o2: m(196, 290, "maneuver", "4"),
      r1: m(750, 140, "enemy"), r2: m(830, 140, "enemy"),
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
