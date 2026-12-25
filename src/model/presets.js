// Preset scenarios.

export function makeHammerAnvil() {
  return {
    title: "Hammer and Anvil",
    units: [
      { id: "bi", name: "Infantry", type: "infantry", side: "own" },
      { id: "ba", name: "Archers", type: "archers", side: "own" },
      { id: "bg", name: "General", type: "general", side: "own" },
      { id: "cl", name: "Left Cav", type: "cavalry", side: "own" },
      { id: "cr", name: "Right Cav", type: "cavalry", side: "own" },
      { id: "ri", name: "Enemy Inf", type: "infantry", side: "enemy" },
      { id: "ra", name: "Enemy Arch", type: "archers", side: "enemy" },
      { id: "rg", name: "Enemy Gen", type: "general", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          bi: { x: 340, y: 235 },
          ba: { x: 340, y: 315 },
          bg: { x: 270, y: 318 },
          cl: { x: 90, y: 280 },
          cr: { x: 590, y: 280 },
          ri: { x: 340, y: 130 },
          ra: { x: 340, y: 60 },
          rg: { x: 280, y: 35 },
        },
        arrows: [],
      },
      {
        name: "Engage",
        units: { bi: { x: 340, y: 185 }, ba: { x: 340, y: 255 }, bg: { x: 280, y: 285 } },
        arrows: [
          { id: "a1", x1: 340, y1: 235, x2: 340, y2: 185, style: "charge", bend: 0, label: "", fromUnit: null, toUnit: null },
          { id: "a2", x1: 340, y1: 315, x2: 340, y2: 255, style: "maneuver", bend: 0, label: "", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Outflank",
        units: { cl: { x: 60, y: 50 }, cr: { x: 620, y: 50 } },
        arrows: [
          { id: "a3", x1: 90, y1: 280, x2: 60, y2: 50, style: "maneuver", bend: 0.8, label: "1", fromUnit: null, toUnit: null },
          { id: "a4", x1: 590, y1: 280, x2: 620, y2: 50, style: "maneuver", bend: -0.8, label: "1", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Rear charge",
        units: { cl: { x: 300, y: 98 }, cr: { x: 380, y: 98 } },
        arrows: [
          { id: "a5", x1: 60, y1: 50, x2: 300, y2: 98, style: "charge", bend: 0.25, label: "2", fromUnit: null, toUnit: null },
          { id: "a6", x1: 620, y1: 50, x2: 380, y2: 98, style: "charge", bend: -0.25, label: "2", fromUnit: null, toUnit: null },
          { id: "a7", x1: 340, y1: 171, x2: 340, y2: 152, style: "charge", bend: 0, label: "", fromUnit: null, toUnit: null },
        ],
      },
    ],
  };
}

export function makeDoubleEnvelopment() {
  return {
    title: "Double Envelopment",
    units: [
      { id: "c", name: "Center", type: "spearmen", side: "own" },
      { id: "lw", name: "Left Wing", type: "infantry", side: "own" },
      { id: "rw", name: "Right Wing", type: "infantry", side: "own" },
      { id: "lc", name: "Left Cav", type: "cavalry", side: "own" },
      { id: "rc", name: "Right Cav", type: "cavalry", side: "own" },
      { id: "el", name: "Enemy Left", type: "infantry", side: "enemy" },
      { id: "ec", name: "Enemy Core", type: "spearmen", side: "enemy" },
      { id: "er", name: "Enemy Right", type: "infantry", side: "enemy" },
      { id: "ea", name: "Enemy Arch", type: "archers", side: "enemy" },
    ],
    phases: [
      {
        name: "Deployment",
        units: {
          c: { x: 340, y: 270 },
          lw: { x: 150, y: 300 },
          rw: { x: 530, y: 300 },
          lc: { x: 70, y: 330 },
          rc: { x: 610, y: 330 },
          el: { x: 250, y: 150 },
          ec: { x: 340, y: 150 },
          er: { x: 430, y: 150 },
          ea: { x: 340, y: 75 },
        },
        arrows: [],
      },
      {
        name: "Wings swing",
        units: { lw: { x: 100, y: 180 }, rw: { x: 580, y: 180 }, lc: { x: 40, y: 150 }, rc: { x: 640, y: 150 } },
        arrows: [
          { id: "d1", x1: 150, y1: 300, x2: 100, y2: 180, style: "maneuver", bend: 0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d2", x1: 530, y1: 300, x2: 580, y2: 180, style: "maneuver", bend: -0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d3", x1: 70, y1: 330, x2: 40, y2: 150, style: "maneuver", bend: 0.5, label: "1", fromUnit: null, toUnit: null },
          { id: "d4", x1: 610, y1: 330, x2: 640, y2: 150, style: "maneuver", bend: -0.5, label: "1", fromUnit: null, toUnit: null },
        ],
      },
      {
        name: "Pincer",
        units: { lw: { x: 255, y: 185 }, rw: { x: 425, y: 185 }, lc: { x: 250, y: 60 }, rc: { x: 430, y: 60 } },
        arrows: [
          { id: "d5", x1: 100, y1: 180, x2: 255, y2: 185, style: "charge", bend: 0.15, label: "2", fromUnit: null, toUnit: null },
          { id: "d6", x1: 580, y1: 180, x2: 425, y2: 185, style: "charge", bend: -0.15, label: "2", fromUnit: null, toUnit: null },
          { id: "d7", x1: 40, y1: 150, x2: 250, y2: 60, style: "charge", bend: 0.2, label: "2", fromUnit: null, toUnit: null },
          { id: "d8", x1: 640, y1: 150, x2: 430, y2: 60, style: "charge", bend: -0.2, label: "2", fromUnit: null, toUnit: null },
        ],
      },
    ],
  };
}

export function makeBlank() {
  return {
    title: "Untitled Tactic",
    units: [
      { id: "b1", name: "Your Unit", type: "infantry", side: "own" },
      { id: "r1", name: "Enemy", type: "infantry", side: "enemy" },
    ],
    phases: [
      { name: "Phase 1", units: { b1: { x: 340, y: 270 }, r1: { x: 340, y: 120 } }, arrows: [] },
    ],
  };
}
