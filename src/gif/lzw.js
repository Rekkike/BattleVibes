// LZW compression and decompression for GIF image data.
// Conventions (spec-exact):
//  ENCODER: emit code at current width; then if nextFree > 2^w - 1: w++
//           (the bump applies from the NEXT emission); assignment after emit.
//           When the table is full (4096 entries), emit a clear code and reset.
//  DECODER: first code after clear outputs only; each later code pushes one
//           entry; KwKwK case when the code equals the next free code; bump
//           when the ADDED code makes nextFree reach 2^w.
// Both sides are offset by exactly one dictionary entry at all times, which
// keeps their width switches synchronized on the same stream position.

export function lzwEncode(minCodeSize, pixels) {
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
    // spec: a width bump applies from the NEXT emission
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

export function lzwDecode(minCodeSize, data) {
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
    if (code === clearCode) {
      reset();
      continue;
    }
    if (code === eoiCode) break;
    if (code > nextFree) {
      throw new Error("LZW decode error: code " + code + " > nextFree " + nextFree);
    }
    let entry;
    if (code === nextFree) {
      // KwKwK case: the code equals the next free dictionary slot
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

// Flatten sub-block framed LZW data (as returned by lzwEncode) into raw bytes.
export function flattenSubBlocks(sub) {
  const flat = [];
  for (let i = 0; i < sub.length; ) {
    const n = sub[i];
    if (n === 0) break;
    for (let j = 1; j <= n; j++) flat.push(sub[i + j]);
    i += n + 1;
  }
  return flat;
}
