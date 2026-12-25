// Validate the React Canvas app's pure-JS portion:
// 1. Replace the import with a React stub and the single JSX return block with null.
// 2. node --check the result (syntax).
// 3. Execute: presets, drawScene with a stub 2D context across the full timeline,
//    buildFrameList, and end-to-end GIF encode -> parse with the VALIDATED reference
//    decoder from giflib.js. Byte-compare the app's encoder vs the reference encoder.
const fs = require("fs");
const path = require("path");

const src = fs.readFileSync("/home/user/canvases/tactic-animator/CANVAS.md", "utf8");
const body = src.split("---\n").slice(2).join("---\n");

const JSX_START = '  return (\n    <div className="min-h-screen';
const idx = body.indexOf(JSX_START);
if (idx === -1) { console.error("FAIL: JSX return block marker not found"); process.exit(1); }

const jsPart = body.slice(0, idx) + "  return null;\n}\n";
fs.writeFileSync(__dirname + "/app_extracted.js", jsPart);

// syntax check via child process
const { execFileSync } = require("child_process");
try {
  execFileSync(process.execPath, ["--check", __dirname + "/app_extracted.js"], { stdio: "pipe" });
  console.log("PASS extracted JS syntax (node --check)");
} catch (e) {
  console.error("FAIL syntax:\n" + e.stderr.toString().slice(0, 3000));
  process.exit(1);
}

// ---- functional execution ----
const ref = require("./giflib.js");

// The module may not export anything (it's an app file). Re-execute the source in a
// sandbox to grab the top-level functions via a injected exports object instead:
const fnSrc = jsPart.replace(
  "import React, { useState, useRef, useEffect } from \"react\";",
  "module.exports = {};"
);
// The file has `export default function App()` -> rewrite to plain function assigned out.
const fnSrc2 = fnSrc.replace("export default function App", "function App");
const wrapped = fnSrc2 + "\nmodule.exports = { W, H, PALETTE, COL, UNIT_TYPES, ARROW_STYLES, lzwEncode, encodeGifFrames, buildNearestLut, rgbaToIndices, easeInOut, mapTtoF, fToT, buildFrameList, posAtPhase, unitPos, arrowGrowth, arrowGeom, drawArrow, drawStar, drawUnit, drawScene, makeHammerAnvil, makeDoubleEnvelopment, makeBlank, App };\n";
fs.writeFileSync(__dirname + "/app_functions.js", wrapped);
try {
  execFileSync(process.execPath, ["--check", __dirname + "/app_functions.js"], { stdio: "pipe" });
  console.log("PASS wrapped module syntax");
} catch (e) {
  console.error("FAIL wrapped syntax:\n" + e.stderr.toString().slice(0, 3000));
  process.exit(1);
}
delete require.cache[require.resolve("./app_functions.js")];
const M = require("./app_functions.js");

let pass = 0, fail = 0;
const check = (name, ok, detail) => {
  if (ok) { pass++; console.log("PASS " + name + (detail ? "  (" + detail + ")" : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? "  (" + detail + ")" : "")); }
};

// stub 2D context
function makeStubCtx() {
  const target = {};
  return new Proxy(target, {
    get(t, k) {
      if (k === "getImageData") return () => ({ data: new Uint8Array(M.W * M.H * 4) });
      if (!(k in t)) t[k] = function () {};
      return t[k];
    },
    set(t, k, v) { t[k] = v; return true; },
  });
}

// 1. Presets are structurally valid
for (const [name, make] of [["hammer", M.makeHammerAnvil], ["double", M.makeDoubleEnvelopment], ["blank", M.makeBlank]]) {
  const sc = make();
  let ok = Array.isArray(sc.units) && sc.units.length > 0 && Array.isArray(sc.phases) && sc.phases.length >= 1;
  const ids = new Set(sc.units.map(u => u.id));
  ok = ok && ids.size === sc.units.length;
  for (const p of sc.phases) {
    ok = ok && typeof p.units === "object" && Array.isArray(p.arrows);
    for (const k of Object.keys(p.units)) ok = ok && ids.has(k);
    for (const a of p.arrows) {
      ok = ok && Number.isFinite(a.x1) && Number.isFinite(a.y1) && Number.isFinite(a.x2) && Number.isFinite(a.y2)
        && Number.isFinite(a.bend) && (a.style in M.ARROW_STYLES);
    }
  }
  // every unit has a position eventually (default fallback exists, but presets should define phase 0)
  for (const u of sc.units) ok = ok && !!sc.phases[0].units[u.id];
  check("preset " + name + " structure", ok);
}

// 2. drawScene runs over the full timeline for every preset without throwing
let drawOk = true, drawErr = "";
for (const make of [M.makeHammerAnvil, M.makeDoubleEnvelopment, M.makeBlank]) {
  const sc = make();
  const ctx = makeStubCtx();
  const framesF = M.buildFrameList(sc.phases.length, 0.8, 1.2, 12);
  try {
    for (const fv of framesF) {
      M.drawScene(ctx, sc, fv, { editor: false });
      M.drawScene(ctx, sc, fv, { editor: true, selectedId: sc.units[0].id, preview: { x1: 10, y1: 10, x2: 60, y2: 60 }, curPhase: 1 });
    }
  } catch (e) { drawOk = false; drawErr = e.message; }
}
check("drawScene full timeline (both modes, all presets)", drawOk, drawErr);

// 3. Timeline mapping consistency: mapTtoF(fToT(f)) ~ f at phase starts
const n = 4;
let mapOk = true;
for (let f = 0; f <= n - 1; f += 0.25) {
  const t = M.fToT(f, n, 0.8, 1.2);
  const back = M.mapTtoF(t, n, 0.8, 1.2);
  if (Math.abs(back - f) > 0.02) { mapOk = false; console.log("  map mismatch f=" + f + " back=" + back); }
}
check("fToT / mapTtoF inverse consistency", mapOk);

// 4. Frame list matches the time model
const framesF = M.buildFrameList(3, 0.8, 1.2, 12);
const expectFrames = 3 * Math.round(0.8 * 12) + 2 * Math.round(1.2 * 12);
check("buildFrameList count", framesF.length === expectFrames, framesF.length + " vs " + expectFrames);
check("buildFrameList starts at 0, ends at last phase",
  framesF[0] === 0 && Math.abs(framesF[framesF.length - 1] - 2) < 1e-9);

// 5. App encoder is byte-identical to the validated reference encoder
const px = new Uint8Array(M.W * M.H);
let seed = 7;
for (let i = 0; i < px.length; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; px[i] = seed % 16; }
const appEnc = M.lzwEncode(4, px);
const refEnc = ref.lzwEncode(4, px);
let same = appEnc.length === refEnc.length;
if (same) for (let i = 0; i < appEnc.length; i++) if (appEnc[i] !== refEnc[i]) { same = false; break; }
check("app lzwEncode byte-identical to validated reference", same, appEnc.length + " vs " + refEnc.length + " bytes");

// 6. End-to-end: encode a 3-frame GIF with the app encoder, parse with reference parser
const idxFrames = [px, px, px];
const gifBytes = M.encodeGifFrames({
  width: M.W, height: M.H, palette: M.PALETTE,
  delaysMs: [83, 83, 83], frameIndices: idxFrames, loop: 0,
});
fs.writeFileSync(__dirname + "/app_test.gif", Buffer.from(gifBytes));
let parseOk = true, parseErr = "";
try {
  const parsed = ref.parseGif(gifBytes.buffer.slice(gifBytes.byteOffset, gifBytes.byteOffset + gifBytes.byteLength));
  parseOk = parsed.frames.length === 3 && parsed.width === M.W && parsed.height === M.H;
  if (parseOk) {
    const fr = parsed.frames[0];
    parseOk = fr.indices.length === M.W * M.H;
    for (let i = 0; i < 100; i++) if (fr.indices[i] !== px[i]) { parseOk = false; break; }
  }
} catch (e) { parseOk = false; parseErr = e.message; }
check("app encodeGifFrames -> reference parseGif roundtrip", parseOk, parseErr);
check("app GIF file size sane", gifBytes.length > 1000 && gifBytes.length < 500000, gifBytes.length + " bytes");

// 7. LUT/quantizer exactness for palette colors
const lut = M.buildNearestLut(M.PALETTE);
let lutOk = true;
for (let i = 0; i < M.PALETTE.length; i++) {
  const [r, g, b] = M.PALETTE[i];
  const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
  if (lut[q] !== i) { lutOk = false; console.log("  LUT maps palette color " + i + " to " + lut[q]); }
}
check("LUT maps every palette color to itself", lutOk);

// 8. App renders (smoke): App function returns something renderable without hooks?
// Cannot run hooks in Node; skip. But check App is a function:
check("App is a function", typeof M.App === "function");

console.log("\n" + pass + " passed, " + fail + " failed");
process.exit(fail ? 1 : 0);
