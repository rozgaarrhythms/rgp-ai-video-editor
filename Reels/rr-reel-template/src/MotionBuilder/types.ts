// The shape build.py emits (src/MotionBuilder/videos/v<id>.json). Times are seconds on the VO clock.
export type MBWord = { w: string; s: number; e: number };
export type MBBeat = {
  n: number; term: string; demo: string; line: string;
  before?: string; after?: string;
  s: number; e: number; matched: boolean;
  ws?: number;          // heard start of the term's first word (beat 1's s is forced to 0)
  card?: string;        // fullCards: the card component's name (BrainBox084 CARD_MAP)
  k?: Record<string, number>;   // fullCards: inner beats, seconds after s, keyed to words
};
export type MBCta = {
  match: string; word: string; s: number; e: number;
  pdf_title?: string; pdf_sub?: string; note?: string;
  card?: string; k?: Record<string, number>;
};
export type MBVideo = {
  id: string; comp: string; slug: string; layout: string;
  title: string; subtitle: string;
  fps: number; total_s: number; frames: number; end_frames: number;
  voice: string; mix: string;
  beats: MBBeat[]; cta: MBCta; words: MBWord[];
  title_lines?: string[];          // splitFace: the hook headline, one entry per line
  face?: string | null;            // splitFace: Manvendra's normalised clip (public path); null = grey silhouette
  captions?: MBCaption[];          // splitFace: spoken-word chunks for the caption pill
};
export type MBCaption = { t: string; s: number; e: number; w?: { w: string; s: number }[]; hot?: number };

/** Every demo preset gets the same props. `T` is beat time scaled so the action fits the beat (see kit.demoClock). */
export type DemoProps = { T: number; t: number; dur: number; side: 'before' | 'after' };
export type Demo = React.FC<DemoProps>;
