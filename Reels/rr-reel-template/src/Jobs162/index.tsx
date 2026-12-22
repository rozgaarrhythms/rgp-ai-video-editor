import React from 'react';
import {
  AbsoluteFill, Easing, Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import CAPS_V2 from './caps.json';
import CAPS_V3_NEW from './caps_v3_new.json';
import { V3, BROLL_V3, PUNCH_V3 } from './v3';

// 162 Future of Jobs: Garage 16:9 style. Base layer is the keyed plate
// (tools/plate.py), captions sit beside him, B-roll takes the full frame.
export const FPS = 30;
export const JOBS162_FRAMES = Math.round(66.4 * FPS);

const RED = '#CF2029';
const GREEN = '#1F9D55';
const INK = '#0D0D0D';
const HOUSE = '"PlusJakartaSans", system-ui, sans-serif';
const HN = '"HelveticaNeue", "Helvetica Neue", Helvetica, sans-serif';
const f = (s: number) => Math.round(s * FPS);
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const io = (fr: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(fr, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

// ---------- captions (V2: every line split LEFT + RIGHT of him) ----------
// Data from tools/caps_v2.py (word times from whisper): each line is a left block
// (first half) and a right block (second half), each a small tier over a big tier.
// Words land one by one on their spoken time; each block enters from the right.
type W = { w: string; at: number };
type Block = { side: 'L' | 'R'; small: W[]; big: W[] };
type Line = { t0: number; t1: number; blocks: Block[] };
export const LINES = CAPS_V2 as Line[];
// his body spans x 681..1229 at caption height (x 642..1267 when punched in)
export const ZONE = { L: 80, R: 1310, W: 520, TOP: 330 };
const SMALL = 38, BIG = 96;

const bigFit = (ws: W[]) => {
  const t = ws.map((w) => w.w).join(' ');
  const cw = 0.5;
  if (BIG * cw * t.length <= ZONE.W) return { size: BIG, rows: [ws] };
  let best = 1, bl = Infinity;
  for (let i = 1; i < ws.length; i++) {
    const l = Math.max(ws.slice(0, i).map((w) => w.w).join(' ').length, ws.slice(i).map((w) => w.w).join(' ').length);
    if (l < bl) { bl = l; best = i; }
  }
  const rows = ws.length > 1 ? [ws.slice(0, best), ws.slice(best)] : [ws];
  const longest = Math.max(...rows.map((r) => r.map((w) => w.w).join(' ').length));
  return { size: Math.max(72, Math.min(BIG, ZONE.W / (cw * longest))), rows };
};

const Word: React.FC<{ w: W; fr: number; last: boolean }> = ({ w, fr, last }) => {
  const a = f(w.at);
  const p = io(fr, a, a + 4);
  return <span style={{ display: 'inline-block', opacity: p, transform: `translateX(${(1 - p) * 14}px)`, marginRight: last ? 0 : '0.24em' }}>{w.w}</span>;
};

const SplitBlock: React.FC<{ b: Block; fr: number; end: number }> = ({ b, fr, end }) => {
  const a = f(b.small[0].at);
  const p = io(fr, a, a + 12);
  const out = io(fr, end - 5, end);
  const { size, rows } = bigFit(b.big);
  return (
    <div style={{
      position: 'absolute', left: b.side === 'L' ? ZONE.L : ZONE.R, top: ZONE.TOP, width: ZONE.W,
      transform: `translateX(${(1 - p) * 70}px)`, opacity: Math.min(1, p * 3) * (1 - out),
      fontFamily: HN, fontWeight: 400, color: '#fff', textShadow: '0 2px 18px rgba(0,0,0,0.45)',
    }}>
      <div style={{ fontSize: SMALL, lineHeight: 1.15, marginBottom: 2, marginLeft: 3 }}>
        {b.small.map((w, i) => <Word key={i} w={w} fr={fr} last={i === b.small.length - 1} />)}
      </div>
      {rows.map((r, j) => (
        <div key={j} style={{ fontSize: size, lineHeight: 1.0, letterSpacing: -size * 0.02, whiteSpace: 'nowrap' }}>
          {r.map((w, i) => <Word key={i} w={w} fr={fr} last={i === r.length - 1} />)}
        </div>
      ))}
    </div>
  );
};

const Caption: React.FC<{ c: Line; fr: number }> = ({ c, fr }) => (
  <>{c.blocks.map((b, i) => (fr >= f(b.small[0].at) ? <SplitBlock key={i} b={b} fr={fr} end={f(c.t1)} /> : null))}</>
);

// ---------- B-roll ground ----------
const Ground: React.FC<{ children?: React.ReactNode; fr: number; a: number }> = ({ children, fr, a }) => {
  const drift = (fr - a) * 0.4;
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(1100px 760px at ${1650 - drift}px 80px, color-mix(in srgb, ${RED} 16%, transparent), transparent 70%),
        radial-gradient(1000px 700px at ${180 + drift}px 1040px, color-mix(in srgb, ${GREEN} 12%, transparent), transparent 70%),
        radial-gradient(900px 600px at 960px 540px, #ffffff, transparent 80%),
        linear-gradient(160deg, #FBFAF8 0%, #F3F0EC 100%)`,
      fontFamily: HOUSE, color: INK,
    }}>{children}</AbsoluteFill>
  );
};

const Kicker: React.FC<{ text: string; color?: string; fr: number; a: number; top?: number }> = ({ text, color = RED, fr, a, top = 90 }) => {
  const p = io(fr, a, a + 12);
  return (
    <div style={{ position: 'absolute', left: 120, top, display: 'flex', alignItems: 'center', gap: 16, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: color }} />
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color }}>{text}</div>
    </div>
  );
};

// page printout: focus = region of the page (0..1) to frame; marks = rows to highlight
type Mark = { y0: number; y1: number; at: number; label?: string; color?: string; x1?: number };
const Printout: React.FC<{
  src: string; fr: number; a: number; b: number; focus: [number, number, number]; // cx, cy, width-fraction shown
  marks?: Mark[]; tilt?: number; box?: { x: number; y: number; w: number; h: number };
}> = ({ src, fr, a, b, focus, marks = [], tilt = -1.5, box = { x: 260, y: 150, w: 1400, h: 860 } }) => {
  const pageW = box.w / focus[2];
  const pageH = pageW * (841.89 / 595.276);
  const z = interpolate(fr, [a, b], [1, 1.05]);
  const enter = io(fr, a, a + 14);
  const left = box.w / 2 - focus[0] * pageW;
  const top = box.h / 2 - focus[1] * pageH;
  return (
    <div style={{
      position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, overflow: 'hidden',
      borderRadius: 18, background: '#fff', boxShadow: '0 40px 90px rgba(13,13,13,0.18), 0 6px 18px rgba(13,13,13,0.10)',
      transform: `translateY(${(1 - enter) * 60}px) rotate(${tilt * enter}deg) scale(${z})`, opacity: enter,
    }}>
      <div style={{ position: 'absolute', left, top, width: pageW, height: pageH }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%' }} />
        {marks.map((m, i) => {
          const p = io(fr, f(m.at), f(m.at) + 10);
          const col = m.color ?? RED;
          return (
            <div key={i} style={{
              position: 'absolute', left: pageW * 0.03, top: pageH * m.y0 - 6, height: pageH * (m.y1 - m.y0) + 12,
              width: pageW * ((m.x1 ?? 0.96) - 0.03) * p, border: `4px solid ${col}`, borderRadius: 10,
              background: `color-mix(in srgb, ${col} 10%, transparent)`, opacity: p,
            }}>
              {m.label && (
                <div style={{
                  position: 'absolute', right: 14, top: '50%', transform: `translateY(-50%) scale(${p})`, transformOrigin: 'right center',
                  background: col, color: '#fff', fontWeight: 800, fontSize: 34, padding: '8px 18px', borderRadius: 12, whiteSpace: 'nowrap',
                }}>{m.label}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Counter: React.FC<{ fr: number; at: number; to: number; dur?: number; prefix?: string; suffix?: string; style?: React.CSSProperties }> = ({ fr, at, to, dur = 0.9, prefix = '', suffix = '', style }) => {
  const v = Math.round(io(fr, f(at), f(at + dur), 0, to));
  return <span style={{ fontVariantNumeric: 'tabular-nums', ...style }}>{prefix}{v}{suffix}</span>;
};

// ---------- B-roll cards ----------
type B = { t0: number; t1: number; render: (fr: number, a: number, b: number) => React.ReactNode };

const Row: React.FC<{ fr: number; at: number; label: string; value?: string; color: string; idx: number; icon?: string }> = ({ fr, at, label, value, color, idx, icon }) => {
  const p = io(fr, f(at), f(at) + 12);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24,
      padding: '26px 34px', marginTop: idx ? 22 : 0, borderRadius: 20, background: '#fff',
      border: `2px solid color-mix(in srgb, ${color} 30%, transparent)`, boxShadow: '0 16px 40px rgba(13,13,13,0.07)',
      opacity: p, transform: `translateX(${(1 - p) * 120}px)`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: 46, height: 46, borderRadius: 23, background: color, color: '#fff', fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{icon}</div>
        <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: -1 }}>{label}</div>
      </div>
      {value && <div style={{ fontSize: 62, fontWeight: 800, color, letterSpacing: -1 }}>{value}</div>}
    </div>
  );
};

const Photo: React.FC<{ src: string; label: string; fr: number; a: number; b: number; credit: string }> = ({ src, label, fr, a, b, credit }) => {
  const z = interpolate(fr, [a, b], [1.0, 1.06]);
  const p = io(fr, a, a + 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 110, width: 1660, height: 860, borderRadius: 22, overflow: 'hidden', boxShadow: '0 40px 90px rgba(13,13,13,0.2)', opacity: p }}>
        <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})` }} />
        <div style={{ position: 'absolute', right: 18, bottom: 12, fontSize: 18, color: 'rgba(255,255,255,0.8)' }}>{credit}</div>
      </div>
      <div style={{
        position: 'absolute', left: 180, top: 820, background: GREEN, color: '#fff', fontWeight: 800, fontSize: 64,
        padding: '14px 34px', borderRadius: 18, letterSpacing: -1, transform: `translateX(${(1 - io(fr, a + 2, a + 12)) * 80}px)`, opacity: io(fr, a + 2, a + 12),
      }}>{label}</div>
    </>
  );
};

const BROLL: B[] = [
  // cover + headline
  { t0: 2.75, t1: 5.9, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Future of Jobs Report 2027" fr={fr} a={a} />
      <div style={{ position: 'absolute', left: 120, top: 200, width: 900, opacity: io(fr, a + 4, a + 18), transform: `translateY(${(1 - io(fr, a + 4, a + 18)) * 30}px)` }}>
        <div style={{ fontSize: 96, fontWeight: 800, lineHeight: 1.0, letterSpacing: -3 }}>What I'd do for the next <span style={{ color: RED }}>5 years</span>.</div>
        <div style={{ fontSize: 34, fontWeight: 500, marginTop: 34, color: '#555' }}>World Economic Forum · employers' outlook to 2032</div>
      </div>
      <Printout src="fj162/page1-001.png" fr={fr} a={a} b={b} focus={[0.5, 0.5, 1]} tilt={3} box={{ x: 1120, y: 120, w: 620, h: 877 }} />
    </Ground>
  ) },
  // 217M created
  { t0: 7.63, t1: 11.6, render: (fr, a) => (
    <Ground fr={fr} a={a}>
      <Kicker text="By 2032 · employers expect" fr={fr} a={a} color={INK} />
      <div style={{ position: 'absolute', left: 120, top: 250, fontWeight: 800, fontSize: 300, letterSpacing: -12, lineHeight: 1, color: GREEN }}>
        +<Counter fr={fr} at={9.87} to={217} dur={0.8} />M
      </div>
      <div style={{ position: 'absolute', left: 130, top: 600, fontSize: 70, fontWeight: 600, letterSpacing: -1, opacity: io(fr, f(10.9), f(11.2)) }}>new jobs created</div>
      <div style={{ position: 'absolute', left: 130, top: 720, fontSize: 30, color: '#666', opacity: io(fr, f(10.9), f(11.2)) }}>Source: WEF Future of Jobs Report 2027, Key findings</div>
    </Ground>
  ) },
  // 217 vs 128 bars
  { t0: 11.6, t1: 14.4, render: (fr, a) => {
    const bar = (label: string, v: number, at: number, col: string, y: number, sign: string) => {
      const p = io(fr, f(at), f(at + 0.7));
      return (
        <div style={{ position: 'absolute', left: 120, top: y, width: 1680 }}>
          <div style={{ fontSize: 40, fontWeight: 600, marginBottom: 14 }}>{label}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
            <div style={{ height: 120, width: (v / 217) * 1250 * p, background: col, borderRadius: 14 }} />
            <div style={{ fontSize: 96, fontWeight: 800, color: col, letterSpacing: -3, opacity: p }}>{sign}{v}M</div>
          </div>
        </div>
      );
    };
    return (
      <Ground fr={fr} a={a}>
        <Kicker text="Jobs outlook 2027 to 2032" fr={fr} a={a} color={INK} />
        {bar('Created', 217, 11.6, GREEN, 260, '+')}
        {bar('Gone', 128, 12.33, RED, 560, '−')}
      </Ground>
    );
  } },
  // 89 MILLION JOBS
  { t0: 14.4, t1: 16.6, render: (fr, a) => (
    <Ground fr={fr} a={a}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: 6, color: '#666', marginBottom: 10 }}>STILL A NET GAIN OF</div>
        <div style={{ fontSize: 330, fontWeight: 800, letterSpacing: -14, lineHeight: 0.9, color: INK, transform: `scale(${0.9 + 0.1 * io(fr, a, a + 14)})` }}>
          <Counter fr={fr} at={14.6} to={89} dur={0.7} />
        </div>
        <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: -3, color: RED, marginTop: 6, opacity: io(fr, a + 6, a + 16) }}>MILLION JOBS</div>
      </AbsoluteFill>
    </Ground>
  ) },
  // two lanes board
  { t0: 18.4, t1: 21.1, render: (fr, a) => {
    const lane = (n: string, title: string, sub: string, x: number, at: number, on: boolean, col: string) => {
      const p = io(fr, f(at), f(at) + 12);
      return (
        <div style={{
          position: 'absolute', left: x, top: 210, width: 780, height: 680, borderRadius: 28, background: '#fff',
          border: `3px solid ${on ? col : 'rgba(13,13,13,0.12)'}`, boxShadow: on ? '0 40px 90px rgba(13,13,13,0.14)' : 'none',
          padding: 56, opacity: (on ? 1 : 0.55) * p, transform: `translateY(${(1 - p) * 50}px)`,
        }}>
          <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: 6, color: col }}>{n}</div>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1, marginTop: 30 }}>{title}</div>
          <div style={{ fontSize: 40, fontWeight: 500, color: '#555', marginTop: 30 }}>{sub}</div>
          <div style={{ position: 'absolute', left: 56, right: 56, bottom: 56, height: 14, borderRadius: 7, background: `color-mix(in srgb, ${col} 18%, transparent)` }}>
            <div style={{ height: '100%', width: `${on ? 100 * io(fr, f(at) + 8, f(at) + 30) : 0}%`, background: col, borderRadius: 7 }} />
          </div>
        </div>
      );
    };
    return (
      <Ground fr={fr} a={a}>
        <Kicker text="Two lanes" fr={fr} a={a} color={INK} top={100} />
        {lane('LANE 1', 'Tech + office', 'Work with AI, not against it', 140, 18.4, true, RED)}
        {lane('LANE 2', 'Physical + human', 'Hands, sites, care, food', 1000, 18.7, false, GREEN)}
      </Ground>
    );
  } },
  // AI literacy card
  { t0: 23.4, t1: 25.93, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Core skills in 2027" fr={fr} a={a} />
      <div style={{ position: 'absolute', left: 120, top: 200, width: 920 }}>
        <div style={{ fontSize: 110, fontWeight: 800, letterSpacing: -4, lineHeight: 1 }}>AI literacy</div>
        <div style={{ fontSize: 110, fontWeight: 300, letterSpacing: -4, lineHeight: 1.05, color: RED, opacity: io(fr, f(23.85), f(24.1)) }}>≠ learning to code</div>
        <div style={{ display: 'flex', gap: 30, marginTop: 70, opacity: io(fr, a + 10, a + 22) }}>
          <div style={{ background: INK, color: '#fff', borderRadius: 18, padding: '22px 30px', fontSize: 44, fontWeight: 800 }}>#1 core skill</div>
          <div style={{ background: '#fff', border: `3px solid ${INK}`, borderRadius: 18, padding: '19px 30px', fontSize: 44, fontWeight: 700 }}>82% of employers</div>
        </div>
      </div>
      <Printout src="fj162/page37-037.png" fr={fr} a={a} b={b} focus={[0.5, 0.2, 0.95]} tilt={2} box={{ x: 1150, y: 140, w: 650, h: 820 }}
        marks={[{ y0: 0.104, y1: 0.117, at: 23.7, color: RED }]} />
    </Ground>
  ) },
  // COMPETES WITH AI column
  { t0: 25.93, t1: 29.2, render: (fr, a) => (
    <Ground fr={fr} a={a}>
      <div style={{ position: 'absolute', left: 420, top: 120, width: 1080 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 20, padding: '22px 36px', fontSize: 50, fontWeight: 800, letterSpacing: 4, opacity: io(fr, a, a + 10) }}>COMPETES WITH AI</div>
        <div style={{ marginTop: 34 }}>
          <Row fr={fr} at={25.93} idx={0} label="Web developers" value="−22%" color={RED} icon="↓" />
          <Row fr={fr} at={27.2} idx={1} label="Data entry clerks" value="−26%" color={RED} icon="↓" />
          <Row fr={fr} at={27.9} idx={2} label="Software testers" value="−16%" color={RED} icon="↓" />
        </div>
        <div style={{ fontSize: 28, color: '#666', marginTop: 30, opacity: io(fr, a + 20, a + 30) }}>Net change to 2032, as a share of today's workforce</div>
      </div>
    </Ground>
  ) },
  // proof: figure 2.1 declining list
  { t0: 29.2, t1: 31.6, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="The report's own list · fastest declining" fr={fr} a={a} top={60} />
      <Printout src="fj162/page23-023.png" fr={fr} a={a} b={b} focus={[0.42, 0.565, 0.78]} tilt={-1} box={{ x: 200, y: 140, w: 1520, h: 880 }}
        marks={[
          { y0: 0.513, y1: 0.524, at: 29.33, label: 'Data entry −26%', x1: 0.79 },
          { y0: 0.541, y1: 0.552, at: 29.7, label: 'Web developers −22%', x1: 0.79 },
          { y0: 0.609, y1: 0.620, at: 30.1, label: 'Software testers −16%', x1: 0.79 },
        ]} />
    </Ground>
  ) },
  // WORKS WITH AI column
  { t0: 37.8, t1: 43.2, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <div style={{ position: 'absolute', left: 380, top: 110, width: 1160, transform: `scale(${interpolate(fr, [a, b], [1, 1.04])})` }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 20, padding: '22px 36px', fontSize: 50, fontWeight: 800, letterSpacing: 4, opacity: io(fr, a, a + 10) }}>WORKS WITH AI</div>
        <div style={{ marginTop: 34 }}>
          <Row fr={fr} at={37.85} idx={0} label="Tell it what to do" color={GREEN} icon="1" />
          <Row fr={fr} at={39.47} idx={1} label="Check what it gives back" color={GREEN} icon="2" />
          <Row fr={fr} at={41.53} idx={2} label="Know when it's wrong" color={GREEN} icon="3" />
        </div>
        <div style={{ display: 'flex', gap: 24, marginTop: 40, alignItems: 'center', opacity: io(fr, f(42.2), f(42.5)) }}>
          <div style={{ background: INK, color: '#fff', borderRadius: 16, padding: '16px 26px', fontSize: 38, fontWeight: 800 }}>AI literacy = #1 skill</div>
          <div style={{ fontSize: 38, fontWeight: 600, color: '#444' }}>82% of employers</div>
        </div>
      </div>
    </Ground>
  ) },
  // proof: largest growing jobs
  { t0: 46.3, t1: 47.8, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Largest growing jobs · 2027 to 2032" fr={fr} a={a} color={GREEN} top={60} />
      <Printout src="fj162/page26-026.png" fr={fr} a={a} b={b} focus={[0.5, 0.17, 0.95]} tilt={-1} box={{ x: 200, y: 140, w: 1520, h: 880 }}
        marks={[{ y0: 0.117, y1: 0.19, at: 46.5, color: GREEN, label: 'Farms · building · nursing · food', x1: 0.96 }]} />
    </Ground>
  ) },
  { t0: 47.8, t1: 48.66, render: (fr, a, b) => <Ground fr={fr} a={a}><Photo src="fj162/farm.jpg" label="Farms" fr={fr} a={a} b={b} credit="Wikimedia Commons" /></Ground> },
  { t0: 48.66, t1: 49.68, render: (fr, a, b) => <Ground fr={fr} a={a}><Photo src="fj162/construction2.jpg" label="Building sites" fr={fr} a={a} b={b} credit="Wikimedia Commons" /></Ground> },
  { t0: 49.68, t1: 50.54, render: (fr, a, b) => <Ground fr={fr} a={a}><Photo src="fj162/nurse3.jpg" label="Nursing" fr={fr} a={a} b={b} credit="Wikimedia Commons" /></Ground> },
  { t0: 50.54, t1: 51.43, render: (fr, a, b) => <Ground fr={fr} a={a}><Photo src="fj162/restaurant2.jpg" label="Restaurants" fr={fr} a={a} b={b} credit="Wikimedia Commons" /></Ground> },
  // 44%
  { t0: 53.0, t1: 57.6, render: (fr, a, b) => {
    const slide = io(fr, f(55.4), f(55.9));
    return (
      <Ground fr={fr} a={a}>
        <Kicker text="The part nobody talks about" fr={fr} a={a} />
        <div style={{ position: 'absolute', left: 120, top: 210, width: 1000 - 0 * slide }}>
          <div style={{ fontSize: 320, fontWeight: 800, letterSpacing: -14, lineHeight: 0.95, color: RED }}>
            <Counter fr={fr} at={54.0} to={44} dur={0.7} suffix="%" />
          </div>
          <div style={{ fontSize: 64, fontWeight: 600, letterSpacing: -1, lineHeight: 1.12, marginTop: 20, opacity: io(fr, f(54.7), f(55.0)) }}>
            of the jobs closest to a shrinking job are <span style={{ color: RED }}>shrinking too.</span>
          </div>
        </div>
        <div style={{ opacity: slide }}>
          <Printout src="fj162/page70-070.png" fr={fr} a={f(55.4)} b={b} focus={[0.5, 0.25, 0.95]} tilt={2.5} box={{ x: 1180, y: 150, w: 620, h: 800 }} />
        </div>
      </Ground>
    );
  } },
  // COMMENT LANES
  { t0: 62.4, t1: 66.4, render: (fr, a) => (
    <Ground fr={fr} a={a}>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: 56, fontWeight: 600, color: '#444', opacity: io(fr, a, a + 10) }}>Comment</div>
        <div style={{
          marginTop: 18, background: RED, color: '#fff', borderRadius: 30, padding: '24px 80px', fontSize: 220, fontWeight: 800, letterSpacing: 4,
          transform: `scale(${0.85 + 0.15 * io(fr, a + 3, a + 16)})`, opacity: io(fr, a + 3, a + 12),
        }}>LANES</div>
        <div style={{ fontSize: 46, fontWeight: 600, marginTop: 44, opacity: io(fr, a + 12, a + 24) }}>
          and I'll send you the report + the two-lanes sheet
        </div>
      </AbsoluteFill>
    </Ground>
  ) },
];
export const BROLL_SPANS = BROLL.map((b) => [b.t0, b.t1]);

// talk segments that get a punch-in, for a framing change between B-roll cards
const PUNCH: [number, number][] = [[5.9, 7.63], [21.1, 23.4], [33.1, 34.97], [43.2, 46.3], [57.6, 60.97]];

export const JOBS162_V3_FRAMES = JOBS162_FRAMES + V3.D;
const LINES_V3 = CAPS_V3_NEW as Line[];
// v3: a V2 line that straddles the insert point (Lane 2, first word on frame 1297) starts
// after the inserted section instead of flashing one frame before it.
const T5S = V3.T5 / FPS;
const LINES_V2_IN_V3 = LINES.map((c) => (c.t1 > T5S && c.t0 < T5S ? {
  ...c, t0: T5S, blocks: c.blocks.map((b) => ({ ...b, small: b.small.map((w) => ({ ...w, at: Math.max(w.at, T5S) })), big: b.big.map((w) => ({ ...w, at: Math.max(w.at, T5S) })) })),
} : c));

// v3: the inserted section (5a/5b/5c) plays from plate frame V3.T5 for V3.D frames;
// everything after it is the V2 film shifted by exactly V3.D frames.
export const Jobs162: React.FC<{ v3?: boolean }> = ({ v3 = false }) => {
  useFonts();
  const raw = useCurrentFrame();
  const inNew = v3 && raw >= V3.T5 && raw < V3.T5 + V3.D;
  const fr = v3 && raw >= V3.T5 + V3.D ? raw - V3.D : raw;
  const t = fr / FPS;
  const punched = (inNew ? PUNCH_V3 : PUNCH).some(([a, b]) => t >= a && t < b);
  const active = (inNew ? BROLL_V3 : BROLL).find((b) => t >= b.t0 && t < b.t1);
  const lines = inNew ? LINES_V3 : v3 ? LINES_V2_IN_V3 : LINES;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ transform: punched ? 'scale(1.14)' : 'none', transformOrigin: '960px 330px' }}>
        <OffthreadVideo src={staticFile(v3 ? 'fj162/plate_v3.mp4' : 'fj162/plate.mp4')} muted />
      </AbsoluteFill>
      {!active && lines.filter((c) => t >= c.t0 && t < c.t1).map((c, i) => <Caption key={i} c={c} fr={fr} />)}
      {active && active.render(fr, f(active.t0), f(active.t1))}
    </AbsoluteFill>
  );
};
