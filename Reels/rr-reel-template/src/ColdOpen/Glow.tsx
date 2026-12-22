import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FPS, H, TL, W, EASE, ramp } from './theme';

/**
 * The stage: RR red as light, not as paint. Four slow blobs orbit the frame;
 * at every section change a fifth sweeps in from the edge named in
 * timeline.sweeps (up/down/left/right) and settles. Energy follows the music:
 * embers under the first line, full on the drop, a pulse on every beat of
 * the drive, dead at the shutdown, a quieter breathing bed under the talk.
 */
type Sweep = { t: number; dir: 'up' | 'down' | 'left' | 'right'; amt?: number };

const energyAt = (s: number): number => {
  const k = TL.energy as [number, number][];
  if (s <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (s < k[i][0]) {
      const [t0, v0] = k[i - 1];
      const [t1, v1] = k[i];
      return v0 + (v1 - v0) * EASE.inOut((s - t0) / (t1 - t0));
    }
  }
  return k[k.length - 1][1];
};

const beatKick = (s: number): number => {
  const { beatStart, beatEnd, beat } = TL.grid;
  if (s < beatStart || s > beatEnd) return 0;
  const since = (s - beatStart) % beat;
  return Math.exp(-since * 9);
};

const blob = (x: number, y: number, r: number, color: string, a: number): React.CSSProperties => ({
  position: 'absolute',
  left: x - r,
  top: y - r,
  width: r * 2,
  height: r * 2,
  borderRadius: '50%',
  background: `radial-gradient(circle at 50% 50%, ${color} 0%, transparent 68%)`,
  opacity: a,
  mixBlendMode: 'screen',
});

const FROM: Record<Sweep['dir'], [number, number]> = {
  up: [W * 0.5, H * 1.5],
  down: [W * 0.5, -H * 0.5],
  left: [W * 1.45, H * 0.5],
  right: [-W * 0.45, H * 0.5],
};

export const Glow: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const e = energyAt(s);
  const kick = beatKick(s) * 0.22;
  const g = Math.max(0, e + kick);

  const o = (sp: number, ph: number, amp: number) => Math.sin(s * sp + ph) * amp;

  const sweeps = (TL.sweeps as Sweep[])
    .map((sw) => {
      const k = ramp(s, sw.t, 1.4, EASE.out);
      const life = 1 - ramp(s, sw.t + 1.0, 2.2, EASE.inOut);
      if (s < sw.t || life <= 0) return null;
      const [fx, fy] = FROM[sw.dir];
      const tx = sw.dir === 'left' ? W * 0.72 : sw.dir === 'right' ? W * 0.28 : W * 0.5;
      const ty = sw.dir === 'up' ? H * 0.7 : sw.dir === 'down' ? H * 0.3 : H * 0.5;
      return { x: fx + (tx - fx) * k, y: fy + (ty - fy) * k, a: (sw.amt ?? 1) * life * Math.min(1, k * 2) };
    })
    .filter(Boolean) as { x: number; y: number; a: number }[];

  return (
    <AbsoluteFill style={{ background: C.ground, overflow: 'hidden' }}>
      <div style={blob(W * 0.18 + o(0.23, 0, 160), H * 0.85 + o(0.31, 1, 90), 900, C.crimson, 0.85 * g)} />
      <div style={blob(W * 0.82 + o(0.19, 2, 180), H * 0.2 + o(0.27, 0.5, 110), 820, C.red, 0.62 * g)} />
      <div style={blob(W * 0.55 + o(0.16, 4, 260), H * 1.05 + o(0.21, 3, 60), 1100, C.wine, 1.0 * Math.min(1, g * 1.4))} />
      <div style={blob(W * 0.35 + o(0.29, 5, 220), H * 0.1 + o(0.17, 2, 80), 620, C.ember, 0.28 * g)} />
      {sweeps.map((sw, i) => (
        <div key={i} style={blob(sw.x, sw.y, 980, C.red, 0.75 * sw.a * Math.max(0.35, g))} />
      ))}
      {/* vignette holds the edges dark so type always has a floor */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 40%, rgba(0,0,0,0.72) 100%)' }} />
      <Grain f={f} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ f: number; op?: number }> = ({ f, op = 0.075 }) => (
  <AbsoluteFill style={{ opacity: op, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <svg width={W} height={H}>
      <filter id={`gr${f % 6}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={f % 6} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={W} height={H} filter={`url(#gr${f % 6})`} />
    </svg>
  </AbsoluteFill>
);
