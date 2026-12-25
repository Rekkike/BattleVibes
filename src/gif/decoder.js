import { lzwDecode } from "./lzw.js";

// GIF89a/87a container parser. Reads the header, logical screen descriptor,
// global color table, and every image descriptor; extension blocks (including
// the NETSCAPE2.0 loop extension and Graphic Control Extensions) are skipped.
// Each frame's pixel indices are decompressed with the spec-exact LZW decoder.
export function parseGif(bytes) {
  const u8 = new Uint8Array(bytes);
  let p = 0;
  const sig = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3], u8[p + 4], u8[p + 5]);
  p += 6;
  if (sig !== "GIF89a" && sig !== "GIF87a") throw new Error("not a GIF: " + sig);
  const width = u8[p] | (u8[p + 1] << 8);
  p += 2;
  const height = u8[p] | (u8[p + 1] << 8);
  p += 2;
  const packed = u8[p];
  p += 3;
  let gct = null;
  if (packed & 0x80) {
    const n = 2 << (packed & 7);
    gct = [];
    for (let i = 0; i < n; i++) {
      gct.push([u8[p], u8[p + 1], u8[p + 2]]);
      p += 3;
    }
  }
  const frames = [];
  while (p < u8.length) {
    const b = u8[p++];
    if (b === 0x3b) break;
    if (b === 0x21) {
      p++; // label
      let len = u8[p++];
      while (len) {
        p += len;
        len = u8[p++];
      }
      continue;
    }
    if (b === 0x2c) {
      p += 8; // x, y, w, h
      const ipacked = u8[p++];
      let local = null;
      if (ipacked & 0x80) {
        const n = 2 << (ipacked & 7);
        local = [];
        for (let i = 0; i < n; i++) {
          local.push([u8[p], u8[p + 1], u8[p + 2]]);
          p += 3;
        }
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
