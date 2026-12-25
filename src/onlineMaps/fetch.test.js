import { describe, it, expect, vi } from "vitest";
import { ONLINE_MAPS } from "./registry.js";
import { loadOnlineMapImage } from "./fetch.js";

function mockImageClass() {
  const instances = [];
  class MockImage {
    constructor() {
      this.sourceAssignments = [];
      instances.push(this);
    }

    set src(value) {
      this.sourceAssignments.push({
        value: value,
        crossOrigin: this.crossOrigin,
        onloadType: typeof this.onload,
        onerrorType: typeof this.onerror,
      });
      this.source = value;
    }

    get src() {
      return this.source;
    }
  }
  return { ImageClass: MockImage, instances: instances };
}

describe("mocked online map image loading", () => {
  it("sets anonymous CORS and both handlers before assigning the image URL", () => {
    const mock = mockImageClass();
    const onLoad = vi.fn();
    const onError = vi.fn();
    const map = ONLINE_MAPS[0];
    const image = loadOnlineMapImage(map, mock.ImageClass, {
      onLoad: onLoad,
      onError: onError,
    });
    expect(mock.instances).toEqual([image]);
    expect(image.crossOrigin).toBe("anonymous");
    expect(image.src).toBe(map.imageUrl);
    expect(image.sourceAssignments).toEqual([{
      value: map.imageUrl,
      crossOrigin: "anonymous",
      onloadType: "function",
      onerrorType: "function",
    }]);
    image.onload();
    expect(onLoad).toHaveBeenCalledOnce();
    expect(onLoad).toHaveBeenCalledWith(image);
    expect(onError).not.toHaveBeenCalled();
  });

  it("reports a mocked fetch failure without requesting a network resource", () => {
    const mock = mockImageClass();
    const onLoad = vi.fn();
    const onError = vi.fn();
    const image = loadOnlineMapImage(ONLINE_MAPS[1], mock.ImageClass, {
      onLoad: onLoad,
      onError: onError,
    });
    image.onerror();
    expect(onLoad).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
    expect(onError.mock.calls[0][0]).toBeInstanceOf(Error);
    expect(onError.mock.calls[0][0].message).toBe("The online map image could not be loaded.");
    expect(mock.instances).toEqual([image]);
  });
});
