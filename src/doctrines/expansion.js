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

export function makeFeignedRetreat() {
  return {
    title: "Feigned Retreat",
    units: [
      { id: "center", name: "Center", type: "infantry", side: "own" },
      { id: "left", name: "Left Wing", type: "infantry", side: "own" },
      { id: "right", name: "Right Wing", type: "infantry", side: "own" },
      { id: "cavalry", name: "Cavalry", type: "cavalry", side: "own" },
      { id: "enemy-left", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "enemy-center", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "enemy-right", name: "Enemy Right", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          center: { x: 340, y: 280 },
          left: { x: 200, y: 300 },
          right: { x: 480, y: 300 },
          cavalry: { x: 100, y: 320 },
          "enemy-left": { x: 220, y: 120 },
          "enemy-center": { x: 340, y: 120 },
          "enemy-right": { x: 460, y: 120 },
        },
        arrows: [],
      },
      {
        name: "Feigned withdrawal",
        units: {
          center: { x: 340, y: 310 },
          left: { x: 180, y: 320 },
          right: { x: 500, y: 320 },
          "enemy-left": { x: 220, y: 180 },
          "enemy-center": { x: 340, y: 180 },
          "enemy-right": { x: 460, y: 180 },
        },
        arrows: [
          arrow("f1", 340, 280, 340, 310, "maneuver", "1"),
          arrow("f2", 200, 300, 180, 320, "maneuver", "1"),
          arrow("f3", 480, 300, 500, 320, "maneuver", "1"),
          arrow("f4", 220, 120, 220, 180, "enemy", ""),
          arrow("f5", 340, 120, 340, 180, "enemy", ""),
          arrow("f6", 460, 120, 460, 180, "enemy", ""),
        ],
      },
      {
        name: "Wings close",
        units: {
          left: { x: 260, y: 240 },
          right: { x: 420, y: 240 },
          cavalry: { x: 100, y: 240 },
        },
        arrows: [
          arrow("f7", 180, 320, 260, 240, "maneuver", "2"),
          arrow("f8", 500, 320, 420, 240, "maneuver", "2"),
          arrow("f9", 100, 320, 100, 240, "maneuver", "2"),
        ],
      },
      {
        name: "Encirclement",
        units: {
          left: { x: 260, y: 215 },
          right: { x: 420, y: 215 },
          cavalry: { x: 180, y: 215 },
        },
        arrows: [
          arrow("f10", 260, 240, 260, 215, "charge", "3"),
          arrow("f11", 420, 240, 420, 215, "charge", "3"),
          arrow("f12", 100, 240, 180, 215, "charge", "3"),
        ],
      },
    ],
  };
}

export function makeObliqueOrder() {
  return {
    title: "Oblique Order",
    units: [
      { id: "refused", name: "Refused Flank", type: "infantry", side: "own" },
      { id: "lead", name: "Leading Wing", type: "infantry", side: "own" },
      { id: "support", name: "Echelon Support", type: "spearmen", side: "own" },
      { id: "cavalry", name: "Flank Cavalry", type: "cavalry", side: "own" },
      { id: "enemy-left", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "enemy-center", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "enemy-right", name: "Enemy Right", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          refused: { x: 180, y: 280 },
          lead: { x: 460, y: 300 },
          support: { x: 340, y: 300 },
          cavalry: { x: 580, y: 320 },
          "enemy-left": { x: 220, y: 140 },
          "enemy-center": { x: 340, y: 140 },
          "enemy-right": { x: 460, y: 140 },
        },
        arrows: [],
      },
      {
        name: "Echelon advances",
        units: {
          lead: { x: 460, y: 230 },
          support: { x: 340, y: 250 },
          cavalry: { x: 580, y: 260 },
        },
        arrows: [
          arrow("o1", 460, 300, 460, 230, "maneuver", "1"),
          arrow("o2", 340, 300, 340, 250, "maneuver", "1"),
          arrow("o3", 580, 320, 580, 260, "maneuver", "1"),
        ],
      },
      {
        name: "Roll up the line",
        units: {
          lead: { x: 460, y: 190 },
          support: { x: 400, y: 220 },
          cavalry: { x: 540, y: 200 },
        },
        arrows: [
          arrow("o4", 460, 230, 460, 190, "charge", "2"),
          arrow("o5", 340, 250, 400, 220, "charge", "2"),
          arrow("o6", 580, 260, 540, 200, "charge", "2"),
        ],
      },
    ],
  };
}

export function makeAmbush() {
  return {
    title: "Ambush",
    units: [
      { id: "forward-left", name: "Forward Left", type: "infantry", side: "own" },
      { id: "forward-right", name: "Forward Right", type: "spearmen", side: "own" },
      { id: "hidden-left", name: "Concealed Left", type: "cavalry", side: "own" },
      { id: "hidden-right", name: "Concealed Right", type: "cavalry", side: "own" },
      { id: "enemy-left", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "enemy-center", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "enemy-right", name: "Enemy Right", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          "forward-left": { x: 300, y: 260 },
          "forward-right": { x: 380, y: 260 },
          "hidden-left": { x: 80, y: 320 },
          "hidden-right": { x: 600, y: 320 },
          "enemy-left": { x: 220, y: 120 },
          "enemy-center": { x: 340, y: 120 },
          "enemy-right": { x: 460, y: 120 },
        },
        arrows: [],
      },
      {
        name: "Lure into the kill zone",
        units: {
          "forward-left": { x: 300, y: 220 },
          "forward-right": { x: 380, y: 220 },
          "enemy-left": { x: 260, y: 180 },
          "enemy-center": { x: 340, y: 180 },
          "enemy-right": { x: 420, y: 180 },
        },
        arrows: [
          arrow("a1", 300, 260, 300, 220, "maneuver", "1"),
          arrow("a2", 380, 260, 380, 220, "maneuver", "1"),
          arrow("a3", 220, 120, 260, 180, "enemy", ""),
          arrow("a4", 340, 120, 340, 180, "enemy", ""),
          arrow("a5", 460, 120, 420, 180, "enemy", ""),
        ],
      },
      {
        name: "Flanks reveal",
        units: {
          "forward-left": { x: 300, y: 240 },
          "forward-right": { x: 380, y: 240 },
          "hidden-left": { x: 140, y: 240 },
          "hidden-right": { x: 540, y: 240 },
        },
        arrows: [
          arrow("a6", 80, 320, 140, 240, "maneuver", "2"),
          arrow("a7", 600, 320, 540, 240, "maneuver", "2"),
        ],
      },
      {
        name: "Kill zone strike",
        units: {
          "forward-left": { x: 300, y: 210 },
          "forward-right": { x: 380, y: 210 },
          "hidden-left": { x: 220, y: 220 },
          "hidden-right": { x: 460, y: 220 },
        },
        arrows: [
          arrow("a8", 300, 240, 300, 210, "charge", "3"),
          arrow("a9", 380, 240, 380, 210, "charge", "3"),
          arrow("a10", 140, 240, 220, 220, "charge", "3"),
          arrow("a11", 540, 240, 460, 220, "charge", "3"),
        ],
      },
    ],
  };
}

export function makeFireAttack() {
  return {
    title: "Fire Attack",
    units: [
      { id: "fire-wing", name: "Fire Assault", type: "cavalry", side: "own" },
      { id: "main-left", name: "Main Left", type: "infantry", side: "own" },
      { id: "main-center", name: "Main Center", type: "spearmen", side: "own" },
      { id: "enemy-left", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "enemy-center", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "enemy-right", name: "Enemy Right", type: "infantry", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          "fire-wing": { x: 540, y: 300 },
          "main-left": { x: 260, y: 280 },
          "main-center": { x: 340, y: 280 },
          "enemy-left": { x: 220, y: 140 },
          "enemy-center": { x: 340, y: 140 },
          "enemy-right": { x: 460, y: 140 },
        },
        arrows: [],
      },
      {
        name: "Fire assault",
        units: {
          "fire-wing": { x: 460, y: 220 },
          "enemy-left": { x: 200, y: 170 },
          "enemy-center": { x: 340, y: 170 },
          "enemy-right": { x: 500, y: 160 },
        },
        arrows: [
          arrow("f1", 540, 300, 460, 220, "charge", "1"),
          arrow("f2", 220, 140, 200, 170, "enemy", ""),
          arrow("f3", 340, 140, 340, 170, "enemy", ""),
          arrow("f4", 460, 140, 500, 160, "enemy", ""),
        ],
      },
      {
        name: "Main line assault",
        units: {
          "main-left": { x: 260, y: 230 },
          "main-center": { x: 340, y: 230 },
        },
        arrows: [
          arrow("f5", 260, 280, 260, 230, "charge", "2"),
          arrow("f6", 340, 280, 340, 230, "charge", "2"),
        ],
      },
    ],
  };
}
