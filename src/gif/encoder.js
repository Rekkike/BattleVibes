import { lzwEncode } from "./lzw.js";

// GIF89a multi-frame encoder. Pure JavaScript, no dependencies.
// Every frame carries a Graphic Control Extension with disposal method 1
// ("do not dispose"), a delay, and the required 0x00 block terminator.
// A NETSCAPE2.0 application extension carries the loop count.
export function encodeGifFrames(opts) {
  const palette = opts.palette;
  const width = opts.width;
  const height = opts.height;
  const delaysMs = opts.delaysMs;
  const frameIndices = opts.frameIndices;
  const loop = opts.loop === undefined ? 0 : opts.loop;
  const n = palette.length;
  const tableSize = Math.max(2, Math.pow(2, Math.ceil(Math.log2(n))));
  const sizeBits = Math.log2(tableSize) - 1;
  const out = [];
  const push = function () {
    for (let i = 0; i < arguments.length; i++) out.push(arguments[i]);
  };
  const w16 = function (v) {
    push(v & 0xff, (v >> 8) & 0xff);
  };

  for (let i = 0; i < 6; i++) push("GIF89a".charCodeAt(i));
  w16(width);
  w16(height);
  push(0x80 | (sizeBits & 7));
  push(0);
  push(0);
  for (let i = 0; i < n; i++) push(palette[i][0], palette[i][1], palette[i][2]);
  for (let i = n; i < tableSize; i++) push(0, 0, 0);

  push(0x21, 0xff, 0x0b);
  for (let i = 0; i < 11; i++) push("NETSCAPE2.0".charCodeAt(i));
  push(0x03, 0x01);
  w16(loop);
  push(0x00);

  const minCodeSize = Math.max(2, Math.round(Math.log2(tableSize)));
  for (let f = 0; f < frameIndices.length; f++) {
    const delayCs = Math.max(2, Math.round((delaysMs[f] || 100) / 10));
    push(0x21, 0xf9, 0x04, 0x04); // GCE, disposal 1
    w16(delayCs);
    push(0x00); // transparent color index (flag not set)
    push(0x00); // block terminator
    push(0x2c);
    w16(0);
    w16(0);
    w16(width);
    w16(height);
    push(0x00);
    push(minCodeSize);
    const sub = lzwEncode(minCodeSize, frameIndices[f]);
    for (let i = 0; i < sub.length; i++) push(sub[i]);
  }
  push(0x3b);
  return new Uint8Array(out);
}
