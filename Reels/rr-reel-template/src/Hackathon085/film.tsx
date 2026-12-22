// 085 Hackathon Winner Setup V1: the cut. The 082 split: white grid canvas, the card for each part keyed to his
// words (words.ts: script text on whisper times), his whole 16:9 take as a band (bottom y 1635, never cropped),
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
export const HACKATHON085_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Start time of the first run of words matching `phrase`, at or after `after`. */
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`085: phrase not in transcript: "${phrase}"`);
};

/** Hero words in priority order: the first one present in a caption group goes red. */
const HERO = ['hackathons', 'source', 'world', 'anthropic', 'york', 'claude', 'free', 'setup', 'ecc', '300000', '72', '328', '99',
  'builds', 'plan', 'review', 'test', 'tools', 'team', 'plans', 'checks', 'remembers', 'worked', 'wins', 'skills', 'better',
  'installs', 'command', 'tip', 'twice', 'one', 'comment', 'repo', 'guide', 'project', 'github', 'stars', 'agents', 'commands', 'skill'];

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
    <OffthreadVideo src={staticFile('hackathon085/speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  const C = PARTS.map((p, i) => (i ? p - 0.12 : 0));
  const L = (i: number, x: number) => x - C[i];
  const K0 = [
    { mark: ph('win hackathons'), win: 0, open: L(0, ph('open source')), files: L(0, ph('entire project')) },
    { nyc: 0.15, nycHi: L(1, ph('new york')), quote: L(1, ph('building')) - 0.2, quoteHi: L(1, ph('completely')), team: L(1, ph('then he gave')), mit: L(1, ph('for free')) },
    { page: 0.05, ring: L(2, ph('ecc')), roll: L(2, ph('over')) - 0.2, side: L(2, ph('github')) - 0.2 },
    { agents: L(3, ph('72')), skills: L(3, ph('328')), commands: L(3, ph('99')), wall: L(3, ph('commands')) + 0.35, verbs: L(3, ph('agents that')) },
    { hub: 0.05, roles: L(4, ph('a whole development')), loop: L(4, ph('plans before')), team: L(4, ph('checks its own')) },
    { loop: 0.05, light: L(5, ph('remembers')), win: L(5, ph('repeated wins')), skill: L(5, ph('new skills')), quote: L(5, ph('so it gets')) },
    { mark: L(6, ph('one command')), type: L(6, ph('installs')) - 0.3, proof: L(6, ph('one command')) + 0.4, checks: L(6, ph('free')) + 0.3 },
    { a: L(7, ph('pick one')), b: L(7, ph('install method')), stack: L(7, ph('or you end')), proof: L(7, ph('every skill')) - 0.3, rule: L(7, ph('twice')) },
    { guide: L(8, ph('send you')), type: L(8, ph('below')) + 0.2 },
  ];
  return { C, K0, gs: groups() };
}, []);

export const Hackathon085: React.FC = () => {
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
