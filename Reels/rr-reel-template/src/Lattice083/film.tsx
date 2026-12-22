// 083 Claude Lattice Attack V1: the cut. The 082 build: white grid canvas, each card keyed to his words (words.ts,
// whisper on the trimmed voice), his whole 16:9 take as a band (bottom y 1635, never cropped), word captions on
// the seam. Audio is muxed by ffmpeg afterwards, so nothing here plays sound.
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { BAND, FONT, K, eOut, ramp } from '../Harness082/cards';
import { CARDS } from './cards';
import { CUT_S, WORDS } from './words';

const FPS = 30;
export const LATTICE083_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
/** Start time of the first run of words matching `phrase`, at or after `after`. */
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`083: phrase not in transcript: "${phrase}"`);
};

const HERO = new Set(['claude', 'faster', 'attack', 'quantum', 'bank', 'messages', 'passwords', 'reverse', 'break', 'moving',
  'lattice', 'ml-kem', 'ml-dsa', 'cloudflare', 'most', 'four', 'papers', 'ai', 'trouble', 'not', 'galactic', 'independent',
  'vastly', 'simple', 'keep', 'older', 'exists', 'crisis', 'next', 'comment', 'guide', 'check', 'math', 'encryption']);

type Group = { start: number; end: number; words: [string, number][]; hero: number };
const groups = (): Group[] => {
  const out: Group[] = [];
  let cur: [string, number, number][] = [];
  const flush = () => {
    if (!cur.length) return;
    const hero = cur.findIndex(([w]) => HERO.has(norm(w)));
    out.push({ start: cur[0][1], end: cur[cur.length - 1][2], words: cur.map(([w, s]) => [w.replace(/[.,]$/, ''), s]), hero });
    cur = [];
  };
  WORDS.forEach((w, i) => {
    const nxt = WORDS[i + 1];
    if (cur.length && (cur.map((x) => x[0]).join(' ').length + w[0].length > 17)) flush();
    cur.push(w);
    if (!nxt || /[.,?!]$/.test(w[0]) || cur.length >= 3 || nxt[1] - w[2] > 0.4) flush();
  });
  out.forEach((g, i) => { const n = out[i + 1]; g.end = n && n.start - g.end < 0.5 ? n.start : g.end + 0.25; });
  return out;
};

/** Word captions centred on the seam. Each word lands as he says it; the group's hero word is reversed out of red. */
const SeamWords: React.FC<{ t: number; gs: Group[] }> = ({ t, gs }) => {
  const g = gs.find((x) => t >= x.start - 0.02 && t < x.end);
  if (!g) return null;
  return (
    <div style={{ position: 'absolute', left: 190, width: 700, top: BAND.y - 38, height: 76, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '7px 14px', borderRadius: 20, boxShadow: '0 0 0 1.5px #E6E3DE, 0 14px 30px rgba(0,0,0,0.16)', fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '-0.015em', color: K.ink, whiteSpace: 'nowrap' }}>
        {g.words.map(([w, s], i) => {
          const a = eOut(ramp(t, s - 0.03, 0.12));
          const hero = i === g.hero;
          return (
            <span key={i} style={{ opacity: 0.15 + 0.85 * a, transform: `translateY(${(1 - a) * 6}px)`, display: 'inline-block', padding: hero ? '0 14px 3px' : '0 4px', borderRadius: 12, background: hero && a > 0.5 ? K.red : 'transparent', color: hero && a > 0.5 ? '#fff' : K.ink }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

const Band: React.FC = () => (
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', background: '#000', boxShadow: '0 0 0 1.5px #E4E1DC, 0 30px 60px rgba(0,0,0,0.2)' }}>
    <OffthreadVideo src={staticFile('lattice083/speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  // One start per card, in CARDS order (12 cards on 10 parts: Part 4 and Part 7 carry two).
  const P = [0, ph('right now'), ph('the catch'), ph('it is called'), ph('and cloudflare'), ph('now anthropic'),
    ph('so is your bank'), ph('itself calls'), ph('say the attack'), ph('their advice'), ph('an ai model'), ph('comment below')];
  const C = P.map((p, i) => (i ? p - 0.12 : 0));
  const L = (i: number, x: number) => x - C[i];
  const K0 = [
    { mark: ph('attack'), hi: ph('encryption'), pill: ph('survive') },
    { cards: L(1, ph('your bank')), num: L(1, ph('protected')), q: L(1, ph('simply cannot')) },
    { txt: L(2, ph('big enough')) - 0.2, mig: L(2, ph('so companies')), pill: L(2, ph('governments')) },
    { path: L(3, ph('cryptography')), found: L(3, ph('the new standards')), chips: L(3, ph('ml-kem')) },
    { num: L(4, ph('most human')), proof: L(4, ph('traffic')) },
    { fan: L(5, ph('four research')) - 0.2, line: L(5, ph('the results were')), pill: L(5, ph('internal claude')), pill2: L(5, ph('formal proofs')), attack: L(5, ph('new quantum attack')) },
    { no: L(6, ph('not today')), pill: L(6, ph('not today')) + 0.45 },
    { word: L(7, ph('galactic')), quote: 0.15, pill: L(7, ph('galactic')) + 0.8 },
    { proof: L(8, ph('vastly')), pill: 0.3 },
    { proof: L(9, ph('keep moving')), pill: L(9, ph('because stopping')) },
    { draw: L(10, ph('found this attack')), q: L(10, ph('the question is')) },
    { guide: L(11, ph('plain english')), type: L(11, ph('comment below')) + 0.25 },
  ];
  return { C, K0, gs: groups() };
}, []);

export const Lattice083: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { C, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = C.reduce((acc, c, n) => (t >= c ? n : acc), 0);
  const next = i + 1 < C.length ? C[i + 1] : CUT_S + 1;
  const Card = CARDS[i].C as React.FC<{ t: number; k?: object }>;
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      {f < main ? (
        <>
          <GridCanvas />
          <Band />
          <AbsoluteFill style={{ opacity: 1 - ramp(t, next - 0.12, 0.12) }}>
            <Card t={t - C[i]} k={K0[i]} />
          </AbsoluteFill>
          <SeamWords t={t} gs={gs} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
