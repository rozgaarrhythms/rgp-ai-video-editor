/**
 * TYPE 5: IN-FRAME MOTION. Geometry and palette.
 *
 * Type 1 cuts the speaker out of his room and stands him on a black void.
 * Type 5 does the opposite: the recording stays whole. The room was built on
 * purpose, so the edit reframes it rather than erasing it: the same clip
 * moving between three aspect ratios inside one 9:16 stage.
 *
 * THE ONE INVARIANT: every footage card shares a bottom edge at CARD.bottom
 * and a left edge at CARD.x. Only the top edge moves. That is what makes a
 * 16:9 → 1:1 → 4:5 reframe read as a camera decision instead of a cut, and it
 * is the Type 5 equivalent of Type 1's fixed caption y (which is also kept).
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
  card: '#131313',
  cardHi: '#1B1B1B',
  border: '#262626',
  borderHi: '#3A3A3A',
  muted: '#7A7A7A',
  dim: '#3D3D3D',
  green: '#38D07A',
  /**
   * The one colour outside the RR palette, and it is confined to the LinkedIn
   * glyph. The subject is a LinkedIn tool; the mark has to be the mark. It
   * never touches type, bars, or any other surface.
   */
  linkedin: '#0A66C2',
};

/**
 * Footage card. Shared left/width/bottom, per-layout height.
 *
 * Heights are the three proxies at CARD.w: 16:9 → 567, 1:1 → 1008, 4:5 → 1260.
 * Bottom 1396 is set by the two things that have to clear each other. The
 * caption must finish above Instagram's 1500 line, and the subject's chin,
 * which sits at 70.2% down every crop, must stay well above the caption. At
 * 1396 the tallest card (4:5) lands his chin at 1021 and the caption runs
 * 1432 to 1496: four hundred pixels of air, and nothing outside the safe zone.
 *
 * It also balances the frame. 292px of black above, 424 below, and the lower
 * 420 is exactly what the Instagram chrome covers, so the black there is not
 * empty, it is the part of the frame the app was always going to take.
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
  wide: 'linkedin/li-16x9.mp4',
  square: 'linkedin/li-1x1.mp4',
  tall: 'linkedin/li-4x5.mp4',
  motion: 'linkedin/li-16x9.mp4',
};

/**
 * Graphics band above the card. Only `wide` and `motion` leave it standing.
 * in `square` and `tall` the card has eaten it, and the graphic becomes a
 * lower third on the card's own bottom instead. Two homes, one rule choosing
 * between them: graphic size is the inverse of footage size.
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
 * The lower third, for when the card is too big to leave a band. 250 tall is
 * what fits between the subject's chin in a 1:1 crop (y=1096, the tightest of
 * the three) and the caption.
 */
export const LOWER = { x: 96, w: 888, h: 250, gap: 20 };

export const FONT = {
  black: BRAND.fonts.sans,
  serif: BRAND.fonts.serif,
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
