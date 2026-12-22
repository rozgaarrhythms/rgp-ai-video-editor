/*
 * CHECKLIST VERSION B (F5). No voice: one silent B-roll of Manvendra at his desk, a
 * fixed tilted headline, and a dark glass "app window" whose tabs are the
 * checklist's types. A cursor clicks each tab on the beat map and the rows
 * stagger in. The red CTA bar sits inside the window from its entrance.
 * Everything is driven by props (tools/checklist_b/build.py writes them from
 * <folder>/checklist-b.json); geometry lives in layout.ts and is safe-zone
 * checked before the first frame.
 */
import React, { useMemo } from 'react';
import {
  AbsoluteFill, CalculateMetadataFunction, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { RREndScreenVertical, END_FRAMES } from '../RREndScreen';
import { C, WIN, buildLayout, checkLayout, Layout } from './layout';
import type { ChecklistBProps } from './types';
import LAST from './last-props.json';

const FPS = 30;
const F = BRAND.fonts.house;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);
const land = Easing.bezier(0.3, 1.35, 0.55, 1);
const inOut = Easing.bezier(0.65, 0, 0.35, 1);
const ramp = (t: number, a: number, d: number, e = out) => interpolate(t, [a, a + d], [0, 1], { ...clamp, easing: e });

export const defaultChecklistBProps = LAST as unknown as ChecklistBProps;

export const calculateChecklistBMetadata: CalculateMetadataFunction<ChecklistBProps> = ({ props }) => ({
  durationInFrames: Math.round(props.durationS * FPS) + (props.endScreen ? END_FRAMES : 0),
  fps: FPS,
  width: 1080,
  height: 1920,
});

/** Beat times for the window and each tab. Past the end of the map, keep the tempo. */
export const tabTimes = (p: ChecklistBProps): number[] => {
  const b = p.beats;
  const step = b.length > 1 ? (b[b.length - 1] - b[0]) / (b.length - 1) : 0.7;
  const at = (i: number) => (i < b.length ? b[i] : b[b.length - 1] + (i - b.length + 1) * step);
  return p.tabs.map((_, i) => at(p.windowBeat + i * p.beatsPerTab));
};

// ---------- background ----------
const Placeholder: React.FC<{ t: number }> = ({ t }) => {
  const dx = Math.sin(t * 0.21) * 40, dy = Math.cos(t * 0.17) * 30;
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(170deg, #121014 0%, #0a0a0c 55%, #120708 100%)' }}>
      <div style={{ position: 'absolute', left: 380 + dx, top: 900 + dy, width: 1100, height: 1100, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(229,48,59,0.55) 0%, rgba(229,48,59,0.16) 42%, rgba(229,48,59,0) 70%)', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', left: -320 - dx, top: 120 - dy, width: 900, height: 900, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(120,140,200,0.16) 0%, rgba(120,140,200,0) 65%)', filter: 'blur(40px)' }} />
      <div style={{ position: 'absolute', left: 120 + dx * 0.4, top: 1180, width: 840, height: 300, borderRadius: 40,
        background: 'rgba(255,255,255,0.035)', filter: 'blur(30px)' }} />
    </AbsoluteFill>
  );
};

const Clips: React.FC<{ bg: Extract<ChecklistBProps['background'], { kind: 'clips' }>; total: number; t: number }> = ({ bg, total, t }) => {
  // Chain the clips with plain cuts; loop the list until the film is covered.
  const seq: { src: string; from: number; dur: number; focusX: number }[] = [];
  let at = 0, i = 0;
  while (at < total && bg.clips.length) {
    const c = bg.clips[i % bg.clips.length];
    const dur = Math.max(1, Math.floor(c.durationS * FPS) - 1);
    seq.push({ src: c.src, from: at, dur: Math.min(dur, total - at), focusX: c.focusX ?? 0.5 });
    at += dur; i++;
  }
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {seq.map((s, k) => (
        <Sequence key={k} from={s.from} durationInFrames={s.dur} layout="none">
          <AbsoluteFill style={{ transform: `scale(${1.07 + 0.03 * ((t * FPS - s.from) / s.dur)})` }}>
            <OffthreadVideo muted src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover',
              objectPosition: `${s.focusX * 100}% 50%`, filter: `blur(${bg.softenPx}px) saturate(0.95)` }} />
          </AbsoluteFill>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: `rgba(0,0,0,${bg.darken})` }} />
    </AbsoluteFill>
  );
};

// ---------- headline ----------
const Headline: React.FC<{ p: ChecklistBProps; L: Layout }> = ({ p, L }) => {
  const parts = (text: string) => {
    const hits = p.headline.highlight.filter((h) => text.includes(h));
    if (!hits.length) return [text];
    const h = hits[0];
    const i = text.indexOf(h);
    return [text.slice(0, i), { hi: h }, text.slice(i + h.length)];
  };
  return (
    <div style={{ position: 'absolute', left: L.headX, top: L.headTop, height: L.headH, transform: `rotate(${L.headRotate}deg)`,
      transformOrigin: 'left center', fontFamily: F, fontWeight: 800, color: C.white, letterSpacing: `${L.headTrack}em` }}>
      {L.head.map((l, k) => (
        <div key={k} style={{ position: 'absolute', top: l.y, left: 0, fontSize: l.size, lineHeight: 1, whiteSpace: 'nowrap',
          textShadow: '0 6px 22px rgba(0,0,0,0.5)' }}>
          {parts(l.text).map((s, j) => typeof s === 'string' ? <span key={j}>{s}</span> : (
            <span key={j} style={{ display: 'inline-block', background: C.red, padding: '0.04em 0.14em 0.1em', margin: '0 0.02em',
              borderRadius: '0.1em', textShadow: 'none', boxShadow: '0 8px 24px rgba(0,0,0,0.35)', transform: 'rotate(-1deg)' }}>{s.hi}</span>
          ))}
        </div>
      ))}
    </div>
  );
};

// ---------- window ----------
const Tick: React.FC<{ p: number }> = ({ p }) => (
  <svg width={34} height={34} viewBox="0 0 24 24" fill="none">
    <path d="M5 12.5l4.2 4.2L19 7" stroke={C.white} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round"
      pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  </svg>
);

const Bubble: React.FC = () => (
  <svg width={44} height={44} viewBox="0 0 24 24" fill="none">
    <path d="M12 4c4.97 0 9 3.36 9 7.5S16.97 19 12 19c-1.02 0-2-.14-2.92-.4L4.5 20l1.2-3.6C4.03 15.06 3 13.36 3 11.5 3 7.36 7.03 4 12 4z"
      stroke={C.white} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

const Cursor: React.FC = () => (
  <svg width={38} height={46} viewBox="0 0 19 23">
    <path d="M1 1v17.5l4.6-4.4 3 7 3.1-1.3-3-6.9H15z" fill="#fff" stroke="#000" strokeWidth={1.3} strokeLinejoin="round" />
  </svg>
);

const Window: React.FC<{ p: ChecklistBProps; L: Layout; t: number; times: number[] }> = ({ p, L, t, times }) => {
  const drop = p.beats[p.windowBeat] ?? times[0];
  const e = ramp(t, drop - 0.36, 0.36, land);
  if (e <= 0) return null;
  const active = times.reduce((a, s, i) => (t >= s ? i : a), 0);

  // Pill glides from the previous tab to the clicked one.
  const k = active;
  const mv = k > 0 ? ramp(t, times[k], 0.24) : 1;
  const from = L.tabs[Math.max(0, k - 1)], to = L.tabs[k];
  const pillX = from.x + (to.x - from.x) * mv, pillW = from.w + (to.w - from.w) * mv;

  // Cursor: rests on the active tab, travels to the next one just before its beat, clicks on the beat.
  const target = (i: number) => ({ x: L.tabs[i].cx + 2, y: L.titleH + L.tabbarH / 2 + 6 });
  let cur = target(0);
  const enter = ramp(t, drop, 0.45);
  cur = { x: cur.x + (1 - enter) * 70, y: cur.y + (1 - enter) * 120 };
  let press = 0;
  for (let i = 1; i < times.length; i++) {
    const m = ramp(t, times[i] - 0.55, 0.5, inOut);
    if (m > 0) {
      const a = target(i - 1), b = target(i);
      cur = { x: a.x + (b.x - a.x) * m, y: a.y + (b.y - a.y) * m - Math.sin(m * Math.PI) * 16 };
    }
    const d = Math.abs(t - times[i]);
    if (d < 0.12) press = Math.max(press, 1 - d / 0.12);
  }
  const sway = t > drop + 0.5 ? Math.sin(t * 1.7) * 2.5 : 0;

  return (
    <div style={{ position: 'absolute', left: WIN.x, top: L.winY, width: WIN.w, height: L.winH, opacity: Math.min(1, e * 1.4),
      transform: `translateY(${(1 - e) * 70}px) scale(${0.93 + 0.07 * e})`, transformOrigin: '50% 60%' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: WIN.radius, overflow: 'hidden',
        background: 'linear-gradient(180deg, rgba(30,30,34,0.62) 0%, rgba(12,12,14,0.70) 100%)',
        backdropFilter: 'blur(34px) saturate(1.25)', WebkitBackdropFilter: 'blur(34px) saturate(1.25)',
        border: '1.5px solid rgba(255,255,255,0.14)', boxShadow: '0 40px 90px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.10)' }}>
        {/* title bar */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: L.titleH, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c, i) => (
            <div key={c} style={{ position: 'absolute', left: 26 + i * 28, top: L.titleH / 2 - 9, width: 18, height: 18, borderRadius: 9, background: c }} />
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: L.titleH, lineHeight: `${L.titleH}px`, textAlign: 'center',
            fontFamily: F, fontWeight: 600, fontSize: 23, color: 'rgba(255,255,255,0.58)', letterSpacing: '0.02em' }}>{p.windowTitle}</div>
        </div>
        {/* tabs */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: L.titleH, height: L.tabbarH }}>
          <div style={{ position: 'absolute', left: pillX, width: pillW, top: (L.tabbarH - 52) / 2, height: 52, borderRadius: 13,
            background: C.red, boxShadow: '0 6px 18px rgba(229,48,59,0.45)' }} />
          {L.tabs.map((s, i) => (
            <div key={i} style={{ position: 'absolute', left: s.x, width: s.w, top: 0, height: L.tabbarH, lineHeight: `${L.tabbarH}px`,
              textAlign: 'center', fontFamily: F, fontWeight: 700, fontSize: L.tabSize, letterSpacing: `${L.tabTrack}em`,
              color: i === k && mv > 0.5 ? C.white : 'rgba(255,255,255,0.74)' }}>{s.label}</div>
          ))}
        </div>
        {/* rows */}
        {L.pages.map((rows, pi) => {
          const start = pi === 0 ? drop + 0.06 : times[pi] + 0.1;
          const end = pi + 1 < times.length ? times[pi + 1] - 0.02 : Infinity;
          if (t < start - 0.01 || t > end + 0.14) return null;
          const gone = Number.isFinite(end) ? ramp(t, end, 0.12) : 0;
          return rows.map((r, ri) => {
            const a = start + ri * 0.12;
            const v = ramp(t, a, 0.34);
            const tick = ramp(t, a + 0.14, 0.32);
            return (
              <div key={`${pi}-${ri}`} style={{ position: 'absolute', left: 0, right: 0, top: r.y, height: r.h,
                opacity: v * (1 - gone), transform: `translateY(${(1 - v) * 26 - gone * 10}px)`,
                borderTop: ri > 0 ? '1px solid rgba(255,255,255,0.07)' : 'none' }}>
                <div style={{ position: 'absolute', left: 22, top: (r.h - L.tile) / 2, width: L.tile, height: L.tile, borderRadius: 18,
                  background: 'rgba(255,255,255,0.09)', border: '1.5px solid rgba(255,255,255,0.16)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.8 + 0.2 * v})` }}>
                  <Tick p={tick} />
                </div>
                <div style={{ position: 'absolute', left: L.textX, right: 20, top: 0, height: r.h, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  {r.nameLines.map((ln, j) => (
                    <div key={j} style={{ fontFamily: F, fontWeight: 800, fontSize: L.nameSize, lineHeight: `${L.nameLH}px`, color: C.white,
                      letterSpacing: `${L.nameTrack}em`, whiteSpace: 'nowrap' }}>{ln}</div>
                  ))}
                  {r.why ? <div style={{ fontFamily: F, fontWeight: 500, fontSize: L.whySize, lineHeight: `${L.whyLH}px`, color: C.dim, marginTop: 2 }}>{r.why}</div> : null}
                </div>
              </div>
            );
          });
        })}
        {/* CTA */}
        <div style={{ position: 'absolute', left: L.cta.x, top: L.cta.y, width: L.cta.w, height: L.cta.h, borderRadius: 20, background: C.red,
          boxShadow: '0 10px 30px rgba(229,48,59,0.35)', display: 'flex', alignItems: 'center', paddingLeft: 26, gap: 20,
          transform: `translateY(${(1 - ramp(t, drop - 0.26, 0.42)) * 40}px)` }}>
          <Bubble />
          <div style={{ fontFamily: F, color: C.white }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 38, lineHeight: '44px', letterSpacing: '-0.015em' }}>
              Comment
              <span style={{ background: C.ink, borderRadius: 9, padding: '2px 13px 4px', fontSize: 31, letterSpacing: '0.04em' }}>{p.keyword}</span>
            </div>
            <div style={{ fontWeight: 600, fontSize: 26, lineHeight: '34px', opacity: 0.95 }}>{p.ctaLine}</div>
          </div>
        </div>
      </div>
      {/* cursor (outside the clip so it can sit on the tab edge) */}
      <div style={{ position: 'absolute', left: cur.x + sway, top: cur.y, opacity: enter, transform: `scale(${1 - 0.16 * press})`,
        transformOrigin: '0 0', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.5))' }}>
        <Cursor />
      </div>
    </div>
  );
};

export const ChecklistB: React.FC<ChecklistBProps> = (p) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const L = useMemo(() => { const l = buildLayout(p); checkLayout(p, l); return l; }, [p]);
  const times = useMemo(() => tabTimes(p), [p]);
  const filmFrames = Math.round(p.durationS * FPS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {frame < filmFrames ? (
        <AbsoluteFill>
          {p.background.kind === 'clips' ? <Clips bg={p.background} total={filmFrames} t={t} /> : <Placeholder t={t} />}
          <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.05) 40%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.25) 100%)' }} />
          <Headline p={p} L={L} />
          <Window p={p} L={L} t={t} times={times} />
        </AbsoluteFill>
      ) : null}
      {p.endScreen ? (
        <Sequence from={filmFrames} durationInFrames={END_FRAMES}>
          <RREndScreenVertical />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
