// Lumos motion kit: stage, frame sequences, callouts, kinetic type, layer wipe, safe-zone guides.
import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, LAYERS, SAFE, T } from './brand';

export type Anchors = { width: number; height: number; fps: number; frames: Record<string, [number, number, number]>[] };

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const pad = (n: number) => String(n).padStart(4, '0');

/** Brand studio stage: ink ground, indigo bloom behind the product, printed-layer lines, floor shadow. */
export const Stage: React.FC<{ floorY?: number; bloomY?: number; glow?: number; floorW?: number }> = ({ floorY = 1196, bloomY = 900, glow = 1, floorW = 660 }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 70% 42% at 50% ${(bloomY / 1920) * 100}%, rgba(84,104,255,${0.42 * glow}) 0%, rgba(52,67,201,${0.22 * glow}) 38%, rgba(11,13,23,0) 72%)`,
      }}
    />
    <AbsoluteFill
      style={{
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(199,206,255,0.07) 0px, rgba(199,206,255,0.07) 2px, transparent 2px, transparent 14px)',
        maskImage: `radial-gradient(ellipse 60% 34% at 50% ${(bloomY / 1920) * 100}%, black 0%, transparent 75%)`,
        WebkitMaskImage: `radial-gradient(ellipse 60% 34% at 50% ${(bloomY / 1920) * 100}%, black 0%, transparent 75%)`,
      }}
    />
    <div
      style={{
        position: 'absolute', left: 540 - floorW / 2, top: floorY - floorW * 0.06, width: floorW, height: floorW * 0.12, borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 45%, rgba(0,0,0,0) 72%)',
        filter: 'blur(6px)',
      }}
    />
  </AbsoluteFill>
);

/** Blender PNG sequence; frame 0 of the sequence = f_0001.png. */
export const Frames: React.FC<{ shot: string; count: number; hold?: number; style?: React.CSSProperties }> = ({ shot, count, hold, style }) => {
  const f = useCurrentFrame();
  const i = Math.min(count, hold ?? Math.max(1, f + 1));
  return <Img src={staticFile(`frames/${shot}/f_${pad(i)}.png`)} style={{ position: 'absolute', inset: 0, width: 1080, height: 1920, ...style }} />;
};

/** Lines that rise out of a mask, staggered. */
export const Kinetic: React.FC<{
  lines: string[]; at: number; y: number; size?: number; color?: string; stagger?: number; out?: number;
  font?: React.CSSProperties; align?: 'left' | 'center'; x?: number; lineGap?: number;
}> = ({ lines, at, y, size = 88, color = C.white, stagger = 6, out, font = T.display, align = 'center', x = 80, lineGap = 1.04 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const exit = out === undefined ? 0 : interpolate(f, [out, out + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', top: y, left: align === 'center' ? 80 : x, width: align === 'center' ? 920 : 1000 - x, textAlign: align }}>
      {lines.map((l, i) => {
        const p = spring({ frame: f - at - i * stagger, fps, config: { damping: 200, stiffness: 140, mass: 0.7 } });
        return (
          <div key={i} style={{ overflow: 'hidden', lineHeight: lineGap, paddingBottom: size * 0.08 }}>
            <div
              style={{
                ...font, fontSize: size, color,
                transform: `translateY(${(1 - p) * 105 + exit * -105}%)`,
                opacity: 1 - exit,
              }}
            >
              {l}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Kicker: React.FC<{ text: string; at: number; y: number; out?: number; color?: string; x?: number; align?: 'left' | 'center' }> = ({ text, at, y, out, color = C.lavender, x = 80, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 10], [0, 1], clamp) * (out === undefined ? 1 : interpolate(f, [out, out + 8], [1, 0], clamp));
  const w = interpolate(f, [at, at + 16], [0, 56], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: 'absolute', top: y, left: align === 'center' ? 80 : x, width: align === 'center' ? 920 : 'auto', display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap: 16, opacity: o }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: w, overflow: 'hidden' }}>
        {LAYERS.slice(0, 4).map((c) => <div key={c} style={{ height: 3, background: c, width: 56 }} />)}
      </div>
      <div style={{ ...T.kicker, fontSize: 24, color }}>{text}</div>
    </div>
  );
};

/** B-smart style callout: dot on the model, dotted leader, two lines of copy. Pinned to a Blender anchor track. */
export const Callout: React.FC<{
  anchors: Anchors; name: string; from: number; to: number; side: 'left' | 'right';
  title: string; sub: string; index?: string; labelY?: number; dy?: number; offset?: [number, number]; scale?: number;
  x?: number; w?: number; compact?: boolean;
}> = ({ anchors, name, from, to, side, title, sub, index, labelY, dy = -150, offset = [0, 0], scale = 1, x, w, compact = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < from - 1 || f > to + 12) return null;
  const at = (k: number) => {
    const row = anchors.frames[Math.max(0, Math.min(anchors.frames.length - 1, k))][name];
    return [540 + (row[0] - 540) * scale + offset[0], 960 + (row[1] - 960) * scale + offset[1]];
  };
  const [ax, ay] = at(f);
  const [, ay0] = at(from);
  const ly = Math.max(SAFE.y0 + 40, Math.min(SAFE.y1 - 140, labelY ?? ay0 + dy));
  // right of x 887 is the like/comment rail below y 860
  const lx = x ?? (side === 'left' ? 96 : 597);
  const W = w ?? (side === 'left' ? 380 : ly + 140 < SAFE.railY ? 1000 - lx : SAFE.railX - lx);
  const ex = side === 'left' ? lx + W + 18 : lx - 18;
  const ey = ly + 22;
  const dotP = spring({ frame: f - from, fps, config: { damping: 14, stiffness: 180, mass: 0.6 } });
  const lead = interpolate(f, [from + 4, from + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const exit = interpolate(f, [to, to + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const px = ax + (ex - ax) * lead;
  const py = ay + (ey - ay) * lead;
  const line = (i: number) => {
    const p = spring({ frame: f - from - 10 - i * 4, fps, config: { damping: 200, stiffness: 160 } });
    return { transform: `translateY(${(1 - p) * 100 + exit * 30}%)`, opacity: Math.min(1, p * 1.4) * (1 - exit) };
  };
  return (
    <AbsoluteFill style={{ opacity: 1 - exit * 0.2 }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <line x1={ax} y1={ay} x2={px} y2={py} stroke={C.lavender} strokeWidth={3.5} strokeLinecap="round" strokeDasharray="0 10" opacity={(1 - exit) * 0.95} />
        <circle cx={ax} cy={ay} r={17 * dotP * (1 - exit)} fill="none" stroke={C.periwinkle} strokeWidth={2.5} opacity={0.9} />
        <circle cx={ax} cy={ay} r={7 * dotP * (1 - exit)} fill={C.mist} />
        <circle cx={ax} cy={ay} r={26 * dotP * (1 - exit)} fill={C.indigo} opacity={0.18} />
      </svg>
      <div style={{ position: 'absolute', left: lx, top: ly, width: W, textAlign: side === 'left' ? 'right' : 'left' }}>
        {index && (
          <div style={{ overflow: 'hidden' }}>
            <div style={{ ...T.kicker, fontSize: 20, color: C.periwinkle, ...line(0) }}>{index}</div>
          </div>
        )}
        <div style={{ overflow: 'hidden', paddingBottom: 4 }}>
          <div style={{ ...T.title, fontSize: compact ? 32 : 38, color: C.white, lineHeight: 1.1, ...line(1) }}>{title}</div>
        </div>
        <div style={{ overflow: 'hidden' }}>
          <div style={{ ...T.body, fontSize: compact ? 23 : 27, color: C.lavender, lineHeight: 1.25, ...line(2) }}>{sub}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Brand transition: the six layers of the logo's "o" sweep across; full cover at `at`. */
export const LayerWipe: React.FC<{ at: number; dir?: 1 | -1 }> = ({ at, dir = 1 }) => {
  const f = useCurrentFrame();
  if (f < at - 12 || f > at + 14) return null;
  const h = 1920 / LAYERS.length;
  return (
    <AbsoluteFill>
      {LAYERS.map((c, i) => {
        const d = i * 1.2;
        const inP = interpolate(f, [at - 11 + d, at - 1 + d * 0.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const outP = interpolate(f, [at + 1 + d * 0.5, at + 11 + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const x = (-1 + inP + outP) * 1080 * dir;
        return <div key={c} style={{ position: 'absolute', left: 0, top: i * h - 1, width: 1080, height: h + 2, background: c, transform: `translateX(${x}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Top/bottom scrims for type over photographic frames. */
export const Scrim: React.FC<{ top?: number; bottom?: number }> = ({ top = 0.7, bottom = 0.5 }) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(11,13,23,${top}) 0%, rgba(11,13,23,0) 32%, rgba(11,13,23,0) 70%, rgba(11,13,23,${bottom}) 100%)`,
    }}
  />
);

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.08, pointerEvents: 'none' }}>
      <svg width={1080} height={1920}>
        <filter id="g">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} />
        </filter>
        <rect width={1080} height={1920} filter="url(#g)" />
      </svg>
    </AbsoluteFill>
  );
};

export const SafeGuides: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: SAFE.y0, background: 'rgba(255,0,80,0.25)' }} />
    <div style={{ position: 'absolute', left: 0, top: SAFE.y1, width: 1080, height: 1920 - SAFE.y1, background: 'rgba(255,0,80,0.25)' }} />
    <div style={{ position: 'absolute', left: SAFE.railX, top: SAFE.railY, width: 1080 - SAFE.railX, height: SAFE.y1 - SAFE.railY, background: 'rgba(255,0,80,0.25)' }} />
    <div style={{ position: 'absolute', left: 0, top: SAFE.y0, width: SAFE.x0, height: SAFE.y1 - SAFE.y0, background: 'rgba(255,0,80,0.18)' }} />
    <div style={{ position: 'absolute', left: SAFE.x1, top: SAFE.y0, width: 1080 - SAFE.x1, height: SAFE.railY - SAFE.y0, background: 'rgba(255,0,80,0.18)' }} />
  </AbsoluteFill>
);
