import { describe, it, expect } from "vitest";
import { W, H, PALETTE } from "../model/scenario.js";
import { buildNearestLut, rgbaToIndices } from "../gif/palette.js";
import { encodeGifFrames } from "../gif/encoder.js";
import { parseGif } from "../gif/decoder.js";
import { MAPS_BY_GAME } from "./registry.js";
import { initialMapSelection, mapIdForGame, mapSelectionReducer } from "./selection.js";
import { drawMapBackground } from "./draw.js";

function rgb(hex) {
  return [
    parseInt(hex.slice(1, 3), 16),
    parseInt(hex.slice(3, 5), 16),
    parseInt(hex.slice(5, 7), 16),
  ];
}

function rasterizeMap(gameId, mapId) {
  const data = new Uint8Array(W * H * 4);
  const ctx = {
    fillStyle: "#000000",
    setTransform: function () {},
    beginPath: function () {},
    moveTo: function () {},
    lineTo: function () {},
    stroke: function () {},
    fillRect: function (x, y, width, height) {
      const [r, g, b] = rgb(this.fillStyle);
      for (let py = y; py < y + height; py++) {
        for (let px = x; px < x + width; px++) {
          const offset = (py * W + px) * 4;
          data[offset] = r;
          data[offset + 1] = g;
          data[offset + 2] = b;
          data[offset + 3] = 255;
        }
      }
    },
  };
  drawMapBackground(ctx, gameId, mapId);
  return data;
}

function encode(frames) {
  return encodeGifFrames({
    width: W,
    height: H,
    palette: PALETTE,
    delaysMs: [100, 100],
    frameIndices: frames,
    loop: 0,
  });
}

describe("GIF export with a loaded map", () => {
  const lut = buildNearestLut(PALETTE);

  for (const [gameId, maps] of Object.entries(MAPS_BY_GAME)) {
    for (const map of maps) {
      it("keeps the byte roundtrip exact for " + gameId + " / " + map.name, () => {
        const selection = mapSelectionReducer(initialMapSelection, {
          type: "load-map",
          gameId: gameId,
          mapId: map.id,
        });
        const loadedMapId = mapIdForGame(selection, gameId);
        expect(loadedMapId).toBe(map.id);
        const indices = rgbaToIndices(rasterizeMap(gameId, loadedMapId), lut);
        const bytes = encode([indices, indices]);
        const parsed = parseGif(bytes);
        expect(parsed.width).toBe(W);
        expect(parsed.height).toBe(H);
        expect(parsed.frames).toHaveLength(2);
        for (const frame of parsed.frames) {
          expect(Array.from(frame.indices)).toEqual(Array.from(indices));
        }
        expect(Array.from(encode(parsed.frames.map(function (frame) { return frame.indices; }))))
          .toEqual(Array.from(bytes));
      });
    }
  }
});
