/**
 * Beat sheet for "Edit by talking to Claude" (002 — video-use).
 *
 * Times are seconds against the source recording, from the ElevenLabs word
 * timings in Main Files/002- video with claude/data/transcript.json. Every
 * boundary is the first frame of a spoken anchor word.
 *
 * 50.6s, 15 beats, 3.4s average — tighter than 001 because the script is a
 * process and each step earns its own picture.
 */
import type { Section } from '../type1/chrome';

export type BeatId =
  | 'hook'
  | 'skillCard'
  | 'dropIn'
  | 'plainEnglish'
  | 'approve'
  | 'fillerWords'
  | 'wordBoundary'
  | 'fade30'
  | 'noPop'
  | 'finish'
  | 'bestPart'
  | 'selfReview'
  | 'checklist'
  | 'threePasses'
  | 'cta';

export type Beat = { id: BeatId; start: number; end: number; anchor: string };

export const BEATS: Beat[] = [
  { id: 'hook', start: 0.0, end: 5.3, anchor: 'no timelines, no preset' },
  { id: 'skillCard', start: 5.3, end: 7.6, anchor: 'a skill called Video Use' },
  { id: 'dropIn', start: 7.6, end: 11.06, anchor: 'drop in raw footage, it transcribes' },
  { id: 'plainEnglish', start: 11.06, end: 14.24, anchor: 'tells you in plain English' },
  { id: 'approve', start: 14.24, end: 16.46, anchor: 'you approve, it builds the edit' },
  { id: 'fillerWords', start: 16.46, end: 19.66, anchor: 'pulls filler words and retakes' },
  { id: 'wordBoundary', start: 19.66, end: 21.92, anchor: 'never cuts inside a word' },
  { id: 'fade30', start: 21.92, end: 25.24, anchor: 'thirty-millisecond fade' },
  { id: 'noPop', start: 25.24, end: 28.44, anchor: 'so you never hear a pop' },
  { id: 'finish', start: 28.44, end: 33.98, anchor: 'grades, captions, animation' },
  // Pure delivery. The hero window covers it entirely, so there is nothing to draw.
  { id: 'bestPart', start: 33.98, end: 36.64, anchor: 'here is the best part' },
  { id: 'selfReview', start: 36.64, end: 39.64, anchor: 'goes back through its own render' },
  { id: 'checklist', start: 39.64, end: 43.22, anchor: 'jumps, pops, hidden captions' },
  { id: 'threePasses', start: 43.22, end: 46.6, anchor: 'fixes them up to three times' },
  { id: 'cta', start: 46.6, end: 50.56, anchor: 'comment "edit"' },
];

/** Drives the chip and the minimap's highlighted row. */
export const SECTIONS: Section[] = [
  { label: 'The skill', index: 1, start: 5.3, end: 16.46 },
  { label: 'The cut', index: 2, start: 16.46, end: 28.44 },
  { label: 'The finish', index: 3, start: 28.44, end: 33.98 },
  { label: 'It checks itself', index: 4, start: 33.98, end: 46.6 },
  { label: 'Save this', index: 0, start: 46.6, end: 50.56 },
];

export const MINIMAP = ['The skill', 'The cut', 'The finish', 'It checks itself'];

/**
 * Two windows over 50s. Both sit on lines that carry no visual proof, where
 * cutting to a face is the strongest option.
 */
export const HERO_WINDOWS: [number, number][] = [
  [33.98, 36.64], // "here is the best part that got me"
  [46.6, 48.2], // "so if you want this" — clears before the CTA lands
];

export const TOTAL_SECONDS = 50.56;
