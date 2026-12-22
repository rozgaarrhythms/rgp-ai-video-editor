// 088 open-source-app-stack V1: the cut. Same build as 086 V1 (the 082/085 split): white grid canvas, 10 cards keyed
// to his words (words.ts: script text on whisper times), his whole 16:9 take as a band (bottom y 1635, never cropped),
// word captions on the seam. Audio is muxed by ffmpeg afterwards, so nothing here plays sound.
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { BAND, FONT, K, eOut, ramp } from '../Harness082/cards';
import { CARDS } from './cards';
import { CUT_S, PARTS, WORDS } from './words';

const FPS = 30;
export const STACK088_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Start time of the first run of words matching `phrase`, at or after `after`. */
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`088: phrase not in transcript: "${phrase}"`);
};

/** Hero words in priority order: the first one present in a caption group goes red. */
const HERO = ['seven', 'free', 'coolify', 'pocketbase', 'better', 'umami', 'glitchtip', 'penpot', 'documenso', 'claude',
  'vercel', 'heroku', 'figma', 'docusign', 'sentry', 'stop', 'paying', 'server', 'own', 'deploys', 'backend', 'file', 'single',
  'database', 'logins', 'email', 'social', 'factor', 'servers', 'cookies', 'tracking', 'analytics', 'breaks', 'errors', 'barely',
  'browser', 'design', 'contracts', 'esignatures', 'best', 'wire', 'together', 'app', 'comment', 'stack', 'guide', 'source', 'apps', 'code'];

type Group = { start: number; end: number; words: [string, number][]; hero: number };
const groups = (): Group[] => {
  const out: Group[] = [];
  let cur: [string, number, number][] = [];
  const flush = () => {
    if (!cur.length) return;
    let hero = -1, best = 1e9;
    cur.forEach(([w], i) => { const r = HERO.indexOf(norm(w)); if (r >= 0 && r < best) { best = r; hero = i; } });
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
    <div style={{ position: 'absolute', left: 140, width: 800, top: BAND.y - 38, height: 76, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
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
    <OffthreadVideo src={staticFile('stack088/speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  // One card per part: P1 Hook, P2-P8 one tool each, P9 Claude Code, P10 COMMENT STACK (held to the end screen).
  const C = PARTS.map((p, i) => (i ? p - 0.12 : 0));
  const L = (i: number, x: number) => Math.max(0.05, x - C[i]);
  /** Swap card beats: the logo pops on the tool's name, the paid tool is struck on its name when he says it. */
  const sw = (i: number, name: string, paid?: string, chips: number[] = [], x?: number, y?: number) => {
    const swap = L(i, ph(name, PARTS[i]));
    return {
      swap, strike: paid ? L(i, ph(paid, PARTS[i])) : Math.max(0.1, swap - 0.25), shot: swap + 0.2, facts: swap + 0.45,
      chips: chips.map((c) => L(i, c)), x: x === undefined ? undefined : L(i, x), y: y === undefined ? undefined : L(i, y),
    };
  };
  const K0 = [
    { mark: 0.3, tags: L(0, ph('stop paying')), strike: L(0, ph('are free')), stamp: L(0, ph('open source')), stars: L(0, ph('run every')) },
    sw(1, 'coolify', 'vercel', [ph('sites'), ph('databases'), ph('full apps')]),
    sw(2, 'pocketbase', undefined, [ph('real time'), ph('database', PARTS[2]), ph('user accounts')]),
    sw(3, 'better auth', undefined, [ph('email'), ph('social'), ph('two factor')]),
    sw(4, 'umami'),
    sw(5, 'glitchtip', 'sentry', [], ph('sentry'), ph('so you barely')),
    sw(6, 'penpot', 'figma'),
    sw(7, 'documenso', 'docusign', [], ph('e-signatures') - 0.2),
    { type: L(8, ph('give this list')), lift: L(8, ph('wire all seven')) },
    { guide: L(9, ph('full stack')), type: L(9, ph('comment below')) + 0.3 },
  ];
  return { C, K0, gs: groups() };
}, []);

export const Stack088: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { C, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = C.reduce((acc, c, n) => (t >= c ? n : acc), 0);
  const next = i + 1 < C.length ? C[i + 1] : CUT_S + 1;
  const Card = CARDS[i];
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
