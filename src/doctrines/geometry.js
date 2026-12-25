import { W, H, posAtPhase } from "../model/scenario.js";
import { unitTypeFor } from "../model/genericCards.js";

function axisConstraints(a0, a1, b0, b1, aHalf, bHalf) {
  const aDelta = a1 - a0;
  const bDelta = b1 - b0;
  return [
    {
      c: b0 + bHalf - 1 - (a0 - aHalf),
      d: bDelta - aDelta,
    },
    {
      c: a0 + aHalf - 1 - (b0 - bHalf),
      d: aDelta - bDelta,
    },
  ];
}

function positiveInterval(constraints) {
  let lower = 0;
  let upper = 1;
  for (const constraint of constraints) {
    if (constraint.d === 0) {
      if (constraint.c <= 0) return null;
      continue;
    }
    const bound = -constraint.c / constraint.d;
    if (constraint.d > 0) lower = Math.max(lower, bound);
    else upper = Math.min(upper, bound);
  }
  if (lower > upper) return null;
  return { lower: lower, upper: upper, constraints: constraints };
}

function overlapAt(a, b, typeA, typeB) {
  const x = positiveInterval(axisConstraints(
    a.start.x,
    a.end.x,
    b.start.x,
    b.end.x,
    typeA.w / 2,
    typeB.w / 2
  ));
  const y = positiveInterval(axisConstraints(
    a.start.y,
    a.end.y,
    b.start.y,
    b.end.y,
    typeA.h / 2,
    typeB.h / 2
  ));
  if (!x || !y) return null;
  const lower = Math.max(x.lower, y.lower);
  const upper = Math.min(x.upper, y.upper);
  const constraints = [...x.constraints, ...y.constraints];
  if (lower < upper) return { e: (lower + upper) / 2 };
  if (lower === upper && constraints.every(function (constraint) {
    return constraint.c + constraint.d * lower > 0;
  })) return { e: lower };
  return null;
}

function boundsIssue(unit, point, type) {
  const x0 = point.x - type.w / 2;
  const x1 = point.x + type.w / 2;
  const y0 = point.y - type.h / 2;
  const y1 = point.y + type.h / 2;
  if (x0 < 0 || x1 > W || y0 < 0 || y1 + 12 > H) {
    return "bounds:" + unit.id + "@" + point.x + "," + point.y;
  }
  return null;
}

export function validateDoctrineGeometry(scenario) {
  const issues = [];
  const segmentCount = Math.max(1, scenario.phases.length - 1);
  for (let segment = 0; segment < segmentCount; segment++) {
    const positions = scenario.units.map(function (unit) {
      const start = posAtPhase(scenario, unit.id, segment);
      const end = scenario.phases.length === 1
        ? start
        : posAtPhase(scenario, unit.id, segment + 1);
      return { unit: unit, type: unitTypeFor(unit.type), start: start, end: end };
    });
    for (const position of positions) {
      for (const point of [position.start, position.end]) {
        const issue = boundsIssue(position.unit, point, position.type);
        if (issue) issues.push(issue);
      }
    }
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const overlap = overlapAt(positions[i], positions[j], positions[i].type, positions[j].type);
        if (overlap) {
          issues.push(
            "overlap:" + positions[i].unit.id + ":" + positions[j].unit.id
            + ":phase" + segment + ":e" + overlap.e
          );
        }
      }
    }
  }
  for (const phase of scenario.phases) {
    for (const arrow of phase.arrows || []) {
      for (const point of [[arrow.x1, arrow.y1], [arrow.x2, arrow.y2]]) {
        const [x, y] = point;
        if (!Number.isFinite(x) || !Number.isFinite(y) || x < -20 || x > W + 20 || y < -20 || y > H + 20) {
          issues.push("arrow:" + arrow.id);
        }
      }
    }
  }
  return issues;
}
