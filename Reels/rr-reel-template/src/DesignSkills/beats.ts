/**
 * Beat sheet for "3 Design Skills" (001).
 *
 * Times are seconds against the source recording, taken from the ElevenLabs
 * word timings in Main Files/001-design skills/data/transcript.json. Every
 * boundary lands on the first frame of a spoken anchor word so the asset swap
 * reads as caused by the sentence rather than floating next to it.
 */

export type BeatId =
  | 'hook'
  | 'commandGrid'
  | 'commandPills'
  | 'pointAtPage'
  | 'shipsProduction'
  | 'antiSlop'
  | 'llmRow'
  | 'briefScan'
  | 'designLanguage'
  | 'hallucinated'
  | 'figmaIngest'
  | 'emilCard'
  | 'yearsOfCraft'
  | 'animateBanner'
  | 'elementPosition'
  | 'textSpacing'
  | 'andSoForth'
  | 'summary'
  | 'ctaComment'
  | 'ctaYouTube';

export type Beat = { id: BeatId; start: number; end: number; anchor: string };

export const BEATS: Beat[] = [
  { id: 'hook', start: 0.0, end: 6.94, anchor: 'these three design skills' },
  { id: 'commandGrid', start: 6.94, end: 10.3, anchor: 'twenty-three design commands' },
  { id: 'commandPills', start: 10.3, end: 14.6, anchor: 'audit, polish, bolder, quieter, animate' },
  { id: 'pointAtPage', start: 14.6, end: 17.14, anchor: 'point it at a page' },
  { id: 'shipsProduction', start: 17.14, end: 19.5, anchor: 'production code, not prototype' },
  { id: 'antiSlop', start: 19.5, end: 24.1, anchor: 'anti-slop skill' },
  { id: 'llmRow', start: 24.1, end: 30.24, anchor: 'Codex, Claude Code, GLM 5.2' },
  { id: 'briefScan', start: 30.24, end: 36.28, anchor: 'reads your whole brief' },
  { id: 'designLanguage', start: 36.28, end: 41.78, anchor: 'implication and design language' },
  { id: 'hallucinated', start: 41.78, end: 46.9, anchor: 'instead of being hallucinated' },
  { id: 'figmaIngest', start: 46.9, end: 53.72, anchor: 'Figma links, designs on the internet' },
  { id: 'emilCard', start: 53.72, end: 60.0, anchor: 'Emil Kowalski design skills' },
  { id: 'yearsOfCraft', start: 60.0, end: 66.24, anchor: 'years of experience, train your LLM' },
  { id: 'animateBanner', start: 66.24, end: 71.68, anchor: 'top banner needs to be animated' },
  { id: 'elementPosition', start: 71.68, end: 75.4, anchor: 'placing of the elements' },
  { id: 'textSpacing', start: 75.4, end: 80.44, anchor: 'text and subtext, exact spacing' },
  { id: 'andSoForth', start: 80.44, end: 81.16, anchor: 'and so on and so forth' },
  // Runs 0.6s past the spoken line so the third stamp is actually seen before
  // the hero cut takes the frame.
  { id: 'summary', start: 81.16, end: 87.9, anchor: 'builds it / kills generic / feels expensive' },
  { id: 'ctaComment', start: 87.9, end: 91.5, anchor: 'Comment design, I send the links' },
  { id: 'ctaYouTube', start: 91.5, end: 96.94, anchor: 'long-form YouTube video in your DM' },
];

export type Section = { label: string; index: number; start: number; end: number };

/** Drives the chip and the minimap's highlighted row. */
export const SECTIONS: Section[] = [
  { label: 'Impeccable', index: 1, start: 6.94, end: 19.5 },
  { label: 'Taste', index: 2, start: 19.5, end: 53.72 },
  { label: 'Emil Kowalski', index: 3, start: 53.72, end: 81.16 },
  { label: 'In short', index: 0, start: 81.16, end: 87.9 },
  { label: 'Save this', index: 0, start: 87.9, end: 96.94 },
];

/**
 * Windows where the speaker scales up and owns the frame. Placed on lines
 * that carry no visual proof, so cutting to a face is the strongest option.
 */
export const HERO_WINDOWS: [number, number][] = [
  [28.6, 30.24], // "any LLM that you are using right now"
  [51.9, 55.56], // crosses the Taste → Emil section change
  [80.44, 81.16], // "and so on and so forth"
  [87.9, 89.4], // the payoff line into the ask
  [93.6, 96.94], // sign-off
];

export const TOTAL_SECONDS = 96.94;
