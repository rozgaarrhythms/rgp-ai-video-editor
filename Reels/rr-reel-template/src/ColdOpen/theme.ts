import { Easing, interpolate } from 'remotion';
import T from './timeline.json';

/**
 * ColdOpen: the 16:9 opening of EP1 "Why AI governance is necessary".
 * A glowing RR-red stage the whole way through; news pieces, a supercut,
 * a CRT shutdown, then the speaker with motion and Vox-style paper inserts.
 * Every time in this folder comes from timeline.json, which tools/build_timeline.py
 * writes from the music's measured beat grid and whisper word timings.
 */
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TL = T;
export const TOTAL_FRAMES = Math.round(T.total * FPS);

export const C = {
  ground: '#050405',
  red: '#F0313D',
  ember: '#FF5B4A',
  crimson: '#B3121F',
  wine: '#3E060D',
  ink: '#FFFFFF',
  muted: 'rgba(255,255,255,0.66)',
  dim: 'rgba(255,255,255,0.40)',
  hair: 'rgba(255,255,255,0.16)',
  cream: '#F5F0E8',
  // Vox paper. The accent on paper is the light-ground red, never #F0313D.
  paper: '#CDBF9F',
  paperDark: '#B8A987',
  paperInk: '#1A1A1A',
  paperRed: '#CF2029',
  mustard: '#D9A441',
};

/**
 * Every digit in the film is Plus Jakarta Sans (Manvendra, V2). "RRNum" is loaded with a
 * digits-only unicode-range and sits first in every stack, so numbers switch face
 * wherever they appear and every letter falls through to the house fonts.
 */
const NUM = '"RRNum", ';
export const FONT = {
  sans: NUM + '"HelveticaNeue", "Helvetica Neue", Helvetica, Arial, sans-serif',
  serif: NUM + '"CormorantGaramond", Georgia, serif',
  type: NUM + '"American Typewriter", "Courier New", monospace',
  mono: NUM + 'Menlo, ui-monospace, monospace',
};

/** Apple-style curves. `out` does the landing; `inOut` does the travel. */
export const EASE = {
  out: Easing.bezier(0.22, 1, 0.36, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.55, 0, 1, 0.45),
  spring: Easing.bezier(0.34, 1.56, 0.64, 1),
};

/** 0→1 over [at, at+dur] seconds, eased. */
export const ramp = (s: number, at: number, dur: number, e = EASE.out) =>
  interpolate(s, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e });

/** In, hold, out. */
export const pulse = (s: number, a: number, b: number, dIn = 0.35, dOut = 0.3) =>
  Math.min(ramp(s, a, dIn), 1 - ramp(s, b - dOut, dOut, EASE.in));

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Deterministic noise in [-1, 1]. */
export const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};
