// RGP Motion Builder: faceless VO videos where every picture is code. One composition per video folder,
// registered from videos/index.ts (written by tools/motion_builder/build.py). Nothing here is hand-timed:
// every beat starts on the word build.py heard, so a new VO re-times the film with no edit.
//
// Layout preset "beforeAfterList" (080): title, then the Before / After demo card, the beat's line, and
// stopwatch + current term + numbered list filling the band down to y 1490, then the COMMENT <WORD> end card.
// The card sits ABOVE y 860 on purpose: below it the IG notch caps width at 807, which pinned the demos at
// 1x and left the bottom third empty (080 placeholder QA). Above it the card is 920 wide and the demos scale.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, getRemotionEnvironment, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { RREndScreenVertical } from '../RREndScreen';
import { DEMOS, DEMO_H, DEMO_W } from './demos';
import { Abs, C, FONT, checkLayout, demoClock, eOut, seg, spring } from './kit';
import type { MBBeat, MBVideo } from './types';
import { SplitStage } from './split';
import { FullCardsStage } from './fullcards';

/* Geometry, all inside the IG safe zone (checked below, before frame 0). */
const G = {
  title: { x: 80, y: 262, w: 920, h: 86 },
  card: { x: 80, y: 358, w: 920, h: 502 },
  line: { x: 80, y: 876, w: 807, h: 116 },
  watch: { x: 80, y: 1010, w: 300, h: 140 },
  term: { x: 404, y: 1010, w: 483, h: 140 },
  list: { x: 80, y: 1172, w: 807, h: 318 },
};
checkLayout(G);
const PANEL_GAP = 16;
const PANEL_W = (G.card.w - PANEL_GAP) / 2;            // 452
const HEAD = 44;                                         // Before / After label strip
const DEMO_S = Math.min((PANEL_W - 6) / DEMO_W, (G.card.h - HEAD - 4) / DEMO_H);  // ~1.12
const DEMO_X = (PANEL_W - DEMO_W * DEMO_S) / 2;

const pad2 = (n: number) => String(n).padStart(2, '0');

const Title: React.FC<{ v: MBVideo }> = ({ v }) => (
  <Abs x={G.title.x} y={G.title.y} w={G.title.w}>
    <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: v.title.length > 40 ? 44 : 46, color: C.ink, letterSpacing: '-0.02em', lineHeight: 1.08, textAlign: 'center' }}>{v.title}</div>
    {v.subtitle ? <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 26, color: C.mid, textAlign: 'center', marginTop: 4 }}>{v.subtitle}</div> : null}
  </Abs>
);

const Stopwatch: React.FC<{ t: number; stopAt: number }> = ({ t, stopAt }) => {
  const stopped = t >= stopAt;
  const s = Math.min(t, stopAt);
  const txt = `${pad2(Math.floor(s))}.${pad2(Math.floor((s % 1) * 100))}`;
  const flash = stopped ? spring(t - stopAt, 3, 0.4) : 0;
  return (
    <Abs x={G.watch.x} y={G.watch.y} w={G.watch.w} h={G.watch.h} style={{ background: '#121214', borderRadius: 26, border: `2px solid ${C.line}` }}>
      <div style={{ position: 'absolute', left: 22, top: 16, fontFamily: FONT, fontWeight: 700, fontSize: 18, letterSpacing: '0.16em', color: C.dim }}>STOPWATCH</div>
      <div style={{ position: 'absolute', right: 24, top: 18, width: 14, height: 14, borderRadius: 7, background: stopped ? C.green : C.red, opacity: stopped ? 1 : 0.4 + 0.6 * (Math.floor(t * 2) % 2) }} />
      <div style={{ position: 'absolute', left: 0, top: 36, width: G.watch.w, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', color: 'rgba(255,255,255,0.05)' }}>88.88</div>
      <div style={{ position: 'absolute', left: 0, top: 36, width: G.watch.w, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 84, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', color: stopped ? C.ink : C.red, transform: `scale(${1 + 0.06 * flash * (1 - seg(t, stopAt + 0.4, stopAt + 0.8))})`, textShadow: stopped ? 'none' : '0 0 24px rgba(229,48,59,0.45)' }}>{txt}</div>
    </Abs>
  );
};

const Term: React.FC<{ b: MBBeat; t: number; total: number; first: boolean }> = ({ b, t, total, first }) => {
  const p = first ? 1 : eOut(seg(t - b.s, 0, 0.18));
  return (
    <Abs x={G.term.x} y={G.term.y} w={G.term.w} h={G.term.h} style={{ opacity: p, transform: `translateY(${(1 - p) * 26}px)` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 76, color: C.red, letterSpacing: '-0.03em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
        {pad2(b.n)}<span style={{ fontSize: 32, color: C.dim, letterSpacing: 0 }}> / {total}</span>
      </div>
      <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 800, fontSize: b.term.length > 18 ? 40 : b.term.length > 14 ? 44 : 48, color: C.ink, letterSpacing: '-0.02em', lineHeight: 1.05, whiteSpace: 'nowrap' }}>{b.term}</div>
    </Abs>
  );
};

const List: React.FC<{ beats: MBBeat[]; cur: number; t: number }> = ({ beats, cur, t }) => {
  const half = Math.ceil(beats.length / 2);
  const rowH = G.list.h / half;
  const colW = [G.list.w / 2, G.list.w / 2];
  return (
    <Abs x={G.list.x} y={G.list.y} w={G.list.w} h={G.list.h}>
      {beats.map((b, i) => {
        const col = i < half ? 0 : 1, row = i % half;
        const active = i === cur, done = i < cur || cur >= beats.length;
        const shown = done || active;
        const p = active && b.n > 1 ? eOut(seg(t - b.s, 0, 0.2)) : 1;
        return (
          <div key={b.n} style={{ position: 'absolute', left: col ? colW[0] : 0, top: row * rowH, width: colW[col], height: rowH, display: 'flex', alignItems: 'center', fontFamily: FONT, fontSize: 25, fontWeight: active ? 800 : 600, color: active ? C.red : done ? 'rgba(255,255,255,0.78)' : C.dim, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}>
            <span style={{ width: 46, textAlign: 'right', marginRight: 12, fontVariantNumeric: 'tabular-nums' }}>{b.n}.</span>
            {shown ? <span style={{ opacity: p, transform: `translateX(${(1 - p) * 14}px)`, display: 'inline-block' }}>{b.term}</span> : null}
          </div>
        );
      })}
    </Abs>
  );
};

const Panel: React.FC<{ side: 'before' | 'after'; b: MBBeat; t: number; x: number; enter: number }> = ({ side, b, t, x, enter }) => {
  const Demo = DEMOS[b.demo];
  if (!Demo) throw new Error(`MotionBuilder: no demo preset "${b.demo}" (beat ${b.n}). Add it to demos.tsx DEMOS.`);
  const dur = b.e - b.s;
  const lt = t - b.s;
  const after = side === 'after';
  return (
    <div style={{ position: 'absolute', left: x, top: 0, width: PANEL_W, height: G.card.h, borderRadius: 26, background: C.panel, border: `2px solid ${after ? 'rgba(229,48,59,0.55)' : C.line}`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 22, top: 10, display: 'flex', alignItems: 'baseline', gap: 12, fontFamily: FONT }}>
        <span style={{ fontSize: 30, fontWeight: 700, fontStyle: 'italic', color: after ? C.ink : C.mid }}>{after ? 'After' : 'Before'}</span>
        <span style={{ fontSize: 17, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: after ? C.red : C.dim, opacity: enter }}>{after ? b.after : b.before}</span>
      </div>
      <div style={{ position: 'absolute', left: DEMO_X, top: HEAD, width: DEMO_W, height: DEMO_H, opacity: enter, transformOrigin: '0 0', transform: `scale(${DEMO_S * (0.96 + 0.04 * enter)})` }}>
        <Demo T={demoClock(lt, dur)} t={lt} dur={dur} side={side} />
      </div>
    </div>
  );
};

const EndCard: React.FC<{ v: MBVideo; t: number }> = ({ v, t }) => {
  const lt = t - v.cta.s;
  const a = eOut(seg(lt, 0.05, 0.35)), w = spring(lt - 0.15, 2.2, 0.5), pdf = spring(lt - 0.35, 1.8, 0.55);
  const x0 = G.card.x, wFull = G.card.w;
  return (
    <Abs x={x0} y={G.card.y} w={wFull} h={G.line.y + G.line.h - G.card.y}>
      <div style={{ position: 'absolute', left: 0, top: 10, width: wFull, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 44, letterSpacing: '0.24em', color: C.ink, opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>COMMENT</div>
      <div style={{ position: 'absolute', left: 0, top: 66, width: wFull, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 118, letterSpacing: '-0.02em', color: C.red, transform: `scale(${Math.max(0, w)})`, textShadow: '0 0 40px rgba(229,48,59,0.35)' }}>{v.cta.word}</div>
      <div style={{ position: 'absolute', left: 60, top: 236, width: 270, height: 362, transform: `translateY(${(1 - pdf) * 120}px) rotate(${-5 * pdf}deg)`, opacity: Math.min(1, pdf * 2), background: '#FAFAF7', borderRadius: 10, boxShadow: '0 30px 60px rgba(0,0,0,0.6)', overflow: 'hidden' }}>
        <div style={{ height: 14, background: C.red }} />
        <div style={{ padding: '18px 20px', fontFamily: FONT }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.16em', color: C.red }}>CHECKLIST · PDF</div>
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
      <div style={{ position: 'absolute', left: 380, top: 300, width: 400, fontFamily: FONT, opacity: eOut(seg(lt, 0.5, 0.8)), transform: `translateX(${(1 - eOut(seg(lt, 0.5, 0.8))) * 30}px)` }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.ink, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{v.cta.note}</div>
        <div style={{ marginTop: 18, fontSize: 26, fontWeight: 600, color: C.mid, lineHeight: 1.3 }}>All {v.beats.length} rules, written so your Claude follows them.</div>
      </div>
    </Abs>
  );
};

const Stage: React.FC<{ v: MBVideo }> = ({ v }) => {
  const frame = useCurrentFrame();
  const t = frame / v.fps;
  const inCta = t >= v.cta.s;
  let cur = v.beats.findIndex((b) => t >= b.s && t < b.e);
  if (cur < 0) cur = inCta ? v.beats.length : 0;
  const b = v.beats[Math.min(cur, v.beats.length - 1)];
  const enter = b.n === 1 ? 1 : eOut(seg(t - b.s, 0, 0.12));
  const out = inCta ? eOut(seg(t - v.cta.s, 0, 0.22)) : 0;
  const lineP = b.n === 1 ? 1 : eOut(seg(t - b.s, 0.02, 0.2));
  const stopAt = v.beats[v.beats.length - 1].e;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1.5px, transparent 1.5px)', backgroundSize: '36px 36px' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 32%, rgba(229,48,59,0.10), transparent 70%)' }} />
      <Title v={v} />
      <Stopwatch t={t} stopAt={stopAt} />
      {!inCta ? <Term b={b} t={t} total={v.beats.length} first={b.n === 1} /> : (
        <Abs x={G.term.x} y={G.term.y} w={G.term.w} style={{ fontFamily: FONT, opacity: eOut(seg(t - v.cta.s, 0.1, 0.35)) }}>
          <div style={{ fontSize: 76, fontWeight: 800, color: C.green, letterSpacing: '-0.03em', lineHeight: 1 }}>{v.beats.length}<span style={{ fontSize: 32, color: C.dim }}> / {v.beats.length}</span></div>
          <div style={{ marginTop: 14, fontSize: 46, fontWeight: 800, color: C.ink, lineHeight: 1.05, letterSpacing: '-0.02em' }}>All done.</div>
        </Abs>
      )}
      <List beats={v.beats} cur={cur} t={t} />
      {out < 1 ? (
        <>
          <Abs x={G.card.x} y={G.card.y} w={G.card.w} h={G.card.h} style={{ opacity: 1 - out, transform: `translateY(${out * 60}px)` }}>
            <Panel side="before" b={b} t={t} x={0} enter={enter} />
            <Panel side="after" b={b} t={t} x={PANEL_W + PANEL_GAP} enter={enter} />
          </Abs>
          <Abs x={G.line.x} y={G.line.y} w={G.line.w} h={G.line.h} style={{ opacity: 1 - out }}>
            <div style={{ display: 'inline-block', maxWidth: G.line.w, padding: '16px 24px', background: C.ink, borderRadius: 16, fontFamily: FONT, fontWeight: 700, fontSize: b.line.length > 62 ? 31 : 34, lineHeight: 1.22, color: '#0B0B0C', letterSpacing: '-0.01em', opacity: lineP, transform: `translateY(${(1 - lineP) * 14}px)`, boxSizing: 'border-box' }}>{b.line}</div>
          </Abs>
        </>
      ) : null}
      {inCta ? <EndCard v={v} t={t} /> : null}
    </AbsoluteFill>
  );
};

export const MotionBuilder: React.FC<{ v: MBVideo }> = ({ v }) => {
  useFonts();
  const body = Math.round(v.total_s * v.fps);
  const { isRendering } = getRemotionEnvironment();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <Sequence durationInFrames={body}>{v.layout === 'splitFace' ? <SplitStage v={v} /> : v.layout === 'fullCards' ? <FullCardsStage v={v} /> : <Stage v={v} />}</Sequence>
      <Sequence from={body} durationInFrames={v.end_frames}><RREndScreenVertical /></Sequence>
      {/* Studio preview only: the delivered audio is mix.wav, muxed by ffmpeg in build.py (Remotion AAC lands late). */}
      {!isRendering ? <Audio src={staticFile(v.mix)} /> : null}
    </AbsoluteFill>
  );
};
