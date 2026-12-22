// Collage kit: the cut-out collage style as components. Every export is a move from
// Knowledge/motion-lexicon.md and carries its ID. Built on 075 One Insult.
//
// Rule of the style: poses update at 15 fps (ML-HMF-01). Components read time through
// useStep(), never useCurrentFrame() directly, so the whole film steps together.
import React from 'react';
import { AbsoluteFill, Img, interpolate, random, useCurrentFrame, Easing } from 'remotion';
import { BRAND } from '../brand';

export const FPS = 30;
export const HOLD = 2; // 30 fps render, 15 fps poses
export const s = (sec: number) => Math.round(sec * FPS);
export const FONT = BRAND.fonts.house;

export const INK = '#141210';
export const CREAM = '#F5F0E8';
export const MARKER = '#FFD54A';
export const PEN_YELLOW = '#F2C400';
export const RED = '#C8161D';

/** ML-HMF-01 stepped frame: the frame number snapped to the held pose. */
export const useStep = () => {
  const f = useCurrentFrame();
  return f - (f % HOLD);
};

export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ramp = (f: number, a: number, b: number, from = 0, to = 1, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

/** Overshoot pop: 0 -> 1.12 -> 1 over n frames (TK-04 / TYP-04). */
export const pop = (f: number, at: number, n = 4) =>
  f < at ? 0 : interpolate(f, [at, at + n * 0.6, at + n], [0.55, 1.12, 1], clamp);

/** ML-HMF-03 boil: tiny seeded jitter per held frame. */
export const boil = (f: number, seed: string, px = 1.2) => ({
  x: (random(`${seed}x${f}`) - 0.5) * 2 * px,
  y: (random(`${seed}y${f}`) - 0.5) * 2 * px,
});

/** FX-FAT-01 grain + FX-FAT-05 vignette + ML-HMF-02 drift. Wrap the whole film. */
export const Film: React.FC<{ children: React.ReactNode; grain?: number; vignette?: number }> = ({
  children,
  grain = 0.16,
  vignette = 0.62,
}) => {
  const f = useStep();
  const seed = Math.floor(random(`g${f}`) * 1000);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {children}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 75% 62% at 50% 48%, transparent 45%, rgba(0,0,0,${vignette}) 100%)`,
          pointerEvents: 'none',
        }}
      />
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: grain, mixBlendMode: 'overlay' }}>
        <filter id={`gr${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#gr${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** ML-HMF-02 constant drift: the camera never holds still. */
export const Drift: React.FC<{
  children: React.ReactNode;
  dur: number;
  from?: number;
  to?: number;
  x?: [number, number];
  y?: [number, number];
  origin?: string;
}> = ({ children, dur, from = 1, to = 1.06, x = [0, 0], y = [0, 0], origin = '50% 50%' }) => {
  const f = useStep();
  const k = interpolate(f, [0, dur], [0, 1], clamp);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${x[0] + (x[1] - x[0]) * k}px, ${y[0] + (y[1] - y[0]) * k}px) scale(${from + (to - from) * k})`,
        transformOrigin: origin,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** A photo filling the frame (backdrops). */
export const Plate: React.FC<{ src: string; filter?: string; pos?: string; style?: React.CSSProperties }> = ({
  src,
  filter,
  pos = 'center',
  style,
}) => (
  <Img src={src} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter, ...style }} />
);

/** ML-CUT-01 cut-out with ML-CUT-02 die-cut sticker edge. */
export const Cutout: React.FC<{
  src: string;
  x: number;
  y: number;
  w: number;
  rot?: number;
  edge?: number;
  edgeColor?: string;
  shadow?: boolean;
  filter?: string;
  origin?: string;
  style?: React.CSSProperties;
  seed?: string;
}> = ({ src, x, y, w, rot = 0, edge = 5, edgeColor = CREAM, shadow = true, filter = '', origin = '50% 50%', style, seed }) => {
  const f = useStep();
  const b = seed ? boil(f, seed) : { x: 0, y: 0 };
  const e = edge
    ? [`${edge}px 0`, `-${edge}px 0`, `0 ${edge}px`, `0 -${edge}px`].map((o) => `drop-shadow(${o} 0 ${edgeColor})`).join(' ')
    : '';
  const sh = shadow ? 'drop-shadow(0 14px 18px rgba(0,0,0,0.45))' : '';
  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        left: x + b.x,
        top: y + b.y,
        width: w,
        transform: `rotate(${rot}deg)`,
        transformOrigin: origin,
        filter: `${filter} ${e} ${sh}`.trim(),
        ...style,
      }}
    />
  );
};

/** Rough closed loop around a box, for ML-ANN-01. Seeded so it never redraws differently. */
const loopPath = (w: number, h: number, seed: string) => {
  const pts: string[] = [];
  const n = 26;
  for (let i = 0; i <= n + 3; i++) {
    const a = (i / n) * Math.PI * 2 - 2.4;
    const j = 1 + (random(`${seed}${i}`) - 0.5) * 0.12 + i * 0.004;
    pts.push(`${(w / 2 + Math.cos(a) * (w / 2) * j).toFixed(1)},${(h / 2 + Math.sin(a) * (h / 2) * j).toFixed(1)}`);
  }
  return `M${pts[0]} ` + pts.slice(1).map((p) => `L${p}`).join(' ');
};

/** ML-ANN-01 scribble circle write-on. */
export const Scribble: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  at: number;
  dur?: number;
  color?: string;
  stroke?: number;
  seed?: string;
}> = ({ x, y, w, h, at, dur = 10, color = PEN_YELLOW, stroke = 9, seed = 'sc' }) => {
  const f = useStep();
  if (f < at) return null;
  const k = ramp(f, at, at + dur, 0, 1, Easing.inOut(Easing.quad));
  const len = 4000;
  return (
    <svg style={{ position: 'absolute', left: x - 20, top: y - 20, overflow: 'visible' }} width={w + 40} height={h + 40}>
      <path
        d={loopPath(w, h, seed)}
        transform="translate(20 20)"
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - k)}
        pathLength={len}
      />
    </svg>
  );
};

/** ML-ANN-02 hand-drawn underline that grows with its text. */
export const Underline: React.FC<{ x: number; y: number; w: number; k: number; color?: string; seed?: string }> = ({
  x,
  y,
  w,
  k,
  color = PEN_YELLOW,
  seed = 'ul',
}) => {
  const mid = (random(seed) - 0.5) * 10;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }} width={w} height={30}>
      <path
        d={`M0,14 Q${w * 0.45},${8 + mid} ${w},${12 - mid}`}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1000}
        strokeDasharray={1000}
        strokeDashoffset={1000 * (1 - k)}
      />
    </svg>
  );
};

/** FX-TK-02 typewriter: chars visible at a given rate from `at`. */
export const typed = (text: string, f: number, at: number, cps = 16) =>
  f < at ? '' : text.slice(0, Math.floor(((f - at) / FPS) * cps) + 1);

/** ML-TYP-01 words visible by their spoken frame. */
export const wordsBy = (words: [string, number][], f: number) =>
  words
    .filter(([, t]) => f >= t)
    .map(([w]) => w)
    .join(' ');

/** ML-ANN-04 paper label: a torn white strip. */
export const PaperLabel: React.FC<{
  text: string;
  x: number;
  y: number;
  size?: number;
  rot?: number;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ text, x, y, size = 46, rot = -3, scale = 1, style }) =>
  !text ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${scale})`,
        transformOrigin: '0% 50%',
        background: '#FBFAF6',
        color: INK,
        fontFamily: FONT,
        fontWeight: 600,
        fontSize: size,
        padding: `${size * 0.22}px ${size * 0.5}px`,
        clipPath: 'polygon(1% 6%, 24% 0%, 52% 5%, 78% 0%, 100% 4%, 99% 96%, 70% 100%, 41% 95%, 15% 100%, 0% 94%)',
        filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {text}
    </div>
  );

/** ML-ANN-03 highlighter label. */
export const Highlighter: React.FC<{ text: string; x: number; y: number; size?: number; rot?: number; scale?: number }> = ({
  text,
  x,
  y,
  size = 64,
  rot = -2,
  scale = 1,
}) =>
  !text ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `rotate(${rot}deg) scale(${scale})`,
        transformOrigin: '0% 50%',
        background: MARKER,
        color: INK,
        fontFamily: FONT,
        fontStyle: 'italic',
        fontWeight: 700,
        fontSize: size,
        padding: `${size * 0.05}px ${size * 0.35}px`,
        borderRadius: `${size * 0.14}px ${size * 0.3}px ${size * 0.12}px ${size * 0.26}px`,
        boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );

/** ML-ANN-05 comic speech bubble, tail pointing to (tx, ty) relative to its box. */
export const Bubble: React.FC<{ lines: string[]; x: number; y: number; w: number; scale: number; tail?: 'right' | 'left' }> = ({
  lines,
  x,
  y,
  w,
  scale,
  tail = 'right',
}) =>
  scale <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `scale(${scale})`, transformOrigin: tail === 'right' ? '90% 90%' : '10% 90%' }}>
      <svg width={w} height={w * 0.78} viewBox="0 0 100 78" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <path
          d={
            tail === 'right'
              ? 'M50,4 C82,4 98,18 98,34 C98,52 80,62 62,63 L80,77 L50,63 C20,63 2,52 2,34 C2,16 20,4 50,4 Z'
              : 'M50,4 C80,4 98,16 98,34 C98,52 80,63 50,63 L20,77 L38,63 C20,62 2,52 2,34 C2,18 18,4 50,4 Z'
          }
          fill="#FBFAF6"
          stroke={INK}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          position: 'relative',
          height: w * 0.63,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontStyle: 'italic',
          fontSize: w * 0.105,
          lineHeight: 1.02,
          color: INK,
          textAlign: 'center',
          textTransform: 'uppercase',
        }}
      >
        {lines.map((l) => (
          <div key={l}>{l}</div>
        ))}
      </div>
    </div>
  );

/** ML-ANN-06 manga anger mark (four bent strokes). */
export const Anger: React.FC<{ x: number; y: number; size: number; scale: number }> = ({ x, y, size, scale }) =>
  scale <= 0 ? null : (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      style={{ position: 'absolute', left: x, top: y, transform: `scale(${scale})`, filter: 'drop-shadow(0 0 0 #fff) drop-shadow(0 2px 3px rgba(0,0,0,.4))' }}
    >
      {[0, 90, 180, 270].map((r) => (
        <path key={r} d="M15,5 Q16,14 6,15" transform={`rotate(${r} 20 20)`} fill="none" stroke="#E0161E" strokeWidth={4.5} strokeLinecap="round" />
      ))}
    </svg>
  );

/** FX-CM-02 impact shake: decaying offset over n frames starting at `at`. */
export const shake = (f: number, at: number, n = 6, px = 16) => {
  if (f < at || f > at + n) return { x: 0, y: 0, r: 0 };
  const d = 1 - (f - at) / n;
  return { x: (random(`sx${f}`) - 0.5) * 2 * px * d, y: (random(`sy${f}`) - 0.5) * 2 * px * d, r: (random(`sr${f}`) - 0.5) * 2 * d };
};

/** FX-BF-12 blur pulse: px of blur, peaking at `at`. */
export const blurPulse = (f: number, at: number, n = 4, max = 14) =>
  f < at - n || f > at + n ? 0 : max * (1 - Math.abs(f - at) / n);
