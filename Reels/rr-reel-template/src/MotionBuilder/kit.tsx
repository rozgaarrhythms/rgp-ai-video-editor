// Motion Builder kit: palette, geometry, easing and the small shared pieces every demo uses.
import React from 'react';
import { BRAND } from '../brand';

export const FONT = BRAND.fonts.house;
export const C = {
  bg: '#0B0B0C', panel: '#141416', surf: '#1E1E22', surf2: '#2A2A30', line: '#2C2C33',
  ink: '#FFFFFF', mid: '#A1A1AA', dim: '#5E5E68', red: '#E5303B', green: '#34C77B',
};

/** Instagram safe zone (hard rule). checkLayout() throws before frame 0 if a box leaves it. */
export const SAFE = { x0: 80, x1: 1000, y0: 250, y1: 1500, notchX: 887, notchY: 860 };
export type Rect = { x: number; y: number; w: number; h: number };
export const checkLayout = (boxes: Record<string, Rect>) => {
  for (const [k, r] of Object.entries(boxes)) {
    const bad = r.x < SAFE.x0 || r.y < SAFE.y0 || r.x + r.w > SAFE.x1 || r.y + r.h > SAFE.y1 ||
      (r.y + r.h > SAFE.notchY && r.x + r.w > SAFE.notchX);
    if (bad) throw new Error(`MotionBuilder: "${k}" leaves the IG safe zone: ${JSON.stringify(r)}`);
  }
};

/** No two boxes may intersect. Throws before frame 0, like checkLayout. */
export const checkOverlap = (boxes: Record<string, Rect>) => {
  const e = Object.entries(boxes);
  for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) {
    const [a, A] = e[i], [b, B] = e[j];
    if (A.x < B.x + B.w && B.x < A.x + A.w && A.y < B.y + B.h && B.y < A.y + A.h) {
      throw new Error(`MotionBuilder: "${a}" overlaps "${b}": ${JSON.stringify(A)} ${JSON.stringify(B)}`);
    }
  }
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const eOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const eIn = (x: number) => Math.pow(clamp01(x), 3);
export const eInOut = (x: number) => { const v = clamp01(x); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
/** Damped spring from 0 to 1 starting at t = 0. f in Hz, z damping ratio. */
export const spring = (t: number, f = 2.4, z = 0.42) => {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/**
 * Demos are authored for a 1.2 s beat: the action resolves by about T 0.95. A faster read plays them faster,
 * a slower one slower, within limits, so swapping the VO never needs a demo edit.
 */
export const demoClock = (t: number, dur: number) => t * Math.max(0.7, Math.min(1.35, 1.2 / Math.max(0.3, dur)));

export const Abs: React.FC<{ x?: number; y?: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> =
  ({ x = 0, y = 0, w, h, style, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>
  );

export const Txt: React.FC<{ x?: number; y: number; w?: number; size?: number; weight?: number; color?: string; align?: 'left' | 'center' | 'right'; style?: React.CSSProperties; children: React.ReactNode }> =
  ({ x = 0, y, w = 395, size = 22, weight = 600, color = C.ink, align = 'center', style, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, fontFamily: FONT, fontSize: size, fontWeight: weight, color, lineHeight: 1.15, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', ...style }}>{children}</div>
  );

/** macOS-style arrow. `press` 0..1 dips it; a ripple grows from the tip while pressing. */
export const Cursor: React.FC<{ x: number; y: number; press?: number; o?: number }> = ({ x, y, press = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: o, zIndex: 50 }}>
    {press > 0 && press < 1 ? (
      <div style={{ position: 'absolute', left: -26 * (0.4 + press), top: -26 * (0.4 + press), width: 52 * (0.4 + press), height: 52 * (0.4 + press), borderRadius: '50%', background: `rgba(255,255,255,${0.35 * (1 - press)})` }} />
    ) : null}
    <svg width={30} height={40} viewBox="0 0 22 32" style={{ position: 'absolute', left: -2, top: -2, transform: `scale(${1 - 0.15 * Math.sin(Math.PI * clamp01(press))})`, transformOrigin: '2px 2px', filter: 'drop-shadow(0 3px 5px rgba(0,0,0,0.5))' }}>
      <path d="M1.5 1.5 L1.5 25 L7.5 19.5 L11.8 29.5 L16 27.7 L11.8 18 L19.5 18 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  </div>
);

/** Cursor tap helper: 0 before, ramps to 1 across a 0.16 s press. */
export const tap = (T: number, at: number) => seg(T, at, at + 0.16);

export const Icon: React.FC<{ x: number; y: number; s?: number; c: string; g?: string; r?: number; style?: React.CSSProperties }> =
  ({ x, y, s = 40, c, g, r = 11, style }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: r, background: c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: s * 0.46, ...style }}>{g}</div>
  );

export const GRADS = [
  'linear-gradient(135deg,#FF8A5B,#E5303B)', 'linear-gradient(135deg,#5BC0FF,#2E5BFF)', 'linear-gradient(135deg,#6EE7B7,#0E9F6E)',
  'linear-gradient(135deg,#FBD38D,#F97316)', 'linear-gradient(135deg,#C4B5FD,#7C3AED)', 'linear-gradient(135deg,#F9A8D4,#DB2777)',
];
export const APP = ['#E5303B', '#7C5CFF', '#22B573', '#F5A623', '#3D8BFD', '#EC4899', '#14B8A6', '#F97316', '#8B5CF6', '#0EA5E9', '#84CC16', '#EAB308'];
