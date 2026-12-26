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
    units: 3,
    digest: "ea7bf6cd459fb685b25ab37d002f8e9b64f461a161a36b0155d2f7140c5950ce",
    phases: ["Deployment", "Fix the front", "Single outflank", "Rear approach", "Rear charge"],
    arrows: 12,
    maneuvers: 3,
  },
  "Double Envelopment": {
    units: 7,
    digest: "d0345610094b2bf9b685823ccbfba25c38373ff5b265ec9a26bf1ed6a0a529e2",
    phases: ["Deployment", "Center yields", "Wings sweep", "Cross the rear", "Pincer"],
    arrows: 27,
    maneuvers: 7,
  },
  "Reserve Countercharge": {
    units: 4,
    digest: "5d2b38c00d5e24f90215df52adc8e545c1e857bb1ab8610dd44d63b72381b6eb",
    phases: ["Deployment", "Fix the front", "Reserve passes through", "Countercharge"],
    arrows: 12,
    maneuvers: 2,
  },
  "Crescent Wing": {
    units: 6,
    digest: "84305bf04e843f409b93731a8577920152506e2870eed4ebaeaf2a1fd77bf443",
    phases: ["Deployment", "Convex center", "Controlled yield", "Crescent closes"],
    arrows: 18,
    maneuvers: 3,
  },
  "Feigned Retreat": {
    units: 6,
    digest: "6ab9eede137b524493e8cdcb05657611cccdcac3e824a9ff80292b9a2bce319f",
    phases: ["Deployment", "First feigned flight", "First turn", "Second feigned flight", "Final turn"],
    arrows: 24,
    maneuvers: 3,
  },
  "Oblique Order": {
    units: 6,
    digest: "e7db0abf3f16b907e818ff02e1b781ed8b6d7d1d6c7e795f2a524f9d3c7579b6",
    phases: ["Deployment", "Echelon advances", "Roll the flank", "Exploit the collapse"],
    arrows: 15,
    maneuvers: 1,
  },
  Ambush: {
    units: 6,
    digest: "cd4bdb60b9cf747575e6d9350fded72a19040df64a8d14300430b5862c810786",
    phases: ["Deployment", "Lure the column", "Flanks reveal", "Seal and strike"],
    arrows: 17,
    maneuvers: 3,
  },
  "Fire Attack": {
    units: 5,
    digest: "73408ae0840fc18e654c4b5a731d3d32d0a0879abc32ea18489d6c1d6a7bee59",
    phases: ["Deployment", "Fire assault", "Follow up", "Exploit the disorder"],
    arrows: 15,
    maneuvers: 1,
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
        expect(scenario.units).toHaveLength(expected.units);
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
  it("uses one anvil and one hammer for the single envelopment", () => {
    const scenario = makeHammerAnvil();
    expect(scenario.units).toHaveLength(3);
    expect(posAtPhase(scenario, "cl", 3)).toEqual({ x: 100, y: 80 });
    expect(posAtPhase(scenario, "cl", 4)).toEqual({ x: 510, y: 260 });
    expect(posAtPhase(scenario, "bi", 4)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "ri", 4)).toEqual({ x: 580, y: 300 });
  });

  it("yields the center while the wings and single cavalry close the pincer", () => {
    const scenario = makeDoubleEnvelopment();
    expect(posAtPhase(scenario, "c", 4)).toEqual({ x: 510, y: 480 });
    expect(posAtPhase(scenario, "lc", 3)).toEqual({ x: 500, y: 70 });
    expect(posAtPhase(scenario, "lc", 4)).toEqual({ x: 510, y: 320 });
    expect(posAtPhase(scenario, "lw", 4)).toEqual({ x: 334, y: 320 });
    expect(posAtPhase(scenario, "rw", 4)).toEqual({ x: 686, y: 320 });
  });

  it("passes the reserve through the line before its countercharge", () => {
    const scenario = makeReserveCountercharge();
    expect(posAtPhase(scenario, "reserve", 1)).toEqual({ x: 510, y: 430 });
    expect(posAtPhase(scenario, "reserve", 2)).toEqual({ x: 610, y: 340 });
    expect(posAtPhase(scenario, "reserve", 3)).toEqual({ x: 670, y: 310 });
    expect(posAtPhase(scenario, "own-inf", 3)).toEqual({ x: 440, y: 280 });
  });

  it("turns the convex center into a closing concave bow", () => {
    const scenario = makeCrescentWing();
    expect(posAtPhase(scenario, "center", 0)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "center", 2)).toEqual({ x: 510, y: 390 });
    expect(posAtPhase(scenario, "center", 3)).toEqual({ x: 510, y: 400 });
    expect(posAtPhase(scenario, "left", 3)).toEqual({ x: 334, y: 320 });
    expect(posAtPhase(scenario, "right", 3)).toEqual({ x: 686, y: 320 });
  });

  it("shows two feigned flights and two turns against the pursuit", () => {
    const scenario = makeFeignedRetreat();
    expect(posAtPhase(scenario, "center", 1)).toEqual({ x: 510, y: 390 });
    expect(posAtPhase(scenario, "center", 2)).toEqual({ x: 510, y: 350 });
    expect(posAtPhase(scenario, "center", 3)).toEqual({ x: 510, y: 410 });
    expect(posAtPhase(scenario, "center", 4)).toEqual({ x: 510, y: 370 });
    expect(posAtPhase(scenario, "cavalry", 4)).toEqual({ x: 580, y: 445 });
  });

  it("holds the refused flank while the weighted wing rolls up the line", () => {
    const scenario = makeObliqueOrder();
    for (let phase = 0; phase < scenario.phases.length; phase++) {
      expect(posAtPhase(scenario, "refused", phase)).toEqual({ x: 330, y: 330 });
    }
    expect(posAtPhase(scenario, "lead", 3)).toEqual({ x: 720, y: 250 });
    expect(posAtPhase(scenario, "enemy-right", 3)).toEqual({ x: 650, y: 280 });
  });

  it("closes both concealed flanks and seals the column rear in Ambush", () => {
    const scenario = makeAmbush();
    expect(posAtPhase(scenario, "hidden-left", 2)).toEqual({ x: 260, y: 350 });
    expect(posAtPhase(scenario, "hidden-right", 2)).toEqual({ x: 760, y: 350 });
    expect(posAtPhase(scenario, "hidden-left", 3)).toEqual({ x: 444, y: 360 });
    expect(posAtPhase(scenario, "hidden-right", 3)).toEqual({ x: 576, y: 360 });
    expect(posAtPhase(scenario, "blocker", 3)).toEqual({ x: 446, y: 240 });
  });

  it("follows the fire assault immediately into the disordered line", () => {
    const scenario = makeFireAttack();
    expect(posAtPhase(scenario, "enemy-left", 0)).toEqual({ x: 450, y: 170 });
    expect(posAtPhase(scenario, "enemy-left", 1)).toEqual({ x: 450, y: 220 });
    expect(posAtPhase(scenario, "enemy-left", 3)).toEqual({ x: 430, y: 320 });
    expect(posAtPhase(scenario, "main-center", 1)).toEqual({ x: 510, y: 390 });
    expect(posAtPhase(scenario, "main-center", 2)).toEqual({ x: 510, y: 330 });
    expect(posAtPhase(scenario, "main-center", 3)).toEqual({ x: 510, y: 300 });
    expect(posAtPhase(scenario, "exploit", 3)).toEqual({ x: 570, y: 340 });
  });
});
