// Timeline model: hold H seconds on each phase, move T seconds between them.
// f is a continuous phase coordinate in [0, phases-1]. The timeline is linear
// in f; easing is applied exactly once, at draw time.

export function easeInOut(u) {
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function mapTtoF(t, n, holdS, moveS) {
  let rem = t;
  for (let p = 0; p < n; p++) {
    if (p > 0) {
      if (rem < moveS) {
        return p - 1 + Math.max(0, Math.min(1, rem / moveS));
      }
      rem -= moveS;
    }
    if (rem < holdS) return p;
    rem -= holdS;
  }
  return n - 1;
}

export function fToT(f, n, holdS, moveS) {
  const k = Math.min(n - 2, Math.floor(f));
  const u = Math.max(0, Math.min(1, f - k));
  return k * (holdS + moveS) + holdS + u * moveS;
}

export function buildFrameList(n, holdS, moveS, fps) {
  const out = [];
  const Hf = Math.max(1, Math.round(holdS * fps));
  const Tf = Math.max(1, Math.round(moveS * fps));
  for (let p = 0; p < n; p++) {
    if (p > 0) {
      for (let j = 1; j <= Tf; j++) out.push(p - 1 + j / Tf);
    }
    for (let j = 0; j < Hf; j++) out.push(p);
  }
  return out;
}
