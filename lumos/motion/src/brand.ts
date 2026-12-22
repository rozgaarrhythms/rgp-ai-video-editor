// Lumos3D brand tokens for motion. Source of truth: Brand/brand-system.md + Brand/tokens.json.
import { staticFile } from 'remotion';

export const C = {
  ink: '#0B0D17',
  night: '#121528',
  navy: '#232C80',
  indigoDeep: '#3443C9',
  indigo: '#5468FF',
  periwinkle: '#8F9CFF',
  lavender: '#C7CEFF',
  mist: '#F2F5FF',
  white: '#FFFFFF',
  glow: '#FFBF80', // lamp light: only ever used for light, never for UI
  emblem: '#F1CB16',
};

// the logo's "o": six layers, light to deep. Used for wipes, rules, stripes.
export const LAYERS = [C.lavender, C.periwinkle, C.indigo, C.indigoDeep, C.navy, C.ink];

export const FONT_FACES = `
@font-face { font-family: 'Archivo'; src: url('${staticFile('fonts/Archivo.ttf')}') format('truetype');
  font-weight: 100 900; font-stretch: 62% 125%; }
@font-face { font-family: 'DM Sans'; src: url('${staticFile('fonts/DMSans.ttf')}') format('truetype');
  font-weight: 100 1000; }
`;

export const T = {
  display: { fontFamily: 'Archivo', fontStretch: '125%', fontWeight: 800, letterSpacing: '-0.02em' } as const,
  title: { fontFamily: 'Archivo', fontStretch: '112%', fontWeight: 700, letterSpacing: '-0.01em' } as const,
  kicker: { fontFamily: 'Archivo', fontStretch: '100%', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase' } as const,
  body: { fontFamily: 'DM Sans', fontWeight: 500, letterSpacing: '0' } as const,
};

// Instagram 9:16 safe zone (RR hard rule): x 80-1000, y 250-1500, nothing right of 887 below y 860.
export const SAFE = { x0: 80, x1: 1000, y0: 250, y1: 1500, railX: 887, railY: 860 };
