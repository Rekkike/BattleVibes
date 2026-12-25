export function unit(id, name, type, side) {
  return { id: id, name: name, type: type, side: side };
}

export function point(x, y) {
  return { x: x, y: y };
}

export function move(x, y, style = "maneuver", label = "", bend = 0) {
  return { x: x, y: y, style: style, label: label, bend: bend };
}

export function buildDeepScenario(title, units, prefix, phaseDefinitions) {
  const previous = {};
  const phases = phaseDefinitions.map(function (definition, phaseIndex) {
    const positions = {};
    const arrows = [];
    for (const [id, waypoint] of Object.entries(definition.moves)) {
      if (!units.some(function (entry) { return entry.id === id; })) {
        throw new Error("Unknown unit " + id + " in " + title);
      }
      const position = point(waypoint.x, waypoint.y);
      positions[id] = position;
      if (phaseIndex > 0) {
        const start = previous[id];
        if (!start) throw new Error("Missing deployment for " + id + " in " + title);
        arrows.push({
          id: prefix + "-" + phaseIndex + "-" + id,
          x1: start.x,
          y1: start.y,
          x2: position.x,
          y2: position.y,
          style: waypoint.style || "maneuver",
          bend: waypoint.bend || 0,
          label: waypoint.label || "",
          fromUnit: null,
          toUnit: null,
        });
      }
      previous[id] = position;
    }
    if (phaseIndex === 0) {
      for (const entry of units) {
        if (!previous[entry.id]) throw new Error("Missing deployment for " + entry.id + " in " + title);
      }
    }
    return { name: definition.name, units: positions, arrows: arrows };
  });
  return {
    title: title,
    units: units.map(function (entry) { return { ...entry }; }),
    phases: phases,
  };
}
