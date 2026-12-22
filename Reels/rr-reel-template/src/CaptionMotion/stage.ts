/**
 * TYPE 6: CAPTION MOTION. 16:9 master.
 *
 * Type 5 reframes the speaker and lets motion design take whatever room that
 * leaves. Type 6 does the same thing, but the captions are the subject rather
 * than a label, and the frame is landscape.
 *
 * The recording is 16:9 and stays 16:9. An earlier pass cropped it to 9:16 and
 * filled the sides with a blurred copy of itself; Manvendra's note on that was that it
 * defeats the point of the video, and he is right. Blur is what you reach for
 * when the frame is the wrong shape. The fix is to stop making it the wrong
 * shape.
 *
 * There is no Instagram chrome here, so nothing is reserved at the bottom. What
 * replaces the safe zone as the governing constraint is simpler: the captions
 * and the motion design must never want the same pixels. Each layout below
 * answers that by naming one region for each.
 */
import { Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

export const C = {
  stage: '#070707',
  ink: '#FFFFFF',
  red: BRAND.colors.signal,
  cream: BRAND.colors.cream,
  card: '#121212',
  cardHi: '#1A1A1A',
  border: '#272727',
  borderHi: '#3C3C3C',
  muted: 'rgba(255,255,255,0.80)',
  dim: 'rgba(255,255,255,0.42)',
  green: '#38D07A',
  blue: '#4C8DFF',
};

export type Layout =
  /** He fills the frame. Captions ride the lower third. */
  | 'full'
  /** 9:16 card on the right, rounded and padded. Motion design owns the left. */
  | 'right'
  /** Mirror of `right`, so the format can breathe without repeating itself. */
  | 'left'
  /** No speaker at all. Graphics take the frame. Keep these short. */
  | 'motion';

/** The padded 9:16 card. Height first, everything else follows from it. */
export const PAD = 56;
export const CARD_H = H - PAD * 2;                 // 968
export const CARD_W = Math.round((CARD_H * 9) / 16); // 545
export const CARD_R = 26;

export const SLOT = {
  right: { x: W - PAD - CARD_W, y: PAD, w: CARD_W, h: CARD_H },
  left: { x: PAD, y: PAD, w: CARD_W, h: CARD_H },
};

/** The region motion design may use, per layout. Captions never enter it. */
export const STAGE_ZONE: Record<Layout, { x: number; y: number; w: number; h: number }> = {
  full: { x: 120, y: 84, w: 1680, h: 520 },
  right: { x: PAD + 46, y: 132, w: W - CARD_W - PAD * 2 - 120, h: 700 },
  left: { x: CARD_W + PAD * 2 + 46, y: 132, w: W - CARD_W - PAD * 2 - 120, h: 700 },
  motion: { x: 150, y: 120, w: 1620, h: 840 },
};

/**
 * Where the caption block is centred, per layout.
 *
 * In `full` it sits low, across his chest, because that is the only place in a
 * head-and-shoulders frame that is neither his face nor empty ceiling. In the
 * card layouts it moves into the open half and sits lower than the graphic, so
 * the eye reads the picture and then the words.
 */
export const CAP: Record<Layout, { cx: number; cy: number; maxW: number; align: 'center' | 'left' }> = {
  full: { cx: W / 2, cy: 884, maxW: 1500, align: 'center' },
  right: { cx: PAD + 46 + (W - CARD_W - PAD * 2 - 120) / 2, cy: 900, maxW: 1080, align: 'center' },
  left: { cx: CARD_W + PAD * 2 + 46 + (W - CARD_W - PAD * 2 - 120) / 2, cy: 900, maxW: 1080, align: 'center' },
  motion: { cx: W / 2, cy: 916, maxW: 1560, align: 'center' },
};

/**
 * Type sizes are smaller than the 9:16 build. A 208px hero was right when the
 * frame was 1080 wide; at 1920 the same word would run the whole width and stop
 * being a word you read and start being a banner.
 */
export const TYPE = { hero: 122, small: 38 };

/** The gradients Manvendra approved, unchanged. */
export const GRADIENTS: string[] = [
  'linear-gradient(103deg, #FF5A47 0%, #F0313D 46%, #C2172A 100%)',
  'linear-gradient(101deg, #FFF3D2 0%, #F2C75C 52%, #D89A2B 100%)',
  'linear-gradient(98deg,  #FFFFFF 0%, #EFE7D8 44%, #BDAE96 100%)',
  'linear-gradient(105deg, #FF8E6B 0%, #F0313D 58%, #B4184A 100%)',
  'linear-gradient(100deg, #FFE9B8 0%, #F0313D 78%, #A3132A 100%)',
];

export const FONT = { sans: BRAND.fonts.sans, serif: BRAND.fonts.serif };

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export const SHADOW = {
  card: '0 34px 90px rgba(0,0,0,0.78)',
  panel: '0 20px 52px rgba(0,0,0,0.66)',
};
