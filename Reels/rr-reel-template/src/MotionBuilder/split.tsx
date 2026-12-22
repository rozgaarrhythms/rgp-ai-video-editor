// Motion Builder layout "splitFace" (080 V1-LAYOUT, 1 Dec 2026). Copied with reanimate from Manvendra's reference reel
// (evidence + spec in .reanimate/080-split-layout/): flat warm ground, brand mark, a two-line headline, one big
// rounded light card carrying the demo, a small grey label under it, a dark caption pill on the seam, and a
// rounded landscape person card at the bottom. Every swap is a HARD CUT, as in the reference; only the card's
// content drifts. The demos are the same 19 presets as beforeAfterList, drawn on dark "screen" panels.
//
// The person card shows v.face (Manvendra's 16:9 clip, normalised by build.py --face) or a grey silhouette. It is the
// one element below y 1500: that is the reference's geometry and the CEO's brief. All text stays in the IG safe zone.
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { DEMOS, DEMO_H, DEMO_W } from './demos';
import { Abs, C, FONT, checkLayout, checkOverlap, demoClock, eOut, seg, spring } from './kit';
import type { MBBeat, MBVideo } from './types';

/* Light ground palette. Red deepens to #CF2029 on light (CLAUDE.md contrast rule). */
const L = { bg: '#EFEBE3', card: '#FAF8F4', ink: '#151412', mid: '#5F5B54', grey: '#77726A', pill: '#3F3D3A', red: '#CF2029' };

/* Geometry, measured on the reference (spec.md) and moved into the IG safe zone where they were not. */
const CARD = { x: 60, y: 452, w: 960, h: 640 };                      // background container, not checked
const G = {
  mark: { x: 380, y: 258, w: 320, h: 36 },
  head: { x: 80, y: 306, w: 920, h: 132 },
  panels: { x: 80, y: 466, w: 920, h: 394 },                          // ends on y 860: the notch starts below
  line: { x: 100, y: 876, w: 787, h: 200 },
  label: { x: 193, y: 1110, w: 694, h: 32 },
  pill: { x: 193, y: 1180, w: 694, h: 66 },
};
const PERSON = { x: 60, y: 1420, w: 960, h: 500 };
checkLayout(G);
checkOverlap({ ...G, person: PERSON });

const GAP = 16;
const PW = (G.panels.w - GAP) / 2;                                    // 452
const HEAD = 36;
const DS = Math.min((PW - 8) / DEMO_W, (G.panels.h - HEAD - 4) / DEMO_H);   // ~0.87
const DX = (PW - DEMO_W * DS) / 2;
const pad2 = (n: number) => String(n).padStart(2, '0');
const secs = (s: number) => `${pad2(Math.floor(s))}.${pad2(Math.floor((s % 1) * 100))}`;

const RRMark: React.FC = () => (
  <Abs {...G.mark} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
    <div style={{ width: 34, height: 34, borderRadius: 9, background: L.red, color: '#FFF', fontFamily: FONT, fontWeight: 800, fontSize: 16, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>RR</div>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, color: L.ink, letterSpacing: '-0.02em' }}>Rozgaar Rhythms</div>
  </Abs>
);

const Headline: React.FC<{ lines: string[] }> = ({ lines }) => (
  <Abs {...G.head} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
    {lines.map((l, i) => (
      <div key={i} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 60, lineHeight: 1.08, letterSpacing: '-0.03em', color: L.ink, whiteSpace: 'nowrap', textAlign: 'center' }}>{l}</div>
    ))}
  </Abs>
);

const Panel: React.FC<{ side: 'before' | 'after'; b: MBBeat; t: number; x: number }> = ({ side, b, t, x }) => {
  const Demo = DEMOS[b.demo];
  if (!Demo) throw new Error(`MotionBuilder: no demo preset "${b.demo}" (beat ${b.n}). Add it to demos.tsx DEMOS.`);
  const dur = b.e - b.s, lt = t - b.s, after = side === 'after';
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: PW, height: G.panels.h, borderRadius: 22, background: C.panel, border: `2px solid ${after ? 'rgba(229,48,59,0.6)' : '#2C2C33'}`, overflow: 'hidden', boxSizing: 'border-box' }}>
      <div style={{ position: 'absolute', left: 18, top: 6, display: 'flex', alignItems: 'baseline', gap: 10, fontFamily: FONT, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 24, fontWeight: 700, fontStyle: 'italic', color: after ? C.ink : C.mid }}>{after ? 'After' : 'Before'}</span>
        <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: after ? C.red : C.dim }}>{after ? b.after : b.before}</span>
      </div>
      <div style={{ position: 'absolute', left: DX, top: HEAD, width: DEMO_W, height: DEMO_H, transformOrigin: '0 0', transform: `scale(${DS})` }}>
        <Demo T={demoClock(lt, dur)} t={lt} dur={dur} side={side} />
      </div>
    </div>
  );
};

const Silhouette: React.FC = () => (
  <svg width={PERSON.w} height={PERSON.h} viewBox={`0 0 ${PERSON.w} ${PERSON.h}`} style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <linearGradient id="sfBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D9D5CD" /><stop offset="1" stopColor="#C7C3BA" /></linearGradient>
    </defs>
    <rect width={PERSON.w} height={PERSON.h} fill="url(#sfBg)" />
    {/* head and shoulders, centred; eye line about 30% down the card, as RECORD-080.md asks Manvendra to frame it */}
    <ellipse cx={480} cy={150} rx={78} ry={96} fill="#9C988F" />
    <path d="M 440 225 L 520 225 L 528 285 L 432 285 Z" fill="#9C988F" />
    <path d="M 160 500 C 170 370 250 300 390 282 C 430 276 450 272 480 272 C 510 272 530 276 570 282 C 710 300 790 370 800 500 Z" fill="#9C988F" />
  </svg>
);

const PersonCard: React.FC<{ v: MBVideo }> = ({ v }) => (
  <Abs {...PERSON} style={{ borderRadius: '56px 56px 0 0', overflow: 'hidden', background: '#CFCBC3' }}>
    {v.face ? (
      <OffthreadVideo src={staticFile(v.face)} muted style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%' }} />
    ) : <Silhouette />}
  </Abs>
);

const Pill: React.FC<{ text: string }> = ({ text }) => {
  const fs = Math.min(42, (G.pill.w - 48) / Math.max(1, text.length * 0.6));
  return (
    <Abs {...G.pill} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ maxWidth: G.pill.w, padding: '0 24px', height: G.pill.h, display: 'flex', alignItems: 'center', boxSizing: 'border-box', background: L.pill, borderRadius: 12, fontFamily: FONT, fontWeight: 800, fontSize: fs, color: '#FFF', letterSpacing: '-0.01em', whiteSpace: 'nowrap' }}>{text}</div>
    </Abs>
  );
};

const CtaCard: React.FC<{ v: MBVideo; t: number }> = ({ v, t }) => {
  const lt = t - v.cta.s;
  const w = spring(lt - 0.05, 2.2, 0.5), pdf = spring(lt - 0.2, 1.8, 0.55);
  return (
    <Abs {...G.panels} h={G.line.y + G.line.h - G.panels.y}>
      <div style={{ position: 'absolute', left: 50, top: 22, width: 270, height: 362, transform: `translateY(${(1 - pdf) * 60}px) rotate(${-4 * pdf}deg)`, background: '#FFF', borderRadius: 10, boxShadow: '0 22px 44px rgba(0,0,0,0.18)', overflow: 'hidden' }}>
        <div style={{ height: 14, background: L.red }} />
        <div style={{ padding: '18px 20px', fontFamily: FONT }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.16em', color: L.red }}>CHECKLIST · PDF</div>
          <div style={{ marginTop: 10, fontSize: 28, fontWeight: 800, color: '#111', lineHeight: 1.05, letterSpacing: '-0.02em' }}>{v.cta.pdf_title}</div>
          <div style={{ marginTop: 8, fontSize: 14, fontWeight: 600, color: '#555', lineHeight: 1.25 }}>{v.cta.pdf_sub}</div>
          {v.beats.slice(0, 7).map((b) => (
            <div key={b.n} style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 9 }}>
              <div style={{ width: 13, height: 13, borderRadius: 3, border: '2px solid #C9C6BE' }} />
              <div style={{ fontSize: 12, fontWeight: 600, color: '#333' }}>{b.n}. {b.term}</div>
            </div>
          ))}
          <div style={{ position: 'absolute', left: 20, bottom: 14, fontSize: 11, fontWeight: 700, color: '#888' }}>Rozgaar Rhythms · Manvendra Kumar</div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 370, top: 70, width: 540, fontFamily: FONT }}>
        <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '0.24em', color: L.ink }}>COMMENT</div>
        <div style={{ marginTop: 6, fontSize: 84, fontWeight: 800, letterSpacing: '-0.02em', color: L.red, transformOrigin: '0 60%', transform: `scale(${Math.max(0, w)})` }}>{v.cta.word}</div>
        <div style={{ marginTop: 22, fontSize: 34, fontWeight: 700, color: L.ink, lineHeight: 1.15, letterSpacing: '-0.02em', opacity: eOut(seg(lt, 0.3, 0.55)) }}>{v.cta.note}</div>
      </div>
      <div style={{ position: 'absolute', left: G.line.x - G.panels.x, top: G.line.y - G.panels.y + 20, width: G.line.w, fontFamily: FONT, fontSize: 32, fontWeight: 600, color: L.mid, lineHeight: 1.25 }}>
        All {v.beats.length} rules, written so your Claude follows them.
      </div>
    </Abs>
  );
};

export const SplitStage: React.FC<{ v: MBVideo }> = ({ v }) => {
  const frame = useCurrentFrame();
  const t = frame / v.fps;
  const inCta = t >= v.cta.s;
  let cur = v.beats.findIndex((b) => t >= b.s && t < b.e);
  if (cur < 0) cur = inCta ? v.beats.length : 0;
  const b = v.beats[Math.min(cur, v.beats.length - 1)];
  const n = v.beats.length;
  // Hook: the title holds until the first term is actually said (at least 1 s, so frame 0 is the thumbnail).
  const b1 = v.beats[0];
  const hookEnd = Math.min(b1.e - 0.4, Math.max(1.0, b1.ws ?? 0));
  const inHook = t < hookEnd;
  const stopAt = v.beats[n - 1].e;

  const head = inCta ? [`Comment ${v.cta.word}`, 'for the free PDF.'] : inHook ? (v.title_lines ?? [v.title]) : [b.term];
  const label = inCta ? `ALL ${n} RULES IN ${secs(stopAt)} S` : inHook ? `${n} RULES · UNDER 30 SECONDS` : `RULE ${pad2(b.n)} / ${n}  ·  ${secs(t)} S`;
  const cap = (v.captions ?? []).find((c) => t >= c.s && t < c.e);
  const drift = 0.988 + 0.012 * seg(t, b.s, b.e);                      // ML-LAY-03: the card content never holds still

  return (
    <AbsoluteFill style={{ background: L.bg }}>
      <RRMark />
      <Headline lines={head} />
      <Abs {...CARD} style={{ borderRadius: 30, background: L.card, border: '2px solid rgba(0,0,0,0.07)', boxShadow: '0 18px 40px rgba(40,30,10,0.08)', boxSizing: 'border-box' }} />
      {inCta ? <CtaCard v={v} t={t} /> : (
        <>
          <Abs {...G.panels} style={{ transform: `scale(${drift})`, transformOrigin: '50% 50%' }}>
            <Panel side="before" b={b} t={t} x={0} />
            <Panel side="after" b={b} t={t} x={PW + GAP} />
          </Abs>
          <Abs {...G.line} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: b.line.length > 62 ? 33 : 36, lineHeight: 1.22, color: L.ink, letterSpacing: '-0.015em' }}>
              <span style={{ color: L.red }}>{pad2(b.n)}</span>&nbsp;&nbsp;{b.line}
            </div>
          </Abs>
        </>
      )}
      <Abs {...G.label} style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 22, letterSpacing: '0.14em', color: L.grey, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', lineHeight: '32px' }}>{label}</Abs>
      {cap ? <Pill text={cap.t} /> : null}
      <PersonCard v={v} />
    </AbsoluteFill>
  );
};
