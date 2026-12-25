export const GAMES = Object.freeze([
  Object.freeze({
    id: "three-kingdoms",
    name: "Total War: Three Kingdoms",
    description: "Animate tactics and maneuver diagrams for Total War: Three Kingdoms.",
  }),
  Object.freeze({
    id: "custom-battle",
    name: "Custom battle",
    description: "Animate a game-agnostic battle with the standard units and presets.",
  }),
]);

export function getGameById(gameId) {
  return GAMES.find(function (game) {
    return game.id === gameId;
  }) || null;
}
