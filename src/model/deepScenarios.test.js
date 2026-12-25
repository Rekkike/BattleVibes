import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { GAMES } from "../games/registry.js";
import { getDoctrinesForGame } from "../doctrines/registry.js";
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
  makeDoubleEnvelopment,
  makeReserveCountercharge,
  makeCrescentWing,
  makeFeignedRetreat,
  makeObliqueOrder,
  makeAmbush,
  makeFireAttack,
  makeBlank,
} from "./deepScenarios.js";

const EXPECTED = {
  "Hammer and Anvil": {
    digest: "979efe2811474926a8c38a9b3b958b969a3a0c320530a7a2136b7dbcca245180",
    phases: ["Deployment", "Engage", "Outflank", "Rear maneuver", "Rear charge"],
    arrows: 25,
    maneuvers: 5,
  },
  "Double Envelopment": {
    digest: "8d5a683e76e0ba90a8f27bddd12240a99a3c2e386eaa15df575fe488382548f3",
    phases: ["Deployment", "Wings swing", "Outer flank", "Cross the rear", "Pincer"],
    arrows: 41,
    maneuvers: 14,
  },
  "Reserve Countercharge": {
    digest: "127d3d8aa6d4adf248c9fac4d61375552967133cb3ea8d95c07b136c96798d65",
    phases: ["Deployment", "Advance and flank", "Reserve rises", "Reserve crosses rear", "Countercharge"],
    arrows: 31,
    maneuvers: 6,
  },
  "Crescent Wing": {
    digest: "37b0c9e153fc46feeffe35561baeda011c355b7e50eec3f6ff8165d2a74c39e1",
    phases: ["Deployment", "Wings advance", "Crescent closes", "Crescent strike"],
    arrows: 32,
    maneuvers: 11,
  },
  "Feigned Retreat": {
    digest: "d9ba585224c24d7c8dcf2c95242cb8a9889f03a9accbe12ba02698fd81c53918",
    phases: ["Deployment", "Feigned withdrawal", "Wings close", "Flanks reveal", "Encirclement"],
    arrows: 35,
    maneuvers: 12,
  },
  "Oblique Order": {
    digest: "872b4495d41f3f7d5542ec5c26f253557ffa51dd2190cfac33b0652a780b9e79",
    phases: ["Deployment", "Echelon advances", "Roll up the line", "Exploit the gap"],
    arrows: 28,
    maneuvers: 6,
  },
  Ambush: {
    digest: "bda2abecf0bbc5949060ab783a2f58794e830adadb08360ad0cda91be236863b",
    phases: ["Deployment", "Lure into the kill zone", "Flanks reveal", "Kill zone strike"],
    arrows: 30,
    maneuvers: 6,
  },
  "Fire Attack": {
    digest: "4437a241b489a551a75ef493ac70facb4be0dfa197e496cfb04667e678c9d88e",
    phases: ["Deployment", "Fire assault", "Main line assault", "Exploit the disorder"],
    arrows: 33,
    maneuvers: 4,
  },
};

function digest(scenario) {
  return createHash("sha256").update(JSON.stringify(scenario)).digest("hex");
}

function arrowLength(arrow) {
  return Math.hypot(arrow.x2 - arrow.x1, arrow.y2 - arrow.y1);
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
        const expected = EXPECTED[doctrine.name];
        const arrows = scenario.phases.flatMap(function (phase) { return phase.arrows; });
        expect(scenario.units).toHaveLength(12);
        expect(scenario.phases.map(function (phase) { return phase.name; })).toEqual(expected.phases);
        expect(new Set(scenario.units.map(function (unit) { return unit.id; })).size).toBe(12);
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
        const fresh = doctrine.make();
        expect(fresh).toEqual(scenario);
        expect(fresh).not.toBe(scenario);
        expect(fresh.units).not.toBe(scenario.units);
        expect(fresh.phases).not.toBe(scenario.phases);
      });
    }
  }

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
  it("keeps Hammer and Anvil cavalry behind the line before the rear charge", () => {
    const scenario = makeHammerAnvil();
    expect(posAtPhase(scenario, "cl", 3)).toEqual({ x: 100, y: 80 });
    expect(posAtPhase(scenario, "cr", 3)).toEqual({ x: 960, y: 80 });
    expect(posAtPhase(scenario, "cl", 4)).toEqual({ x: 450, y: 125 });
    expect(posAtPhase(scenario, "cr", 4)).toEqual({ x: 570, y: 125 });
  });

  it("keeps Double Envelopment cavalry on outer lanes before the pincer", () => {
    const scenario = makeDoubleEnvelopment();
    expect(posAtPhase(scenario, "lc", 3).x).toBeLessThan(posAtPhase(scenario, "lw", 3).x);
    expect(posAtPhase(scenario, "rc", 3).x).toBeGreaterThan(posAtPhase(scenario, "rw", 3).x);
    expect(posAtPhase(scenario, "lc", 3).y).toBeLessThan(posAtPhase(scenario, "el", 3).y);
    expect(posAtPhase(scenario, "rc", 3).y).toBeLessThan(posAtPhase(scenario, "er", 3).y);
    expect(posAtPhase(scenario, "lw", 4)).toEqual({ x: 400, y: 120 });
    expect(posAtPhase(scenario, "rw", 4)).toEqual({ x: 620, y: 120 });
  });

  it("moves the reserve around the rear before its countercharge", () => {
    const scenario = makeReserveCountercharge();
    expect(posAtPhase(scenario, "reserve", 1)).toEqual({ x: 900, y: 510 });
    expect(posAtPhase(scenario, "reserve", 3)).toEqual({ x: 940, y: 70 });
    expect(posAtPhase(scenario, "reserve", 4)).toEqual({ x: 800, y: 120 });
  });

  it("closes both wings in the Crescent Wing doctrine", () => {
    const scenario = makeCrescentWing();
    expect(posAtPhase(scenario, "left", 1).x).toBeLessThan(posAtPhase(scenario, "left", 0).x);
    expect(posAtPhase(scenario, "right", 1).x).toBeGreaterThan(posAtPhase(scenario, "right", 0).x);
    expect(posAtPhase(scenario, "left", 2).x).toBeGreaterThan(posAtPhase(scenario, "left", 1).x);
    expect(posAtPhase(scenario, "right", 2).x).toBeLessThan(posAtPhase(scenario, "right", 1).x);
  });

  it("draws the enemy forward during Feigned Retreat before encirclement", () => {
    const scenario = makeFeignedRetreat();
    expect(posAtPhase(scenario, "center", 1).y).toBeGreaterThan(posAtPhase(scenario, "center", 0).y);
    expect(posAtPhase(scenario, "enemy-center", 1).y).toBeGreaterThan(posAtPhase(scenario, "enemy-center", 0).y);
    expect(posAtPhase(scenario, "cavalry", 4)).toEqual({ x: 400, y: 110 });
  });

  it("holds the refused flank throughout Oblique Order", () => {
    const scenario = makeObliqueOrder();
    for (let phase = 0; phase < scenario.phases.length; phase++) {
      expect(posAtPhase(scenario, "refused", phase)).toEqual({ x: 180, y: 400 });
      expect(posAtPhase(scenario, "refused-support", phase)).toEqual({ x: 180, y: 470 });
    }
    expect(posAtPhase(scenario, "lead", 3)).toEqual({ x: 750, y: 220 });
  });

  it("reveals both concealed flanks in Ambush", () => {
    const scenario = makeAmbush();
    expect(posAtPhase(scenario, "hidden-left", 2)).toEqual({ x: 140, y: 330 });
    expect(posAtPhase(scenario, "hidden-right", 2)).toEqual({ x: 880, y: 330 });
    expect(posAtPhase(scenario, "hidden-left", 3)).toEqual({ x: 200, y: 280 });
    expect(posAtPhase(scenario, "hidden-right", 3)).toEqual({ x: 820, y: 280 });
  });

  it("shows fire disorder before the main line exploits it", () => {
    const scenario = makeFireAttack();
    expect(posAtPhase(scenario, "enemy-center", 0)).toEqual({ x: 510, y: 170 });
    expect(posAtPhase(scenario, "enemy-center", 1)).toEqual({ x: 510, y: 220 });
    expect(posAtPhase(scenario, "main-center", 1)).toEqual({ x: 510, y: 390 });
    expect(posAtPhase(scenario, "main-center", 2)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "main-center", 3)).toEqual({ x: 510, y: 260 });
  });
});
