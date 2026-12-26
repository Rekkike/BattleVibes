import { describe, expect, it } from "vitest";
import { fullscreenMapLayout, FULLSCREEN_CONTROLS_HEIGHT } from "./fullscreen.js";
import { W, H } from "./model/scenario.js";

describe("fullscreen presentation geometry", () => {
  it("fills a computer viewport with aspect preserved and parchment letterboxing", () => {
    const layout = fullscreenMapLayout(1440, 900);
    expect(layout.scale).toBeCloseTo(Math.min(1440 / W, (900 - FULLSCREEN_CONTROLS_HEIGHT) / H), 12);
    expect(layout.width / layout.height).toBeCloseTo(W / H, 12);
    expect(layout.width).toBeLessThanOrEqual(1440 + 1e-9);
    expect(layout.height).toBeLessThanOrEqual(900 - FULLSCREEN_CONTROLS_HEIGHT + 1e-9);
    expect(layout.letterboxed).toBe(true);
    expect(layout.offsetX).toBeCloseTo((1440 - layout.width) / 2, 12);
    expect(layout.offsetY).toBeCloseTo((900 - FULLSCREEN_CONTROLS_HEIGHT - layout.height) / 2, 12);
  });

  it("fills a phone landscape viewport along the limiting axis", () => {
    const layout = fullscreenMapLayout(844, 390);
    expect(layout.width / layout.height).toBeCloseTo(W / H, 12);
    expect(layout.height).toBeCloseTo(390 - FULLSCREEN_CONTROLS_HEIGHT, 12);
    expect(layout.width).toBeLessThan(844);
    expect(layout.letterboxed).toBe(true);
  });

  it("fills a phone portrait viewport along the width with vertical letterboxing", () => {
    const layout = fullscreenMapLayout(390, 844);
    expect(layout.width).toBeCloseTo(390, 12);
    expect(layout.width / layout.height).toBeCloseTo(W / H, 12);
    expect(layout.height).toBeLessThan(844 - FULLSCREEN_CONTROLS_HEIGHT);
    expect(layout.offsetY).toBeGreaterThan(0);
    expect(layout.letterboxed).toBe(true);
  });

  it("never upscales past the viewport and survives degenerate input", () => {
    const tiny = fullscreenMapLayout(0, 0);
    expect(tiny.width).toBeGreaterThan(0);
    expect(tiny.height).toBeGreaterThan(0);
    expect(tiny.width).toBeLessThanOrEqual(1 + 1e-9);
    const exact = fullscreenMapLayout(W, H + FULLSCREEN_CONTROLS_HEIGHT);
    expect(exact.scale).toBeCloseTo(1, 12);
    expect(exact.letterboxed).toBe(false);
  });
});
