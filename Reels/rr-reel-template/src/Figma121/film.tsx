// 121 Figma canvas in ChatGPT V1: the cut. The 087 split in DARK mode (render with --props='{"dark":true}'): black canvas,
// faint white grid, 12 white cards keyed to his words (words.ts: script text on whisper times), his whole 16:9 take as a band
// (bottom y 1635, never cropped), word captions centred on the seam. Audio is muxed by ffmpeg afterwards; nothing here plays sound.
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { BAND, FONT, K, eOut, ramp } from '../Harness082/cards';
import { CARDS } from './cards';
import { CUT_S, PARTS, WORDS } from './words';

const FPS = 30;
export const FIGMA121_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Start time of the first run of words matching `phrase`, at or after `after`. */
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`121: phrase not in transcript: "${phrase}"`);
};

/** Hero words in priority order: the first one present in a caption group goes red. */
const HERO = ['figma', 'canvas', 'chatgpt', 'live', 'teammates', 'make', 'figjam', 'deck', 'graphic', 'edit', 'controls', 'tabs',
  'context', 'button', 'exactly', 'paragraphs', 'mouse', 'yourself', 'team', 'mcp', 'claude', 'agent', 'design', 'agents', 'pendev',
  'paper', 'good', 'catch', 'only', 'waiting', 'version', 'comment', 'guide', '10', 'prompts', 'file', 'real', 'whole', 'never', 'clever'];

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
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '7px 14px', borderRadius: 20, boxShadow: '0 0 0 1.5px #E6E3DE, 0 14px 30px rgba(0,0,0,0.3)', fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '-0.015em', color: K.ink, whiteSpace: 'nowrap' }}>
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
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', background: '#000', boxShadow: '0 0 0 1.5px #3A3A3A, 0 30px 60px rgba(0,0,0,0.4)' }}>
    <OffthreadVideo src={staticFile('figma121/speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  const P = PARTS.map((p, i) => (i ? p - 0.12 : 0));
  // 12 cards: P1 Hook, Press; P2 Before; P3 Now; P4 Context, Paragraph; P5 Hand, Live; P6 MCP; P7 Rivals; P8 Catch;
  // P9 Comment (held to the end screen).
  const C = [
    0, ph('the actual') - 0.12, P[1], P[2], P[3], ph('no more') - 0.12, P[4], ph('while your') - 0.12, P[5], P[6], P[7], P[8],
  ];
  const L = (i: number, x: number) => x - C[i];
  const K0 = [
    { mark: 0.35, live: L(0, ph('inside chatgpt')), cursors: L(0, ph('inside chatgpt')) + 0.4 },
    { page: 0.05, hi: L(1, ph('live', C[1])), team: L(1, ph('your teammates')) },
    { tiles: [L(2, ph('a figjam')), L(2, ph('a slide')), L(2, ph('a quick'))], out: L(2, ph('then you left')), proof: L(2, ph('to edit', C[2])) },
    { widen: L(3, ph('opens right')) - 0.2, tools: L(3, ph('with the controls')), tab: L(3, ph('you never')) },
    { move: L(4, ph('click any')), click: L(4, ph('button', C[4])), chip: L(4, ph('knows exactly')) },
    { strike: L(5, ph('describing')), clip: L(5, ph('long paragraphs')) },
    { grab: L(6, ph('grab the mouse')), drop: L(6, ph('fix things')) + 0.3, mate: L(6, ph('right there')) },
    { toast: L(7, ph('happen live')) },
    { nodes: 0.2, flow: L(8, ph('edits the file')), claude: L(8, ph('claude code')), proof: L(8, ph('so this')) - 0.3, agent: L(8, ph('an agent')) },
    { tiles: L(9, ph('right next')), good: L(9, ph('already very good')) },
    { tiles: L(10, ph('right now')), grey: L(10, ph('in claude')), clock: L(10, ph('still waiting')) },
    { guide: L(11, ph('setup guide')), type: L(11, ph('a comment')) },
  ];
  return { C, K0, gs: groups() };
}, []);

export const Figma121: React.FC = () => {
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
