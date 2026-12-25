import { W, H } from "./scenario.js";

export function appendRosterUnitToScenario(scenario, entry, id, side) {
  return appendUnitToScenario(scenario, {
    id: id,
    name: entry.name,
    type: entry.type,
    side: side || "own",
  });
}

export function appendUnitToScenario(scenario, unit) {
  const y = unit.side === "own" ? H - 40 : 40;
  const x = 40 + ((scenario.units.length * 73) % (W - 80));
  return {
    ...scenario,
    units: [...scenario.units, unit],
    phases: scenario.phases.map(function (phase, index) {
      if (index !== 0) return phase;
      return {
        ...phase,
        units: { ...phase.units, [unit.id]: { x: x, y: y } },
      };
    }),
  };
}
