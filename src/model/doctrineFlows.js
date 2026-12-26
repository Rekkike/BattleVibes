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
