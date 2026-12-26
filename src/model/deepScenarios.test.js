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
  makeDoubleEnvelopment,
  makeReserveCountercharge,
  makeCrescentWing,
  makeFeignedRetreat,
  makeObliqueOrder,
  makeAmbush,
  makeFireAttack,
  makeBlank,
} from "./deepScenarios.js";

const GAMES = [{ id: "custom-battle", name: "Custom battle" }];
function getDoctrinesForGame() { return DOCTRINES; }

const EXPECTED = {
  "Hammer and Anvil": {
    units: 32,
    roster: ["ph1", "ph2", "ph3", "ph4", "ph5", "ph6", "hyp1", "hyp2", "ally1", "ally2", "alex", "comp", "thess", "agr", "gar", "pi1", "pi2", "pi3", "pi4", "pi5", "pi6", "pi7", "pi8", "darius", "apple1", "apple2", "bact1", "bact2", "sat1", "sat2", "mar1", "mar2"],
    digest: "1024fdfbaaf3d54875c0dbf3924defe15bdfe66b7f29fcbaab1bc9a076f624b0",
    phases: ["Deployment", "The Persian line advances", "The anvil pins and the Persian horse overextends", "The wedge drives through the gap", "The wedge strikes the center", "The center collapses and Darius flees"],
    arrows: 66,
    maneuvers: 4,
  },
  "Double Envelopment": {
    units: 28,
    roster: ["c1", "c2", "c3", "c4", "c5", "c6", "af1", "af2", "h1", "h2", "n1", "hannibal", "sling", "r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8", "r9", "r10", "consuls", "rc1", "rc2", "rc3", "rc4"],
    digest: "8212533f19facddedf22a54d3a945c4dd9e821acc2998d487ce2c2d0f65ba9ac",
    phases: ["Deployment", "The legions press the crescent", "The crescent yields", "The horse crosses the rear", "The pocket sealed"],
    arrows: 33,
    maneuvers: 8,
  },
  "Reserve Countercharge": {
    units: 30,
    roster: ["l1", "l2", "l3", "l4", "l5", "l6", "l7", "l8", "frederick", "rw1", "rw2", "d1", "d2", "lw1", "lw2", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "charles", "sx1", "sx2", "wh1", "wh2", "wh3", "wh4"],
    digest: "81969645d57e9638f72b56cfd8a109150656b45661994502a6caad7702d45681",
    phases: ["Deployment", "The line fixes the center", "The dragoons ride the flank", "The Bayreuth countercharge"],
    arrows: 18,
    maneuvers: 4,
  },
  "Crescent Wing": {
    units: 26,
    roster: ["b1", "b2", "b3", "b4", "b5", "b6", "af1", "af2", "w1", "w2", "w3", "w4", "hannibal", "m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "consuls", "e1", "e2", "e3", "e4"],
    digest: "21bee66a3e1ab12f7dbb607dd20d02bd1ecf46d90dfde0a18ebff355b632560f",
    phases: ["Deployment", "The convex bow receives the charge", "The center bends", "The wings wheel inward", "The bow closes"],
    arrows: 39,
    maneuvers: 11,
  },
  "Feigned Retreat": {
    units: 27,
    roster: ["n1", "n2", "n3", "n4", "n5", "n6", "a1", "a2", "a3", "k1", "k2", "k3", "k4", "william", "h1", "h2", "h3", "h4", "h5", "h6", "f1", "f2", "f3", "f4", "f5", "f6", "harold"],
    digest: "48e9e527e9b85cce5dad651ab4175518c7891ef2c8f0c5728560c7b13fffe8a5",
    phases: ["Deployment", "The assaults break on the wall", "The Bretons feign flight", "The turn upon the pursuers", "The final assault"],
    arrows: 22,
    maneuvers: 6,
  },
  "Oblique Order": {
    units: 32,
    roster: ["fi1", "fi2", "fh1", "fh2", "o1", "o2", "o3", "o4", "o5", "o6", "o7", "o8", "frederick", "z1", "z2", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "a10", "charles", "r1", "r2", "wh1", "wh2", "wh3", "wh4"],
    digest: "6ff0e93948b47c7c200346a038804162497696c88e1207e9169087981445bcb7",
    phases: ["Deployment", "The feint fixes the right", "The oblique march", "The mass forms on the flank", "The roll-up"],
    arrows: 48,
    maneuvers: 32,
  },
  Ambush: {
    units: 26,
    roster: ["c1", "c2", "c3", "c4", "c5", "c6", "s1", "s2", "k1", "k2", "k3", "k4", "hannibal", "rm1", "rm2", "rm3", "rm4", "rm5", "rm6", "rm7", "rm8", "rm9", "rm10", "flaminius", "rg1", "rg2"],
    digest: "16bda70ef769586bfb950a12e10ac2b0cd2d0108e9b89bf90039c2976fcb5452",
    phases: ["Deployment", "The column enters the defile", "The column fills the corridor", "The trap springs", "The box closes"],
    arrows: 42,
    maneuvers: 0,
  },
  "Fire Attack": {
    units: 22,
    roster: ["h1", "h2", "m1", "m2", "m3", "m4", "a1", "a2", "zhouyu", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "g1", "g2", "b1", "b2", "cao"],
    digest: "71658855d947d43798b73c18f718c79c61bbd5bef299263e81d7c017d0214e7f",
    phases: ["Deployment", "The feigned surrender", "The fireships strike", "The fleet in flames", "The follow-up attack"],
    arrows: 13,
    maneuvers: 2,
  },
};

function digest(scenario) {
  return createHash("sha256").update(JSON.stringify(scenario)).digest("hex");
}

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
}

const MINIMAL_EXPECTED = {
  units: 3,
  roster: ["anvil", "hammer", "foe"],
  digest: "9de923dcaaedc24e6a2833eca12871cefbd0763eb8b78bd74538bae7dd58cc9d",
  phases: ["Deployment", "The enemy advances", "The anvil pins", "The hammer sweeps wide", "The hammer charges home", "The enemy breaks and flees"],
  arrows: 7,
  maneuvers: 2,
};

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

  for (const game of GAMES) {
    for (const doctrine of getDoctrinesForGame(game.id)) {
      it("pins the complete deep layout and derived arrows for " + game.id + " / " + doctrine.name, () => {
        const scenario = doctrine.make();
        expectDeepLayout(scenario, EXPECTED[doctrine.name]);
        const fresh = doctrine.make();
        expect(fresh).toEqual(scenario);
        expect(fresh).not.toBe(scenario);
        expect(fresh.units).not.toBe(scenario.units);
        expect(fresh.phases).not.toBe(scenario.phases);
      });
    }
  }

  it("pins the complete Minimal pilot layout and derived arrows", () => {
    const scenario = makeHammerAnvilMinimal();
    expectDeepLayout(scenario, MINIMAL_EXPECTED);
    const fresh = makeHammerAnvilMinimal();
    expect(fresh).toEqual(scenario);
    expect(fresh).not.toBe(scenario);
  });

  it("keeps the Anchor roster declarations frozen from pass 18", () => {
    const scenario = makeHammerAnvilAnchor();
    expect(scenario.units.map(function (unit) {
      return [unit.id, unit.name, unit.type, unit.side];
    })).toEqual([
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

  it("yields the crescent center in lockstep while the heavy horse seals the rear", () => {
    const scenario = makeDoubleEnvelopment();
    expect(posAtPhase(scenario, "c3", 1)).toEqual({ x: 510, y: 365 });
    expect(posAtPhase(scenario, "c3", 2)).toEqual({ x: 510, y: 395 });
    expect(posAtPhase(scenario, "r3", 2)).toEqual({ x: 510, y: 359 });
    expect(posAtPhase(scenario, "c2", 3)).toEqual({ x: 430, y: 405 });
    expect(posAtPhase(scenario, "h1", 3)).toEqual({ x: 350, y: 120 });
    expect(posAtPhase(scenario, "h1", 4)).toEqual({ x: 350, y: 233 });
    expect(posAtPhase(scenario, "h2", 4)).toEqual({ x: 428, y: 233 });
    expect(posAtPhase(scenario, "r6", 4)).toEqual({ x: 350, y: 270 });
    expect(posAtPhase(scenario, "af1", 4)).toEqual({ x: 278, y: 364 });
    expect(posAtPhase(scenario, "af2", 4)).toEqual({ x: 742, y: 364 });
  });

  it("rides the Bayreuth pair around the flank in step before the countercharge", () => {
    const scenario = makeReserveCountercharge();
    expect(posAtPhase(scenario, "d1", 1)).toEqual({ x: 820, y: 490 });
    expect(posAtPhase(scenario, "d1", 2)).toEqual({ x: 780, y: 330 });
    expect(posAtPhase(scenario, "d1", 3)).toEqual({ x: 842, y: 310 });
    expect(posAtPhase(scenario, "d2", 2)).toEqual({ x: 780, y: 410 });
    expect(posAtPhase(scenario, "d2", 3)).toEqual({ x: 842, y: 390 });
    expect(posAtPhase(scenario, "l1", 3)).toEqual({ x: 270, y: 246 });
    expect(posAtPhase(scenario, "a8", 3)).toEqual({ x: 830, y: 210 });
    expect(posAtPhase(scenario, "wh1", 3)).toEqual({ x: 110, y: 416 });
  });

  it("bends the convex center concave while the wings close on the Roman flanks as bodies", () => {
    const scenario = makeCrescentWing();
    expect(posAtPhase(scenario, "b3", 0)).toEqual({ x: 510, y: 365 });
    expect(posAtPhase(scenario, "b3", 2)).toEqual({ x: 510, y: 425 });
    expect(posAtPhase(scenario, "m2", 2)).toEqual({ x: 510, y: 389 });
    expect(posAtPhase(scenario, "b1", 4)).toEqual({ x: 350, y: 400 });
    expect(posAtPhase(scenario, "b3", 4).y).toBeGreaterThan(posAtPhase(scenario, "b1", 4).y);
    expect(posAtPhase(scenario, "w1", 4)).toEqual({ x: 362, y: 360 });
    expect(posAtPhase(scenario, "w2", 4)).toEqual({ x: 362, y: 280 });
    expect(posAtPhase(scenario, "w3", 4)).toEqual({ x: 738, y: 280 });
    expect(posAtPhase(scenario, "w4", 4)).toEqual({ x: 738, y: 360 });
    expect(posAtPhase(scenario, "m5", 4)).toEqual({ x: 430, y: 280 });
  });

  it("feigns the Breton flight twice, holds the wall, and turns upon the pursuers", () => {
    const scenario = makeFeignedRetreat();
    expect(positions(scenario, "n1").map(function (point) { return point.y; })).toEqual([410, 330, 480, 396, 396]);
    expect(positions(scenario, "f2").map(function (point) { return point.y; })).toEqual([210, 210, 360, 360, 360]);
    expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
    expect(posAtPhase(scenario, "n5", 4)).toEqual({ x: 830, y: 396 });
    expect(posAtPhase(scenario, "f1", 3)).toEqual({ x: 110, y: 510 });
    expect(posAtPhase(scenario, "k2", 4)).toEqual({ x: 590, y: 245 });
    expect(posAtPhase(scenario, "n3", 4)).toEqual({ x: 350, y: 246 });
  });

  it("marches all eight oblique blocks in stepped echelon and rolls up the line end as a body", () => {
    const scenario = makeObliqueOrder();
    expect(positions(scenario, "o1").map(function (point) { return point.x; })).toEqual([430, 318, 198, 118, 118]);
    expect(positions(scenario, "o8").map(function (point) { return point.x; })).toEqual([360, 248, 128, 48, 48]);
    expect(positions(scenario, "a1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
    expect(posAtPhase(scenario, "r1", 4)).toEqual({ x: 510, y: 140 });
    expect(posAtPhase(scenario, "o1", 4)).toEqual({ x: 118, y: 210 });
    expect(posAtPhase(scenario, "o2", 4)).toEqual({ x: 188, y: 246 });
    expect(posAtPhase(scenario, "z1", 4)).toEqual({ x: 48, y: 367 });
  });

  it("springs the trap on the marching column and seals the defile behind its rear", () => {
    const scenario = makeAmbush();
    expect(positions(scenario, "rm1").map(function (point) { return point.y; })).toEqual([90, 130, 170, 170, 170]);
    expect(positions(scenario, "rm5").map(function (point) { return point.y; })).toEqual([370, 410, 450, 450, 450]);
    expect(positions(scenario, "c1").map(function (point) { return point.x; })).toEqual([110, 110, 110, 358, 358]);
    expect(posAtPhase(scenario, "k2", 4)).toEqual({ x: 430, y: 135 });
    expect(posAtPhase(scenario, "s2", 4)).toEqual({ x: 662, y: 380 });
    expect(posAtPhase(scenario, "rg1", 4)).toEqual({ x: 270, y: 90 });
  });

  it("lands the fireship strike and follows up into the burning fleet", () => {
    const scenario = makeFireAttack();
    expect(positions(scenario, "h1").map(function (point) { return point.y; })).toEqual([450, 390, 315, 315, 315]);
    expect(positions(scenario, "f1").map(function (point) { return point.y; })).toEqual([210, 210, 210, 210, 210]);
    expect(positions(scenario, "g1").map(function (point) { return point.y; })).toEqual([210, 245, 245, 245, 245]);
    expect(posAtPhase(scenario, "h1", 2)).toEqual({ x: 430, y: 315 });
    expect(posAtPhase(scenario, "m1", 4)).toEqual({ x: 510, y: 316 });
    expect(posAtPhase(scenario, "m4", 4)).toEqual({ x: 750, y: 316 });
    expect(posAtPhase(scenario, "cao", 4)).toEqual({ x: 450, y: 70 });
  });
});

function positions(scenario, id) {
  return scenario.phases.map(function (_, phaseIndex) {
    return posAtPhase(scenario, id, phaseIndex);
  });
}
