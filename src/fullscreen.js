import { W, H } from "./model/scenario.js";

// Fullscreen presentation geometry: the unchanged 1020x540 battlefield is
// scaled to fill the device viewport with aspect preserved, and the leftover
// space is parchment letterboxing. Rendering and interface only: the scenario
// model, the coordinate system, and the export paths are untouched.

export const FULLSCREEN_CONTROLS_HEIGHT = 108;

export function fullscreenMapLayout(viewportWidth, viewportHeight, controlsHeight = FULLSCREEN_CONTROLS_HEIGHT) {
  const safeWidth = Math.max(1, Number(viewportWidth) || 1);
  const safeHeight = Math.max(1, Number(viewportHeight) || 1);
  const availableHeight = Math.max(1, safeHeight - Math.max(0, controlsHeight));
  const scale = Math.min(safeWidth / W, availableHeight / H);
  const width = W * scale;
  const height = H * scale;
  return {
    scale: scale,
    width: width,
    height: height,
    offsetX: (safeWidth - width) / 2,
    offsetY: (availableHeight - height) / 2,
    controlsHeight: controlsHeight,
    letterboxed: width < safeWidth - 1e-9 || height < availableHeight - 1e-9,
  };
}
