/**
 * Path maths for the wire grammar.
 *
 * Every connector in this film is orthogonal with one rounded elbow, and every
 * connector can carry packets. Both need the same thing: a path that can be
 * DRAWN (a d string plus its length, for strokeDashoffset) and SAMPLED (a
 * point at parameter t, for the travelling dot). Deriving both from one
 * description is what keeps a packet on its own wire instead of near it.
 */
export type Pt = { x: number; y: number };

export type Path = {
  d: string;
  len: number;
  /** Position at t in 0..1, measured along the polyline, not along the curve. */
  at: (t: number) => Pt;
  /** Direction at t, for pointing an arrowhead. */
  dir: (t: number) => number;
};

const dist = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

/** Build a Path from a polyline, rounding every interior corner by `r`. */
export function poly(points: Pt[], r = 14): Path {
  const pts = points.filter((p, i) => i === 0 || dist(p, points[i - 1]) > 0.5);
  if (pts.length < 2) {
    const p = pts[0] ?? { x: 0, y: 0 };
    return { d: `M${p.x} ${p.y}`, len: 0, at: () => p, dir: () => 0 };
  }

  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i], a = pts[i - 1], b = pts[i + 1];
    const ra = Math.min(r, dist(a, p) / 2), rb = Math.min(r, dist(b, p) / 2);
    const ua = { x: (a.x - p.x) / dist(a, p), y: (a.y - p.y) / dist(a, p) };
    const ub = { x: (b.x - p.x) / dist(b, p), y: (b.y - p.y) / dist(b, p) };
    d += ` L${p.x + ua.x * ra} ${p.y + ua.y * ra}`;
    d += ` Q${p.x} ${p.y} ${p.x + ub.x * rb} ${p.y + ub.y * rb}`;
  }
  d += ` L${pts[pts.length - 1].x} ${pts[pts.length - 1].y}`;

  const segs = pts.slice(1).map((p, i) => dist(pts[i], p));
  const len = segs.reduce((a, b) => a + b, 0);

  const walk = (t: number) => {
    let want = Math.max(0, Math.min(1, t)) * len;
    for (let i = 0; i < segs.length; i++) {
      if (want <= segs[i] || i === segs.length - 1) {
        const k = segs[i] ? want / segs[i] : 0;
        const a = pts[i], b = pts[i + 1];
        return { i, p: { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k } };
      }
      want -= segs[i];
    }
    return { i: 0, p: pts[0] };
  };

  return {
    d,
    len,
    at: (t) => walk(t).p,
    dir: (t) => {
      const { i } = walk(t);
      const a = pts[i], b = pts[i + 1];
      return Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI);
    },
  };
}

/**
 * The house connector: leave `a` sideways, turn once, arrive at `b`.
 * `mode` picks which axis moves first, which is the difference between a wire
 * that looks routed and one that looks dropped in.
 */
export function elbow(a: Pt, b: Pt, mode: 'hv' | 'vh' | 'hvh' | 'vhv' = 'hv', r = 14): Path {
  if (mode === 'hv') return poly([a, { x: b.x, y: a.y }, b], r);
  if (mode === 'vh') return poly([a, { x: a.x, y: b.y }, b], r);
  if (mode === 'hvh') {
    const mx = (a.x + b.x) / 2;
    return poly([a, { x: mx, y: a.y }, { x: mx, y: b.y }, b], r);
  }
  const my = (a.y + b.y) / 2;
  return poly([a, { x: a.x, y: my }, { x: b.x, y: my }, b], r);
}

/** Deterministic noise, so "random" scatter is identical on every render. */
export function rnd(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
