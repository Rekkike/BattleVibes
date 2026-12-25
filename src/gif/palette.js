// Palette quantization: map 24-bit RGBA pixels onto a fixed flat palette
// through a 5-bit-per-channel nearest-color lookup table (32768 buckets).
//
// Every palette color's own 5-bit bucket is seeded exactly, so flat colors
// can never drift to a neighbor (e.g. white drifting to the background).
// All other buckets map to the nearest palette color, measured from the
// bucket center rather than its low edge.
export function buildNearestLut(palette) {
  const lut = new Int16Array(32768);
  const seeded = new Uint8Array(32768);
  for (let i = 0; i < palette.length; i++) {
    const key = ((palette[i][0] >> 3) << 10) | ((palette[i][1] >> 3) << 5) | (palette[i][2] >> 3);
    lut[key] = i;
    seeded[key] = 1;
  }
  for (let q = 0; q < 32768; q++) {
    if (seeded[q]) continue;
    const r = ((q >> 10) & 31) * 8 + 4;
    const g = ((q >> 5) & 31) * 8 + 4;
    const b = (q & 31) * 8 + 4;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < palette.length; i++) {
      const dr = r - palette[i][0];
      const dg = g - palette[i][1];
      const db = b - palette[i][2];
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    lut[q] = best;
  }
  return lut;
}

export function rgbaToIndices(rgba, lut) {
  const n = rgba.length / 4;
  const idx = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    idx[i] = lut[((rgba[j] >> 3) << 10) | ((rgba[j + 1] >> 3) << 5) | (rgba[j + 2] >> 3)];
  }
  return idx;
}
