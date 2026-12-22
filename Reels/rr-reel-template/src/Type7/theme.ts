/**
 * Type 7 tokens: Mechanism Motion.
 *
 * Lifted from Jev 2 (the first build, src/Jev2/, frozen) and made shared. The
 * ground is near-black and every diagram is drawn in hairline white. Red is RR's
 * signal and is rationed: chips, arrowheads, active states, never a fill of any
 * size. Teal is "the other system" in any comparison, amber is measurement and
 * caveat only. Nothing else gets a colour; real assets bring their own.
 */
export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  stage: '#08080A',
  ink: '#FFFFFF',
  muted: 'rgba(255,255,255,0.62)',
  dim: 'rgba(255,255,255,0.38)',
  hair: 'rgba(255,255,255,0.30)',
  faint: 'rgba(255,255,255,0.14)',
  grid: 'rgba(255,255,255,0.052)',
  panel: 'rgba(255,255,255,0.035)',
  red: '#F0313D',
  teal: '#2BD9C4',
  amber: '#FFB020',
  dead: 'rgba(255,255,255,0.18)',
};

/**
 * House face: Plus Jakarta Sans for every label, readout and number (hard
 * rule, 3 Oct 2026; see BRAND.fonts.house). `mono` keeps its name so the kit's
 * call sites stay put, but it is no longer a monospace: numbers stay steady
 * through `fontVariantNumeric: 'tabular-nums'`, which Jakarta supports.
 */
export const FONT = {
  mono: '"PlusJakartaSans", system-ui, sans-serif',
  sans: '"PlusJakartaSans", system-ui, sans-serif',
  serif: '"CormorantGaramond", Georgia, serif',
};

/**
 * Minimum sizes at 1080 wide. Jev 2 ran labels at 18-21px and captions at 25px,
 * which is legible on a monitor and not on a phone held at arm's length. These
 * are the floor from Type 7's second build onward.
 */
export const TYPE = { eyebrow: 24, label: 24, caption: 31, readout: 64, hero: 150 };

/** 12-column lattice. Every box snaps to it. */
export const GRID = { margin: 60, col: 58, gutter: 24 };
export const cx = (n: number) => GRID.margin + n * (GRID.col + GRID.gutter);
export const cw = (n: number) => n * GRID.col + (n - 1) * GRID.gutter;

/**
 * The Type 5 invariant, inherited: carded speaker frames share a left edge, a
 * width and a bottom edge. Only the top edge moves.
 */
export const CARD = { x: 36, w: 1008, bottom: 1396, radius: 26 };

/** Instagram chrome. Nothing that must be read crosses these. */
export const SAFE = { top: 190, bottom: 1500 };

export const EASE = {
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  back: (t: number) => {
    const c = 1.70158, c3 = c + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  },
  step: (t: number) => (t < 1 ? 0 : 1),
};
