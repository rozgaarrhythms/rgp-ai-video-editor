/**
 * 004 GPT 6 Astra. Beat sheet, keyed to what was actually said.
 *
 * The recorded take improvises away from script.md, so every anchor below was
 * read off `data/transcript-cut.json`, not off the page. Timings are on the CUT
 * timeline (120.57s), not the 156s raw.
 *
 * THREE MODES, which is what makes this one different from 001 and 002:
 *
 *   hook    the opener. Assets flashing past at speed, because the first two
 *           seconds decide whether anyone sees the rest.
 *   meme    the Lifebuoy ad he cut in behind "it also sounds like an Indian
 *           ad". Full bleed, because the joke needs the whole frame.
 *   head    he owns the frame. Used where his face IS the content: the hook,
 *           the question, the ask, the sign-off.
 *   motion  drawn in code. Used for anything with a number in it, because code
 *           renders a number better than a screenshot of a number.
 *   ref     somebody else's artifact, held up as proof. Used where the claim
 *           needs a receipt: the access table, the tweet, the benchmarks.
 *
 * The rule for choosing: if it is a fact he is asserting, motion. If it is a
 * fact he is citing, ref. If it is him, head.
 */
export type Mode = 'head' | 'motion' | 'ref' | 'hook' | 'meme';

export type Beat = {
  id: string;
  start: number;
  end: number;
  mode: Mode;
  /** for ref beats: which staged asset, and how it behaves */
  asset?: string;
  behave?: 'hold' | 'scroll' | 'play';
  /** the words this beat lands on, kept for the next editor */
  line: string;
};

export const BEATS: Beat[] = [
  { id: 'hook',    start:   0.00, end:   6.18, mode: 'hook',                                     line: 'everyone is posting 99.9, almost nobody checked how' },
  { id: 'meme',    start:   6.18, end:   9.54, mode: 'meme',                                     line: 'and it also sounds like an Indian ad' },
  { id: 'launch',  start:   9.54, end:  16.22, mode: 'motion',                                   line: 'OpenAI launched GPT-6 Astra, the headline is 99.9 on ARC-AGI-3' },
  { id: 'harness', start:  16.22, end:  21.56, mode: 'motion',                                   line: 'that score came from OpenAI own harness' },
  { id: 'arc',     start:  21.56, end:  27.42, mode: 'motion',                                   line: 'ARC Prize ran it on their standard setup and got 62.7' },
  { id: 'gap',     start:  27.42, end:  29.94, mode: 'motion',                                   line: 'same model, same test, 37 points apart' },
  { id: 'access',  start:  29.94, end:  39.40, mode: 'ref',    asset: 'ref-access.png', behave: 'hold',   line: 'twenty dollars, and it is not in your model picker' },
  { id: 'altman',  start:  39.40, end:  40.90, mode: 'ref',    asset: 'ref-altman.png', behave: 'hold',   line: 'even Sam Altman tweeted about it' },
  { id: 'pro',     start:  40.90, end:  48.62, mode: 'motion',                                   line: 'in the picker it is called GPT-6 Pro, starting around a hundred dollars' },
  { id: 'compute', start:  48.62, end:  58.02, mode: 'ref',    asset: 'ref-compute.mp4', behave: 'play',  line: 'it can take over your computer, Blender, After Effects, Python' },
  { id: 'cost',    start:  58.02, end:  60.95, mode: 'motion',                                   line: 'Anthropic has been reducing the cost as well' },
  { id: 'bench',   start:  60.95, end:  71.79, mode: 'ref',    asset: 'ref-compare-tall.png', behave: 'scroll', line: 'multiple benchmarks where GPT-6 wins, multiple where Fable 5.1 does' },
  { id: 'which',   start:  71.79, end:  80.33, mode: 'head',                                     line: 'so which one should you use, that is the biggest question' },
  { id: 'ask',     start:  80.33, end:  85.94, mode: 'head',                                     line: 'please comment down what works in your use case' },
  { id: 'design',  start:  85.94, end:  94.30, mode: 'motion',                                   line: 'I work in design, Opus was still really great compared to Fable 5.1' },
  { id: 'assets',  start:  94.30, end:  99.46, mode: 'motion',                                   line: 'but Fable 5.1 understands visual assets really well' },
  { id: 'sol',     start:  99.46, end: 108.26, mode: 'motion',                                   line: 'GPT 5.6 Sol on high, for motion design and video editing' },
  { id: 'follow',  start: 108.26, end: 115.46, mode: 'head',                                     line: 'so follow along, this page is dedicated to all these testings' },
  { id: 'close',   start: 115.46, end: 123.82, mode: 'motion',                                   line: 'I will put a post up, and the long form is on YouTube' },
];

export const TOTAL_SECONDS = 123.82;

/** Windows where he owns the frame. Derived, so the two never disagree. */
export const HERO_WINDOWS: [number, number][] = BEATS
  .filter((b) => b.mode === 'head')
  .map((b) => [b.start, b.end] as [number, number]);
