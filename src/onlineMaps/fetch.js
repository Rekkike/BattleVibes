export function loadOnlineMapImage(map, ImageClass, handlers) {
  const image = new ImageClass();
  image.crossOrigin = "anonymous";
  image.onload = function () {
    handlers.onLoad(image);
  };
  image.onerror = function () {
    handlers.onError(new Error("The online map image could not be loaded."));
  };
  image.src = map.imageUrl;
  return image;
}
