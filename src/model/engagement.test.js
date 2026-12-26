import { describe, expect, it } from "vitest";
import { DOCTRINES } from "../doctrines/registry.js";
import { drawScene, drawEngagementMarker } from "../draw.js";
import { COL, unitPos } from "./scenario.js";
import { unitTypeFor } from "./genericCards.js";
import { engagedPairs, ENGAGED_GAP, ENGAGED_DISC_RADIUS, ENGAGED_SWORD_HALF } from "./engagement.js";
import { makeHammerAnvilMinimal } from "./deepScenarios.js";

function recordingContext() {
  const log = [];
  const target = {};
  const ctx = new Proxy(target, {
    get: function (object, key) {
      if (key === "measureText") {
        return function (text) {
          const match = String(object.font || "").match(/([\d.]+)px/);
          const size = match ? Number(match[1]) : 9;
          return { width: String(text).length * size * 0.6 };
        };
      }
      if (!(key in object)) {
        object[key] = function (...args) {
          log.push([key, ...args]);
        };
      }
      return object[key];
    },
    set: function (object, key, value) {
      log.push(["set", key, value]);
      object[key] = value;
      return true;
    },
  });
  return { ctx, log };
}

function probeScenario(gap) {
  return {
    title: "Marker probe",
    units: [
      { id: "o1", name: "Own", type: "infantry", side: "own" },
      { id: "e1", name: "Enemy", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: { o1: { x: 510, y: 400 }, e1: { x: 510, y: 400 - 28 - gap } },
        arrows: [],
      },
      {
        name: "Probe",
        units: { o1: { x: 590, y: 400 } },
        arrows: [
          { id: "probe-1-o1", x1: 510, y1: 400, x2: 590, y2: 400, style: "charge", bend: 0, label: "1", fromUnit: null, toUnit: null },
        ],
      },
    ],
  };
}

function markerArcs(log) {
  return log.filter(function (entry) {
    return entry[0] === "arc" && entry[3] === ENGAGED_DISC_RADIUS;
  });
}

function nameplateRect(unit, p) {
  const t = unitTypeFor(unit.type);
  const x0 = p.x - t.w / 2;
  const y0 = p.y - t.h / 2;
  const plateHeight = Math.min(12, t.h - 4);
  const plateY = y0 + t.h - plateHeight - 2;
  return { x0: x0 + 2, y0: plateY, x1: x0 + 2 + (t.w - 4), y1: plateY + plateHeight };
}

function discHitsRect(cx, cy, r, rect) {
  const px = Math.max(rect.x0, Math.min(cx, rect.x1));
  const py = Math.max(rect.y0, Math.min(cy, rect.y1));
  const dx = cx - px;
  const dy = cy - py;
  return dx * dx + dy * dy < r * r - 1e-9;
}

function surfaceGap(scenario, aId, bId, f) {
  const a = scenario.units.find(function (unit) { return unit.id === aId; });
  const b = scenario.units.find(function (unit) { return unit.id === bId; });
  const pa = unitPos(scenario, aId, f);
  const pb = unitPos(scenario, bId, f);
  const ta = unitTypeFor(a.type);
  const tb = unitTypeFor(b.type);
  const xGap = Math.max(0, Math.abs(pa.x - pb.x) - (ta.w + tb.w) / 2);
  const yGap = Math.max(0, Math.abs(pa.y - pb.y) - (ta.h + tb.h) / 2);
  return Math.hypot(xGap, yGap);
}

const FINAL_PAIRS = {
  "hammer-anvil-minimal": ["hammer/foe"],
  "hammer-anvil-anchor": ["alex/pi8", "comp/pi7"],
  "double-envelopment-minimal": ["wl/e", "wr/e"],
  "double-envelopment-anchor": ["c2/r2", "c3/r3", "c4/r4", "af1/r6", "af2/r10", "h1/r7", "h2/r10", "n1/rc3", "n1/rc4"],
  "reserve-countercharge-minimal": ["d/e"],
  "reserve-countercharge-anchor": ["l1/a1", "l2/a2", "l3/a3", "l4/a4", "l5/a5", "l7/a7", "rw1/wh4", "rw2/wh3", "d1/a8", "d2/a7"],
  "crescent-wing-minimal": ["c1/e", "c3/e", "c5/e"],
  "crescent-wing-anchor": ["b2/m1", "b3/m2", "b3/m3", "b4/m4", "af1/m1", "af2/m4", "w1/e2", "w2/e1", "w3/e3", "w4/e4"],
  "feigned-retreat-minimal": ["w/e1", "c/e2", "r/e3"],
  "feigned-retreat-anchor": ["n1/f2", "n2/f3", "n5/f4", "n6/f5", "k2/h4", "k3/h5", "k4/h3"],
  "oblique-order-minimal": ["e1/L1", "e2/L2", "e3/L3"],
  "oblique-order-anchor": ["fi1/a9", "fi2/a10", "o1/a1", "o2/a2", "z1/a1", "z2/a4"],
  "ambush-minimal": ["h1/col1", "h2/col2"],
  "ambush-anchor": ["c1/rm1", "c2/rm2", "c3/rm3", "s1/rm4", "s2/rm5", "k3/rm1"],
  "fire-attack-minimal": ["h1/f3", "h2/f4", "m1/f3", "m2/f2"],
  "fire-attack-anchor": ["h1/f8", "h2/f4", "m1/f5", "m2/f6", "m3/f7", "m4/f8"],
};

function expectMarkerContract(scenario, expectedPairs, label) {
  const finalFrame = scenario.phases.length - 1;
  const finalPairs = engagedPairs(scenario, finalFrame);
  const keys = finalPairs.map(function (pair) { return pair.own + "/" + pair.enemy; });
  expect(new Set(keys).size).toBe(keys.length);
  expect([...keys].sort()).toEqual([...expectedPairs].sort());
  for (let f = 0; f <= finalFrame + 1e-9; f += 0.02) {
    const pairs = engagedPairs(scenario, f);
    const seen = new Set();
    for (const pair of pairs) {
      const key = pair.own + "/" + pair.enemy;
      expect(seen.has(key), key + " marked twice at frame " + f.toFixed(2)).toBe(false);
      seen.add(key);
      expect(surfaceGap(scenario, pair.own, pair.enemy, f)).toBeLessThanOrEqual(ENGAGED_GAP + 1e-9);
      for (const id of [pair.own, pair.enemy]) {
        const unit = scenario.units.find(function (entry) { return entry.id === id; });
        const rect = nameplateRect(unit, unitPos(scenario, id, f));
        expect(
          discHitsRect(pair.x, pair.y, ENGAGED_DISC_RADIUS, rect),
          key + " glyph clips the " + id + " nameplate at frame " + f.toFixed(2)
        ).toBe(false);
      }
    }
  }
}

describe("crossed swords engagement marker", () => {
  it("pins the single shared threshold and marker dimensions", () => {
    expect(ENGAGED_GAP).toBe(13);
    expect(ENGAGED_DISC_RADIUS).toBe(6);
    expect(ENGAGED_SWORD_HALF).toBe(3.5);
  });

  it("shows a glyph at the threshold and none above it", () => {
    expect(engagedPairs(probeScenario(13), 0)).toHaveLength(1);
    expect(engagedPairs(probeScenario(14), 0)).toHaveLength(0);
    const atThreshold = recordingContext();
    drawScene(atThreshold.ctx, probeScenario(13), 0, { editor: false, gameId: "custom-battle", mapId: "parchment" });
    expect(markerArcs(atThreshold.log)).toHaveLength(1);
    const aboveThreshold = recordingContext();
    drawScene(aboveThreshold.ctx, probeScenario(14), 0, { editor: false, gameId: "custom-battle", mapId: "parchment" });
    expect(markerArcs(aboveThreshold.log)).toHaveLength(0);
  });

  it("places the glyph at the corridor midpoint between the facing edges", () => {
    const frontal = engagedPairs(probeScenario(8), 0);
    expect(frontal).toHaveLength(1);
    expect(frontal[0].own).toBe("o1");
    expect(frontal[0].enemy).toBe("e1");
    expect(frontal[0].x).toBeCloseTo(510, 10);
    expect(frontal[0].y).toBeCloseTo(400 - 14 - 4, 10);
    const flankScenario = probeScenario(8);
    flankScenario.phases[0].units.e1 = { x: 510 + 64 + 12, y: 400 };
    const flank = engagedPairs(flankScenario, 0);
    expect(flank).toHaveLength(1);
    expect(flank[0].x).toBeCloseTo(510 + 32 + 6, 10);
    expect(flank[0].y).toBeCloseTo(400, 10);
  });

  it("never marks same-side pairs", () => {
    const scenario = probeScenario(8);
    scenario.units[1].side = "own";
    expect(engagedPairs(scenario, 0)).toHaveLength(0);
  });

  it("draws the disc and the crossed swords with the pinned values", () => {
    const { ctx, log } = recordingContext();
    drawEngagementMarker(ctx, 300, 200);
    expect(log).toContainEqual(["arc", 300, 200, ENGAGED_DISC_RADIUS, 0, Math.PI * 2]);
    expect(log).toContainEqual(["set", "fillStyle", COL.white]);
    expect(log).toContainEqual(["set", "strokeStyle", COL.ink]);
    expect(log).toContainEqual(["set", "lineWidth", 0.75]);
    expect(log).toContainEqual(["set", "lineWidth", 1.5]);
    expect(log).toContainEqual(["set", "lineCap", "round"]);
    const h = ENGAGED_SWORD_HALF / Math.SQRT2;
    expect(log).toContainEqual(["moveTo", 300 - h, 200 - h]);
    expect(log).toContainEqual(["lineTo", 300 + h, 200 + h]);
    expect(log).toContainEqual(["moveTo", 300 - h, 200 + h]);
    expect(log).toContainEqual(["lineTo", 300 + h, 200 - h]);
  });

  it("draws markers above the blocks and below the arrows in the scene", () => {
    const scenario = probeScenario(8);
    const { ctx, log } = recordingContext();
    drawScene(ctx, scenario, 0.5, { editor: false, gameId: "custom-battle", mapId: "parchment" });
    const arcs = markerArcs(log);
    expect(arcs).toHaveLength(1);
    const pairs = engagedPairs(scenario, 0.5);
    expect(pairs).toHaveLength(1);
    expect(arcs[0][1]).toBeCloseTo(pairs[0].x, 10);
    expect(arcs[0][2]).toBeCloseTo(pairs[0].y, 10);
    const arcIndex = log.indexOf(arcs[0]);
    const blockFills = log
      .map(function (entry, index) { return { entry: entry, index: index }; })
      .filter(function (wrap) {
        return wrap.entry[0] === "fillRect" && wrap.entry[3] === 64 && wrap.entry[4] === 28;
      })
      .map(function (wrap) { return wrap.index; });
    expect(blockFills.length).toBeGreaterThanOrEqual(2);
    expect(Math.max.apply(null, blockFills)).toBeLessThan(arcIndex);
    const strokes = log
      .map(function (entry, index) { return { entry: entry, index: index }; })
      .filter(function (wrap) { return wrap.entry[0] === "stroke"; })
      .map(function (wrap) { return wrap.index; });
    expect(Math.max.apply(null, strokes)).toBeGreaterThan(arcIndex);
  });

  for (const version of DOCTRINES.flatMap(function (entry) { return entry.versions; })) {
    it("marks exactly the contracted pairs and clears every nameplate for " + version.id, () => {
      expectMarkerContract(version.make(), FINAL_PAIRS[version.id], version.id);
    });
  }
});
