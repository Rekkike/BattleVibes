import { describe, it, expect } from "vitest";
import { encodeGifFrames } from "./encoder.js";
import { parseGif } from "./decoder.js";

const PALETTE = [[250, 249, 244], [37, 99, 235], [220, 38, 38], [17, 17, 23]];
const W = 60;
const H = 40;

function makeFrames() {
  const frames = [];
  for (let f = 0; f < 3; f++) {
    const px = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        px[y * W + x] = (x + y + f) % 20 < 10 ? 1 : (x * y + f) % 30 < 15 ? 2 : 0;
      }
    }
    frames.push(px);
  }
  return frames;
}

function findAll(haystack, needle) {
  const hits = [];
  for (let i = 0; i + needle.length <= haystack.length; i++) {
    let match = true;
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) {
        match = false;
        break;
      }
    }
    if (match) hits.push(i);
  }
  return hits;
}

function encode(frames) {
  return encodeGifFrames({
    width: W,
    height: H,
    palette: PALETTE,
    delaysMs: [100, 100, 100],
    frameIndices: frames,
    loop: 0,
  });
}

describe("multi-frame GIF89a container roundtrip", () => {
  const frames = makeFrames();
  const bytes = encode(frames);

  it("writes the GIF89a header and logical screen descriptor", () => {
    const sig = String.fromCharCode(...bytes.slice(0, 6));
    expect(sig).toBe("GIF89a");
    expect(bytes[6] | (bytes[7] << 8)).toBe(W);
    expect(bytes[8] | (bytes[9] << 8)).toBe(H);
  });

  it("writes the NETSCAPE2.0 loop extension with loop count 0", () => {
    const ext = [0x21, 0xff, 0x0b, ...Array.from("NETSCAPE2.0").map((c) => c.charCodeAt(0)),
      0x03, 0x01, 0x00, 0x00, 0x00];
    expect(findAll(bytes, ext).length).toBe(1);
  });

  it("writes one GCE per frame with disposal 1 and the 0x00 block terminator", () => {
    // 21 F9 04 <packed=0x04: disposal 1> <delay 10cs little-endian> 00 00
    // The final two bytes are the transparent color index (flag not set) and
    // the required 0x00 block terminator.
    const gce = [0x21, 0xf9, 0x04, 0x04, 0x0a, 0x00, 0x00, 0x00];
    expect(findAll(bytes, gce).length).toBe(3);
  });

  it("ends with the trailer byte 0x3B", () => {
    expect(bytes[bytes.length - 1]).toBe(0x3b);
  });

  it("parses back to the same frame count, dimensions, and pixels", () => {
    const parsed = parseGif(bytes);
    expect(parsed.width).toBe(W);
    expect(parsed.height).toBe(H);
    expect(parsed.frames.length).toBe(3);
    for (let f = 0; f < 3; f++) {
      expect(parsed.frames[f].indices.length).toBe(W * H);
      expect(Array.from(parsed.frames[f].indices)).toEqual(Array.from(frames[f]));
      expect(parsed.frames[f].palette).toEqual(PALETTE);
    }
  });

  it("re-encodes the parsed frames byte-exactly", () => {
    const parsed = parseGif(bytes);
    const reencoded = encode(parsed.frames.map((fr) => fr.indices));
    expect(Array.from(reencoded)).toEqual(Array.from(bytes));
  });
});
