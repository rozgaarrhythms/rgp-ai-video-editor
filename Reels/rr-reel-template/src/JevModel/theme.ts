import { Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const sec = (s: number): number => Math.round(s * FPS);

/**
 * 50/50 Geometry under Safezone
 * Screen height: 1920
 * Top safe margin: 180px
 * Bottom safe margin: 140px (under IG overlays)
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
  stage: '#070707',
  card: '#0E0E0E',
  cardHi: '#161616',
  cardPlate: '#111215',
  border: '#222328',
  borderHi: '#363842',
  red: BRAND.colors.signal,       // #F0313D
  cream: BRAND.colors.cream,     // #F5F0E8
  ink: '#FFFFFF',
  dim: '#8F8B82',
  sub: '#555555',
  green: '#38D07A',
  amber: '#FFB800',
  blue: '#3B82F6',
  cyan: '#06B6D4',
  purple: '#A855F7',
};

export const FONT = {
  black: BRAND.fonts.sans,
  serif: BRAND.fonts.serif,
  mono: 'JetBrains Mono, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const SHADOW = {
  card: '0 24px 60px rgba(0, 0, 0, 0.85)',
  glowRed: '0 0 32px rgba(240, 49, 61, 0.28)',
  glowCyan: '0 0 32px rgba(6, 182, 212, 0.25)',
  glowGreen: '0 0 32px rgba(56, 208, 122, 0.25)',
};

