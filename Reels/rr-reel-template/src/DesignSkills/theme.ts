import React from 'react';
import { Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/**
 * TWO GROUNDS, ONE FORMAT.
 *
 * Type 1 is the dark build: black stage, cream and red on top. Type 1.2 is the
 * same format on a light ground, ported from the palette proven on
 * Video-Architecture.html. Bands, timing, motion, typography and the speaker
 * treatment are identical. Only the ink changes.
 *
 * Every token below is read through a CSS custom property, which is why the
 * ~180 `C.x` call sites across shell, scenes and primitives never had to
 * change: `C.red` emits `var(--c-red)`, and the Stage root defines what that
 * resolves to. Swapping the theme is one object, set in one place.
 *
 * Tokens come in two kinds. The first eleven are ink, and have an obvious
 * counterpart on either ground. The rest are GROUND-DEPENDENT: scrims,
 * vignettes, lifts and shadows that only exist because of what is behind them.
 * Those cannot be inverted arithmetically, they have to be re-chosen, which is
 * most of the work in a second theme and the reason a naive invert looks wrong.
 */
type Ink = {
  stage: string; ink: string; red: string; cream: string;
  card: string; cardHi: string; border: string; borderHi: string;
  muted: string; dim: string; green: string;
  /* ground-dependent below */
  lift: string; vigTop: string; vigBot: string;
  shadowChip: string; shadowCard: string; shadowPlate: string; shadowPanel: string;
  shadowSm: string; shadowMd: string; shadowLg: string;
  capShadow: string; cardEdge: string; plateEdge: string;
  halo: string; speakerFx: string;
  off: string; warmOff: string; warmOffEdge: string; redFade: string;
};

const DARK: Ink = {
  stage: BRAND.colors.stage,
  ink: BRAND.colors.ink,
  red: BRAND.colors.signal,
  cream: BRAND.colors.cream,
  card: '#131313',
  cardHi: '#1B1B1B',
  border: '#262626',
  borderHi: '#3A3A3A',
  muted: '#6E6E6E',
  dim: '#3D3D3D',
  green: '#38D07A',

  lift: 'rgba(255,255,255,0.045)',
  vigTop: 'rgba(0,0,0,0.55)',
  vigBot: 'rgba(0,0,0,0.5)',
  shadowChip: '0 18px 44px rgba(0,0,0,0.8)',
  shadowCard: '0 -24px 70px rgba(0,0,0,0.85)',
  shadowPlate: '0 30px 80px rgba(0,0,0,0.85)',
  shadowPanel: '0 24px 60px rgba(0,0,0,0.7)',
  shadowSm: '0 10px 26px rgba(0,0,0,0.6)',
  shadowMd: '0 14px 34px rgba(0,0,0,0.6)',
  shadowLg: '0 20px 48px rgba(0,0,0,0.7)',
  capShadow: '0 4px 26px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)',
  cardEdge: 'rgba(255,244,214,0.13)',
  plateEdge: 'rgba(255,255,255,0.04)',
  halo: 'rgba(255,226,158,0.15)',
  speakerFx:
    'drop-shadow(0 0 30px rgba(255,241,206,0.22)) drop-shadow(0 0 90px rgba(255,214,130,0.12)) drop-shadow(0 20px 48px rgba(0,0,0,0.92))',
  off: '#0C0C0C',
  warmOff: '#171012',
  warmOffEdge: '#5A2129',
  redFade: '#3A1016',
};

/**
 * The light ground. Values ported verbatim from Video-Architecture.html, which
 * is where this palette was proven and approved.
 *
 * The accent deepens from #F0313D to #CF2029. That is not a style preference:
 * the bright red reads at 2.9:1 on beige and fails, the deeper one reads 4.9:1.
 * An accent that works on black rarely survives the move to a light ground
 * unchanged, and this is the single most important value on the board.
 *
 * The speaker glow inverts in kind, not in value. On black, a warm halo lifts
 * him off the ground. On beige a halo is invisible, so the same job is done by
 * a grounding shadow underneath. The cutout itself, its matte, scale and room
 * card, is untouched: Manvendra's call, and correct, since changing it too would make
 * this a different format rather than a different palette.
 */
const LIGHT: Ink = {
  stage: '#EFE9DE',
  ink: '#16140F',
  red: '#CF2029',
  cream: '#2A2620',
  card: '#FAF6EF',
  cardHi: '#F3EDE2',
  border: '#CFC2AC',
  borderHi: '#AD9F87',
  muted: '#6A6259',
  dim: '#8C8172',
  green: '#1E8A4C',

  lift: 'rgba(255,255,255,0.5)',
  vigTop: 'rgba(120,104,80,0.17)',
  vigBot: 'rgba(120,104,80,0.14)',
  shadowChip: '0 14px 34px rgba(74,60,38,0.20)',
  shadowCard: '0 -20px 56px rgba(74,60,38,0.22)',
  shadowPlate: '0 24px 64px rgba(74,60,38,0.24)',
  shadowPanel: '0 18px 46px rgba(74,60,38,0.20)',
  shadowSm: '0 8px 20px rgba(74,60,38,0.19)',
  shadowMd: '0 12px 28px rgba(74,60,38,0.21)',
  shadowLg: '0 16px 40px rgba(74,60,38,0.22)',
  capShadow: '0 2px 12px rgba(255,252,246,0.95), 0 1px 3px rgba(255,252,246,0.9)',
  cardEdge: 'rgba(60,48,32,0.16)',
  plateEdge: 'rgba(60,48,32,0.06)',
  halo: 'rgba(120,100,70,0.16)',
  speakerFx:
    'drop-shadow(0 10px 26px rgba(74,60,38,0.26)) drop-shadow(0 30px 70px rgba(74,60,38,0.16))',
  off: '#E5DCCC',
  warmOff: '#F6E6E3',
  warmOffEdge: '#D9B3B2',
  redFade: '#EFC7C4',
};

export const THEMES = { dark: DARK, light: LIGHT };
export type ThemeName = keyof typeof THEMES;

/** Every token, as the custom property that resolves it. */
export const C = Object.fromEntries(
  Object.keys(DARK).map((k) => [k, `var(--c-${k})`])
) as Ink;

/** Put this on the Stage root. It is what `var(--c-*)` reads. */
export const themeVars = (t: ThemeName): React.CSSProperties =>
  Object.fromEntries(
    Object.entries(THEMES[t]).map(([k, v]) => [`--c-${k}`, v])
  ) as React.CSSProperties;

/**
 * The stage is divided into fixed bands. Nothing ever moves between them,
 * which is what makes the every-3-second asset swaps feel calm instead of
 * chaotic — only the contents of MOTION change.
 *
 * V2 raised everything against `Safeguarding Rules/04-Safe-zone-guide.png`:
 * Instagram covers the bottom 420px and the top 250px, so the speaker's face
 * must finish above y=1500. V1 put his head at 1518 and buried it.
 */
export const BAND = {
  chipY: 258,
  chipH: 76,
  motionTop: 372,
  motionBottom: 1022,
  motionLeft: 72,
  motionRight: 1008,
  captionY: 1058,
};

/** IG chrome. Nothing that must be read may sit outside this. */
export const SAFE = { top: 250, bottom: 1500, left: 70, right: 1025 };

/**
 * The room card: the recording's own background, graded down, with rounded
 * top corners and a straight bottom that bleeds off the frame. The speaker is
 * anchored above its top edge so he breaks out of it.
 */
export const CARD = {
  top: 1300,
  left: 44,
  width: 992,
  radius: 28,
  bleed: 40,
};
export const MOTION_W = BAND.motionRight - BAND.motionLeft;
export const MOTION_H = BAND.motionBottom - BAND.motionTop;

/**
 * Speaker plate geometry for the 001 shoot (crop 1400:960:520:120).
 *
 * The anchor is the point that stays put as the speaker scales between strip
 * and hero, so headY below reads as "put the anchor here". These four numbers
 * and the two headY values were tuned together against this footage — for a
 * new shoot run `tools/measure_subject.py build/speaker/<slug>-matte.mov` to
 * get a starting crop and anchor, then re-check a strip and a hero still.
 */
export const PLATE = { w: 1400, h: 960, anchorX: 560, anchorY: 260 };

/**
 * headY is literally where the top of his head lands on the 1920 stage.
 *
 * strip 1156 puts his head 144px clear of the card's top edge (he breaks out
 * of it) and his whole face above the 1500 safe line. hero is unchanged from
 * V1 — that framing was already right.
 */
export const SPEAKER_MODE = {
  strip: { scale: 1.3, headY: 1156 },
  hero: { scale: 2.0, headY: 1004 },
};

export const FONT = {
  black: BRAND.fonts.sans,
  serif: BRAND.fonts.serif,
};

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const sec = (s: number): number => Math.round(s * FPS);
