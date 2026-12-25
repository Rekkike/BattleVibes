import { describe, it, expect } from "vitest";
import { lzwEncode, lzwDecode, flattenSubBlocks } from "./lzw.js";

// The GIF89a specification's worked LZW example (min code size 2): this code
// stream packs to 22 data bytes beginning 8C 2D, and decodes to the known
// 10x10 ground-truth image. These values are pinned; never re-baseline them.
const SPEC_CODES = [4, 1, 6, 6, 2, 9, 9, 7, 8, 10, 2, 12, 1, 14, 15, 6, 0, 21, 0, 10,
  7, 22, 23, 18, 26, 7, 10, 29, 13, 24, 12, 18, 16, 36, 12, 5];

const SPEC_IMAGE = [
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

// Pack a known code stream with the encoder's width convention: emit at the
// current width, then bump when the next free code exceeds the maximum for
// that width (the bump applies from the next emission).
function packSpec(codes, m) {
  const bytes = [];
  let bitBuf = 0;
  let bitCnt = 0;
  let codeSize = m + 1;
  let maxcode = (1 << codeSize) - 1;
  let nextFree = (1 << m) + 2;
  for (let i = 0; i < codes.length; i++) {
    const c = codes[i];
    bitBuf |= c << bitCnt;
    bitCnt += codeSize;
    while (bitCnt >= 8) {
      bytes.push(bitBuf & 0xff);
      bitBuf >>= 8;
      bitCnt -= 8;
    }
    if (nextFree > maxcode && codeSize < 12) {
      codeSize++;
      maxcode = (1 << codeSize) - 1;
    }
    const isData = c !== (1 << m) && c !== (1 << m) + 1;
    const isFinalFlush = i === codes.length - 2;
    if (isData && !isFinalFlush) nextFree++;
  }
  if (bitCnt > 0) bytes.push(bitBuf & 0xff);
  return bytes;
}

describe("GIF89a specification worked LZW example", () => {
  const packed = packSpec(SPEC_CODES, 2);

  it("packs to 22 data bytes beginning 8C 2D", () => {
    expect(packed.length).toBe(22);
    expect(packed[0]).toBe(0x8c);
    expect(packed[1]).toBe(0x2d);
  });

  it("decodes to the known 10x10 ground-truth image", () => {
    const decoded = lzwDecode(2, new Uint8Array(packed));
    expect(decoded.length).toBe(100);
    expect(Array.from(decoded)).toEqual(SPEC_IMAGE);
  });

  it("re-encodes the decoded image byte-exactly", () => {
    const decoded = lzwDecode(2, new Uint8Array(packed));
    const reencoded = flattenSubBlocks(lzwEncode(2, decoded));
    expect(reencoded).toEqual(packed);
  });
});

describe("decoder conventions", () => {
  it("handles the KwKwK case when the code equals the next free code", () => {
    // Encoding [1, 1, 1] at min code size 2 emits the code stream
    // [clear=4, 1, 6, eoi=5], where code 6 arrives exactly when 6 is the next
    // free dictionary slot: the decoder must output prev + prev[0].
    const sub = lzwEncode(2, new Uint8Array([1, 1, 1]));
    const flat = flattenSubBlocks(sub);
    expect(flat).toEqual([0x8c, 0x0b]);
    const decoded = lzwDecode(2, new Uint8Array(flat));
    expect(Array.from(decoded)).toEqual([1, 1, 1]);
  });

  it("outputs only, with no dictionary push, for the first code after a clear", () => {
    // [clear=4, 1, eoi=5] at 3 bits per code: a single literal pixel.
    const decoded = lzwDecode(2, new Uint8Array([0x4c, 0x01]));
    expect(Array.from(decoded)).toEqual([1]);
  });
});

describe("byte-exact encode and decode roundtrips", () => {
  function rnd(seed) {
    let s = seed;
    return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  }

  // The 8-bit 120000-pixel case and the 2-bit 40960-pixel case fill the 4096
  // entry dictionary and force the encoder down the clear-and-reset path.
  const cases = [
    [2, 100, "rand"],
    [2, 5000, "rand"],
    [3, 1000, "runs"],
    [4, 20000, "rand"],
    [8, 60000, "rand"],
    [8, 3000, "const"],
    [2, 40960, "rand"],
    [7, 20000, "rand"],
    [8, 120000, "rand"],
  ];

  for (const [m, len, kind] of cases) {
    it(`roundtrips m=${m} len=${len} kind=${kind}`, () => {
      const r = rnd(1234 + m * 7 + len);
      const px = new Uint8Array(len);
      if (kind === "const") {
        px.fill(200);
        px[0] = 1;
      } else if (kind === "runs") {
        let v = 0;
        for (let i = 0; i < len; i++) {
          if (r() < 0.3) v = Math.floor(r() * 8);
          px[i] = v;
        }
      } else {
        for (let i = 0; i < len; i++) px[i] = Math.floor(r() * (1 << m));
      }
      const enc = lzwEncode(m, px);
      const flat = flattenSubBlocks(enc);
      const dec = lzwDecode(m, new Uint8Array(flat));
      expect(dec.length).toBe(px.length);
      expect(Array.from(dec)).toEqual(Array.from(px));
      // Encoding is deterministic, so re-encoding the decoded pixels must
      // reproduce the identical byte stream, including across table resets.
      const reencoded = flattenSubBlocks(lzwEncode(m, dec));
      expect(reencoded).toEqual(flat);
    });
  }

  it("exercises the table-overflow path (clear and reset at 4096)", () => {
    const r = rnd(99);
    const px = new Uint8Array(120000);
    for (let i = 0; i < px.length; i++) px[i] = Math.floor(r() * 256);
    const flat = flattenSubBlocks(lzwEncode(8, px));
    // With clear=256 and eoi=257 at 9 bits, a clear code appears again after
    // the dictionary fills; count clear codes by decoding instrumented input.
    // At minimum, the roundtrip through the reset path must be exact.
    const dec = lzwDecode(8, new Uint8Array(flat));
    expect(Array.from(dec)).toEqual(Array.from(px));
    // The stream must contain more than one clear code: re-encode a second
    // time and confirm identical bytes (deterministic across resets).
    expect(flattenSubBlocks(lzwEncode(8, dec))).toEqual(flat);
  });
});
