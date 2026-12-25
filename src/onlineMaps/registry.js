export const ONLINE_MAPS = Object.freeze([
  Object.freeze({
    id: "red-cliffs-208",
    title: "Battle of Red Cliffs, 208",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Battle_of_Red_Cliffs_208_map-en.svg/1280px-Battle_of_Red_Cliffs_208_map-en.svg.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Battle_of_Red_Cliffs_208_map-en.svg",
    author: "Sémhur / Wikimedia Commons",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseVerified: "2026-12-25",
  }),
  Object.freeze({
    id: "red-cliffs-208-campaign",
    title: "Red Cliffs campaign sequence, 208",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Battle_of_Red_Cliffs_208_extended_map-en.svg/1280px-Battle_of_Red_Cliffs_208_extended_map-en.svg.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Battle_of_Red_Cliffs_208_extended_map-en.svg",
    author: "Sémhur / Wikimedia Commons",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseVerified: "2026-12-25",
  }),
  Object.freeze({
    id: "guandu-200",
    title: "Battle of Guandu, 200",
    imageUrl: "https://upload.wikimedia.org/wikipedia/commons/4/40/Guanduzhizhan_eng.png",
    sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Guanduzhizhan_eng.png",
    author: "Zhuwq, with English derivation by Deadkid dk and Underbar dk / Wikimedia Commons",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    licenseVerified: "2026-12-25",
  }),
]);

export function getOnlineMapsForGame(gameId) {
  return gameId === "three-kingdoms" ? ONLINE_MAPS : [];
}

export function getOnlineMapById(gameId, mapId) {
  return getOnlineMapsForGame(gameId).find(function (map) {
    return map.id === mapId;
  }) || null;
}
