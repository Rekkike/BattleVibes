function arrow(id, x1, y1, x2, y2, style, label) {
  return {
    id: id,
    x1: x1,
    y1: y1,
    x2: x2,
    y2: y2,
    style: style,
    bend: 0,
    label: label,
    fromUnit: null,
    toUnit: null,
  };
}

export function makeReserveCountercharge() {
  return {
    title: "Reserve Countercharge",
    units: [
      { id: "own-inf", name: "Infantry", type: "infantry", side: "own" },
      { id: "reserve", name: "Reserve Cav", type: "cavalry", side: "own" },
      { id: "enemy-inf", name: "Enemy Inf", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          "own-inf": { x: 340, y: 250 },
          reserve: { x: 100, y: 320 },
          "enemy-inf": { x: 340, y: 130 },
        },
        arrows: [],
      },
      {
        name: "Advance and flank",
        units: {
          "own-inf": { x: 340, y: 200 },
          reserve: { x: 580, y: 320 },
          "enemy-inf": { x: 340, y: 160 },
        },
        arrows: [
          arrow("r1", 340, 250, 340, 200, "charge", "1"),
          arrow("r2", 340, 130, 340, 160, "enemy", ""),
          arrow("r3", 100, 320, 580, 320, "maneuver", "1"),
        ],
      },
      {
        name: "Reserve rises",
        units: { reserve: { x: 580, y: 160 } },
        arrows: [arrow("r4", 580, 320, 580, 160, "maneuver", "1")],
      },
      {
        name: "Countercharge",
        units: { reserve: { x: 420, y: 160 } },
        arrows: [arrow("r5", 580, 160, 420, 160, "charge", "2")],
      },
    ],
  };
}

export function makeCrescentWing() {
  return {
    title: "Crescent Wing",
    units: [
      { id: "center", name: "Center", type: "spearmen", side: "own" },
      { id: "left", name: "Left Wing", type: "infantry", side: "own" },
      { id: "right", name: "Right Wing", type: "infantry", side: "own" },
      { id: "enemy-left", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "enemy-center", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "enemy-right", name: "Enemy Right", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          center: { x: 340, y: 270 },
          left: { x: 180, y: 300 },
          right: { x: 500, y: 300 },
          "enemy-left": { x: 250, y: 140 },
          "enemy-center": { x: 340, y: 140 },
          "enemy-right": { x: 430, y: 140 },
        },
        arrows: [],
      },
      {
        name: "Wings advance",
        units: {
          left: { x: 140, y: 240 },
          right: { x: 540, y: 240 },
        },
        arrows: [
          arrow("c1", 180, 300, 140, 240, "maneuver", "1"),
          arrow("c2", 500, 300, 540, 240, "maneuver", "1"),
        ],
      },
      {
        name: "Crescent closes",
        units: {
          center: { x: 340, y: 230 },
          left: { x: 260, y: 200 },
          right: { x: 420, y: 200 },
        },
        arrows: [
          arrow("c3", 140, 240, 260, 200, "charge", "2"),
          arrow("c4", 540, 240, 420, 200, "charge", "2"),
          arrow("c5", 340, 270, 340, 230, "maneuver", "2"),
        ],
      },
    ],
  };
}
