// Motion Builder layout "fullCards" (084 AI Brain Box, 1 Dec 2026): a faceless VO film where each beat is one
// full-frame card on the 082 white grid canvas, and big word captions sit below the cards at chest height.
// No person band. Every swap lands on the beat's anchor word (build.py align); the card's own inner beats `k`
// are keyed to later words in the same line. Motion: the incoming card slides in from the right, rises from
// below or pushes in from depth (rotating by beat), the outgoing card leaves the opposite way, and every card
// slowly pushes in (0.965x to 1x) while it holds. It never grows past 1x, so the safe zone check below holds.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { CARD_MAP as CARD_MAP_084, ZONE, RAIL } from '../BrainBox084/cards';
import { CARDS_124 } from '../Bitcoin124/cards';
import { CARDS_126 } from '../NanoBanana126/cards';
import { DARK } from '../theme';
import { GridCanvas } from '../Harness082';
import { K, pop } from '../Harness082/cards';
import { FONT, checkLayout, checkOverlap, eInOut, eOut, seg } from './kit';
import type { MBCaption, MBVideo } from './types';

const G = {
  cardTop: { x: ZONE.x, y: ZONE.y, w: ZONE.w, h: RAIL.y },                         // full width to y 860
  cardLow: { x: ZONE.x, y: ZONE.y + RAIL.y, w: RAIL.x, h: ZONE.h - RAIL.y },       // 803 wide below the notch
  caption: { x: 80, y: 1190, w: 807, h: 290 },
};
checkLayout(G);
checkOverlap({ top: G.cardTop, cap: G.caption });
const OX = ZONE.x + ZONE.w / 2, OY = ZONE.y + ZONE.h / 2;
const SWAP = 0.3;    // seconds the outgoing card takes to leave; it is fully transparent by ~0.2 s, so two cards never read at once
const CARD_MAP = { ...CARD_MAP_084, ...CARDS_124, ...CARDS_126 };
type Kind = 'right' | 'up' | 'push';
const KINDS: Kind[] = ['right', 'up', 'push'];

type Slot = { name: string; s: number; e: number; k: Record<string, number>; n: number; kind: Kind };

const CardLayer: React.FC<{ slot: Slot; t: number; next?: Slot }> = ({ slot, t, next }) => {
  const C = CARD_MAP[slot.name];
  if (!C) throw new Error(`fullCards: no card "${slot.name}" in CARD_MAP (BrainBox084 + Bitcoin124 + NanoBanana126)`);
  const lt = t - slot.s;
  const dur = Math.max(0.5, slot.e - slot.s);
  // enter
  const p = slot.n === 1 ? 1 : pop(lt, 0, 0.46);
  const o = slot.n === 1 ? 1 : eOut(seg(lt, 0.06, 0.3));
  let tx = 0, ty = 0, sc = 1;
  if (slot.kind === 'right') tx = (1 - p) * 240;
  if (slot.kind === 'up') ty = (1 - p) * 200;
  if (slot.kind === 'push') sc = 0.8 + 0.2 * p;
  // hold: slow push in
  sc *= 0.965 + 0.035 * eInOut(seg(lt, 0, dur));
  // exit, the way the next card does not come from
  let op = o;
  if (next && t >= next.s) {
    const q = eOut(seg(t - next.s, 0, SWAP));
    if (next.kind === 'right') tx -= q * 260;
    if (next.kind === 'up') ty -= q * 220;
    if (next.kind === 'push') sc *= 1 + 0.12 * q;
    op *= 1 - Math.min(1, q * 1.5);
  }
  return (
    <AbsoluteFill style={{ opacity: op, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: `${OX}px ${OY}px` }}>
      <C t={lt} k={slot.k} />
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ c: MBCaption; t: number; first: boolean }> = ({ c, t, first }) => {
  const ws = c.w ?? c.t.split(' ').map((w) => ({ w, s: c.s }));
  const chars = ws.reduce((a, w) => a + w.w.length, 0) + ws.length - 1;
  const size = chars <= 14 ? 92 : chars <= 20 ? 80 : 68;
  return (
    <div style={{ position: 'absolute', left: G.caption.x, top: G.caption.y, width: G.caption.w, height: G.caption.h, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', columnGap: size * 0.26, rowGap: 4 }}>
      {ws.map((w, i) => {
        const on = first ? 1 : pop(t, w.s - 0.04, 0.24);
        if (on <= 0) return null;
        const hot = i === c.hot;
        return (
          <span key={i} style={{ display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.03em', color: hot ? '#fff' : DARK ? '#fff' : K.ink, background: hot ? K.red : 'transparent', padding: hot ? '0 16px 6px' : 0, borderRadius: hot ? 16 : 0, transform: `scale(${0.7 + 0.3 * on}) translateY(${(1 - on) * 18}px)`, opacity: Math.min(1, on * 1.8), boxShadow: hot ? '0 12px 26px rgba(207,32,41,0.28)' : 'none', textShadow: hot ? 'none' : DARK ? '0 0 18px #000, 0 0 6px #000, 0 4px 14px rgba(0,0,0,0.8)' : '0 0 18px #FBFAF7, 0 0 6px #FBFAF7' }}>{w.w}</span>
        );
      })}
    </div>
  );
};

export const FullCardsStage: React.FC<{ v: MBVideo }> = ({ v }) => {
  const t = useCurrentFrame() / v.fps;
  const slots: Slot[] = v.beats.map((b, i) => ({ name: b.card ?? '', s: b.s, e: b.e, k: b.k ?? {}, n: b.n, kind: KINDS[i % 3] }));
  if (v.cta.card) slots.push({ name: v.cta.card, s: v.cta.s, e: v.cta.e, k: v.cta.k ?? {}, n: slots.length + 1, kind: 'push' });
  let cur = slots.findIndex((s, i) => t >= s.s && (i === slots.length - 1 || t < slots[i + 1].s));
  if (cur < 0) cur = 0;
  const prev = cur > 0 && t - slots[cur].s < SWAP ? cur - 1 : -1;
  const caps = v.captions ?? [];
  const ci = caps.findIndex((c) => t >= c.s - 0.04 && t < c.e);
  const cap = ci >= 0 ? caps[ci] : t < (caps[0]?.s ?? 0) ? caps[0] : undefined;
  return (
    <AbsoluteFill>
      <GridCanvas />
      {prev >= 0 ? <CardLayer key={`p${prev}`} slot={slots[prev]} t={t} next={slots[cur]} /> : null}
      <CardLayer key={`c${cur}`} slot={slots[cur]} t={t} next={slots[cur + 1]} />
      {cap ? <Caption c={cap} t={t} first={cap === caps[0] && t < 0.05} /> : null}
    </AbsoluteFill>
  );
};
