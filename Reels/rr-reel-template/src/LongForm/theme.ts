/**
 * TYPE 4 tokens. Long-form 16:9, derived from BRAND, not invented beside it.
 *
 * Two grounds, because the format alternates between them all the way through:
 *
 *   PLATE   cream. Where explanation happens. Cutouts, connectors, diagrams.
 *   STAGE   near-black. Where footage and the presenter live.
 *
 * The accent differs by ground and that is not a style choice. BRAND.signal
 * (#F0313D) measures 2.9:1 on cream and fails, which is the same trap already
 * documented for Type 1.2, so the cream ground uses the deepened #CF2029.
 *
 * HIGHLIGHT is the one colour added beyond the RR palette. A document highlight
 * has to read as "read this line", and a red mark over body text reads as an
 * error instead. Amber is the only honest choice, and it is confined to the DOC
 * scene so it never competes with the accent.
 */
import { BRAND } from '../brand';

export const T4 = {
  plate: {
    ground: BRAND.colors.cream,      // #F5F0E8
    grid: '#D9D2C6',
    gridSoft: '#E5DFD4',
    ink: '#16140F',
    muted: '#6A6259',
    faint: '#9B9184',
    accent: '#CF2029',               // deepened: #F0313D fails on cream
    vignette: 'rgba(84,76,64,0.30)',
  },
  stage: {
    ground: '#0D0D0D',
    ink: BRAND.colors.cream,
    muted: '#8B847C',
    faint: '#57524C',
    accent: BRAND.colors.signal,     // #F0313D
    chip: 'rgba(13,13,13,0.86)',
  },
  highlight: '#FFD54A',
  fonts: {
    sans: '"Poppins", "HelveticaNeue", Helvetica, Arial, sans-serif',
    serif: '"Poppins", "HelveticaNeue", Helvetica, Arial, sans-serif',
    display: BRAND.fonts.sans,
  },
} as const;

/** 8-way stacked drop-shadow: the white sticker outline on every cutout. */
export const sticker = (r = 7, color = '#FFFFFF', shadow = true) => {
  const step = (Math.PI * 2) / 8;
  const ring = Array.from({ length: 8 }, (_, i) => {
    const x = (Math.cos(i * step) * r).toFixed(2);
    const y = (Math.sin(i * step) * r).toFixed(2);
    return `drop-shadow(${x}px ${y}px 0 ${color})`;
  }).join(' ');
  return shadow ? `${ring} drop-shadow(0 18px 26px rgba(60,50,38,0.30))` : ring;
};

/** Section-scoped easing. Everything in Type 4 uses these two and nothing else. */
export const EASE = {
  /** Arrivals. Firm, slightly eager, no bounce. */
  in: [0.16, 0.84, 0.28, 1] as const,
  /** Departures and drifts. Symmetrical. */
  both: [0.65, 0.05, 0.36, 1] as const,
};
