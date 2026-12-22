import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, EASE, FONT, GRADIENTS } from '../CaptionMotion/stage';
import * as D1 from './data';
import * as D2 from './data_h2';
import * as D3 from './data_h3';
import * as D4 from './data_h4';
import type { Card } from './data';

/*
 * 044 Ponytail + VibeForge (brand deal BD-001, Option A as approved by the brand):
 * the New York walk as a 16:9 band inside 9:16, Type 6 captions on the footage,
 * one graphic per beat above it, the hook headline below. The paid part wears
 * VibeForge's own navy and cyan and an "Ad · VibeForge" tag on every frame.
 *
 * Hooks 2-4 (047-049) are the same film with a different first line. Every beat
 * below is timed on 044's read; ANCHORS maps a variant's clock onto it word by word.
 */

const FPS = 30;
const PUB = 'vibeforge';
const frames = (total: number) => Math.round(total * FPS) + END_FRAMES;
export const VIBEFORGE_FRAMES = frames(D1.TOTAL_SECONDS);
export const VIBEFORGE_H2_FRAMES = frames(D2.TOTAL_SECONDS);
export const VIBEFORGE_H3_FRAMES = frames(D3.TOTAL_SECONDS);
export const VIBEFORGE_H4_FRAMES = frames(D4.TOTAL_SECONDS);

// Instagram safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860
const VID = { y: 640, h: 608 };
const TOP = { x: 80, y: 268, w: 920 };
const BOT = { x: 80, y: 1278, w: 807 };
const CAPBOX = { cx: 483, cy: 1150, w: 780 };

const VF = { navy: '#070B1A', panel: '#0B1530', line: 'rgba(95,208,242,0.32)', cyan: '#5FD0F2', blue: '#4C7DFF' };
const AMBER = '#F2C75C';
const SANS = BRAND.fonts.house;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const at = (s: number, t: number, d = 0.35) => interpolate(s, [t, t + d], [0, 1], { ...clamp, easing: EASE.out });
const pop = (s: number, t: number) => interpolate(s, [t, t + 0.12, t + 0.3], [0, 1.08, 1], clamp);
const rise = (k: number, px = 18): React.CSSProperties => ({ opacity: k, transform: `translateY(${(1 - k) * px}px)` });

const BEATS = [
  { id: 'hook', start: 0 }, { id: 'senior', start: 5.58 }, { id: 'ladder', start: 9.56 }, { id: 'lines', start: 14.14 },
  { id: 'bench', start: 21.2 }, { id: 'series', start: 30.46 }, { id: 'clock', start: 35.16 }, { id: 'vf', start: 39.88 },
  { id: 'build', start: 44.06 }, { id: 'rubric', start: 51.48 }, { id: 'who', start: 55.84 }, { id: 'register', start: 60.1 },
  { id: 'prizes', start: 62.58 }, { id: 'cta', start: 67.7 },
] as const;
type BeatId = (typeof BEATS)[number]['id'];
const BRAND_FROM = 39.88;
const beatAt = (s: number) => {
  let i = 0;
  while (i + 1 < BEATS.length && s >= BEATS[i + 1].start) i++;
  return { i, id: BEATS[i].id as BeatId, start: BEATS[i].start, end: BEATS[i + 1]?.start ?? D1.TOTAL_SECONDS };
};
const HOOK_END = BEATS[1].start;

/** A variant's seconds -> 044's. The hook is stretched onto 044's hook, the rest follows matched words. */
const toBase = (s: number, A: [number, number][]) => {
  if (!A.length) return s;
  if (s < A[0][0]) return (s / A[0][0]) * HOOK_END;
  let i = 0;
  while (i + 1 < A.length && s >= A[i + 1][0]) i++;
  if (i + 1 === A.length) return A[i][1] + s - A[i][0];
  return interpolate(s, [A[i][0], A[i + 1][0]], [A[i][1], A[i + 1][1]]);
};

/* ---------------- shared pieces ---------------- */
const label: React.CSSProperties = { fontFamily: SANS, fontWeight: 700, fontSize: 22, letterSpacing: '0.16em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' };
const rrCard: React.CSSProperties = { background: 'rgba(18,18,18,0.94)', border: '1px solid #2A2A2A', borderRadius: 22, boxShadow: '0 18px 40px rgba(0,0,0,0.45)' };
const vfCard: React.CSSProperties = { background: `linear-gradient(160deg, ${VF.panel} 0%, ${VF.navy} 100%)`, border: `1px solid ${VF.line}`, borderRadius: 22, boxShadow: '0 18px 44px rgba(0,0,0,0.5), 0 0 40px rgba(95,208,242,0.08)' };
const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) =>
  <div style={{ position: 'absolute', ...style }}>{children}</div>;

const AdTag: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ position: 'absolute', left: TOP.x, top: TOP.y, opacity: k, display: 'flex', alignItems: 'center', gap: 10,
    padding: '6px 14px 6px 8px', borderRadius: 999, background: 'rgba(11,21,48,0.95)', border: `1px solid ${VF.line}` }}>
    <Img src={staticFile(`${PUB}/vf-mark.png`)} style={{ width: 30, height: 27, objectFit: 'contain' }} />
    <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 20, color: '#FFFFFF', letterSpacing: '0.02em' }}>Ad · VibeForge</span>
  </div>
);

const Tick: React.FC<{ color?: string; size?: number }> = ({ color = C.green, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill={color} />
    <path d="M7 12.5l3.2 3.2L17 9" stroke="#06140C" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

/* ---------------- beat graphics (top band, y 268 to ~612) ---------------- */
const Hook: React.FC<{ s: number }> = ({ s }) => {
  const n = interpolate(s, [1.2, 2.78], [0, 170000], { ...clamp, easing: EASE.out });
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 280, ...rrCard, padding: '34px 40px' }}>
    <div style={label}>Claude Code skill · GitHub</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 14 }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 124, letterSpacing: '-0.04em', color: '#FFF', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {fmt(n)}{s >= 2.78 ? '+' : ''}</span>
      <svg width="92" height="92" viewBox="0 0 24 24" style={{ transform: `scale(${pop(s, 2.78)})` }}>
        <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={AMBER} /></svg>
    </div>
    <div style={{ fontFamily: SANS, fontSize: 34, color: 'rgba(255,255,255,0.7)', marginTop: 14 }}>
      DietrichGebert / <b style={{ color: '#FFF', fontWeight: 800 }}>ponytail</b></div>
  </Box>;
};

/* Hook 2: "The best Claude Code skill I've found this month makes my AI do less work. On purpose." */
const HookBest: React.FC<{ s: number }> = ({ s }) => {
  const fill = s < 3.36 ? interpolate(s, [0.4, 3.2], [0.04, 1], { ...clamp, easing: EASE.inOut }) : 1 - 0.78 * at(s, 3.36, 0.55);
  const cut = s >= 3.36;
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 290, ...rrCard, padding: '30px 40px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={label}>Claude Code skill · this month</div>
      <div style={{ padding: '6px 18px', borderRadius: 999, background: AMBER, color: '#0D0D0D', fontFamily: SANS, fontWeight: 800, fontSize: 24,
        transform: `scale(${pop(s, 0.32)})`, opacity: s >= 0.32 ? 1 : 0 }}>#1 best</div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 20 }}>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.7)' }}>Work my AI does</span>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: cut ? C.red : '#FFF', fontVariantNumeric: 'tabular-nums' }}>{Math.round(fill * 100)}%</span>
    </div>
    <div style={{ height: 44, borderRadius: 12, background: '#1E1E1E', marginTop: 10, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${fill * 100}%`, borderRadius: 12, background: cut ? C.red : '#FFF',
        backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 14px, rgba(0,0,0,0.18) 14px 16px)' }} />
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20 }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: '#FFF', ...rise(at(s, 3.36, 0.3), 10) }}>do less work</span>
      <span style={{ padding: '4px 20px', border: `4px solid ${C.red}`, borderRadius: 10, color: C.red, fontFamily: SANS, fontWeight: 800, fontSize: 44,
        letterSpacing: '0.04em', transform: `rotate(-6deg) scale(${s >= 4.18 ? interpolate(s, [4.18, 4.3, 4.45], [1.6, 0.94, 1], clamp) : 0})` }}>ON PURPOSE</span>
    </div>
  </Box>;
};

/* Hook 3: "170,000 GitHub stars and the whole idea fits in one sentence. Write less code," */
const SENTENCE: [string, number][] = [['Write', 4.24], ['less', 4.32], ['code.', 4.54]];
const HookSentence: React.FC<{ s: number }> = ({ s }) => {
  const n = interpolate(s, [0, 1.36], [0, 170000], { ...clamp, easing: EASE.out });
  const typing = s >= 3.2 && s < 4.24;
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 290, ...rrCard, padding: '28px 40px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 92, letterSpacing: '-0.04em', color: '#FFF', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {fmt(n)}{s >= 1.4 ? '+' : ''}</span>
      <svg width="70" height="70" viewBox="0 0 24 24" style={{ transform: `scale(${pop(s, 1.4)})` }}>
        <path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill={AMBER} /></svg>
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.7)', opacity: at(s, 1.2, 0.3) }}>GitHub stars</span>
    </div>
    <div style={{ ...label, marginTop: 26, opacity: at(s, 2.34, 0.3) }}>The whole idea, in one sentence</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginTop: 10, height: 88, borderBottom: `2px solid ${at(s, 3.2, 0.3) > 0.5 ? 'rgba(255,255,255,0.25)' : 'transparent'}` }}>
      {SENTENCE.map(([w, t]) => <span key={w} style={{ fontFamily: SANS, fontWeight: 800, fontSize: 76, letterSpacing: '-0.035em', lineHeight: 1,
        color: w === 'less' ? C.red : '#FFF', display: 'inline-block', transform: `scale(${pop(s, t)})`, opacity: s >= t ? 1 : 0 }}>{w}</span>)}
      {typing ? <span style={{ width: 6, height: 70, background: '#FFF', opacity: Math.floor(s * 3) % 2 ? 0.15 : 1, marginLeft: -22 }} /> : null}
    </div>
  </Box>;
};

/* Hook 4: "If you use Claude Code and you're running out of tokens, watch this." */
const HookTokens: React.FC<{ s: number }> = ({ s }) => {
  const left = interpolate(s, [1.6, 2.7], [100, 3], { ...clamp, easing: EASE.inOut });
  const tone = left > 45 ? '#FFF' : left > 18 ? AMBER : C.red;
  const low = s >= 2.22;
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 290, ...rrCard, padding: '28px 40px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={label}>Claude Code · tokens left</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 16px', borderRadius: 999, border: `1px solid ${C.red}`,
        transform: `scale(${pop(s, 2.22)})`, opacity: low ? 1 : 0 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: C.red, opacity: 0.4 + 0.6 * Math.abs(Math.sin(s * 6)) }} />
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 22, color: C.red, letterSpacing: '0.06em' }}>RUNNING OUT</span>
      </div>
    </div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 112, letterSpacing: '-0.04em', color: tone, lineHeight: 1, marginTop: 14, fontVariantNumeric: 'tabular-nums' }}>
      {Math.round(left)}%</div>
    <div style={{ height: 30, borderRadius: 10, background: '#1E1E1E', marginTop: 16, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${left}%`, borderRadius: 10, background: tone }} />
    </div>
    <div style={{ position: 'absolute', right: 40, bottom: 92, display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: C.red,
      transform: `scale(${pop(s, 3.06)}) translateY(${s >= 3.06 ? Math.sin((s - 3.06) * 7) * 4 : 0}px)`, opacity: s >= 3.06 ? 1 : 0 }}>
      <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#FFF' }}>watch this</span>
      <svg width="26" height="26" viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" stroke="#FFF" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  </Box>;
};

const Senior: React.FC<{ s: number }> = ({ s }) => {
  const appear = (i: number) => at(s, 8.3 + i * 0.006, 0.2);
  const fold = at(s, 9.06, 0.32);
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 290, ...rrCard, padding: '30px 40px', ...rise(at(s, 5.58, 0.3)) }}>
    <div style={label}>Thinks like a senior dev</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 22 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 150px)', columnGap: 16, rowGap: 3, transformOrigin: '50% 50%', transform: `scaleY(${1 - fold * 0.96})`, opacity: 1 - fold * 0.7 }}>
        {Array.from({ length: 50 }, (_, i) => <div key={i} style={{ height: 4, borderRadius: 2, width: `${55 + ((i * 37) % 45)}%`, background: 'rgba(255,255,255,0.55)', opacity: appear(i) }} />)}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, color: C.red, opacity: at(s, 9.06, 0.2) }}>→</div>
      <div style={{ ...rise(at(s, 9.06, 0.3), 10) }}>
        <div style={{ height: 8, width: 240, borderRadius: 4, background: '#FFF', boxShadow: `0 0 22px ${C.red}` }} />
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#FFF', marginTop: 16 }}>1 line</div>
      </div>
    </div>
    <div style={{ position: 'absolute', left: 40, bottom: 26, fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.75)', opacity: at(s, 8.42, 0.2) * (1 - fold) }}>50 lines</div>
  </Box>;
};

const RUNGS: [string, number][] = [
  ['Does this code need to exist?', 11.58], ['Is it already in your codebase?', 12.84], ['Does the standard library do it?', 13.2], ['Can the platform do it?', 13.58],
];
const Ladder: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 282, width: TOP.w, ...rise(at(s, 9.56, 0.3)) }}>
    <div style={label}>Before it writes anything</div>
    <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
      {RUNGS.map(([q, t], i) => {
        const k = at(s, t, 0.25);
        return <div key={q} style={{ ...rrCard, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 22, padding: '9px 24px',
          opacity: 0.25 + 0.75 * k, borderColor: k > 0.5 ? 'rgba(240,49,61,0.55)' : '#2A2A2A', transform: `translateX(${(1 - k) * 14}px)` }}>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 26, color: C.red, width: 38 }}>0{i + 1}</span>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: '#FFF' }}>{q}</span>
        </div>;
      })}
    </div>
  </Box>
);

const Lines: React.FC<{ s: number }> = ({ s }) => {
  const grow = interpolate(s, [14.6, 16.4], [0, 1], { ...clamp, easing: EASE.out });
  const without = Math.round(grow * 335);
  const with10 = at(s, 19.02, 0.3);
  const col = (n: number, k: number, hot: boolean) => (
    <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 2, height: 196, justifyContent: 'flex-start' }}>
      {Array.from({ length: n }, (_, i) => <div key={i} style={{ height: 2.2, width: `${50 + ((i * 29) % 50)}%`, background: hot ? '#FFF' : 'rgba(255,255,255,0.5)', opacity: i / n < k ? 1 : 0 }} />)}
    </div>);
  return <Box style={{ left: TOP.x, top: 290, width: TOP.w, height: 320, ...rrCard, padding: '26px 36px', ...rise(at(s, 14.14, 0.3)) }}>
    <div style={label}>The same date picker <span style={{ color: 'rgba(255,255,255,0.4)' }}>· Ponytail README</span></div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, marginTop: 14 }}>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: 'rgba(255,255,255,0.6)' }}>Without</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
          <div style={{ width: 130, flex: 'none' }}>{col(66, grow, false)}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: '#FFF', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{without}<span style={{ fontSize: 28, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}> lines</span></div>
        </div>
      </div>
      <div style={{ opacity: 0.25 + 0.75 * at(s, 17.54, 0.3) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.red }}>With Ponytail</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20 }}>
          <div style={{ width: 130, flex: 'none', height: 196, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 4 }}>
            {Array.from({ length: 10 }, (_, i) => <div key={i} style={{ height: 3, width: `${50 + ((i * 29) % 50)}%`, background: '#FFF', opacity: with10 }} />)}</div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 70, color: '#FFF', lineHeight: 1, opacity: with10 }}>10<span style={{ fontSize: 28, fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}> lines</span></div>
        </div>
      </div>
    </div>
    <div style={{ position: 'absolute', right: 30, top: 24, display: 'flex', alignItems: 'center', gap: 10, transform: `scale(${pop(s, 20.0)})`, opacity: s >= 20 ? 1 : 0 }}>
      <Tick /><span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 26, color: C.green }}>same result</span></div>
  </Box>;
};

const Stat: React.FC<{ s: number; t: number; v: number; what: string }> = ({ s, t, v, what }) => {
  const k = at(s, t, 0.5);
  return <div style={{ ...rrCard, padding: '22px 30px', opacity: 0.2 + 0.8 * k, borderColor: k > 0.5 ? 'rgba(240,49,61,0.5)' : '#2A2A2A' }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 96, color: '#FFF', letterSpacing: '-0.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: C.red }}>−</span>{Math.round(v * k)}%</div>
    <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 30, color: 'rgba(255,255,255,0.75)', marginTop: 8 }}>{what}</div>
  </div>;
};
const Bench: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 290, width: TOP.w, ...rise(at(s, 21.2, 0.3)) }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, color: '#FFF' }}>
      <span style={{ opacity: at(s, 21.44, 0.2) }}>39 tasks</span><span style={{ opacity: at(s, 22.58, 0.2), color: 'rgba(255,255,255,0.6)' }}> · Opus 5.5</span></div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 18 }}>
      <Stat s={s} t={24.24} v={53} what="less code" />
      <Stat s={s} t={26.16} v={26} what="lower cost" />
    </div>
    <div style={{ display: 'inline-flex', marginTop: 16, padding: '8px 18px', borderRadius: 999, border: `1px solid ${AMBER}`, color: AMBER,
      fontFamily: SANS, fontWeight: 700, fontSize: 24, opacity: at(s, 27.98, 0.25) }}>The author's own benchmark · test it yourself</div>
  </Box>
);

const Series: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 280, ...rrCard, padding: '32px 40px', ...rise(at(s, 30.46, 0.3)) }}>
    <div style={label}>New RR series · repo 1</div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 82, color: '#FFF', letterSpacing: '-0.035em', lineHeight: 1.05, marginTop: 10 }}>
      Token Savers <span style={{ color: C.red }}>#1</span></div>
    <div style={{ display: 'flex', gap: 14, marginTop: 24 }}>
      {([['tokens', 33.4], ['time', 34.1], ['money', 34.62]] as [string, number][]).map(([w, t]) =>
        <div key={w} style={{ padding: '10px 24px', borderRadius: 999, background: '#FFF', color: '#0D0D0D', fontFamily: SANS, fontWeight: 800, fontSize: 32,
          transform: `scale(${pop(s, t)})`, opacity: s >= t ? 1 : 0 }}>{w}</div>)}
    </div>
  </Box>
);

const Clock: React.FC<{ s: number }> = ({ s }) => {
  const left = Math.max(0, 6 * 3600 - Math.max(0, s - 37.4) * 3600 * 1.9);
  const hh = String(Math.floor(left / 3600)).padStart(2, '0'), mm = String(Math.floor((left % 3600) / 60)).padStart(2, '0'), ss = String(Math.floor(left % 60)).padStart(2, '0');
  const sweep = interpolate(s, [37.4, 39.88], [1, 0.62], clamp);
  return <Box style={{ left: TOP.x, top: 300, width: TOP.w, height: 280, ...rrCard, padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 40, ...rise(at(s, 35.16, 0.3)) }}>
    <svg width="210" height="210" viewBox="0 0 100 100" style={{ flex: 'none' }}>
      <circle cx="50" cy="50" r="44" stroke="#2A2A2A" strokeWidth="7" fill="none" />
      <circle cx="50" cy="50" r="44" stroke={C.red} strokeWidth="7" fill="none" strokeLinecap="round"
        strokeDasharray={`${276.5 * sweep} 276.5`} transform="rotate(-90 50 50)" />
      <text x="50" y="56" textAnchor="middle" fill="#FFF" style={{ fontFamily: SANS, fontWeight: 800, fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>{hh}:{mm}:{ss}</text>
    </svg>
    <div>
      <div style={label}>In a hackathon</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: '#FFF', lineHeight: 1.1, marginTop: 10, opacity: at(s, 37.46, 0.25) }}>the clock is running</div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, color: C.red, lineHeight: 1.1, opacity: at(s, 38.42, 0.25) }}>every prompt counts</div>
    </div>
  </Box>;
};

const Vf: React.FC<{ s: number }> = ({ s }) => (
  <>
    <Box style={{ left: TOP.x, top: 318, width: 470, borderRadius: 14, overflow: 'hidden', border: `1px solid ${VF.line}`, boxShadow: '0 18px 44px rgba(0,0,0,0.55)', ...rise(at(s, 39.95, 0.35)) }}>
      <div style={{ height: 30, background: '#0E1426', display: 'flex', alignItems: 'center', gap: 7, padding: '0 12px' }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <span key={c} style={{ width: 10, height: 10, borderRadius: 5, background: c }} />)}
        <span style={{ marginLeft: 12, fontFamily: SANS, fontSize: 15, color: 'rgba(255,255,255,0.65)' }}>vibe-forge.in</span>
      </div>
      <Img src={staticFile(`${PUB}/vf-home-hero.jpg`)} style={{ width: 470, height: 276, objectFit: 'cover', display: 'block' }} />
    </Box>
    <Box style={{ left: 572, top: 318, width: 428, height: 306, ...vfCard, padding: '26px 28px', ...rise(at(s, 40.2, 0.35)) }}>
      <Img src={staticFile(`${PUB}/vf-logo.png`)} style={{ width: 250, height: 68, objectFit: 'contain', objectPosition: 'left' }} />
      <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
        {(['Free', 'Worldwide'] as const).map((w, i) => <span key={w} style={{ padding: '6px 16px', borderRadius: 999, background: i ? 'transparent' : VF.cyan, border: `1px solid ${VF.cyan}`,
          color: i ? VF.cyan : VF.navy, fontFamily: SANS, fontWeight: 800, fontSize: 24, transform: `scale(${pop(s, i ? 41.5 : 41.18)})`, opacity: s >= (i ? 41.5 : 41.18) ? 1 : 0 }}>{w}</span>)}
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: '#FFF', lineHeight: 1.08, marginTop: 20, ...rise(at(s, 42.32, 0.3), 10) }}>Digital product<br /><span style={{ color: VF.cyan }}>hackathon</span></div>
    </Box>
  </>
);

const Build: React.FC<{ s: number }> = ({ s }) => {
  const step = (txt: string, t: number, hot = false) => <div style={{ ...vfCard, borderRadius: 16, padding: '16px 22px', fontFamily: SANS, fontWeight: 800, fontSize: 32,
    color: hot ? VF.navy : '#FFF', background: hot ? VF.cyan : vfCard.background, transform: `scale(${pop(s, t)})`, opacity: s >= t ? 1 : 0 }}>{txt}</div>;
  const arrow = (t: number) => <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36, color: VF.cyan, opacity: at(s, t, 0.2) }}>→</span>;
  return <Box style={{ left: TOP.x, top: 322, width: TOP.w }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      {step('Your idea', 45.42)}{arrow(45.7)}{step('Any AI tool', 45.88)}{arrow(46.4)}{step('Live product', 47.4, true)}
    </div>
    <div style={{ display: 'flex', gap: 16, marginTop: 22 }}>
      <div style={{ ...vfCard, flex: 1, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 18, ...rise(at(s, 48.32, 0.3), 12) }}>
        <svg width="64" height="48" viewBox="0 0 32 24"><rect x="1" y="1" width="30" height="19" rx="2.5" fill="none" stroke={VF.cyan} strokeWidth="1.8" />
          <path d="M13 7l6 3.5-6 3.5z" fill={VF.cyan} /><path d="M10 23h12" stroke={VF.cyan} strokeWidth="1.8" /></svg>
        <div><div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#FFF' }}>2-minute pitch</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.65)' }}>as a screen recording</div></div>
      </div>
      <div style={{ ...vfCard, width: 300, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16, ...rise(at(s, 50.58, 0.3), 12) }}>
        <svg width="54" height="54" viewBox="0 0 24 24"><circle cx="12" cy="9" r="4" fill="none" stroke="#FFF" strokeWidth="1.8" />
          <path d="M4.5 20c1.3-3.6 4.2-5 7.5-5s6.2 1.4 7.5 5" fill="none" stroke="#FFF" strokeWidth="1.8" />
          <path d="M3 3l18 18" stroke={C.red} strokeWidth="2.4" strokeLinecap="round" /></svg>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#FFF', lineHeight: 1.05 }}>No face<br />needed</div>
      </div>
    </div>
  </Box>;
};

const RUBRIC: [string, number, number][] = [
  ['Effective AI use and prompting', 20, 53.36], ['Product functionality and execution', 20, 55.0], ['Reliability and interaction quality', 10, 55.2],
];
const Rubric: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 316, width: TOP.w, height: 304, ...vfCard, padding: '18px 30px', ...rise(at(s, 51.48, 0.3)) }}>
    <div style={{ ...label, color: VF.cyan }}>VibeForge judging · 100 points</div>
    <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
      {RUBRIC.map(([name, pts, t], i) => {
        const k = at(s, t, 0.25);
        return <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 18px', borderRadius: 12,
          border: `1px solid ${k > 0.5 ? VF.cyan : 'rgba(255,255,255,0.1)'}`, background: k > 0.5 ? 'rgba(95,208,242,0.12)' : 'transparent', opacity: 0.4 + 0.6 * k }}>
          <span style={{ fontFamily: SANS, fontWeight: i ? 600 : 800, fontSize: 28, color: '#FFF' }}>{name}</span>
          <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 32, color: VF.cyan }}>{pts}</span>
        </div>;
      })}
    </div>
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 26, marginTop: 8, fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#FFF' }}>
      <span style={{ opacity: at(s, 53.86, 0.25) }}>Prompting <span style={{ color: VF.cyan }}>20</span></span>
      <span style={{ opacity: at(s, 55.3, 0.25) }}>Does it work? <span style={{ color: VF.cyan }}>30</span><span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 22 }}> / 100</span></span>
    </div>
  </Box>
);

const Who: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 330, width: TOP.w }}>
    <div style={{ ...label, color: VF.cyan, opacity: at(s, 55.84, 0.25) }}>Who can enter</div>
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 16 }}>
      {([['Free to enter', 55.9], ['Age 13 and up', 56.4], ['Open worldwide', 57.58], ['Solo or team of 3', 59.3]] as [string, number][]).map(([w, t]) =>
        <div key={w} style={{ ...vfCard, borderRadius: 16, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px', transform: `scale(${pop(s, t)})`, opacity: s >= t ? 1 : 0 }}>
          <Tick /><span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#FFF' }}>{w}</span></div>)}
    </div>
  </Box>
);

const Register: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 322, width: TOP.w, height: 290, ...vfCard, padding: '30px 40px', ...rise(at(s, 60.1, 0.3)) }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: C.red, opacity: 0.5 + 0.5 * Math.abs(Math.sin(s * 5)) }} />
      <span style={{ ...label, color: '#FFF' }}>Registration closes</span></div>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 104, color: VF.cyan, letterSpacing: '-0.04em', lineHeight: 1.05, marginTop: 14 }}>1 Dec</div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#FFF', marginTop: 4 }}>Free to enter <span style={{ color: 'rgba(255,255,255,0.5)' }}>· open worldwide</span></div>
  </Box>
);

const Prizes: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 330, width: TOP.w, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
    {([['1st', 'Claude Pro', 'subscription', 63.26], ['2nd', 'ChatGPT Plus', 'subscription', 64.76], ['Everyone', 'Certificate', 'of participation', 66.86]] as [string, string, string, number][]).map(([p, n, sub, t]) =>
      <div key={p} style={{ ...vfCard, padding: '24px 22px', height: 250, transform: `scale(${pop(s, t)})`, opacity: s >= t ? 1 : 0.0 }}>
        <div style={{ ...label, color: VF.cyan }}>{p}</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 44, color: '#FFF', lineHeight: 1.05, marginTop: 14 }}>{n}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.6)', marginTop: 10 }}>{sub}</div>
      </div>)}
  </Box>
);

const Cta: React.FC<{ s: number }> = ({ s }) => (
  <Box style={{ left: TOP.x, top: 322, width: TOP.w, height: 290, ...rrCard, padding: '28px 40px', ...rise(at(s, 67.7, 0.3)) }}>
    <div style={label}>Comment</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 132, color: C.red, letterSpacing: '-0.04em', lineHeight: 1.05, transform: `scale(${pop(s, 67.76)})`, transformOrigin: 'left center' }}>LAZY</div>
      <div style={{ ...rise(at(s, 69.06, 0.3), 10) }}>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.6)' }}>I'll DM you</div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: '#FFF', lineHeight: 1.15 }}>Ponytail<br /><span style={{ color: VF.cyan }}>+ the VibeForge link</span></div>
      </div>
    </div>
    <div style={{ display: 'inline-flex', marginTop: 10, padding: '8px 20px', borderRadius: 999, background: '#FFF', color: '#0D0D0D', fontFamily: SANS, fontWeight: 800, fontSize: 26,
      transform: `scale(${pop(s, 71.64)})`, opacity: s >= 71.64 ? 1 : 0 }}>Follow for Token Savers #2</div>
  </Box>
);

const SCENES: Record<BeatId, React.FC<{ s: number }>> = {
  hook: Hook, senior: Senior, ladder: Ladder, lines: Lines, bench: Bench, series: Series, clock: Clock,
  vf: Vf, build: Build, rubric: Rubric, who: Who, register: Register, prizes: Prizes, cta: Cta,
};

/* ---------------- bottom band ---------------- */
const Bottom: React.FC<{ s: number; head: React.ReactNode }> = ({ s, head }) => {
  if (s < 30.46) return <Box style={{ left: BOT.x, top: BOT.y + 8, width: BOT.w }}>
    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 50, lineHeight: 1.08, letterSpacing: '-0.03em', color: '#FFF' }}>{head}</div>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: 'rgba(255,255,255,0.62)', marginTop: 12 }}>53% less code. 26% cheaper.</div>
  </Box>;
  if (s < BRAND_FROM) return <Box style={{ left: BOT.x, top: BOT.y + 20, width: BOT.w, ...rise(at(s, 30.46, 0.3)) }}>
    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.62)' }}>github.com/<span style={{ color: '#FFF' }}>DietrichGebert/ponytail</span></div>
  </Box>;
  return <Box style={{ left: BOT.x, top: BOT.y + 20, width: BOT.w, display: 'flex', alignItems: 'center', gap: 16, ...rise(at(s, BRAND_FROM, 0.3)) }}>
    <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 34, color: VF.cyan }}>vibe-forge.in</span>
    <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.6)' }}>free · register by 1 Dec</span>
  </Box>;
};

/* ---------------- speaker + Type 6 captions ---------------- */
const PUNCH = [1, 1.1, 1, 1.14, 1.04, 1.12, 1, 1.08, 1, 1.12, 1.04, 1.1, 1, 1.08];
const Speaker: React.FC<{ s: number; pub: string }> = ({ s, pub }) => {
  const b = beatAt(s);
  const drift = interpolate(s, [b.start, b.end], [0, 0.025], clamp);
  return <div style={{ position: 'absolute', left: 0, top: VID.y, width: 1080, height: VID.h, overflow: 'hidden' }}>
    <OffthreadVideo src={staticFile(`${pub}/speaker.mp4`)} muted style={{ width: 1080, height: VID.h, objectFit: 'cover',
      transformOrigin: '50% 34%', transform: `scale(${PUNCH[b.i % PUNCH.length] + drift})` }} />
    <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 22%, transparent 48%, rgba(0,0,0,0.78) 100%)' }} />
  </div>;
};

const Captions: React.FC<{ s: number; f: number; cards: Card[] }> = ({ s, f, cards }) => {
  const ci = cards.findIndex((c) => s >= c.start && s < c.end);
  if (ci < 0) return null;
  const card = cards[ci];
  const grad = GRADIENTS[ci % GRADIENTS.length];
  return <div style={{ position: 'absolute', left: CAPBOX.cx - CAPBOX.w / 2, top: CAPBOX.cy - 80, width: CAPBOX.w, height: 160,
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', gap: '0 12px', textAlign: 'center' }}>
    {card.words.map((w, i) => {
      const enter = interpolate(f, [w.s * FPS - 2, w.s * FPS + 6], [0, 1], { ...clamp, easing: EASE.out });
      const hero = i === card.hero;
      return <span key={`${w.s}-${i}`} style={{ fontFamily: hero ? FONT.serif : FONT.sans, fontWeight: hero ? 700 : 500, fontStyle: hero ? 'italic' : 'normal',
        fontSize: hero ? 92 : 40, lineHeight: 1.05, letterSpacing: hero ? '-0.015em' : '-0.01em',
        backgroundImage: hero ? grad : undefined, WebkitBackgroundClip: hero ? 'text' : undefined, backgroundClip: hero ? 'text' : undefined,
        color: hero ? 'transparent' : s >= w.s && s < w.e ? C.ink : C.muted,
        padding: hero ? '0.05em 0.18em 0.32em 0.05em' : 0, margin: hero ? '-0.05em -0.18em -0.32em -0.05em' : 0,
        filter: hero ? 'drop-shadow(0 6px 18px rgba(0,0,0,0.9)) drop-shadow(0 1px 2px rgba(0,0,0,0.95))' : undefined,
        textShadow: hero ? undefined : '0 3px 14px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.95)',
        display: 'inline-block', opacity: enter, transform: `translateY(${(1 - enter) * (hero ? 14 : 9)}px) scale(${hero ? 0.92 + enter * 0.08 : 1})`,
      }}>{w.t}</span>;
    })}
  </div>;
};

type Variant = {
  pub: string; total: number; cards: Card[]; anchors: [number, number][];
  Hook: React.FC<{ s: number }>; head: React.ReactNode;
};
const red = (t: string) => <span style={{ color: C.red }}>{t}</span>;
const VARIANTS: Record<'h1' | 'h2' | 'h3' | 'h4', Variant> = {
  h1: { pub: PUB, total: D1.TOTAL_SECONDS, cards: D1.CARDS, anchors: D1.ANCHORS, Hook,
    head: <>This Claude Code skill<br />makes your AI {red('lazy')}</> },
  h2: { pub: 'vfhook2', total: D2.TOTAL_SECONDS, cards: D2.CARDS, anchors: D2.ANCHORS, Hook: HookBest,
    head: <>My AI does {red('less')} work.<br />On purpose.</> },
  h3: { pub: 'vfhook3', total: D3.TOTAL_SECONDS, cards: D3.CARDS, anchors: D3.ANCHORS, Hook: HookSentence,
    head: <>The whole idea:<br />write {red('less')} code.</> },
  h4: { pub: 'vfhook4', total: D4.TOTAL_SECONDS, cards: D4.CARDS, anchors: D4.ANCHORS, Hook: HookTokens,
    head: <>Running out of<br />Claude Code {red('tokens')}?</> },
};

const Film: React.FC<{ v: Variant; guides: boolean }> = ({ v, guides }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const s = toBase(t, v.anchors);
  const b = beatAt(s);
  const Scene = SCENES[b.id];
  return <AbsoluteFill style={{ background: C.stage }}>
    <Audio src={staticFile(`${v.pub}/mix.wav`)} />
    {f < Math.round(v.total * FPS) ? <>
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '38px 38px' }} />
      <Speaker s={s} pub={v.pub} />
      <Captions s={t} f={f} cards={v.cards} />
      {b.id === 'hook' ? <v.Hook s={t} /> : <Scene s={s} />}
      {s >= BRAND_FROM && b.id !== 'vf' ? <AdTag k={1} /> : null}
      {b.id === 'vf' ? <AdTag k={at(s, BRAND_FROM, 0.25)} /> : null}
      <Bottom s={s} head={v.head} />
      {guides ? <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
        <rect x="80" y="250" width="920" height="1250" fill="none" stroke="#00A0FF" strokeWidth="3" />
        <line x1="887" y1="860" x2="887" y2="1500" stroke="#00A0FF" strokeWidth="3" /></svg> : null}
    </> : null}
    <Sequence from={Math.round(v.total * FPS)} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
  </AbsoluteFill>;
};

type P = { guides?: boolean };
export const VibeForge: React.FC<P> = ({ guides = false }) => <Film v={VARIANTS.h1} guides={guides} />;
export const VibeForgeH2: React.FC<P> = ({ guides = false }) => <Film v={VARIANTS.h2} guides={guides} />;
export const VibeForgeH3: React.FC<P> = ({ guides = false }) => <Film v={VARIANTS.h3} guides={guides} />;
export const VibeForgeH4: React.FC<P> = ({ guides = false }) => <Film v={VARIANTS.h4} guides={guides} />;
