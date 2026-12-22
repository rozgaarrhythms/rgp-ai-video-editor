// 082 Harness² V1: the cut. White grid canvas, the card for each part keyed to his words (words.ts, whisper on the
// trimmed voice), his whole 16:9 take as a band (bottom y 1635, never cropped), word captions on the seam.
// Audio is muxed by ffmpeg afterwards (reel.py mix + loudness), so nothing here plays sound.
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from './index';
import { BAND, CARDS, FONT, K, eOut, ramp } from './cards';
import { CUT_S, WORDS } from './words';

const FPS = 30;
export const HARNESS082_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9²,]/g, '').replace(/,$/, '');
/** Start time of the first run of words matching `phrase`, at or after `after`. */
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`082: phrase not in transcript: "${phrase}"`);
};

const HERO = new Set(['26,000', 'starred', 'google', 'retraining', 'harness²', 'everything', 'prompts', 'memory', 'tools', 'skills',
  'agents', 'task', 'versions', 'same', 'compares', 'keeps', 'lessons', 'better', 'cook', 'four', 'best', 'notebook', 'honest',
  'codex', 'opencode', 'claude', 'free', 'credits', 'research', 'linux', 'demo', 'keys', 'comment', 'guide', 'commands']);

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
    <OffthreadVideo src={staticFile('harness082/speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  const P = [0, ph('it is called'), ph('you give it'), ph('then it keeps'), ph('like a cook'), ph('now the honest'), ph('and it is a research'), ph('leave a comment')];
  const C = P.map((p, i) => (i ? p - 0.12 : 0));
  const L = (i: number, x: number) => x - C[i];
  const K0 = [
    { mark: 0.5, ring: L(0, ph('starred')), stars: L(0, ph('starred')) + 0.3, google: L(0, ph('google')) },
    { rows: L(1, ph('the harness is')), step: 0.12, fixed: L(1, ph('around the model')),
      say: [[ph('prompts'), 0], [ph('memory'), 2], [ph('tools'), 3], [ph('skills'), 5], [ph('helper'), 4]].map(([s, r]) => [L(1, s), r]) },
    { setups: L(2, ph('writes a few')), run: L(2, ph('runs the same')), pick: L(2, ph('behaved')) },
    { lessons: L(3, ph('saves the lessons')), next: L(3, ph('so your next')) },
    { bowls: L(4, ph('one dish')) - 0.1, keep: L(4, ph('keeps the best')), note: L(4, ph('writes the fix')), sum: L(4, ph('notebook')) + 0.3 },
    { exec: L(5, ph('codex')), strike: L(5, ph('not claude')), cost: L(5, ph('the code is free')) - 0.2, costHi: L(5, ph('costs you')) },
    { needs: L(6, ph('linux')) - 0.1, type: L(6, ph('start with')), keys: L(6, ph('needs no keys')) },
    { guide: L(7, ph('setup guide')), type: L(7, ph('comment below')) + 0.25 },
  ];
  return { C, K0, gs: groups() };
}, []);

export const Harness082: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { C, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = C.reduce((acc, c, n) => (t >= c ? n : acc), 0);
  const next = i + 1 < C.length ? C[i + 1] : CUT_S + 1;
  const Card = CARDS[i] as React.FC<{ t: number; k?: object }>;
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
