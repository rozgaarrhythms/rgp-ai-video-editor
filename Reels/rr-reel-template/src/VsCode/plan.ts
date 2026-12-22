import { WORDS } from './data';

/*
 * EP2, VS Code Setup. The plan: when each insert is up, how he is framed, and the cue sheet.
 * Pure data (no React) so walk-cues.mjs can bundle it and write cues.json for the mix.
 * Every time is hung off a spoken word (indices into data.ts WORDS).
 */
export const ws = (i: number) => WORDS[i].s;
export const we = (i: number) => WORDS[i].e;

/** [from, to] in seconds. An insert that hands straight to another overlaps it by about 0.1 s. */
export const WIN = {
  hook: [ws(4) - 0.1, 6.4], ident: [6.3, 8.6], control: [8.5, 9.95], anyay: [9.85, 11.3],
  both: [ws(44) - 0.05, 23.9],
  local: [ws(82) - 0.05, 33.8],
  free: [33.7, 36.0], pfree: [35.9, 37.82],
  ext: [37.72, 41.15], pcodex: [41.05, 42.75], ext2: [42.65, 46.95], level: [46.9, 48.3],
  install: [ws(156) - 0.1, 61.12], pclaude: [61.02, 62.7],
  icon: [ws(202) - 0.08, 70.0],
  folder: [ws(226) - 0.02, 80.5],
  reuse: [ws(277) - 0.1, 95.4],
  left: [ws(332) - 0.8, 103.0], center: [ws(355) - 0.1, 113.95], right: [ws(392) - 0.05, 124.15], one: [124.05, 127.3],
  alt: [ws(438) - 0.05, 137.3],
  why: [ws(484) - 0.05, 152.45],
  part2: [ws(524) - 0.04, 171.05],
  auto: [ws(570) + 0.2, 179.65],
  paisa: [183.35, 184.8], tokens: [184.7, 188.0],
} as const satisfies Record<string, readonly [number, number]>;

export const COVERED = Object.values(WIN).map(([a, b]) => [a, b] as [number, number]);

/** Pins on the footage (the one overlay the format allows), same windows the cue sheet reads. */
export const PINS = {
  diff: [ws(464) - 0.05, ws(471) - 0.1],
  office: [ws(508), ws(514) - 0.1],
  tomorrow: [ws(623), 189.75],
} as const;

/** How he is framed. No `d` = a punch (cut); `d` = a push. Changes land on a clip join or a word. */
export const ZOOMS = [
  { at: 0, s: 1.03 },
  { at: 11.3, s: 1.08 },
  { at: 23.9, s: 1.1 },
  { at: 48.3, s: 1.0 },
  { at: 62.7, s: 1.07 },
  { at: 70.0, s: 1.0 },
  { at: 80.5, s: 1.09 },
  { at: 95.4, s: 1.0 },
  { at: 103.0, s: 1.06 },
  { at: 113.95, s: 1.0 },
  { at: 127.3, s: 1.04 },
  { at: ws(435), s: 1.1, d: 0.5 },
  { at: 137.3, s: 1.0 },
  { at: ws(471), s: 1.08 },
  { at: 152.45, s: 1.0 },
  { at: ws(514), s: 1.07 },
  { at: 171.05, s: 1.0 },
  { at: 179.65, s: 1.04 },
  { at: ws(599), s: 1.1, d: 0.6 },
  { at: 188.0, s: 1.0 },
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
const pin = (k: keyof typeof PINS) => c(PINS[k][0], 'pop', -2);

export const HI = { free: 36.25, codex: 41.5, claude: 61.4 };

export const CUES: Cue[] = [
  // hook: browser, app, full control, the meme
  inn('hook'), c(ws(6), 'pop'), c(ws(8), 'pop'), c(ws(11), 'tick'), c(ws(16) - 0.05, 'whip'), c(ws(17), 'bloop'),
  inn('ident'), c(WIN.ident[0] + 0.05, 'pop'), c(WIN.ident[0] + 0.45, 'tick'), c(WIN.ident[0] + 0.75, 'thud'), c(WIN.ident[0] + 1.05, 'paper'),
  c(WIN.control[0], 'whip'), c(ws(31), 'thud', 2),
  ...meme('anyay'), punch(11.3),
  // both
  inn('both'), c(ws(45), 'pop'), c(ws(47), 'sparkle'), c(ws(54) - 0.1, 'whip'), c(ws(58), 'pop'), c(ws(60), 'pop'), c(ws(67), 'tick'), c(ws(68) - 0.05, 'whip', -2), c(ws(73), 'ding'), out('both'),
  punch(23.9),
  // local
  inn('local'), c(ws(88), 'pop'), c(ws(94), 'thud'), c(ws(95) - 0.05, 'whip'), c(ws(101), 'bloop'), c(ws(102), 'bloop', -1), c(ws(105), 'plug'), c(ws(107), 'sparkle'),
  // free editor, proof
  c(WIN.free[0], 'whip'), c(ws(112), 'ding'), c(ws(116), 'pop'), c(ws(118), 'plug'), ...proof('pfree', HI.free),
  // extensions
  inn('ext'), c(ws(122), 'pop'), c(ws(127) - 0.1, 'plug'), c(ws(128), 'pop'), ...proof('pcodex', HI.codex),
  inn('ext2'), c(ws(132) + 0.4, 'pop'), c(ws(136), 'tick'), c(ws(140), 'grow'), c(ws(144), 'ding'), c(ws(150), 'sparkle'),
  ...meme('level'), punch(48.3),
  // install steps
  inn('install'), c(ws(156), 'pop'), c(ws(159), 'count'), c(ws(171), 'tick'), c(ws(173), 'tick'), c(ws(175), 'pop'), c(ws(176), 'bloop'),
  c(ws(182), 'type'), c(ws(185), 'tick'), c(ws(186), 'tick'), c(ws(192), 'pop'), c(ws(192) + 0.6, 'ding'),
  ...proof('pclaude', HI.claude), out('pclaude'), punch(62.7),
  // icon in the side panel
  inn('icon'), c(ws(206), 'pop'), c(ws(210), 'bloop'), c(ws(213), 'bloop', -1), c(ws(218), 'tick'), c(ws(225), 'ding'), out('icon'), punch(70.0),
  // folders
  inn('folder'), c(ws(232), 'pop'), c(ws(236), 'tick'), c(ws(247), 'thud'), c(ws(255), 'pop'), c(ws(259), 'pop'), c(ws(261), 'pop'), out('folder'), punch(80.5),
  // reuse code across projects
  inn('reuse'), c(ws(282), 'pop'), c(ws(291), 'type'), c(ws(302), 'pop'), c(ws(311), 'tick'), c(ws(316) - 0.1, 'whoosh2'), c(ws(318) + 0.35, 'plug'), out('reuse'), punch(95.4),
  // the three panels
  inn('left'), c(ws(335), 'pop'), c(ws(339), 'bloop'), c(ws(343), 'type'), out('left'), punch(103.0),
  inn('center'), c(ws(358), 'pop'), c(ws(360), 'pop', -1), c(ws(362), 'pop', -2), c(ws(363), 'pop', -3), c(ws(370), 'bloop'), c(ws(373), 'type'), c(ws(378), 'sparkle'), out('center'), punch(113.95),
  inn('right'), c(ws(401), 'pop'), c(ws(404), 'pop', -1), c(ws(406), 'pop', -2), c(ws(409), 'ding'), c(ws(414), 'type', -2),
  c(WIN.one[0], 'whip'), c(ws(423), 'thud'), out('one'), punch(127.3), c(ws(435), 'rise', -2),
  // not mandatory, alternatives
  inn('alt'), c(ws(438), 'thud', 2), c(ws(442), 'pop'), c(ws(444), 'pop', -1), c(ws(446), 'pop', -2), c(ws(453), 'ding'), c(ws(456), 'sparkle'), out('alt'),
  pin('diff'), punch(ws(471)),
  // why VS Code
  inn('why'), c(ws(488), 'grow'), c(ws(493), 'pop'), c(ws(497), 'pop'), c(ws(498), 'tick'), c(ws(502), 'plug'), c(ws(505), 'ding'), out('why'),
  pin('office'), punch(ws(514)),
  // part two
  inn('part2'), c(ws(527), 'pop'), c(ws(532), 'ding'), c(ws(534) - 0.1, 'whip'), c(ws(546), 'thud'), c(ws(552) - 0.05, 'whip', -2), c(ws(558), 'pop'), c(ws(560), 'pop', -1), c(ws(562), 'pop', -2), out('part2'),
  inn('auto'), c(ws(580), 'pop'), c(ws(590), 'sparkle'), c(ws(591), 'bloop'), out('auto'), punch(179.65), c(ws(599), 'rise', -3),
  ...meme('paisa'), c(WIN.tokens[0], 'whip'), c(ws(616), 'plug'), c(ws(620), 'count'), c(ws(622), 'ding'), out('tokens'),
  pin('tomorrow'),
].sort((a, b) => a.t - b.t);
