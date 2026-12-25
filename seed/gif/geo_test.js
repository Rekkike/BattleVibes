// Geometric layout checks for the app presets:
// - unit AABBs never overlap (at keyframes and interpolated samples)
// - all unit positions keep blocks and labels inside the canvas
// - arrow endpoints inside bounds
// - hammer & anvil: cavalry ends up BEHIND the enemy infantry and charges
//   into its rear edge, per the user's correction.
const { execFileSync } = require("child_process");
const fs = require("fs");

const src = fs.readFileSync("/home/user/canvases/tactic-animator/CANVAS.md", "utf8");
const body = src.split("---\n").slice(2).join("---\n");
const start = body.indexOf('  return (\n    <div className="min-h-screen');
let js = body.slice(0, start);
js = js.replace('import React, { useState, useRef, useEffect } from "react";', "module.exports = {};");
js = js.replace("export default function App", "function App");
js += "\n  return null;\n}\nmodule.exports = { W, H, UNIT_TYPES, unitPos, posAtPhase, makeHammerAnvil, makeDoubleEnvelopment, makeBlank };\n";
fs.writeFileSync(__dirname + "/app_geo.js", js);
execFileSync(process.execPath, ["--check", __dirname + "/app_geo.js"], { stdio: "pipe" });
const M = require("./app_geo.js");

let pass = 0, fail = 0;
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log("PASS " + name + (detail ? "  (" + detail + ")" : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? "  (" + detail + ")" : "")); }
};

for (const [label, make] of [["hammer", M.makeHammerAnvil], ["double", M.makeDoubleEnvelopment], ["blank", M.makeBlank]]) {
  const sc = make();
  const n = sc.phases.length;
  const samples = [];
  for (let f = 0; f <= n - 1; f += (n - 1) / 44 || 1) samples.push(f);
  samples.push(n - 1);

  let overlap = "";
  let bounds = "";
  const units = sc.units;
  for (const f of samples) {
    const boxes = units.map(u => {
      const t = M.UNIT_TYPES[u.type];
      const p = M.unitPos(sc, u.id, f);
      return { u, x0: p.x - t.w / 2, x1: p.x + t.w / 2, y0: p.y - t.h / 2, y1: p.y + t.h / 2, name: u.name };
    });
    for (let i = 0; i < boxes.length; i++) {
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i], b = boxes[j];
        // allow 1px adjacency, flag real overlaps
        if (a.x0 < b.x1 - 1 && b.x0 < a.x1 - 1 && a.y0 < b.y1 - 1 && b.y0 < a.y1 - 1) {
          overlap = a.name + " vs " + b.name + " at f=" + f.toFixed(2);
        }
      }
    }
    for (const bx of boxes) {
      if (bx.x0 < 0 || bx.x1 > M.W || bx.y0 < 0 || bx.y1 + 12 > M.H) {
        bounds = bx.name + " at f=" + f.toFixed(2) + " box=" + [bx.x0, bx.y0, bx.x1, bx.y1].map(v => Math.round(v)).join(",");
      }
    }
  }
  check(label + ": no unit overlaps across animation", !overlap, overlap);
  check(label + ": all units inside canvas (incl. label)", !bounds, bounds);

  let arrowBounds = "";
  for (const p of sc.phases) {
    for (const a of p.arrows) {
      for (const [x, y] of [[a.x1, a.y1], [a.x2, a.y2]]) {
        if (x < -20 || x > M.W + 20 || y < -20 || y > M.H + 20) arrowBounds = a.id;
      }
    }
  }
  check(label + ": arrow endpoints near canvas", !arrowBounds, arrowBounds);
}

// Hammer & anvil correctness per the user's correction:
// cavalry must maneuver BEHIND enemy infantry, then charge into its rear.
const sc = M.makeHammerAnvil();
const cl = sc.units.find(u => u.id === "cl");
const cr = sc.units.find(u => u.id === "cr");
const ri = sc.units.find(u => u.id === "ri");
const n = sc.phases.length;
// phase index 2 = "Outflank": cavalry behind the enemy line
const clOut = M.posAtPhase(sc, "cl", 2);
const crOut = M.posAtPhase(sc, "cr", 2);
const riPos = M.posAtPhase(sc, "ri", 2);
check("hammer: cavalry maneuvers BEHIND enemy infantry",
  clOut.y < riPos.y - 40 && crOut.y < riPos.y - 40,
  "cav y=" + clOut.y + "/" + crOut.y + " vs enemy y=" + riPos.y);
// phase 3 = "Rear charge": cavalry contacts the enemy rear edge from behind
const clEnd = M.posAtPhase(sc, "cl", 3);
const crEnd = M.posAtPhase(sc, "cr", 3);
const riT = M.UNIT_TYPES.infantry;
const rearEdge = riPos.y - riT.h / 2; // top edge of the enemy block = its rear
check("hammer: cavalry charges into the enemy rear",
  clEnd.y > clOut.y && crEnd.y > crOut.y && // moved downward toward the rear
  Math.abs(clEnd.y - rearEdge) < 25 && Math.abs(crEnd.y - rearEdge) < 25 &&
  clEnd.x > riPos.x - riT.w && crEnd.x < riPos.x + riT.w,
  "cav end=" + clEnd.x + "," + clEnd.y + " / " + crEnd.x + "," + crEnd.y + " rear edge y=" + rearEdge);
// charge arrows come from behind (arrow y1 < enemy rear, pointing down into it)
const a5 = sc.phases[3].arrows.find(a => a.id === "a5");
const a6 = sc.phases[3].arrows.find(a => a.id === "a6");
check("hammer: charge arrows start behind and point into the rear",
  a5.y1 < rearEdge && a6.y1 < rearEdge && a5.y2 > a5.y1 && a6.y2 > a6.y1,
  "a5 " + a5.x1 + "," + a5.y1 + "->" + a5.x2 + "," + a5.y2 + " rear y=" + rearEdge);

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
