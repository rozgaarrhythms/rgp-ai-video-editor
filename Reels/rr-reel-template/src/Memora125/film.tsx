// 125 Memora V2 (Build with AI, Ep 2) V1. Same house edit as 122: Manvendra's own iPhone selfie (vertical, whole frame,
// never cropped tighter) on the dark grid canvas, three modes:
//   full  - his whole 9:16 frame full bleed; chips in the top strip; captions over his chest (y ~1440)
//   low   - the same whole frame scaled to 0.46 below a top card; captions centred on the seam (y 836)
//   phone - a phone recording full screen (Manvendra's series rule, never the 50/50 split)
// Every beat keys off his words (words.ts) and the b-roll windows (broll.ts, tools/prep_media.py). Audio is muxed by
// ffmpeg afterwards; nothing here plays sound (phone1's own audio is another creator's reel and is never used).
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { FONT, K, eOut, ramp } from '../Harness082/cards';
import { TopChip } from '../Memora122/cards';
import {
  CommentCard, Ep1Chip, FollowCard, HookHeadline, NotionFlash, PhoneTag, RepoCard, ScaleCard, SeriesBeat, SortCard, TeaserFlash,
  V2Q, WhatCard,
} from './cards';
import { BROLL } from './broll';
import { CLIPS, CUT_S, WORDS } from './words';

const FPS = 30;
export const MEMORA125_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;
const S = (p: string) => staticFile(`memora125/${p}`);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`125: phrase not in transcript: "${phrase}"`);
};

type Mode = 'full' | 'low' | 'phone';
type Rect = { x: number; y: number; w: number; h: number; r: number };
const FULL: Rect = { x: 0, y: 0, w: 1080, h: 1920, r: 0 };
const SC = 0.46;
const LOW: Rect = { x: (1080 - 1080 * SC) / 2, y: 872, w: 1080 * SC, h: 1920 * SC, r: 30 };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* ── captions: 122's, words land as he says them, groups of up to 3 words / 17 chars, one red hero ───────── */
const HERO = ['memora', 'notion', 'version', 'sorting', 'categorization', 'categorizes', 'travel', 'motorsport', 'instagram', 'pages',
  'options', 'note', 'custom', 'filtration', 'taggings', 'links', 'difficult', 'shortcut', 'iphone', 'share', 'automatically',
  'episode', 'build', 'chill', 'github', 'repo', 'comment', 'video', 'new', 'blocks', 'category', 'next', 'saves', 'saving', 'reminds'];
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
    if (cur.length && cur.map((x) => x[0]).join(' ').length + w[0].length > 17) flush();
    cur.push(w);
    if (!nxt || /[.,?!]$/.test(w[0]) || cur.length >= 3 || nxt[1] - w[2] > 0.4) flush();
  });
  out.forEach((g, i) => { const n = out[i + 1]; g.end = n && n.start - g.end < 0.5 ? n.start : g.end + 0.25; });
  return out;
};

const Words: React.FC<{ t: number; gs: Group[]; y: number }> = ({ t, gs, y }) => {
  const g = gs.find((x) => t >= x.start - 0.02 && t < x.end);
  if (!g) return null;
  return (
    <div style={{ position: 'absolute', left: 140, width: 800, top: y - 38, height: 76, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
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

/* ── the beat table ─────────────────────────────────────────────────────────────────────────────────────── */
type Beat = { at: number; mode: Mode; id: string };
const P1 = BROLL.phone1, P2 = BROLL.phone2, NF = BROLL.nflash;
const useCut = () => useMemo(() => {
  const C = CLIPS;
  const B: Beat[] = [
    { at: 0, mode: 'full', id: 'hook' },
    { at: C[1], mode: 'low', id: 'series' },
    { at: C[2], mode: 'full', id: 'newhere' },
    { at: ph('a simple iphone', C[2]) - 0.1, mode: 'low', id: 'what' },
    { at: NF.start, mode: 'low', id: 'nflash' },
    { at: NF.end, mode: 'full', id: 'ep1' },
    { at: ph("and so what's", C[2]) - 0.1, mode: 'full', id: 'v2q' },
    { at: C[3], mode: 'low', id: 'sort' },
    { at: C[4], mode: 'full', id: 'new' },
    { at: P1.start, mode: 'phone', id: 'phone1' },
    { at: P1.end, mode: 'low', id: 'scale' },
    { at: P2.start, mode: 'phone', id: 'phone2' },
    { at: P2.end, mode: 'low', id: 'comment' },
    { at: ph('you will find', C[4]) - 0.1, mode: 'low', id: 'repo' },
    { at: ph('see you next', C[4]) - 0.12, mode: 'low', id: 'follow' },
  ];
  const at = (id: string) => B.find((b) => b.id === id)!.at;
  const K0 = {
    series: { at: C[1] + 0.05, title: ph('build with ai', C[1]) },
    what: { at: at('what'), steps: [ph('shortcut', C[2]), ph('share to', C[2]), ph('automatically', C[2]), ph('categorizes', C[2])] },
    sort: { at: C[3], split: ph('multiple sorting', C[3]), travel: ph('travel', C[3]), motor: ph('motorsport', C[3]) },
    scale: { at: at('scale'), hard: ph('it will get difficult', C[4]), tags: ph('these taggings', C[4]) },
    comment: { at: ph('just comment', C[4]) - 0.15, repo: ph('send you the', C[4]) },
    repo: { at: at('repo'), v2: ph('version 2 in', C[4]), v1: ph('version 1', C[4]), star: at('repo') + 0.6, fork: at('repo') + 0.9 },
  };
  return { B, at, K0, gs: groups() };
}, []);

const rectFor = (m: Mode): Rect => (m === 'full' ? FULL : LOW);

/** Phone recordings full height (886 x 1920). phone1 pans are camera moves: up for the share sheet (so Save to Memora
 *  clears the IG caption zone), down for the picker / one-liner / banner (so they clear the IG header). */
const PhoneLayer: React.FC<{ t: number; B: Beat[] }> = ({ t, B }) => {
  const cand = [B.findIndex((b) => b.id === 'phone1'), B.findIndex((b) => b.id === 'phone2')];
  const pi = cand.find((c) => t >= B[c].at - 0.01 && t < B[c + 1].at + 0.4);
  if (pi === undefined) return null;
  const b = B[pi], nx = B[pi + 1];
  const first = b.id === 'phone1';
  const inP = eOut(ramp(t, b.at, 0.38)), outP = ease(ramp(t, nx.at, 0.4));
  const H = 1920, W = 976 * (1920 / 2114);
  let ty = 0;
  if (first) {
    const pu = ease(ramp(t, P1.sheet - 0.1, 0.35));
    const pd = ease(ramp(t, P1.picker - 0.05, 0.45));
    ty = lerp(lerp(0, -440, pu), 230, pd);
  }
  const ringOn = first && t >= P1.sheet + 0.15 && t < P1.tap;
  const tapP = ramp(t, P1.tap - 0.05, 0.45);
  const x0 = (1080 - W) / 2;
  return (
    <AbsoluteFill style={{ opacity: 1 - outP, transform: `translateY(${(1 - inP) * 160 + outP * 120}px)` }}>
      <GridCanvas />
      <div style={{ position: 'absolute', left: x0, top: 0, width: W, height: H, transform: `translateY(${ty}px)` }}>
        <div style={{ width: W, height: H, overflow: 'hidden', boxShadow: '0 0 0 1.5px #2A2A2A, 0 30px 80px rgba(0,0,0,0.6)' }}>
          <Sequence key={b.id} from={Math.round(b.at * FPS)} layout="none">
            <OffthreadVideo src={S(first ? 'phone1.mp4' : 'phone2.mp4')} muted style={{ width: W, height: H }} />
          </Sequence>
        </div>
        {ringOn ? (
          <div style={{ position: 'absolute', left: 0.285 * W, top: 0.842 * H, width: 0.21 * W, height: 0.13 * H, borderRadius: 26, border: `6px solid ${K.red}`, boxShadow: '0 0 0 8px rgba(207,32,41,0.22)', transform: `scale(${1 + 0.04 * Math.sin(t * 9)})` }} />
        ) : null}
        {first && tapP > 0 && tapP < 1 ? (
          <div style={{ position: 'absolute', left: 0.39 * W - 60, top: 0.892 * H - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${K.red}`, opacity: 1 - tapP, transform: `scale(${0.4 + 1.2 * tapP})` }} />
        ) : null}
      </div>
      {first ? (
        <>
          <PhoneTag t={t} at={P1.picker + 0.3} until={P1.note - 0.1}>Pick its page</PhoneTag>
          <PhoneTag t={t} at={P1.note + 0.3} until={P1.banner - 0.1}>+ a note for future you</PhoneTag>
          <PhoneTag t={t} at={P1.banner + 0.35} until={nx.at} red>Saved and sorted</PhoneTag>
        </>
      ) : (
        <>
          <PhoneTag t={t} at={b.at + 0.4} until={P2.fields - 0.1}>Your Notion Research Bank</PhoneTag>
          <PhoneTag t={t} at={P2.fields + 0.2} until={nx.at} red>Page · Note · your own filters</PhoneTag>
        </>
      )}
    </AbsoluteFill>
  );
};

export const Memora125: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { B, at, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = B.reduce((acc, b, n) => (t >= b.at ? n : acc), 0);
  const beat = B[i];
  const next = i + 1 < B.length ? B[i + 1].at : CUT_S + 1;
  const sirMode = (n: number): Mode => { for (let j = n; j >= 0; j--) if (B[j].mode !== 'phone') return B[j].mode; return 'full'; };
  const target = beat.mode === 'phone' ? LOW : rectFor(beat.mode);
  const prev = i > 0 ? (B[i - 1].mode === 'phone' ? LOW : rectFor(sirMode(i - 1))) : target;
  const p = ease(ramp(t, beat.at, 0.5));
  const R: Rect = { x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p), w: lerp(prev.w, target.w, p), h: lerp(prev.h, target.h, p), r: lerp(prev.r, target.r, p) };
  const capY = beat.mode === 'low' ? 836 : beat.mode === 'phone' ? 1462 : 1440;
  const cardO = (1 - ramp(t, next - 0.16, 0.16)) * (beat.id === 'hook' ? 1 : eOut(ramp(t, beat.at, 0.25)));
  const id = beat.id;
  const card = (() => {
    switch (id) {
      case 'series': return <SeriesBeat t={t} at={K0.series.at} title={K0.series.title} />;
      case 'what': return <WhatCard t={t} k={K0.what} />;
      case 'nflash': return <NotionFlash t={t} at={beat.at} />;
      case 'sort': return <SortCard t={t} k={K0.sort} />;
      case 'scale': return <ScaleCard t={t} k={K0.scale} />;
      case 'comment': return <CommentCard t={t} k={K0.comment} />;
      case 'repo': return <RepoCard t={t} k={K0.repo} />;
      case 'follow': return <FollowCard t={t} at={beat.at} />;
      default: return null;
    }
  })();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {f < main ? (
        <>
          <GridCanvas />
          <div style={{ position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.r, overflow: 'hidden', boxShadow: R.r > 2 ? '0 0 0 1.5px #3A3A3A, 0 30px 60px rgba(0,0,0,0.5)' : 'none' }}>
            <OffthreadVideo src={S('speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
          </div>
          {id === 'hook' ? <><HookHeadline t={t} out={next} /><TeaserFlash t={t} until={1.55} /></> : null}
          <AbsoluteFill style={{ opacity: cardO }}>{card}</AbsoluteFill>
          <TopChip t={t} at={ph('what is memora') - 0.05} until={at('what') - 0.1}>New here? What is Memora?</TopChip>
          <Ep1Chip t={t} at={ph('check my first')} until={at('v2q') - 0.12} />
          <V2Q t={t} at={at('v2q') + 0.1} until={at('sort') - 0.12} />
          <TopChip t={t} at={CLIPS[4] + 0.05} until={P1.start - 0.1} red>New in V2</TopChip>
          <PhoneLayer t={t} B={B} />
          <Words t={t} gs={gs} y={capY} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
