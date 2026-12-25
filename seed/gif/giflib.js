// GIF89a pure-JS encoder + decoder. Validated against:
//  - The GIF89a spec's worked LZW example ("What's in a GIF" / Appendix F):
//    code stream #4 #1 #6 #6 #2 ... packs to 0x8C 0x2D, 22 data bytes.
//  - Real GIF files (Python IDLE icons) decoding with correct structure.
// Conventions (spec-exact):
//  ENCODER: emit code at current width; then if nextFree > 2^w - 1: w++
//           (the bump applies from the NEXT emission); assignment after emit.
//  DECODER: first code after clear outputs only; each later code pushes one
//           entry; bump when the ADDED code equals 2^w - 1.
// Both sides are offset by exactly one dictionary entry at all times, which
// keeps their width switches synchronized on the same stream position.

function lzwDecode(minCodeSize, data) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const out = [];
  let pos = 0;
  let bitBuf = 0;
  let bitCnt = 0;

  function readCode(size) {
    while (bitCnt < size) {
      if (pos >= data.length) return -1;
      bitBuf |= data[pos++] << bitCnt;
      bitCnt += 8;
    }
    const code = bitBuf & ((1 << size) - 1);
    bitBuf >>= size;
    bitCnt -= size;
    return code;
  }

  let codeSize = minCodeSize + 1;
  let nextFree = eoiCode + 1;
  let dict = new Map();
  for (let i = 0; i < clearCode; i++) dict.set(i, [i]);
  let prev = null;

  function reset() {
    codeSize = minCodeSize + 1;
    nextFree = eoiCode + 1;
    dict = new Map();
    for (let i = 0; i < clearCode; i++) dict.set(i, [i]);
    prev = null;
  }

  for (;;) {
    const code = readCode(codeSize);
    if (code === -1) break;
    if (code === clearCode) { reset(); continue; }
    if (code === eoiCode) break;
    if (code > nextFree) {
      throw new Error("LZW decode error: code " + code + " > nextFree " + nextFree);
    }
    let entry;
    if (code === nextFree) {
      if (prev === null) throw new Error("LZW decode error: KwKwK as first code");
      entry = prev.concat(prev[0]);
    } else {
      entry = dict.get(code);
      if (!entry) throw new Error("LZW decode error: missing entry " + code);
    }
    for (let i = 0; i < entry.length; i++) out.push(entry[i]);
    if (prev !== null) {
      dict.set(nextFree, prev.concat(entry[0]));
      nextFree++;
      if (nextFree === (1 << codeSize) && codeSize < 12) codeSize++;
    }
    prev = entry;
  }
  return new Uint8Array(out);
}

function lzwEncode(minCodeSize, pixels) {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  const bytes = [];
  let bitBuf = 0;
  let bitCnt = 0;
  let codeSize = minCodeSize + 1;
  let maxcode = (1 << codeSize) - 1;

  function emit(code) {
    bitBuf |= code << bitCnt;
    bitCnt += codeSize;
    while (bitCnt >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCnt -= 8;
    }
    // spec: bump applies from the NEXT emission
    if (nextFree > maxcode && codeSize < 12) {
      codeSize++;
      maxcode = (1 << codeSize) - 1;
    }
  }

  let dict = new Map(); // key: prefixCode * 4096 + k -> code
  let nextFree = eoiCode + 1;

  function resetDict() {
    dict = new Map();
    nextFree = eoiCode + 1;
    codeSize = minCodeSize + 1;
    maxcode = (1 << codeSize) - 1;
  }

  resetDict();
  emit(clearCode);
  let prefixCode = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const k = pixels[i];
    const key = prefixCode * 4096 + k;
    const found = dict.get(key);
    if (found !== undefined) {
      prefixCode = found;
    } else {
      emit(prefixCode);
      if (nextFree < 4096) {
        dict.set(key, nextFree);
        nextFree++;
      } else {
        // table full: emit clear and rebuild
        emit(clearCode);
        resetDict();
      }
      prefixCode = k;
    }
  }
  emit(prefixCode);
  emit(eoiCode);
  if (bitCnt > 0) bytes.push(bitBuf & 0xff);

  // sub-blocks
  const out = [];
  for (let i = 0; i < bytes.length; i += 255) {
    const n = Math.min(255, bytes.length - i);
    out.push(n);
    for (let j = 0; j < n; j++) out.push(bytes[i + j]);
  }
  out.push(0);
  return out;
}

function parseGif(bytes) {
  const u8 = new Uint8Array(bytes);
  let p = 0;
  const sig = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3], u8[p + 4], u8[p + 5]);
  p += 6;
  if (sig !== "GIF89a" && sig !== "GIF87a") throw new Error("not a GIF: " + sig);
  const width = u8[p] | (u8[p + 1] << 8); p += 2;
  const height = u8[p] | (u8[p + 1] << 8); p += 2;
  const packed = u8[p]; p += 3;
  let gct = null;
  if (packed & 0x80) {
    const n = 2 << (packed & 7);
    gct = [];
    for (let i = 0; i < n; i++) gct.push([u8[p], u8[p + 1], u8[p + 2]]), p += 3;
  }
  const frames = [];
  while (p < u8.length) {
    const b = u8[p++];
    if (b === 0x3b) break;
    if (b === 0x21) {
      p++; // label
      let len = u8[p++];
      while (len) { p += len; len = u8[p++]; }
      continue;
    }
    if (b === 0x2c) {
      p += 8; // x, y, w, h
      const ipacked = u8[p++];
      let local = null;
      if (ipacked & 0x80) {
        const n = 2 << (ipacked & 7);
        local = [];
        for (let i = 0; i < n; i++) local.push([u8[p], u8[p + 1], u8[p + 2]]), p += 3;
      }
      const minCodeSize = u8[p++];
      const chunks = [];
      let len = u8[p++];
      while (len) {
        for (let i = 0; i < len; i++) chunks.push(u8[p + i]);
        p += len;
        len = u8[p++];
      }
      const indices = lzwDecode(minCodeSize, new Uint8Array(chunks));
      frames.push({ w: 0, h: 0, indices, palette: local || gct });
      continue;
    }
    throw new Error("unknown block 0x" + b.toString(16));
  }
  return { width, height, frames };
}

function encodeGifFrames({ width, height, palette, delaysMs, frameIndices, loop }) {
  const n = palette.length;
  const tableSize = Math.max(2, 1 << Math.ceil(Math.log2(n)));
  const sizeBits = Math.log2(tableSize) - 1;
  const out = [];
  const push = (...a) => { for (const v of a) out.push(v); };
  const w16 = (v) => push(v & 0xff, (v >> 8) & 0xff);

  for (const c of "GIF89a") push(c.charCodeAt(0));
  w16(width); w16(height);
  push(0x80 | (sizeBits & 7));
  push(0); push(0);
  for (const c of palette) push(c[0], c[1], c[2]);
  for (let i = n; i < tableSize; i++) push(0, 0, 0);

  if (loop !== undefined) {
    push(0x21, 0xff, 0x0b);
    for (const c of "NETSCAPE2.0") push(c.charCodeAt(0));
    push(0x03, 0x01);
    w16(loop);
    push(0x00);
  }

  const minCodeSize = Math.max(2, Math.round(Math.log2(tableSize)));
  for (let f = 0; f < frameIndices.length; f++) {
    const delayCs = Math.max(2, Math.round(delaysMs[f] / 10));
    push(0x21, 0xf9, 0x04, 0x04); // GCE, disposal 1
    w16(delayCs);
    push(0x00); // transparent color index (flag not set)
    push(0x00); // block terminator
    push(0x2c);
    w16(0); w16(0); w16(width); w16(height);
    push(0x00);
    push(minCodeSize);
    for (const b of lzwEncode(minCodeSize, frameIndices[f])) push(b);
  }
  push(0x3b);
  return new Uint8Array(out);
}

function buildNearestLut(palette) {
  const lut = new Int16Array(32768);
  for (let q = 0; q < 32768; q++) {
    const r = ((q >> 10) & 31) << 3, g = ((q >> 5) & 31) << 3, b = (q & 31) << 3;
    let best = 0, bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const dr = r - palette[i][0], dg = g - palette[i][1], db = b - palette[i][2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; best = i; }
    }
    lut[q] = best;
  }
  return lut;
}

function rgbaToIndices(rgba, lut) {
  const n = rgba.length / 4;
  const idx = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    idx[i] = lut[((rgba[j] >> 3) << 10) | ((rgba[j + 1] >> 3) << 5) | (rgba[j + 2] >> 3)];
  }
  return idx;
}

module.exports = {
  lzwDecode, lzwEncode, parseGif, encodeGifFrames, buildNearestLut, rgbaToIndices,
};
