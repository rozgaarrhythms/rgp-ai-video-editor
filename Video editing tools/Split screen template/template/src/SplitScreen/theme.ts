import { Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const sec = (s: number): number => Math.round(s * FPS);

/**
 * 50/50 Geometry under Safezone
 * Screen: 1080 x 1920
 */
export const TOP_BOX = {
  x: 36,
  y: 180,
  w: 1008,
  h: 720,
  radius: 24,
};

export const CAPTION_BAND = {
  y: 915,
  h: 65,
};

export const BOT_BOX = {
  x: 120,
  y: 990,
  w: 840,
  h: 780,
  radius: 24,
};

export const SAFE = {
  top: 160,
  bottom: 1820,
  left: 36,
  right: 1044,
};

export const C = {
  stage: BRAND.colors.stage,
  card: BRAND.colors.card,
  cardHi: BRAND.colors.cardHi,
  border: BRAND.colors.border,
  borderHi: BRAND.colors.borderHi,
  red: BRAND.colors.signal,
  cream: BRAND.colors.cream,
  ink: BRAND.colors.ink,
  dim: BRAND.colors.dim,
  green: BRAND.colors.green,
  blue: BRAND.colors.blue,
};

export const FONT = {
  black: BRAND.fonts.black,
  sans: BRAND.fonts.sans,
  mono: BRAND.fonts.mono,
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const SHADOW = {
  card: '0 24px 60px rgba(0, 0, 0, 0.85)',
  glowRed: '0 0 32px rgba(240, 49, 61, 0.3)',
};

