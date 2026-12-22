// BuildWithAI: the one composition every "Build with AI" episode renders through (Ep 3 onwards; Ep 2 re-renders
// through it as the check). Props come from tools/bwai/build.py (episode.json + transcript, all times resolved).
// Three modes, the 122/125 house edit:
//   full  - Manvendra's whole 9:16 selfie full bleed; chips in the top strip; captions over his chest (y 1440)
//   low   - the same whole frame scaled to 0.46 under a top card; captions on the seam (y 836)
//   phone - a phone recording full screen (Manvendra's series rule), with pans, a tap ring and tags
// Nothing here plays sound: the mix is muxed by ffmpeg afterwards.
import React, { useMemo } from 'react';
import { AbsoluteFill, CalculateMetadataFunction, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { CARDS, HookHeadline, Teaser } from './cards';
import { FONT, I, K, PhoneTag, TopChip, ease, eOut, lerp, pop, ramp } from './kit';
import type { Beat, BwaiProps, Mode } from './types';
import last from './last-props.json';

const FPS = 30;
export const defaultBwaiProps = last as unknown as BwaiProps;
export const calculateBwaiMetadata: CalculateMetadataFunction<BwaiProps> = ({ props }) => ({
  durationInFrames: Math.round(props.cut_s * FPS) + (props.end_screen === false ? 0 : END_FRAMES), fps: FPS, width: 1080, height: 1920,
});

type Rect = { x: number; y: number; w: number; h: number; r: number };
const FULL: Rect = { x: 0, y: 0, w: 1080, h: 1920, r: 0 };
const SC = 0.46;
const LOW: Rect = { x: (1080 - 1080 * SC) / 2, y: 872, w: 1080 * SC, h: 1920 * SC, r: 30 };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const BASE_HERO = ['memora', 'notion', 'github', 'repo', 'comment', 'claude', 'codex', 'iphone', 'build', 'episode', 'share', 'shortcut',
  'whisper', 'ytdlp', 'ffmpeg', 'server', 'app', 'automatically', 'version', 'follow', 'next', 'chill'];
type Group = { start: number; end: number; words: [string, number][]; hero: number };
const groups = (W: [string, number, number][], HERO: string[]): Group[] => {
  const out: Group[] = [];
  let cur: [string, number, number][] = [];
  const flush = () => {
    if (!cur.length) return;
    let hero = -1, best = 1e9;
    cur.forEach(([w], i) => { const r = HERO.indexOf(norm(w)); if (r >= 0 && r < best) { best = r; hero = i; } });
    out.push({ start: cur[0][1], end: cur[cur.length - 1][2], words: cur.map(([w, s]) => [w.replace(/[.,]$/, ''), s]), hero });
    cur = [];
  };
  W.forEach((w, i) => {
    const nxt = W[i + 1];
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

/** Phone recording full height (886 x 1920). Pans are camera moves on the recording, not crops of Manvendra. */
const PhoneLayer: React.FC<{ t: number; B: Beat[]; S: (p: string) => string }> = ({ t, B, S }) => {
  const pi = B.findIndex((b) => b.mode === 'phone' && t >= b.at - 0.01 && t < b.end + 0.4);
  if (pi < 0) return null;
  const b = B[pi];
  const inP = eOut(ramp(t, b.at, 0.38)), outP = ease(ramp(t, b.end, 0.4));
  const H = 1920, W = b.w ?? 886;
  let ty = 0;
  (b.pans ?? []).forEach((p: { at: number; y: number; d?: number }) => { ty = lerp(ty, p.y, ease(ramp(t, p.at, p.d ?? 0.4))); });
  const r = b.ring, tp = b.tap;
  const ringOn = r && t >= r.at && t < r.until;
  const tapP = tp ? ramp(t, tp.at - 0.05, 0.45) : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - outP, transform: `translateY(${(1 - inP) * 160 + outP * 120}px)` }}>
      <GridCanvas />
      <div style={{ position: 'absolute', left: (1080 - W) / 2, top: 0, width: W, height: H, transform: `translateY(${ty}px)` }}>
        <div style={{ width: W, height: H, overflow: 'hidden', boxShadow: '0 0 0 1.5px #2A2A2A, 0 30px 80px rgba(0,0,0,0.6)' }}>
          <Sequence key={b.id} from={Math.round(b.media_at * FPS)} layout="none">
            <OffthreadVideo src={S(b.file)} muted style={{ width: W, height: H }} />
          </Sequence>
        </div>
        {ringOn ? (
          <div style={{ position: 'absolute', left: r.x * W, top: r.y * H, width: r.w * W, height: r.h * H, borderRadius: 26, border: `6px solid ${K.red}`, boxShadow: '0 0 0 8px rgba(207,32,41,0.22)', transform: `scale(${1 + 0.04 * Math.sin(t * 9)})` }} />
        ) : null}
        {tp && tapP > 0 && tapP < 1 ? (
          <div style={{ position: 'absolute', left: tp.x * W - 60, top: tp.y * H - 60, width: 120, height: 120, borderRadius: 60, border: `5px solid ${K.red}`, opacity: 1 - tapP, transform: `scale(${0.4 + 1.2 * tapP})` }} />
        ) : null}
      </div>
      {(b.tags ?? []).map((g: { text: string; at: number; until: number; red?: boolean; y?: number }, i: number) => (
        <PhoneTag key={i} t={t} at={g.at} until={g.until} red={g.red} y={g.y}>{g.text}</PhoneTag>
      ))}
    </AbsoluteFill>
  );
};

const Big: React.FC<{ t: number; at: number; until: number; text: string }> = ({ t, at, until, text }) => {
  if (t < at || t > until + 0.25) return null;
  const p = pop(t, at, 0.4), o = 1 - ramp(t, until, 0.22);
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 262, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * o }}>
      <div style={{ background: K.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: text.length > 4 ? Math.round(210 * 4 / text.length) : 210, lineHeight: 1, letterSpacing: '-0.05em', padding: '14px 54px 30px', borderRadius: 36, boxShadow: '0 24px 50px rgba(207,32,41,0.4)', transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - Math.min(1, p)) * -6}deg)`, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
};

export const BuildWithAI: React.FC<BwaiProps> = (P) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const S = (p: string) => staticFile(`${P.pub}/${p}`);
  const B = P.beats;
  const gs = useMemo(() => groups(P.words, [...(P.hero ?? []).map(norm), ...BASE_HERO]), [P.words, P.hero]);
  const main = Math.round(P.cut_s * FPS);
  const i = B.reduce((acc, b, n) => (t >= b.at ? n : acc), 0);
  const beat = B[i];
  const next = beat.end;
  const rectFor = (m: Mode): Rect => (m === 'full' ? FULL : LOW);
  const sirMode = (n: number): Mode => { for (let j = n; j >= 0; j--) if (B[j].mode !== 'phone') return B[j].mode; return 'full'; };
  const target = beat.mode === 'phone' ? LOW : rectFor(beat.mode);
  const prev = i > 0 ? (B[i - 1].mode === 'phone' ? LOW : rectFor(sirMode(i - 1))) : target;
  const p = ease(ramp(t, beat.at, 0.5));
  const R: Rect = { x: lerp(prev.x, target.x, p), y: lerp(prev.y, target.y, p), w: lerp(prev.w, target.w, p), h: lerp(prev.h, target.h, p), r: lerp(prev.r, target.r, p) };
  const capY = beat.mode === 'low' ? 836 : beat.mode === 'phone' ? 1462 : 1440;
  const cardO = (1 - ramp(t, next - 0.16, 0.16)) * (beat.card === 'hook' ? 1 : eOut(ramp(t, beat.at, 0.25)));
  const Card = CARDS[beat.card];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {f < main ? (
        <>
          <GridCanvas />
          <div style={{ position: 'absolute', left: R.x, top: R.y, width: R.w, height: R.h, borderRadius: R.r, overflow: 'hidden', boxShadow: R.r > 2 ? '0 0 0 1.5px #3A3A3A, 0 30px 60px rgba(0,0,0,0.5)' : 'none' }}>
            <OffthreadVideo src={S('speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
          </div>
          {beat.card === 'hook' ? <><HookHeadline t={t} b={beat} S={S} /><Teaser t={t} b={beat} S={S} /></> : null}
          {Card ? <AbsoluteFill style={{ opacity: cardO }}><Card t={t} b={beat} S={S} /></AbsoluteFill> : null}
          {(P.overlays ?? []).map((o, k) => {
            if (o.kind === 'big') return <Big key={k} t={t} at={o.at} until={o.until} text={o.text} />;
            if (o.kind === 'ep') {
              return (
                <TopChip key={k} t={t} at={o.at} until={o.until} red={o.red}>
                  <span style={{ background: K.red, color: '#fff', borderRadius: 12, padding: '4px 14px' }}>Ep {o.ep ?? Math.max(1, P.ep - 1)}</span>
                  <I d="arrowUR" size={44} sw={2.6} />{o.text}
                </TopChip>
              );
            }
            return <TopChip key={k} t={t} at={o.at} until={o.until} red={o.red}>{o.text}</TopChip>;
          })}
          <PhoneLayer t={t} B={B} S={S} />
          <Words t={t} gs={gs} y={capY} />
        </>
      ) : null}
      {P.end_screen === false ? null : <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>}
    </AbsoluteFill>
  );
};
