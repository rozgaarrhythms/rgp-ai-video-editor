/**
 * TYPE 5: IN-FRAME MOTION — Google AI Hacked Three Companies.
 *
 * THE ONE INVARIANT: every footage card shares a bottom edge at CARD.bottom (1396)
 * and a left edge at CARD.x (36). Only the top edge moves.
 *
 * Subject center is at X = 948 of 1920 (49.4%), so:
 * - wide: 49.4%
 * - square: 50.0% (crop centered at 948)
 * - tall: 50.0% (crop centered at 948)
 */
import { Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const sec = (s: number): number => Math.round(s * FPS);

/** IG chrome. Nothing that must be read may sit outside this. */
export const SAFE = { top: 250, bottom: 1500, left: 60, right: 1020 };

export const C = {
  stage: '#070707',
  ink: '#FFFFFF',
  red: BRAND.colors.signal,
  cream: BRAND.colors.cream,
  card: '#121316',
  cardHi: '#1C1E24',
  border: '#262930',
  borderHi: '#3B3F4A',
  muted: '#8A8F9D',
  dim: '#404552',
  green: '#38D07A',
  amber: '#FFB800',
  cyan: '#00E5FF',
  // Google brand accents
  googleBlue: '#4285F4',
  googleRed: '#EA4335',
  googleYellow: '#FBBC05',
  googleGreen: '#34A853',
};

/**
 * Footage card. Shared left/width/bottom, per-layout height.
 */
export const CARD = { x: 36, w: 1008, bottom: 1396, radius: 26 };

export type Layout = 'wide' | 'square' | 'tall' | 'motion';

/** Height of the footage card in each layout. `motion` hides it. */
export const CARD_H: Record<Layout, number> = {
  wide: 567,
  square: 1008,
  tall: 1260,
  motion: 567,
};

/** Which proxy each layout plays. All three are frame-locked to the source. */
export const CARD_SRC: Record<Layout, string> = {
  wide: 'googleai/googleai-16x9.mp4',
  square: 'googleai/googleai-1x1.mp4',
  tall: 'googleai/googleai-4x5.mp4',
  motion: 'googleai/googleai-16x9.mp4',
};

/**
 * Graphics band above the card in `wide` and `motion`.
 */
export const BAND = {
  top: 292,
  bottom: 800,
  left: 60,
  right: 1020,
  captionY: 1432,
  progressY: 1394,
};
export const BAND_W = BAND.right - BAND.left;
export const BAND_H = BAND.bottom - BAND.top;

/**
 * Lower third on the card's bottom in `square` and `tall`.
 */
export const LOWER = { x: 96, w: 888, h: 250, gap: 20 };

export const FONT = {
  black: BRAND.fonts.sans,
  serif: BRAND.fonts.serif,
  mono: 'SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const SHADOW = {
  card: '0 28px 80px rgba(0,0,0,0.85)',
  panel: '0 22px 56px rgba(0,0,0,0.72)',
  chip: '0 14px 34px rgba(0,0,0,0.8)',
  caption: '0 4px 26px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)',
};

