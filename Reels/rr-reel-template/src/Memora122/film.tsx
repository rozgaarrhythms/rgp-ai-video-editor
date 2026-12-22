// 122 Memora (Build with AI · in your sleep, Ep 1) V1. Manvendra's own iPhone selfie (vertical, whole frame, never cropped)
// on the 121 dark grid canvas. Three modes:
//   full  - his whole 9:16 frame full bleed; chips in the top strip; captions over his chest (y ~1440)
//   low   - the same whole frame scaled to 0.46 below a top card; captions centred on the seam (y 836)
//   phone - the phone recording full screen (Manvendra's rule), panned to the Share sheet and to the banner
// Every beat keys off his words (words.ts). Audio is muxed by ffmpeg afterwards; nothing here plays sound.
import React, { useMemo } from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { FONT, K, eOut, ramp } from '../Harness082/cards';
import {
  AgentCard, CommentCard, FlowCard, FollowChip, HookHeadline, LostCard, NextCard, NotionCard, OneTapChip, OutputsCard,
  RepoCard, SeriesBeat, TeaserCard, TopChip, TravelCard,
} from './cards';
import { CLIPS, CUT_S, WORDS } from './words';

const FPS = 30;
export const MEMORA122_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;
const S = (p: string) => staticFile(`memora122/${p}`);

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`122: phrase not in transcript: "${phrase}"`);
};

type Mode = 'full' | 'low' | 'phone';
type Rect = { x: number; y: number; w: number; h: number; r: number };
const FULL: Rect = { x: 0, y: 0, w: 1080, h: 1920, r: 0 };
const SC = 0.46;
const LOW: Rect = { x: (1080 - 1080 * SC) / 2, y: 872, w: 1080 * SC, h: 1920 * SC, r: 30 };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/* ── captions: words land as he says them, groups of up to 3 words / 17 chars, one red hero ───────────────── */
const HERO = ['memora', 'notion', 'find', 'lost', 'whatsapp', 'instagram', 'build', 'sleep', 'share', 'saved', 'where', 'research',
  'bank', 'virality', 'timestamp', 'github', 'repo', 'memory', 'gone', 'excel', 'notebook', 'app', 'customize', 'whisper', 'ytdlp',
  'ffmpeg', 'server', 'laptop', 'phone', 'computer', 'done', 'claude', 'codex', 'travel', 'spiti', 'winter', 'comment', 'install',
  'shortcut', 'iphone', 'android', 'star', 'fork', 'follow', 'automations', 'episode', 'everything', 'link', 'reel', 'complicated',
  'topics', 'labeled', 'caveat', 'code', 'scrape'];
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
const useCut = () => useMemo(() => {
  const C = CLIPS;
  const teaser = ph('could you find') - 0.05;
  const B: Beat[] = [
    { at: 0, mode: 'full', id: 'hook' },
    { at: teaser, mode: 'low', id: 'teaser' },
    { at: teaser + 2.0, mode: 'low', id: 'lost' },
    { at: C[2], mode: 'low', id: 'series' },
    { at: C[3], mode: 'phone', id: 'phone1' },
    { at: C[4], mode: 'phone', id: 'phone2' },
    { at: ph('and if you see', C[4]) - 0.1, mode: 'low', id: 'notion' },
    { at: C[5], mode: 'full', id: 'memory' },
    { at: ph('if later on', C[5]) - 0.1, mode: 'low', id: 'outputs' },
    { at: C[6], mode: 'full', id: 'how' },
    { at: ph('it transcribes', C[6]) - 0.1, mode: 'low', id: 'flow' },
    { at: ph('it looks and', C[6]) - 0.1, mode: 'full', id: 'onetap' },
    { at: ph('later on if', C[6]) - 0.1, mode: 'low', id: 'agent' },
    { at: ph('suppose', C[6]) - 0.1, mode: 'low', id: 'travel' },
    { at: C[7], mode: 'low', id: 'comment' },
    { at: ph("you'll get two", C[7]) - 0.1, mode: 'low', id: 'repo' },
    { at: C[8], mode: 'full', id: 'follow' },
    { at: ph('i have built', C[8]) - 0.1, mode: 'low', id: 'next' },
  ];
  // phone1 key times come from tools/prep_media.py: [w0, share-0.12, share+0.98, share+1.33, mem+0.62, mem+1.97, end]
  const share = ph('share to', C[3]), mem = ph('save to memora', C[3]);
  const P1 = { up: share + 1.33, tap: share + 1.33 + (11.35 - 10.6) / 0.85 * (mem + 0.62 - share - 1.33), banner: mem + 0.62 + (12.2 - 11.45) / 1.35 * 1.35, down: mem + 0.62 };
  const K0 = {
    lost: { title: teaser + 2.0, tiles: [ph('instagram'), ph('places'), ph('whatsapp')], lost: ph('anything') + 0.05 },
    series: { at: ph('episode') - 0.1, title: ph('memora', C[2]) },
    notionChips: [['Date added', ph('timestamp')], ['Virality score', ph('virality')], ['Topic', ph('topic', C[4])], ['GitHub repo', ph('github repo')]] as [string, number][],
    outputs: { title: ph('if later on'), src: ph('customize this'), outs: [ph('excel'), ph('notebook'), ph('an app')] },
    flow: { at: ph('it transcribes') - 0.1, tools: [ph('whisper'), ph('yt-dlp'), ph('ffmpeg'), ph('as a server') + 0.4], server: ph('as a server'), copy: ph('through my phone'), upload: ph('upload it') },
    agent: { at: ph('later on if') - 0.1, claude: ph('claude code', C[6]), codex: ph('codex'), link: ph('notion page link'), custom: ph('customize it based'), topics: ph('your topics') },
    travel: { at: ph('suppose') - 0.1, travel: ph('travel videos'), type: ph('what is the best'), spiti: ph('spiti') },
    comment: { at: C[7], repo: ph("i'll send you"), agent: ph('claude code agent') },
    repo: { at: ph("you'll get two") - 0.1, ticks: [ph('whole code base'), ph('a shortcut'), ph('notion board')], caveat: ph('one caveat'), star: ph('star this'), fork: ph('fork it') },
    next: { at: ph('i have built') - 0.1, title: ph('one at a time') },
  };
  return { B, P1, K0, gs: groups() };
}, []);

const rectFor = (m: Mode): Rect => (m === 'full' ? FULL : LOW);

/** The phone recording, full height (886 x 1920), on the canvas. Pans are camera moves, not crops of Manvendra. */
const PhoneLayer: React.FC<{ t: number; B: Beat[]; P1: { up: number; tap: number; banner: number; down: number } }> = ({ t, B, P1 }) => {
  const b1 = B.find((b) => b.id === 'phone1')!, b2 = B.find((b) => b.id === 'phone2')!, bn = B.find((b) => b.id === 'notion')!;
  if (t < b1.at - 0.01 || t >= bn.at + 0.4) return null;
  const inP = eOut(ramp(t, b1.at, 0.38)), outP = ease(ramp(t, bn.at, 0.4));
  const second = t >= b2.at;
  const H = 1920, W = 976 * (1920 / 2114);
  // phone1 camera: rest -> sheet up (Save to Memora clears the IG caption zone) -> banner (clears the IG header)
  let sc = 1, ty = 0;
  if (!second) {
    const pu = ease(ramp(t, P1.up - 0.05, 0.35));
    const pb = ease(ramp(t, P1.down, 0.45));
    ty = lerp(lerp(0, -440, pu), 260, pb);
    sc = lerp(1, 1.1, pb);
  }
  const ringOn = !second && t >= P1.up + 0.2 && t < P1.down;
  const tapP = ramp(t, P1.tap - 0.05, 0.45);
  const bannerTag = !second ? eOut(ramp(t, P1.banner + 0.15, 0.3)) : 0;
  const x0 = (1080 - W) / 2;
  return (
    <AbsoluteFill style={{ opacity: 1 - outP, transform: `translateY(${(1 - inP) * 160 + outP * 120}px)` }}>
      <GridCanvas />
      <div style={{ position: 'absolute', left: x0, top: 0, width: W, height: H, transform: `translateY(${ty}px) scale(${sc})`, transformOrigin: '50% 0%' }}>
        <div style={{ width: W, height: H, overflow: 'hidden', borderRadius: 0, boxShadow: '0 0 0 1.5px #2A2A2A, 0 30px 80px rgba(0,0,0,0.6)' }}>
          {second
            ? <Sequence key="p2" from={Math.round(b2.at * FPS)} layout="none"><OffthreadVideo src={S('phone2.mp4')} muted style={{ width: W, height: H }} /></Sequence>
            : <Sequence key="p1" from={Math.round(b1.at * FPS)} layout="none"><OffthreadVideo src={S('phone1.mp4')} muted style={{ width: W, height: H }} /></Sequence>}
        </div>
        {ringOn ? (
          <div style={{ position: 'absolute', left: 0.285 * W, top: 0.842 * H, width: 0.21 * W, height: 0.13 * H, borderRadius: 26, border: `6px solid ${K.red}`, boxShadow: '0 0 0 8px rgba(207,32,41,0.22)', transform: `scale(${1 + 0.04 * Math.sin(t * 9)})` }} />
        ) : null}
        {!second && tapP > 0 && tapP < 1 ? (
          <div style={{ position: 'absolute', left: 0.39 * W - 60, top: 0.892 * H - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${K.red}`, opacity: 1 - tapP, transform: `scale(${0.4 + 1.2 * tapP})` }} />
        ) : null}
      </div>
      {bannerTag > 0 ? (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 660, display: 'flex', justifyContent: 'center', opacity: bannerTag, transform: `translateY(${(1 - bannerTag) * 14}px)` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: K.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '12px 26px', borderRadius: 18, boxShadow: '0 16px 34px rgba(207,32,41,0.4)' }}>
            Saved in one tap
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

export const Memora122: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { B, P1, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = B.reduce((acc, b, n) => (t >= b.at ? n : acc), 0);
  const beat = B[i];
  const next = i + 1 < B.length ? B[i + 1].at : CUT_S + 1;
  // Manvendra's rectangle: morph from the last non-phone mode into this one over 0.5 s
  const sirMode = (n: number): Mode => { for (let j = n; j >= 0; j--) if (B[j].mode !== 'phone') return B[j].mode; return 'full'; };
  const target = beat.mode === 'phone' ? LOW : rectFor(beat.mode);
  const prev = i > 0 ? (B[i - 1].mode === 'phone' ? LOW : rectFor(sirMode(i - 1))) : target;
  const p = ease(ramp(t, beat.at, 0.5));
  const R: Rect = { x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p), w: lerp(prev.w, target.w, p), h: lerp(prev.h, target.h, p), r: lerp(prev.r, target.r, p) };
  const capMode: Mode = beat.mode === 'phone' ? 'phone' : beat.mode;
  const capY = capMode === 'low' ? 836 : capMode === 'phone' ? 1462 : 1440;
  const cardO = (1 - ramp(t, next - 0.16, 0.16)) * eOut(ramp(t, beat.at, 0.25));
  const id = beat.id;
  const card = (() => {
    switch (id) {
      case 'teaser': return <TeaserCard t={t} at={beat.at} />;
      case 'lost': return <LostCard t={t} k={K0.lost} />;
      case 'series': return <SeriesBeat t={t} k={K0.series} />;
      case 'notion': { const d = (next - beat.at + 0.25) / 20.55; return <NotionCard t={t} at={beat.at + 0.05} zin={beat.at + 4.2 * d} zout={beat.at + 19.2 * d} chips={K0.notionChips} />; }
      case 'outputs': return <OutputsCard t={t} k={K0.outputs} />;
      case 'flow': return <FlowCard t={t} k={K0.flow} />;
      case 'agent': return <AgentCard t={t} k={K0.agent} />;
      case 'travel': return <TravelCard t={t} k={K0.travel} />;
      case 'comment': return <CommentCard t={t} k={K0.comment} />;
      case 'repo': return <RepoCard t={t} k={K0.repo} />;
      case 'next': return <NextCard t={t} k={K0.next} />;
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
          {id === 'hook' ? <HookHeadline t={t} out={next} /> : null}
          <AbsoluteFill style={{ opacity: cardO }}>{card}</AbsoluteFill>
          {/* full-frame chips in the top strip */}
          <TopChip t={t} at={ph('memory lane')} until={ph('whatsapp is gone') - 0.15}>Your memory lane</TopChip>
          <TopChip t={t} at={ph('whatsapp is gone')} until={ph('but through') - 0.15} red>WhatsApp gone = all gone</TopChip>
          <TopChip t={t} at={ph('labeled everything')} until={B.find((b) => b.id === 'outputs')!.at - 0.1}>Saved. Labeled. Findable.</TopChip>
          <TopChip t={t} at={B.find((b) => b.id === 'how')!.at + 0.05} until={B.find((b) => b.id === 'flow')!.at - 0.05}>How it works</TopChip>
          <OneTapChip t={t} at={ph('click on save', ph('it looks and'))} done={ph("it's done")} until={B.find((b) => b.id === 'agent')!.at - 0.1} />
          <FollowChip t={t} at={ph('follow me')} until={B.find((b) => b.id === 'next')!.at - 0.1} />
          <PhoneLayer t={t} B={B} P1={P1} />
          <Words t={t} gs={gs} y={capY} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
