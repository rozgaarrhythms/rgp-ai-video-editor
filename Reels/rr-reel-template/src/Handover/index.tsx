import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { EASE, FONT, FPS } from '../Type7/theme';
import { ramp } from '../Type7/primitives';
import { P, PaperStage } from '../Print/print';

/*
 * 029 Client Handover Checklist. Prerequisite Checklist IP, first green screen
 * shoot. Beige print ground, him keyed (Main Files- RR/Client Handover
 * Checklist/tools/key.py) and standing in the bottom half, the fifteen fixes
 * floating above him. Each chip lights red on the item's first word and ticks
 * green on its last. The headline holds until "And", then the follow card
 * takes its place.
 *
 * Times are seconds on the silence-trimmed cut, from data/cut16k.json.
 *
 * FROZEN as 029 V1 shipped. Its headline (y 150) and chips (x 46-1034) break
 * the Instagram safe zone; Manvendra saw both cut on his phone. Do not build from
 * this file: the format is Type 8, src/Type8/ (geometry checked in layout.ts).
 */
export const TOTAL_SECONDS = 21.7085;
export const HANDOVER_FRAMES = Math.round(TOTAL_SECONDS * FPS) + END_FRAMES;
const CTA = 20.44, FOLLOW = 20.6;

const G = { fill: '#E2F3E7', line: '#1E9A50', deep: '#137A3D' };

type Item = { label: string; icon: string[]; on: number; done: number };
const ICONS: Record<string, string[]> = {
  globe: ['M2 12h20', 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z', 'C12 12 10'],
  branch: ['M6 3v12', 'M18 9a9 9 0 0 1-9 9', 'C18 6 3', 'C6 18 3'],
  server: ['R2 2 20 8', 'R2 14 20 8', 'M6 6h.01', 'M6 18h.01'],
  wallet: ['M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1', 'M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4'],
  key: ['M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z', 'C16.5 7.5 1'],
  mailOff: ['R2 4 20 16', 'm22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7', 'M3 2l18 20'],
  rotate: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
  braces: ['M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1', 'M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1'],
  chart: ['M3 3v18h18', 'M18 17V9', 'M13 17V5', 'M8 17v-3'],
  at: ['C12 12 4', 'M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8'],
  pen: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],
  video: ['m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5', 'R2 6 14 12'],
  scale: ['m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'm2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z', 'M7 21h10', 'M12 3v18', 'M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2'],
  bug: ['m8 2 1.88 1.88', 'M14.12 3.88 16 2', 'M9 7.13v-1a3.003 3.003 0 1 1 6 0v1', 'M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6', 'M12 20v-9', 'M6.53 9C4.6 8.8 3 7.1 3 5', 'M6 13H2', 'M3 21c0-2.1 1.7-3.9 3.8-4', 'M20.97 5c0 2.1-1.6 3.8-3.5 4', 'M22 13h-4', 'M17.2 17c2.1.1 3.8 1.9 3.8 4'],
  cash: ['R2 6 20 12', 'C12 12 2', 'M6 12h.01M18 12h.01'],
};

// on = first word of the item, done = its last word (+0.08 so the tick lands on the sound).
const ITEMS: Item[] = [
  ['Domain in their name', 'globe', 0.0, 1.06],
  ['Transfer the repo', 'branch', 1.64, 2.16],
  ['Hosting on their card', 'server', 2.62, 3.46],
  ['Payments to their account', 'wallet', 3.98, 4.86],
  ['Owner logins', 'key', 5.56, 6.18],
  ['Remove your email', 'mailOff', 6.9, 7.56],
  ['Rotate every key', 'rotate', 8.26, 9.04],
  ['Document env vars', 'braces', 9.86, 10.48],
  ['Hand over analytics', 'chart', 11.02, 11.34],
  ['Their business email', 'at', 12.12, 12.88],
  ['How to edit content', 'pen', 13.52, 14.26],
  ['Walkthrough video', 'video', 14.86, 15.5],
  ['Legal pages', 'scale', 15.94, 17.0],
  ['Who fixes bugs', 'bug', 17.28, 17.88],
  ['Get paid first', 'cash', 18.68, 19.6],
].map(([label, icon, on, done]) => ({ label: label as string, icon: ICONS[icon as string], on: on as number, done: (done as number) + 0.08 }));

const Icon: React.FC<{ d: string[]; size: number; color: string; w?: number }> = ({ d, size, color, w = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {d.map((p, i) => {
      const n = p.slice(1).trim().split(/\s+/).map(Number);
      if (p[0] === 'C') return <circle key={i} cx={n[0]} cy={n[1]} r={n[2]} />;
      if (p[0] === 'R') return <rect key={i} x={n[0]} y={n[1]} width={n[2]} height={n[3]} rx={2} />;
      return <path key={i} d={p} />;
    })}
  </svg>
);
const CHECK = ['M20 6 9 17l-5-5'];

/* ═══════════════════════════ the list */
const COL = { x: [46, 558], w: 476, top: 360, h: 64, gap: 12, perCol: 8 };

const Chip: React.FC<{ item: Item; i: number; f: number }> = ({ item, i, f }) => {
  const s = f / FPS;
  const col = i < COL.perCol ? 0 : 1, row = i % COL.perCol;
  const enter = ramp(f, 0.02 * i, 0.35, EASE.back);
  const on = s >= item.on, done = s >= item.done;
  const lit = ramp(f, item.on, 0.18, EASE.back);
  const tick = ramp(f, item.done, 0.3, EASE.back);
  const burst = ramp(f, item.done, 0.5, EASE.out);
  const pop = done ? 1 + 0.07 * Math.sin(Math.PI * Math.min(1, (s - item.done) / 0.3)) : on ? 1 + 0.04 * lit : 1;
  const bob = Math.sin((s * 1.6 + i * 0.83) * Math.PI * 0.5) * 4;
  const active = on && !done;
  const bg = done ? G.fill : active ? '#FFFFFF' : P.sheet;
  const border = done ? `2px solid ${G.line}` : active ? `2.5px solid ${P.red}` : `1.5px solid ${P.hair}`;
  const shadow = done ? `0 6px 18px rgba(19,122,61,0.16)` : active ? `6px 6px 0 ${P.red}` : `0 4px 14px rgba(13,13,13,0.06)`;
  const iconBg = done ? G.line : active ? P.red : 'transparent';
  const iconFg = done || active ? '#FFFFFF' : P.dim;
  return (
    <div style={{
      position: 'absolute', left: COL.x[col], top: COL.top + row * (COL.h + COL.gap), width: COL.w, height: COL.h,
      transform: `translateY(${bob + (1 - enter) * 30}px) scale(${pop})`, opacity: Math.min(1, enter * 1.5),
      background: bg, border, boxShadow: shadow, borderRadius: 16, boxSizing: 'border-box',
      display: 'flex', alignItems: 'center', gap: 14, padding: '0 14px 0 9px', zIndex: active ? 3 : done ? 2 : 1,
    }}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: iconBg, border: done || active ? 'none' : `1.5px solid ${P.hair}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon d={item.icon} size={24} color={iconFg} />
      </div>
      <div style={{
        fontFamily: FONT.sans, fontSize: 26, fontWeight: done || active ? 700 : 600, letterSpacing: '-0.015em', whiteSpace: 'nowrap',
        color: done ? P.ink : active ? P.ink : P.ink2, flex: 1,
      }}>{item.label}</div>
      <div style={{ width: 30, height: 30, position: 'relative', flexShrink: 0 }}>
        {done && <div style={{ position: 'absolute', inset: -10 * burst, borderRadius: '50%', border: `2px solid ${G.line}`, opacity: 1 - burst }} />}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%', boxSizing: 'border-box',
          border: done ? 'none' : `1.5px dashed ${active ? P.red : P.hair}`, background: done ? G.line : 'transparent',
          transform: `scale(${done ? tick : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {done && <Icon d={CHECK} size={19} color="#FFFFFF" w={3.2} />}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════ headline, then the follow card in its place */
const Headline: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;
  const out = ramp(f, CTA - 0.05, 0.25, EASE.inOut);
  const n = ITEMS.filter((it) => s >= it.done).length;
  const allDone = n === ITEMS.length;
  const fixColor = allDone ? G.deep : P.red;
  const line: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 50, lineHeight: 1.08, letterSpacing: '-0.035em', wordSpacing: '0.14em', color: P.ink, whiteSpace: 'nowrap' };
  if (out >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: 1 - out, transform: `translateY(${-30 * out}px)` }}>
      <div style={line}><span style={{ color: P.red }}>15 things</span> to <span style={{ color: fixColor }}>fix</span> before you hand</div>
      <div style={line}>a vibe-coded website to a client</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, marginTop: 22 }}>
        <div style={{ width: 300, height: 8, borderRadius: 4, background: P.faint, overflow: 'hidden' }}>
          <div style={{ width: `${(n / ITEMS.length) * 100}%`, height: '100%', background: allDone ? G.line : P.red, borderRadius: 4 }} />
        </div>
        <div style={{ fontFamily: FONT.sans, fontSize: 24, fontWeight: 700, color: allDone ? G.deep : P.ink2, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
          {String(n).padStart(2, '0')}/15 FIXED
        </div>
      </div>
    </div>
  );
};

const FollowCard: React.FC<{ f: number }> = ({ f }) => {
  const s = f / FPS;
  const t = ramp(f, CTA + 0.05, 0.35, EASE.back);
  if (t <= 0) return null;
  const press = s >= FOLLOW + 0.12;
  const squash = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - FOLLOW) / 0.24)));
  return (
    <div style={{
      position: 'absolute', left: 90, width: 900, top: 158, height: 170, boxSizing: 'border-box',
      background: '#FFFFFF', border: `3px solid ${P.ink}`, borderRadius: 24, boxShadow: `12px 12px 0 ${P.red}`,
      display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px',
      opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 40}px) scale(${0.9 + 0.1 * t})`,
    }}>
      <Img src={staticFile('handover/rr-avatar.jpg')} style={{ width: 104, height: 104, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${P.red}` }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT.sans, fontSize: 38, fontWeight: 800, letterSpacing: '-0.03em', color: P.ink }}>rozgaarrhythms</div>
        <div style={{ fontFamily: FONT.sans, fontSize: 24, fontWeight: 600, color: P.ink2, marginTop: 4 }}>More checklists like this</div>
      </div>
      <div style={{
        transform: `scale(${squash})`, height: 72, padding: '0 34px', borderRadius: 36, display: 'flex', alignItems: 'center', gap: 10,
        background: press ? P.sheet : P.red, border: press ? `2px solid ${P.hair}` : 'none', boxSizing: 'border-box',
        fontFamily: FONT.sans, fontSize: 30, fontWeight: 800, color: press ? P.ink : '#FFFFFF',
      }}>
        {press && <Icon d={CHECK} size={26} color={G.deep} w={3.2} />}
        {press ? 'Following' : 'Follow'}
      </div>
    </div>
  );
};

/* ═══════════════════════════ him, keyed */
const SPK = { w: 1200, h: 1080, left: -60, drop: 40 };
const Speaker: React.FC<{ f: number }> = ({ f }) => {
  const push = 1 + 0.025 * (f / (TOTAL_SECONDS * FPS));
  return (
    <div style={{
      position: 'absolute', left: SPK.left, top: 1920 - SPK.h + SPK.drop, width: SPK.w, height: SPK.h,
      transform: `scale(${push})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 18px 40px rgba(60,40,20,0.22))',
    }}>
      <OffthreadVideo src={staticFile('handover/speaker_key.webm')} transparent muted style={{ width: SPK.w, height: SPK.h }} />
    </div>
  );
};

const Film: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <PaperStage>
      <Speaker f={f} />
      {ITEMS.map((it, i) => <Chip key={it.label} item={it} i={i} f={f} />)}
      <Headline f={f} />
      <FollowCard f={f} />
    </PaperStage>
  );
};

export const Handover: React.FC<{ audio?: boolean }> = ({ audio = true }) => {
  useFonts();
  const main = Math.round(TOTAL_SECONDS * FPS);
  return (
    <AbsoluteFill style={{ background: P.paper }}>
      <Sequence durationInFrames={main}><Film /></Sequence>
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
      {audio && <Audio src={staticFile('handover/mix.wav')} />}
    </AbsoluteFill>
  );
};
