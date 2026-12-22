/**
 * Beat sheet for "Google AI Hacked Three Companies".
 *
 * Locked to spoken anchors from the Whisper word-level timestamps.
 * The recording stays whole; only the card ratio and graphics change on boundaries.
 */
import { Layout } from './theme';

export type BeatId =
  | 'breach'
  | 'weapon'
  | 'contrast'
  | 'governance'
  | 'model'
  | 'patch'
  | 'restricted'
  | 'provoke'
  | 'dossier'
  | 'cta';

export type Beat = {
  id: BeatId;
  start: number;
  end: number;
  layout: Layout;
  anchor: string;
};

export const BEATS: Beat[] = [
  { id: 'breach',     start: 0.00,  end: 4.50,  layout: 'wide',   anchor: "Google's AI just hacked three companies" },
  { id: 'weapon',     start: 4.50,  end: 8.90,  layout: 'square', anchor: 'cybersecurity weapon' },
  { id: 'contrast',   start: 8.90,  end: 13.70, layout: 'wide',   anchor: 'OpenAI vs Google' },
  { id: 'governance', start: 13.70, end: 17.96, layout: 'tall',   anchor: 'everyday news until AI governance kicks in' },
  { id: 'model',      start: 17.96, end: 24.20, layout: 'wide',   anchor: 'Gemini 3.8 Flash Cyber breakout' },
  { id: 'patch',      start: 24.20, end: 28.54, layout: 'wide',   anchor: '20 different languages, patches them automatically' },
  { id: 'restricted', start: 28.54, end: 31.88, layout: 'square', anchor: 'they won\'t even sell it / special program' },
  { id: 'provoke',    start: 31.88, end: 36.48, layout: 'tall',   anchor: 'If Google can\'t contain their own AI, who can?' },
  { id: 'dossier',    start: 36.48, end: 41.42, layout: 'wide',   anchor: 'list of articles and YouTube videos' },
  { id: 'cta',        start: 41.42, end: 46.80, layout: 'square', anchor: 'comment GOOGLE / follow' },
];

export const TOTAL_SECONDS = 46.80;

export const SUB = {
  breachTargets: 1.10,
  notSim: 2.12,
  realTargets: 3.70,

  wildPart: 6.30,
  cyberWeapon: 8.04,

  openAI: 10.80,
  anthropic: 11.60,
  googleOut: 13.70,

  everyday: 15.80,
  policyGap: 17.20,

  breakout: 19.88,
  geminiReveal: 23.52,

  languages20: 27.22,
  autoPatch: 28.54,

  noSale: 30.20,
  accessProgram: 31.80,

  cantContain: 35.06,
  whoCan: 36.48,

  articles: 40.50,
  videos: 41.72,

  followMe: 43.42,
  commentGoogle: 44.10,
  dms: 45.30,
};

