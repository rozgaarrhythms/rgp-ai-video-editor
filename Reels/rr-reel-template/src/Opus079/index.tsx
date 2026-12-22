// 079 Opus Video Prompts (Spotlight). Manvendra's house edit: the full-screen white world (076's Walk kit cards, collage
// stickers, sound on every move), but Flow delivered him LANDSCAPE, so he is never cropped to his face (hard rule):
// his whole 16:9 take is a band (077 V2 geometry, x 36, 1008 x 567, bottom y 1396) with motion in the zone above it
// (y 270 to 800), and explainer beats go full screen on white cards.
// 0 to 2.5 s is the real Opus intro (intro/opus-intro.mp4, built from a repo prompt; frame 0 shows "703").
// Every beat is keyed to its words (words.json, cut time + LEAD). Audio: reel.py mix (lead_s 2.5) + this sfx track.
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, Card, FONT, Label, Say, eOut, pop, ramp, vis } from '../Walk/kit';
import type { Cam, Word } from '../Walk/kit';
import RAW from './words.json';
import { INTRO_SRC } from './introSource';

const FPS = 30;
const LEAD = 2.5;
export const OPUS079_S = LEAD + 44.0;
export const OPUS079_FRAMES = Math.round(OPUS079_S * FPS) + END_FRAMES;
const A = (p: string) => staticFile(`opus079/${p}`);
const fr = (s: number) => Math.round(s * FPS);
const W: Word[] = (RAW as Word[]).map((w) => ({ ...w, s: w.s + LEAD, e: w.e + LEAD }));

const norm = (s: string) => s.replace(/[^\w%'-]/g, '').toLowerCase();
const idx = (phrase: string, after = 0): [number, number] => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i < W.length; i++) {
    if (W[i].s < after) continue;
    if (p.every((x, k) => W[i + k] && norm(W[i + k].w) === x)) return [i, i + p.length - 1];
  }
  throw new Error(`079: phrase not found: "${phrase}" after ${after}`);
};
const at = (phrase: string, after = 0) => W[idx(phrase, after)[0]].s;

/* ── pieces ─────────────────────────────────────────────────────────────────────────── */
const BAND = { x: 36, y: 829, w: 1008, h: 567, r: 26 };
const RED = C.redText;

const Sticker: React.FC<{ x: number; y: number; w: number; h: number; at: number; t: number; rot?: number; bg?: string; children: React.ReactNode }> = ({ x, y, w, h, at: a, t, rot = 0, bg = '#fff', children }) => {
  const p = pop(t, a, 0.3);
  return p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${p})`, borderRadius: 18, border: '8px solid #fff', boxShadow: '0 0 0 1.5px #E4E1DC, 0 18px 30px rgba(0,0,0,0.22)', overflow: 'hidden', background: bg }}>{children}</div>
  );
};
const Stamp: React.FC<{ x: number; y: number; at: number; t: number; text: string; size?: number; color?: string; rot?: number }> = ({ x, y, at: a, t, text, size = 46, color = RED, rot = -8 }) => {
  const p = pop(t, a, 0.25);
  return t < a ? null : (
    <div style={{ position: 'absolute', left: x, top: y, padding: '10px 22px', border: `6px solid ${color}`, borderRadius: 10, color, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: '0.02em', whiteSpace: 'nowrap', transform: `rotate(${rot}deg) scale(${2 - p})`, opacity: Math.min(1, p * 2), background: 'rgba(255,255,255,0.9)' }}>{text}</div>
  );
};
/** A framed video in the white world. `from` is the absolute frame at which the clip starts playing. */
const VideoWindow: React.FC<{ x: number; y: number; w: number; h: number; src: string; from: number; tag?: string; o?: number; skip?: number; bar?: string; children?: React.ReactNode }> = ({ x, y, w, h, src, from, tag, o = 1, skip = 0, bar, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
    <div style={{ position: 'relative', width: w, height: h + (bar ? 46 : 0), borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 0 1.5px #E4E1DC, 0 24px 50px rgba(0,0,0,0.16)', background: '#000' }}>
      {bar ? (
        <div style={{ height: 46, background: '#F1F1EF', display: 'flex', alignItems: 'center', gap: 8, padding: '0 14px', borderBottom: '1px solid #E2E2DE' }}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c }} />)}
          <div style={{ marginLeft: 10, flex: 1, height: 26, borderRadius: 13, background: '#fff', fontFamily: FONT, fontSize: 17, color: C.mid, display: 'flex', alignItems: 'center', paddingLeft: 12 }}>{bar}</div>
        </div>
      ) : null}
      <div style={{ position: 'relative', width: w, height: h }}>
        <Sequence from={from} layout="none"><OffthreadVideo src={A(src)} muted startFrom={fr(skip)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
        {children}
      </div>
    </div>
    {tag ? <div style={{ marginTop: 12, fontFamily: FONT, fontSize: 24, fontWeight: 500, color: C.mid, whiteSpace: 'nowrap' }}>{tag}</div> : null}
  </div>
);
/** A crop of a captured page in a window, the quoted line swept in browser blue (rects measured by proof_scan / OCR). */
const PageWindow: React.FC<{ t: number; x: number; y: number; w: number; src: string; crop: [number, number, number, number]; rects: number[][]; hi: number; tag: string; from: number }> = ({ t, x, y, w, src, crop, rects, hi, tag, from }) => {
  const k = w / crop[2];
  const p = Math.min(1, pop(t, from, 0.3));
  return t < from ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `scale(${0.94 + 0.06 * p})`, opacity: Math.min(1, p * 1.5), transformOrigin: '50% 50%' }}>
      <div style={{ position: 'relative', width: w, height: crop[3] * k, borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 0 1.5px #E4E1DC, 0 24px 50px rgba(0,0,0,0.16)', background: '#fff' }}>
        <Img src={A(src)} style={{ position: 'absolute', left: -crop[0] * k, top: -crop[1] * k, width: 1280 * k }} />
        {rects.map((r, n) => {
          const sw = eOut(ramp(t, hi + n * 0.3, 0.4));
          return <div key={n} style={{ position: 'absolute', left: (r[0] - crop[0] - 6) * k, top: (r[1] - crop[1] - 4) * k, width: (r[2] + 12) * k * sw, height: (r[3] + 8) * k, background: 'rgba(47,107,246,0.32)', borderRadius: 4 }} />;
        })}
      </div>
      <div style={{ marginTop: 10, display: 'inline-block', background: C.ink, color: '#fff', fontFamily: FONT, fontWeight: 500, fontSize: 22, padding: '7px 14px' }}>{tag}</div>
    </div>
  );
};
/** His whole landscape frame, never cropped to his face. Mounted the whole film so cuts back to him are seamless. */
const Band: React.FC = () => (
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', boxShadow: '0 0 0 1.5px #E4E1DC, 0 30px 60px rgba(0,0,0,0.22)', background: '#000' }}>
    <Sequence from={fr(LEAD)} layout="none"><OffthreadVideo src={A('speaker.mp4')} muted style={{ width: '100%', height: '100%' }} /></Sequence>
  </div>
);
/** Captions at chest level inside the band (Manvendra, 24 Nov): groups of up to 3 words. */
const groups = (() => {
  const g: { s: number; e: number; t: string }[] = [];
  let cur: Word[] = [];
  W.forEach((w, i) => {
    cur.push(w);
    const nx = W[i + 1];
    if (!nx || cur.length === 3 || /[.,?!]$/.test(w.w) || nx.s - w.e > 0.28) {
      g.push({ s: cur[0].s, e: nx ? Math.min(nx.s, cur[cur.length - 1].e + 0.3) : cur[cur.length - 1].e + 0.3, t: cur.map((x) => x.w.replace(/[.,]$/, '')).join(' ') });
      cur = [];
    }
  });
  return g;
})();
const ChestCaption: React.FC<{ t: number }> = ({ t }) => {
  const c = groups.find((g) => t >= g.s && t < g.e);
  if (!c) return null;
  const a = ramp(t, c.s, 0.08);
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1262, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 8}px)` }}>
      <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 50, color: '#fff', letterSpacing: '-0.01em', textShadow: '0 0 24px rgba(0,0,0,0.7), 0 2px 8px rgba(0,0,0,0.6)' }}>{c.t}</span>
    </div>
  );
};

/* ── the film ───────────────────────────────────────────────────────────────────────── */
type Seg = { kind: 'band' | 'card'; from: number; to: number; id: string };
type Cue = { t: number; s: string; v: number };

const useFilm = () => React.useMemo(() => {
  const T = {
    most: at('Most of them') - 0.1, opus: at('Opus does not') - 0.1, writes: at('It writes'), think: at('Think of') - 0.1,
    change: at('Change one'), repo: at('The repo has') - 0.1, motion: at('Motion graphics') - 0.1, intro: at('The intro you') - 0.1,
    kept: at('I kept'), catch: at('The catch') - 0.1, leave: at('Leave a comment') - 0.1, end: OPUS079_S,
  };
  const segs: Seg[] = [
    { kind: 'band', from: LEAD, to: T.most, id: 'stars' },
    { kind: 'card', from: T.most, to: T.opus, id: 'wrong' },
    { kind: 'card', from: T.opus, to: T.think, id: 'code' },
    { kind: 'card', from: T.think, to: T.repo, id: 'music' },
    { kind: 'band', from: T.repo, to: T.motion, id: 'readme' },
    { kind: 'card', from: T.motion, to: T.intro, id: 'tiles' },
    { kind: 'card', from: T.intro, to: T.catch, id: 'swap' },
    { kind: 'band', from: T.catch, to: T.leave, id: 'catch' },
    { kind: 'band', from: T.leave, to: T.end, id: 'cta' },
  ];
  const cues: Cue[] = [];
  const pp = (t: number, s = 'pop', v = 0.3) => cues.push({ t, s, v });
  // the intro's own beats (120 BPM): a hit on every beat
  pp(0.02, 'thud', 0.4); pp(0.5, 'tick', 0.35); pp(1.0, 'tick', 0.35); pp(1.5, 'whip', 0.3); pp(1.8, 'type', 0.25); pp(2.0, 'thud', 0.45);
  segs.forEach((g) => { if (g.from > LEAD) pp(g.from, g.kind === 'card' ? 'whoosh' : 'whoosh2', 0.28); });
  pp(LEAD + 0.02, 'shutter', 0.3);

  const scenes: Record<string, (t: number) => React.ReactNode> = {};
  const whip = (tAbs: number) => pp(tAbs - 0.05, 'whip', 0.28);
  const cam = (keys: number[], dx = 1300): Cam[] => [{ at: 0, x: 0, y: 0 }, ...keys.map((k, i) => ({ at: k, x: dx * (i + 1), y: 0, d: 0.32 }))];

  /* stars: the GitHub page above him, 16.7k stars swept on "starred" */
  const starred = at('starred');
  pp(starred, 'marker', 0.4); pp(starred + 0.05, 'pop', 0.32);
  scenes.stars = (t) => (
    <>
      <PageWindow t={t} from={LEAD} x={160} y={276} w={760} src="proof-stars.png" crop={[0, 300, 1280, 860]} rects={[[34, 1107, 195, 30]]} hi={starred} tag="github.com/yihui-dev/awesome-opus5-5-videos · 29 Nov 2026" />
      {/* CEO QA V1: the page's "16.7k stars" is too small to read; a callout pops off that spot (highlight ends x 300, y 755) */}
      <svg width={1080} height={900} style={{ position: 'absolute', left: 0, top: 0, opacity: ramp(t, starred + 0.05, 0.15) }}>
        <line x1={308} y1={752} x2={372} y2={706} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        <circle cx={306} cy={756} r={8} fill={RED} />
      </svg>
      <Sticker x={330} y={560} w={390} h={150} at={starred + 0.05} t={t} rot={-2} bg="#fff">
        <div style={{ padding: '10px 22px', fontFamily: FONT }}>
          <div style={{ fontWeight: 800, fontSize: 72, lineHeight: 1, color: RED, letterSpacing: '-0.03em' }}>★ 16.7K</div>
          <div style={{ marginTop: 8, fontWeight: 600, fontSize: 22, letterSpacing: '0.08em', color: C.mid }}>STARS ON GITHUB</div>
        </div>
      </Sticker>
    </>
  );

  /* wrong: most of them get one thing wrong */
  const wrong = at('wrong');
  pp(wrong + 0.05, 'thud', 0.42);
  scenes.wrong = (t) => (
    <Card t={t} from={T.most} to={T.opus}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={100} y={560} lines={[{ i: idx('Most of them get'), size: 52 }, { i: idx('one thing'), size: 150, text: 'ONE THING' }, { i: idx('wrong about it.'), size: 52 }]} />
          <Stamp x={170} y={1020} at={wrong - T.most} t={tl} text="WRONG" size={84} />
        </>
      )}
    </Card>
  );

  /* code: not footage -> code that animates, the code beside the browser playing it */
  const footage = at('footage.'), animates = at('animates'), browser = at('browser.'), video = at('video', T.writes);
  whip(T.writes); pp(footage + 0.1, 'glitch', 0.3); pp(video, 'pop', 0.3); pp(browser, 'ding', 0.3);
  scenes.code = (t) => {
    const k = (s: number) => s - T.opus;
    return (
      <Card t={t} from={T.opus} to={T.think} cam={cam([k(T.writes) - 0.1])}>
        {(tl) => {
          const scroll = Math.max(0, tl - k(T.writes)) * 34;
          const strike = eOut(ramp(tl, k(footage) + 0.1, 0.25));
          return (
            <>
              <Say t={t} words={W} x={100} y={300} lines={[{ i: idx('Opus does not make'), size: 52 }, { i: idx('footage.'), size: 190, text: 'FOOTAGE' }]} />
              <Sticker x={150} y={760} w={640} h={420} at={k(T.opus) + 0.2} t={tl} rot={-3} bg="#111">
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '14px 0' }}>
                  {[0, 1].map((r) => <div key={r} style={{ display: 'flex', gap: 18, paddingLeft: 12 }}>{Array.from({ length: 14 }, (_, n) => <div key={n} style={{ width: 26, height: 20, borderRadius: 4, background: '#F4F4F2' }} />)}</div>)}
                </div>
                <div style={{ position: 'absolute', left: 40, top: 70, right: 40, bottom: 70, background: 'linear-gradient(135deg,#3B3B3B,#1C1C1C)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#BDBDBD' }}>camera footage</div>
                <div style={{ position: 'absolute', left: 20, top: 200, width: 580 * strike, height: 16, background: RED, transform: 'rotate(-14deg)', transformOrigin: '0 50%' }} />
              </Sticker>
              <Say t={t} words={W} x={1400} y={300} lines={[{ i: idx('It writes code that'), size: 52 }, { i: idx('animates'), size: 170, text: 'ANIMATES', tone: RED }]} />
              <div style={{ position: 'absolute', left: 1404, top: 640, width: 416, height: 800, borderRadius: 18, overflow: 'hidden', background: '#0F1117', boxShadow: '0 0 0 1.5px #E4E1DC, 0 24px 50px rgba(0,0,0,0.18)', opacity: ramp(tl, k(T.writes) + 0.1, 0.2) }}>
                                <div style={{ position: 'absolute', top: 58 - scroll, left: 16, right: 10, fontFamily: FONT, fontSize: 19, lineHeight: 1.55, color: '#C9D1E0', whiteSpace: 'pre', fontWeight: 500 }}>
                  {INTRO_SRC.map((l, n) => {
                    const cm = l.trim().startsWith('//');
                    return <div key={n} style={{ color: cm ? '#6A9955' : /function|const|return/.test(l) ? '#C9A6F5' : '#C9D1E0' }}>{l.replace(/^ {2,}/, (m) => m.slice(0, m.length / 2)).slice(0, 40) || ' '}</div>;
                  })}
                </div>
                <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: 46, background: '#1A1D26', display: 'flex', alignItems: 'center', padding: '0 16px', fontFamily: FONT, fontSize: 19, color: '#9AA0AE', fontWeight: 600 }}>index.html · written by Opus 5.5</div>
              </div>
              <VideoWindow x={1836} y={640} w={337} h={599} src="intro.mp4" from={fr(video)} bar="file:///intro/index.html" o={ramp(tl, k(video), 0.2)} tag="the same file, playing" />
              <Label x={1404} y={1458} size={26} color={C.mid} o={ramp(tl, k(browser), 0.3)}>code on the left, the video it plays on the right</Label>
            </>
          );
        }}
      </Card>
    );
  };

  /* music: sheet music, not a recording; change one note, play again, no reroll, no luck */
  const sheet = at('sheet'), recording = at('recording.'), note = at('note', T.change), play = at('play', T.change), reroll = at('rerolling'), luck = at('luck.');
  whip(T.change); pp(sheet, 'pop', 0.3); pp(recording, 'pop', 0.3); pp(note, 'bloop', 0.4); pp(reroll, 'thud', 0.4); pp(luck, 'thud', 0.4);
  const NOTES = [3, 5, 4, 6, 2, 4, 7, 5];
  const Staff = (tl: number, a: number, play0: number, changed: number) => {
    const ph = play0 >= 0 && tl >= play0 ? Math.min(1, (tl - play0) / 1.6) : -1;
    return (
      <Sticker x={80} y={740} w={807} h={440} at={a} t={tl} rot={-1.5} bg="#FBF7EE">
        <svg width={791} height={424}>
          {[0, 1, 2, 3, 4].map((n) => <line key={n} x1={30} x2={761} y1={130 + n * 36} y2={130 + n * 36} stroke="#3A3A3A" strokeWidth={3} />)}
          <text x={34} y={250} fontFamily={FONT} fontWeight={800} fontSize={150} fill="#3A3A3A">𝄞</text>
          {NOTES.map((h, n) => {
            const isC = n === 4 && changed >= 0 && tl >= changed;
            const lift = isC ? eOut(ramp(tl, changed, 0.25)) * 90 : 0;
            const cx = 170 + n * 78, cy = 130 + (8 - h) * 18 - lift;
            const lit = ph >= 0 && Math.abs(ph * 8 - (n + 0.5)) < 0.5;
            return (
              <g key={n}>
                <ellipse cx={cx} cy={cy} rx={20} ry={15} transform={`rotate(-20 ${cx} ${cy})`} fill={isC ? RED : lit ? C.teal : '#151515'} />
                <line x1={cx + 18} x2={cx + 18} y1={cy} y2={cy - 100} stroke={isC ? RED : '#151515'} strokeWidth={4} />
              </g>
            );
          })}
          {ph >= 0 ? <line x1={150 + ph * 624} x2={150 + ph * 624} y1={90} y2={330} stroke={C.teal} strokeWidth={6} /> : null}
          <text x={30} y={395} fontFamily={FONT} fontWeight={600} fontSize={28} fill={C.mid}>{ph >= 0 ? 'playing it again' : 'the code is the score'}</text>
        </svg>
      </Sticker>
    );
  };
  scenes.music = (t) => {
    const k = (s: number) => s - T.think;
    return (
      <Card t={t} from={T.think} to={T.repo} cam={cam([k(T.change) - 0.1])}>
        {(tl) => (
          <>
            <Say t={t} words={W} x={100} y={300} lines={[{ i: idx('Think of'), size: 52 }, { i: idx('sheet music'), size: 124, text: 'SHEET MUSIC' }, { i: idx('instead of a recording.'), size: 52 }]} />
            {Staff(tl, k(sheet), -1, -1)}
            <Sticker x={560} y={1200} w={327} h={220} at={k(recording)} t={tl} rot={4} bg="#1C1C1C">
              <svg width={311} height={150}>{Array.from({ length: 34 }, (_, n) => { const h = 10 + 50 * Math.abs(Math.sin(n * 1.7) * Math.cos(n * 0.6)); return <rect key={n} x={14 + n * 8.5} y={75 - h} width={5} height={h * 2} fill="#8E8E8E" />; })}</svg>
              <div style={{ paddingLeft: 16, fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#E5E5E5' }}>a recording</div>
            </Sticker>
            <Say t={t} words={W} x={1400} y={300} lines={[{ i: idx('Change one'), size: 52 }, { i: idx('note', T.change), size: 190, text: 'NOTE', tone: RED }, { i: idx('and play it again'), size: 52 }]} />
            <div style={{ position: 'absolute', left: 1300, top: 0 }}>{Staff(tl, k(T.change), k(play), k(note))}</div>
            <Stamp x={1400} y={1230} at={k(reroll)} t={tl} text="NO REROLL" size={58} rot={-6} />
            <Stamp x={1820} y={1300} at={k(luck)} t={tl} text="NO LUCK" size={58} rot={5} />
          </>
        )}
      </Card>
    );
  };

  /* readme: 703 entries, about 500 with the full prompt */
  const n703 = at('703'), n500 = at('500');
  pp(n703, 'marker', 0.4); pp(n500, 'count', 0.35);
  scenes.readme = (t) => {
    const c500 = Math.round(496 * eOut(ramp(t, n500, 0.6)));
    return (
      <>
        <PageWindow t={t} from={T.repo} x={80} y={276} w={840} src="proof-readme.png" crop={[60, 1640, 1180, 380]} rects={[[121, 1682, 1040, 40]]} hi={n703} tag="the repo's README · 29 Nov 2026" />
        {[['ENTRIES', n703 + 0.1, '703'], ['WITH THE FULL PROMPT', n500, String(c500)]].map(([lab, a, val], n) => (
          <Sticker key={n} x={80 + n * 430} y={640} w={390} h={150} at={a as number} t={t} rot={n ? 2 : -2} bg={n ? C.ink : '#fff'}>
            <div style={{ padding: '10px 22px', fontFamily: FONT }}>
              <div style={{ fontWeight: 800, fontSize: 72, lineHeight: 1, color: n ? '#fff' : RED, letterSpacing: '-0.03em' }}>{val}</div>
              <div style={{ marginTop: 8, fontWeight: 600, fontSize: 22, letterSpacing: '0.08em', color: n ? '#CFCFCF' : C.mid }}>{lab}</div>
            </div>
          </Sticker>
        ))}
      </>
    );
  };

  /* tiles: four categories, four real remakes, credited */
  const TILES: [string, string, string, string, number][] = [
    ['Motion', 'MOTION GRAPHICS · 369', 'tile-lukasersil-726495.mp4', '@lukasersil', 0],
    ['explainers,', 'EXPLAINERS · 116', 'tile-ror-fly-880547.mp4', '@Ror_Fly', 2],
    ['3D', '3D SCENES · 117', 'tile-mandelduck-768972.mp4', '@MandelDuck', 4],
    ['games.', 'GAMES · 101', 'tile-gandamu-ml-220530.mp4', '@gandamu_ml', 4],
  ];
  TILES.forEach(([w]) => pp(at(w, T.motion - 0.2), 'tick', 0.35));
  scenes.tiles = (t) => (
    <Card t={t} from={T.motion} to={T.intro}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={100} y={300} lines={[{ i: idx('Motion graphics,'), size: 84, text: 'MOTION GRAPHICS' }, { i: idx('explainers, 3D scenes, games.'), size: 52 }]} />
          {TILES.map(([w, lab, src, who, skip], n) => {
            const a = at(w, T.motion - 0.2) - T.motion;
            const x = 104 + (n % 2) * 396, y = 560 + Math.floor(n / 2) * 420;
            return (
              <Sticker key={n} x={x} y={y} w={375} h={370} at={a} t={tl} rot={n % 2 ? 1.5 : -1.5} bg="#fff">
                <div style={{ width: 359, height: 240, overflow: 'hidden', background: '#000' }}>
                  <Sequence from={fr(T.motion + a)} layout="none"><OffthreadVideo src={A(src)} muted startFrom={fr(skip)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
                </div>
                <div style={{ padding: '12px 14px 0', fontFamily: FONT }}>
                  <div style={{ fontWeight: 800, fontSize: 25, color: C.ink, letterSpacing: '0.02em' }}>{lab}</div>
                  <div style={{ marginTop: 6, fontWeight: 500, fontSize: 19, color: C.mid }}>{who}'s prompt · remake: Skillry</div>
                </div>
              </Sticker>
            );
          })}
          <Label x={104} y={1420} size={24} color={C.mid} o={ramp(tl, 0.6, 0.3)}>counts from the repo's data/videos.json, 29 Nov 2026</Label>
        </>
      )}
    </Card>
  );

  /* swap: the intro came from one prompt; kept its structure, swapped the topic */
  const SWAPS: [string, string, string][] = [
    ['for', 'TechHalla', 'Rozgaar Rhythms'],
    ['DURATION:', '20.00 seconds', '2.50 seconds'],
    ['FORMAT:', '1080×1080', '1080×1920'],
    ['PALETTE:', '#FF2BD6 #B8FF00', '#F0313D #F5F0E8'],
    ['MESSAGE:', 'STOP SCROLLING', '703 · PROMPTS'],
  ];
  const swapped = at('swapped'), topic = at('topic.');
  pp(at('prompts.', T.intro), 'paper', 0.3);
  SWAPS.forEach((_, n) => pp(swapped + n * 0.16, 'type', 0.22));
  scenes.swap = (t) => {
    const k = (s: number) => s - T.intro;
    return (
      <Card t={t} from={T.intro} to={T.catch}>
        {(tl) => (
          <>
            <Say t={t} words={W} x={100} y={300} lines={[{ i: idx('The intro you just saw came from'), size: 44 }, { i: idx('one of those prompts.'), size: 124, text: 'ONE PROMPT' }]} />
            <VideoWindow x={104} y={600} w={290} h={516} src="intro.mp4" from={fr(T.intro)} tag="our intro" o={ramp(tl, 0.15, 0.25)} />
            <Sticker x={414} y={600} w={460} h={690} at={0.35} t={tl} rot={1} bg="#0F1117">
              <div style={{ padding: '16px 20px', fontFamily: FONT }}>
                <div style={{ fontWeight: 700, fontSize: 20, color: '#9AA0AE' }}>prompts/techhalla-498547.md</div>
                <div style={{ marginTop: 6, fontWeight: 500, fontSize: 17, color: '#6A9955' }}>// @techhalla's prompt, structure kept</div>
                {SWAPS.map(([key, from, to], n) => {
                  const s = k(swapped) + n * 0.16;
                  const p = eOut(ramp(tl, s, 0.2));
                  return (
                    <div key={n} style={{ marginTop: 24 }}>
                      <div style={{ fontWeight: 700, fontSize: 21, color: '#C9A6F5', letterSpacing: '0.04em' }}>{key}</div>
                      <div style={{ position: 'relative', display: 'inline-block', fontWeight: 600, fontSize: 25, color: tl >= s ? '#7A7F8C' : '#E5E8EF' }}>
                        {from}
                        <div style={{ position: 'absolute', left: -2, top: '52%', height: 4, width: `${p * 104}%`, background: RED }} />
                      </div>
                      <div style={{ fontWeight: 800, fontSize: 27, color: '#fff', opacity: p, transform: `translateX(${(1 - p) * -14}px)` }}>{to}</div>
                    </div>
                  );
                })}
              </div>
            </Sticker>
            <Label x={104} y={1330} size={34} weight={700} color={C.ink} o={ramp(tl, k(topic), 0.25)}>Same structure. My topic.</Label>
          </>
        )}
      </Card>
    );
  };

  /* catch: real people; no faces, no real footage, you still need a video model */
  const faces = at('faces'), realF = at('real', at('faces')), model = at('model.');
  pp(at('people.'), 'thud', 0.42); pp(faces, 'pop', 0.3); pp(realF, 'pop', 0.3); pp(model, 'ding', 0.3);
  scenes.catch = (t) => (
    <>
      <Say t={t} words={W} x={100} y={280} lines={[{ i: idx('The catch is'), size: 52 }, { i: idx('real people.'), size: 128, text: 'REAL PEOPLE', tone: RED }]} />
      {[['FACES', faces], ['REAL FOOTAGE', realF]].map(([lab, a], n) => (
        <Sticker key={n} x={80 + n * 300} y={560} w={n ? 330 : 270} h={200} at={a as number} t={t} rot={n ? 2.5 : -2.5} bg="#F4F4F2">
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 38, color: C.ink }}>{lab}</div>
          <svg width={330} height={200} style={{ position: 'absolute', inset: 0 }}><line x1={30} y1={170} x2={(n ? 300 : 240) * Math.min(1, ramp(t, (a as number) + 0.15, 0.2)) + 30 * (1 - Math.min(1, ramp(t, (a as number) + 0.15, 0.2)))} y2={170 - 140 * Math.min(1, ramp(t, (a as number) + 0.15, 0.2))} stroke={RED} strokeWidth={12} strokeLinecap="round" /></svg>
        </Sticker>
      ))}
      <Sticker x={700} y={560} w={290} h={200} at={model} t={t} rot={3} bg={C.ink}>
        <div style={{ padding: '18px 20px', fontFamily: FONT, color: '#fff' }}>
          <div style={{ fontWeight: 500, fontSize: 22, color: '#BDBDBD' }}>for that:</div>
          <div style={{ fontWeight: 800, fontSize: 38, lineHeight: 1.05 }}>a video model</div>
        </div>
      </Sticker>
    </>
  );

  /* cta: COMMENT 703 through the whole of part 7 (Flow refused the spoken keyword) */
  const share = at('share');
  pp(T.leave + 0.15, 'thud', 0.45); pp(share, 'ding', 0.3);
  scenes.cta = (t) => {
    const p = Math.min(1, pop(t, T.leave + 0.1, 0.32));
    return (
      <div style={{ position: 'absolute', left: 80, top: 272, width: 920, height: 530, display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT, opacity: Math.min(1, p * 1.6), transform: `scale(${0.9 + 0.1 * p})` }}>
        <div style={{ fontWeight: 800, fontSize: 92, color: C.ink, letterSpacing: '-0.03em', lineHeight: 1 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 300, color: RED, letterSpacing: '-0.05em', lineHeight: 0.9, marginTop: 4 }}>703</div>
        <div style={{ marginTop: 22, fontWeight: 600, fontSize: 34, color: C.mid, opacity: ramp(t, share, 0.3) }}>the repo + my 5 best prompts, in your DMs</div>
      </div>
    );
  };

  return { T, segs, cues, scenes };
}, []);

export const Opus079: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { segs, cues, scenes } = useFilm();
  const main = Math.round(OPUS079_S * FPS);
  const seg = segs.find((g) => t >= g.from && t < g.to);
  const band = !!seg && seg.kind === 'band';
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      {f < main ? (
        <>
          {t < LEAD ? <OffthreadVideo src={A('intro.mp4')} muted style={{ width: '100%', height: '100%' }} /> : null}
          {t >= LEAD ? (
            <AbsoluteFill style={{ opacity: band ? 1 : 0 }}>
              <Band />
              {band ? <ChestCaption t={t} /> : null}
              {seg && seg.kind === 'band' ? <AbsoluteFill style={{ opacity: vis(t, seg.from, seg.to + 0.14) }}>{scenes[seg.id]?.(t)}</AbsoluteFill> : null}
            </AbsoluteFill>
          ) : null}
          {segs.filter((g) => g.kind === 'card').map((g) => <React.Fragment key={g.id}>{scenes[g.id]?.(t)}</React.Fragment>)}
          {cues.map((c, i) => (
            <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={45} layout="none">
              <Audio src={staticFile(`walk-sfx/${c.s}.mp3`)} volume={c.v} />
            </Sequence>
          ))}
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
