import { describe, it, expect } from "vitest";
import { buildNearestLut, rgbaToIndices } from "./palette.js";
import { PALETTE } from "../model/scenario.js";

describe("palette quantization (unified improved buildNearestLut)", () => {
  const lut = buildNearestLut(PALETTE);

  it("maps every palette color's own 5-bit bucket to itself", () => {
    for (let i = 0; i < PALETTE.length; i++) {
      const [r, g, b] = PALETTE[i];
      const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      expect(lut[q]).toBe(i);
    }
  });

  it("maps exact palette RGBA pixels to their palette indices", () => {
    const rgba = new Uint8Array(PALETTE.length * 4);
    for (let i = 0; i < PALETTE.length; i++) {
      rgba[i * 4] = PALETTE[i][0];
      rgba[i * 4 + 1] = PALETTE[i][1];
      rgba[i * 4 + 2] = PALETTE[i][2];
      rgba[i * 4 + 3] = 255;
    }
    const idx = rgbaToIndices(rgba, lut);
    expect(Array.from(idx)).toEqual(PALETTE.map((_, i) => i));
  });

  it("does not drift pure white to the background color", () => {
    // White is palette index 9, the parchment background is index 0. Without
    // exact bucket seeding, white's 5-bit bucket would quantize to the
    // background; the improved LUT must keep it on white.
    const idx = rgbaToIndices(new Uint8Array([255, 255, 255, 255]), lut);
    expect(idx[0]).toBe(9);
    expect(PALETTE[9]).toEqual([255, 255, 255]);
  });

  it("seeds palette buckets exactly even when the bucket center is nearer another color", () => {
    // Synthetic palette where the first color's 5-bit bucket center (12,12,12)
    // is closer to the second color (squared distance 16) than to the first
    // (squared distance 41). Only exact bucket seeding keeps the first
    // color's own bucket on the first color.
    const palette = [[8, 15, 8], [12, 12, 16]];
    const lut2 = buildNearestLut(palette);
    const keyA = ((8 >> 3) << 10) | ((15 >> 3) << 5) | (8 >> 3);
    const keyB = ((12 >> 3) << 10) | ((12 >> 3) << 5) | (16 >> 3);
    expect(lut2[keyA]).toBe(0);
    expect(lut2[keyB]).toBe(1);
  });

  it("maps every bucket to a valid palette index", () => {
    for (let q = 0; q < 32768; q++) {
      expect(lut[q]).toBeGreaterThanOrEqual(0);
      expect(lut[q]).toBeLessThan(PALETTE.length);
    }
  });
});
