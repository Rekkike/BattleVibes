export function appendRosterUnitToScenario(scenario, entry, id, side) {
  return appendUnitToScenario(scenario, {
    id: id,
    name: entry.name,
    type: entry.type,
    side: side || "own",
  });
}

export function appendUnitToScenario(scenario, unit) {
  const y = unit.side === "own" ? 280 : 120;
  const x = 340 + ((scenario.units.length * 41) % 200) - 100;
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
