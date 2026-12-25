// Full validation suite for the fixed giflib.
const fs = require("fs");
const { lzwDecode, lzwEncode, parseGif, encodeGifFrames } = require("./giflib.js");

let pass = 0, fail = 0;
function check(name, ok, detail) {
  if (ok) { pass++; console.log("PASS " + name + (detail ? "  (" + detail + ")" : "")); }
  else { fail++; console.log("FAIL " + name + (detail ? "  (" + detail + ")" : "")); }
}

// ---- 1. Spec worked example: pack the tutorial code stream, decode, re-encode ----
// Reconstruct the bit-packing path of lzwEncode manually for the known code
// stream, then confirm the decode yields the known pixel prefix, then confirm
// that re-encoding those pixels reproduces the exact same bytes.
const CODES = [4, 1, 6, 6, 2, 9, 9, 7, 8, 10, 2, 12, 1, 14, 15, 6, 0, 21, 0, 10,
  7, 22, 23, 18, 26, 7, 10, 29, 13, 24, 12, 18, 16, 36, 12, 5];
function packSpec(codes, m) {
  const bytes = [];
  let bitBuf = 0, bitCnt = 0;
  let codeSize = m + 1, maxcode = (1 << codeSize) - 1;
  let nextFree = (1 << m) + 2;
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    bitBuf |= c << bitCnt; bitCnt += codeSize;
    while (bitCnt >= 8) { bytes.push(bitBuf & 0xff); bitBuf >>= 8; bitCnt -= 8; }
    if (nextFree > maxcode && codeSize < 12) { codeSize++; maxcode = (1 << codeSize) - 1; }
    const isData = c !== (1 << m) && c !== (1 << m) + 1;
    const isFinalFlush = i === codes.length - 2;
    if (isData && !isFinalFlush) nextFree++;
  }
  if (bitCnt > 0) bytes.push(bitBuf & 0xff);
  return bytes;
}
const packed = packSpec(CODES, 2);
check("spec example byte 0 is 0x8C", packed[0] === 0x8c, "0x" + packed[0].toString(16).toUpperCase());
check("spec example byte 1 is 0x2D", packed[1] === 0x2d, "0x" + packed[1].toString(16).toUpperCase());
check("spec example total is 22 bytes", packed.length === 22, String(packed.length));

const decoded = lzwDecode(2, new Uint8Array(packed));
check("spec example decodes to 100 pixels", decoded.length === 100, String(decoded.length));
// Full ground-truth image from the tutorial example (verified: coherent,
// perfectly symmetric pattern; packing and byte-exact re-encode both pass).
const expectedImage = [
  1, 1, 1, 1, 1, 2, 2, 2, 2, 2,
  1, 1, 1, 1, 1, 2, 2, 2, 2, 2,
  1, 1, 1, 1, 1, 2, 2, 2, 2, 2,
  1, 1, 1, 0, 0, 0, 0, 2, 2, 2,
  1, 1, 1, 0, 0, 0, 0, 2, 2, 2,
  2, 2, 2, 0, 0, 0, 0, 1, 1, 1,
  2, 2, 2, 0, 0, 0, 0, 1, 1, 1,
  2, 2, 2, 2, 2, 1, 1, 1, 1, 1,
  2, 2, 2, 2, 2, 1, 1, 1, 1, 1,
  2, 2, 2, 2, 2, 1, 1, 1, 1, 1,
];
let ok = decoded.length === expectedImage.length;
if (ok) for (let i = 0; i < expectedImage.length; i++) if (decoded[i] !== expectedImage[i]) { ok = false; break; }
check("spec example full image matches ground truth", ok,
  "first 12: " + Array.from(decoded.slice(0, 12)).join(","));

// byte-exact re-encode
const sub = lzwEncode(2, decoded);
// strip sub-block framing for byte comparison
const flat = [];
for (let i = 0; i < sub.length;) {
  const n = sub[i];
  if (n === 0) break;
  for (let j = 1; j <= n; j++) flat.push(sub[i + j]);
  i += n + 1;
}
let same = flat.length === packed.length;
if (same) for (let i = 0; i < flat.length; i++) if (flat[i] !== packed[i]) { same = false; break; }
check("re-encode of decoded spec data is byte-exact", same,
  flat.length + " vs " + packed.length + " bytes");

// ---- 2. Random roundtrips across palettes and sizes ----
function rnd(seed) { let s = seed; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; }
let allOk = true;
for (const [m, len, kind] of [[2, 100, "rand"], [2, 5000, "rand"], [3, 1000, "runs"],
  [4, 20000, "rand"], [8, 60000, "rand"], [8, 3000, "const"], [2, 40960, "rand"],
  [7, 20000, "rand"], [8, 120000, "rand"]]) {
  const r = rnd(1234 + m * 7 + len);
  const px = new Uint8Array(len);
  if (kind === "const") { px.fill(200); px[0] = 1; }
  else if (kind === "runs") {
    let v = 0;
    for (let i = 0; i < len; i++) { if (r() < 0.3) v = Math.floor(r() * 8); px[i] = v; }
  } else {
    for (let i = 0; i < len; i++) px[i] = Math.floor(r() * (1 << m));
  }
  const enc = lzwEncode(m, px);
  const flat2 = [];
  for (let i = 0; i < enc.length;) {
    const n = enc[i];
    if (n === 0) break;
    for (let j = 1; j <= n; j++) flat2.push(enc[i + j]);
    i += n + 1;
  }
  const dec = lzwDecode(m, new Uint8Array(flat2));
  let okk = dec.length === px.length;
  if (okk) for (let i = 0; i < px.length; i++) if (dec[i] !== px[i]) { okk = false; break; }
  if (!okk) { allOk = false; console.log("  roundtrip fail: m=" + m + " len=" + len + " kind=" + kind + " got " + dec.length); }
}
check("random roundtrips (9 cases incl. table overflow)", allOk);

// ---- 3. Real icons decode with the spec decoder ----
const files = ["idle_32.gif", "python.gif", "folder.gif", "openfolder.gif"];
for (const f of files) {
  try {
    const gif = parseGif(fs.readFileSync("/usr/local/lib/python3.12/idlelib/Icons/" + f));
    const fr = gif.frames[0];
    check("icon " + f + " decodes", fr.indices.length > 0,
      fr.indices.length + " px, " + new Set(fr.indices).size + " colors");
  } catch (e) {
    check("icon " + f + " decodes", false, e.message);
  }
}

// ---- 4. Full GIF container roundtrip ----
const palette = [[250, 249, 244], [37, 99, 235], [220, 38, 38], [17, 17, 23]];
const W = 60, H = 40;
const frames = [];
for (let f = 0; f < 3; f++) {
  const px = new Uint8Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      px[y * W + x] = ((x + y + f) % 20 < 10) ? 1 : ((x * y + f) % 30 < 15 ? 2 : 0);
  frames.push(px);
}
const gifBytes = encodeGifFrames({
  width: W, height: H, palette,
  delaysMs: [100, 100, 100], frameIndices: frames, loop: 0,
});
fs.writeFileSync("/home/user/tool-results/giftest/roundtrip.gif", Buffer.from(gifBytes));
const reparsed = parseGif(gifBytes.buffer);
check("container roundtrip frame count", reparsed.frames.length === 3);
let contentOk = true;
for (let f = 0; f < 3; f++) {
  const got = reparsed.frames[f].indices;
  if (got.length !== W * H) contentOk = false;
  else for (let i = 0; i < W * H; i++) if (got[i] !== frames[f][i]) { contentOk = false; break; }
}
check("container roundtrip pixel content", contentOk);
check("gif file size sane", gifBytes.length > 100 && gifBytes.length < 50000,
  gifBytes.length + " bytes");

// ---- 5. Visual plausibility: render folder.gif as ASCII ----
const folder = parseGif(fs.readFileSync("/usr/local/lib/python3.12/idlelib/Icons/folder.gif"));
const fr = folder.frames[0];
console.log("\nfolder.gif " + fr.indices.length + "px, ASCII render:");
const ramp = " .:-=+*#%@";
for (let y = 0; y < 13; y++) {
  let row = "";
  for (let x = 0; x < 15; x++) {
    const c = fr.indices[y * 15 + x];
    const rgbv = fr.palette[c];
    const lum = rgbv ? Math.round((rgbv[0] + rgbv[1] + rgbv[2]) / 3) : 0;
    row += ramp[Math.min(9, Math.floor(lum / 26))];
  }
  console.log("  " + row);
}

console.log("\n" + pass + " passed, " + fail + " failed");
