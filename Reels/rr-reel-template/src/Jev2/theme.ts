/**
 * Jev 2 tokens.
 *
 * The ground is near-black and every diagram is drawn in hairline white, which
 * is lifted straight off the source Diogo plate: white 1px strokes, mono
 * labels, detached corner marks. Red is RR's signal and is rationed - chips,
 * arrowheads, active states, never a fill of any size.
 *
 * The clone's seamless is a warm brick red (#BA4936 raw, hotter after the
 * proxy's +8% saturation). It is deliberately the ONLY large warm area in the
 * film, so every entrance he makes is a colour event. Do not try to hue-match
 * it to C.red; photographic red next to vector red is the point.
 */
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  stage: '#08080A',
  ink: '#FFFFFF',
  muted: 'rgba(255,255,255,0.54)',
  dim: 'rgba(255,255,255,0.30)',
  hair: 'rgba(255,255,255,0.26)',
  faint: 'rgba(255,255,255,0.13)',
  grid: 'rgba(255,255,255,0.052)',
  panel: 'rgba(255,255,255,0.035)',
  /** RR signal. Chips, arrowheads, the one active thing. */
  red: '#F0313D',
  /** The other system in any comparison: GPT/Claude, the generative side. */
  teal: '#2BD9C4',
  /** Caveats and measurement only. */
  amber: '#FFB020',
  dead: 'rgba(255,255,255,0.18)',
};

export const FONT = {
  mono: 'Menlo, "SF Mono", ui-monospace, monospace',
  sans: '"HelveticaNeue", Helvetica, Arial, sans-serif',
  serif: '"CormorantGaramond", Georgia, serif',
};

/**
 * 12-column lattice. Every box in the film snaps to it, which is what stops
 * thirty beats of free-drawn diagram from looking free-drawn.
 */
export const GRID = { margin: 60, col: 58, gutter: 24 };
export const cx = (n: number) => GRID.margin + n * (GRID.col + GRID.gutter);
export const cw = (n: number) => n * GRID.col + (n - 1) * GRID.gutter;

/**
 * The Type 5 invariant, inherited: every clone card shares a left edge, a
 * width and a bottom edge. Only the top edge moves, so a 16:9 -> 4:5 change
 * reads as a camera decision rather than a cut.
 */
export const CARD = { x: 36, w: 1008, bottom: 1396, radius: 26 };

/** Instagram chrome. Nothing that must be read crosses these. */
export const SAFE = { top: 190, bottom: 1500 };

export const EASE = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  /** Overshoots once and settles. For anything that LANDS. */
  back: (t: number) => {
    const c = 1.70158, c3 = c + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
  /** No ease at all. For snaps and hard cuts. */
  step: (t: number) => (t < 1 ? 0 : 1),
};
