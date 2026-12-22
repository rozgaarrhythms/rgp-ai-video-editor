import { WORDS } from './data';

/*
 * EP1, Mischief 1. The plan: when each insert is up, how he is framed, and the cue sheet.
 * Pure data (no React) so tools/walk/cues.mjs can bundle it and write cues.json for the mix.
 * Every time is hung off a spoken word, never typed as a guess.
 */
export const ws = (i: number) => WORDS[i].s;
export const we = (i: number) => WORDS[i].e;

/** [from, to] in seconds. An insert that hands straight to another one overlaps it by 0.15 s. */
export const WIN = {
  hook: [0.8, 4.5], galat: [4.36, 5.36],
  ident: [ws(30) - 0.1, 11.16], title: [11.01, 13.4], launch: [13.25, 16.14],
  grow: [17.93, 24.11],
  soft: [ws(76) - 0.03, 29.31],
  knobs: [ws(91) - 0.03, 36.95], lekin: [36.8, 38.01],
  pixels: [ws(114) - 0.03, 47.43],
  plug: [ws(148) - 0.02, 59.15], nda: [59.0, 61.42],
  product: [ws(191) - 0.03, 69.45], router: [69.3, 70.88],
  race: [ws(214) - 0.04, 75.75], maza: [75.6, 77.22], aws: [77.08, 81.81],
  loop: [ws(257) - 0.02, 90.42], living: [90.28, 94.44],
  lab: [97.22, 100.95],
  venn: [ws(309) - 0.03, 111.95],
  zoo: [ws(325) - 0.18, 121.32],
  train: [ws(346) - 0.03, 125.15], bhidu: [125.0, 126.28],
} as const satisfies Record<string, readonly [number, number]>;

export const COVERED = Object.values(WIN).map(([a, b]) => [a, b] as [number, number]);

/** How he is framed. No `d` = a punch (cut); `d` = a push. Changes land on a clip join or a word. */
export const ZOOMS = [
  { at: 0, s: 1.03 },
  { at: 5.36, s: 1.1 },
  { at: 7.3, s: 1.0 },
  { at: 16.17, s: 1.08 },
  { at: 24.13, s: 1.0 },
  { at: 29.33, s: 1.06 },
  { at: 38.03, s: 1.0 },
  { at: 47.45, s: 1.09 },
  { at: 49.4, s: 1.0 },
  { at: 61.42, s: 1.08 },
  { at: 63.7, s: 1.0 },
  { at: 70.9, s: 1.07 },
  { at: 81.83, s: 1.0 },
  { at: ws(249) - 0.1, s: 1.12, d: 0.55 },
  { at: 94.47, s: 1.04 },
  { at: 100.97, s: 1.0 },
  { at: ws(303), s: 1.1 },
  { at: ws(308), s: 1.02, d: 0.7 },
  { at: 111.95, s: 1.07 },
  { at: 121.37, s: 1.0 },
  { at: 126.28, s: 1.09 },
];

/* ---------------------------------------------------------------- the cue sheet */
/** Baked level per sound class, dB on the file. Fixed here, never mixed at render time. */
const DB: Record<string, number> = {
  whoosh: -17, whoosh2: -19, whip: -15, pop: -17, bloop: -17, tick: -21, rise: -19, thud: -16, shutter: -15, marker: -16,
  grow: -18, ding: -19, glitch: -15, type: -20, plug: -13, count: -19, sparkle: -19, paper: -17, boom: -12,
};
export type Cue = { t: number; f: string; db: number };
const c = (t: number, f: string, trim = 0): Cue => ({ t: Math.max(0, +t.toFixed(3)), f: `${f}.mp3`, db: DB[f] + trim });
const inn = (k: keyof typeof WIN) => c(WIN[k][0] - 0.06, 'whoosh');
const out = (k: keyof typeof WIN) => c(WIN[k][1] - 0.2, 'whoosh2');
const meme = (k: keyof typeof WIN) => [c(WIN[k][0] - 0.03, 'glitch'), c(WIN[k][0] + 0.1, 'boom')];
const proof = (k: keyof typeof WIN, hi: number) => [c(WIN[k][0], 'shutter'), c(WIN[k][0] + 0.02, 'paper'), c(hi, 'marker')];
const punch = (t: number) => c(t, 'thud', -5);

export const HI = { launch: ws(47) + 0.25, nda: 59.45, aws: 77.6, living: 90.85 };

export const CUES: Cue[] = [
  // hook: player tile, whip to the cells, each cell
  inn('hook'), c(ws(7), 'pop'), c(ws(9) - 0.05, 'whip'), c(ws(13), 'bloop'), c(ws(14), 'bloop', -2), c(ws(15), 'grow'),
  ...meme('galat'), punch(5.36),
  // ident
  inn('ident'), c(WIN.ident[0] + 0.05, 'pop'), c(WIN.ident[0] + 0.45, 'tick'), c(WIN.ident[0] + 0.6, 'tick'), c(ws(36), 'thud'), c(ws(39), 'paper'),
  c(WIN.title[0], 'whip'), c(ws(41), 'ding'), c(ws(45), 'tick'), ...proof('launch', HI.launch), out('launch'), punch(16.17),
  // growing neurons, chips, electrodes
  inn('grow'), c(ws(59), 'grow'), c(ws(60), 'bloop'), c(ws(62) - 0.05, 'whip'), c(ws(64), 'plug'), c(ws(66), 'count'), c(ws(68), 'ding'), out('grow'),
  // pattern to software
  inn('soft'), c(ws(77), 'tick'), c(ws(80) - 0.05, 'type'), c(ws(80) + 0.35, 'pop'), c(ws(84), 'sparkle'), out('soft'),
  // the usual playbook
  inn('knobs'), c(ws(92), 'pop'), c(ws(93), 'tick'), c(ws(97), 'pop'), c(ws(98), 'tick'), c(ws(99), 'pop'), c(ws(100), 'tick'), c(ws(101), 'pop'), c(ws(102), 'tick'),
  ...meme('lekin'),
  // neurons to pixels
  inn('pixels'), c(ws(115), 'grow'), c(ws(117), 'sparkle'), c(ws(119) + 0.2, 'whip'), c(ws(120), 'type'), c(ws(123), 'ding'), c(ws(124), 'whip', -2), c(ws(129), 'pop'), c(ws(130), 'bloop'), c(ws(131), 'bloop', -1), c(ws(132), 'bloop', -2),
  out('pixels'), punch(47.45),
  // adapter
  inn('plug'), c(ws(150), 'pop'), c(ws(151) - 0.1, 'whoosh2'), c(ws(151) + 0.32, 'plug'), c(ws(157), 'sparkle'), c(ws(158) - 0.05, 'whip'), c(ws(162), 'ding'), c(ws(164), 'ding', -1), c(ws(165) + 0.2, 'bloop'),
  ...proof('nda', HI.nda), out('nda'), punch(61.42), c(61.47, 'pop'),
  // the product
  inn('product'), c(ws(191), 'ding'), c(ws(196), 'tick'), c(ws(197), 'tick'), c(ws(199), 'thud'), c(ws(201), 'pop'), ...proof('router', 69.3).slice(0, 2), out('router'), punch(70.9),
  // five times
  inn('race'), c(ws(214), 'thud', 3), c(ws(214) + 0.3, 'rise'), c(ws(216) + 0.3, 'ding'), ...meme('maza'), ...proof('aws', HI.aws), out('aws'),
  punch(ws(249)),
  // what actually runs
  inn('loop'), c(ws(259), 'pop'), c(ws(263), 'pop'), c(ws(265), 'sparkle'), ...proof('living', HI.living), out('living'), punch(94.47),
  // lab / software
  inn('lab'), c(ws(289), 'thud'), c(ws(291), 'plug'), c(ws(292) - 0.05, 'whip'), c(ws(293), 'type'), c(ws(296), 'whoosh'), c(ws(297), 'ding'), out('lab'),
  punch(ws(303)),
  // biology x AI
  inn('venn'), c(ws(315), 'pop'), c(ws(318), 'bloop'), c(ws(320), 'whoosh2'), c(ws(321), 'ding'), out('venn'),
  // the zoo
  inn('zoo'), c(ws(325), 'pop'), c(ws(330), 'pop'), c(ws(331), 'pop'), c(ws(334), 'sparkle'), c(ws(337), 'pop'), c(ws(339), 'pop'), out('zoo'),
  // neuron training
  inn('train'), c(ws(346), 'grow'), c(ws(347), 'thud'), ...meme('bhidu'), punch(126.28),
].sort((a, b) => a.t - b.t);
