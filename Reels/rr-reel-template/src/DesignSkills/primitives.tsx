import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS } from './theme';

/** Eased 0→1 ramp. `delay` and `dur` are in seconds, relative to the caller's frame. */
export const ramp = (
  frame: number,
  delay: number,
  dur: number,
  easing = EASE.out
): number =>
  interpolate(frame, [delay * FPS, (delay + dur) * FPS], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Ramps up, holds, then ramps back down — for things that appear and leave. */
export const pulse = (
  frame: number,
  inAt: number,
  outAt: number,
  dur = 0.3
): number =>
  Math.min(ramp(frame, inAt, dur), 1 - ramp(frame, outAt, dur));

export const useLocalFrame = (): number => useCurrentFrame();

type EnterProps = {
  frame: number;
  delay?: number;
  dur?: number;
  y?: number;
  scaleFrom?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
};

/** The house entrance: rise + settle + fade. Used for nearly every element. */
export const Enter: React.FC<EnterProps> = ({
  frame,
  delay = 0,
  dur = 0.55,
  y = 34,
  scaleFrom = 0.94,
  children,
  style,
}) => {
  const t = ramp(frame, delay, dur);
  return (
    <div
      style={{
        opacity: t,
        transform: `translateY(${(1 - t) * y}px) scale(${scaleFrom + (1 - scaleFrom) * t})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

type CardProps = {
  children?: React.ReactNode;
  style?: React.CSSProperties;
  glow?: number;
  accent?: string;
  pad?: number;
};

export const Card: React.FC<CardProps> = ({
  children,
  style,
  glow = 0,
  accent = C.border,
  pad = 0,
}) => (
  <div
    style={{
      background: C.card,
      border: `1.5px solid ${accent}`,
      borderRadius: 22,
      padding: pad,
      boxShadow: glow
        ? `0 0 ${40 * glow}px color-mix(in srgb, ${C.red} ${28 * glow}%, transparent), ${C.shadowPanel}`
        : C.shadowPanel,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Screenshot-style frame: rounded, hairline edge, lifted off the black. */
export const Plate: React.FC<{
  src: string;
  style?: React.CSSProperties;
  radius?: number;
}> = ({ src, style, radius = 18 }) => (
  <div
    style={{
      borderRadius: radius,
      overflow: 'hidden',
      border: `1px solid ${C.borderHi}`,
      boxShadow: `${C.shadowPlate}, 0 0 0 1px ${C.plateEdge}`,
      ...style,
    }}
  >
    <img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
  </div>
);

export const Label: React.FC<{
  children: React.ReactNode;
  size?: number;
  weight?: number;
  color?: string;
  spacing?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 26, weight = 500, color = C.muted, spacing = 0.06, style }) => (
  <div
    style={{
      fontFamily: FONT.black,
      fontSize: size,
      fontWeight: weight,
      color,
      letterSpacing: `${spacing}em`,
      textTransform: 'uppercase',
      ...style,
    }}
  >
    {children}
  </div>
);

/** SVG line that draws itself in. Used for every connector in the deck. */
export const Connector: React.FC<{
  d: string;
  progress: number;
  color?: string;
  width?: number;
  length?: number;
}> = ({ d, progress, color = C.borderHi, width = 2, length = 800 }) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeDasharray={length}
    strokeDashoffset={length * (1 - progress)}
    strokeLinecap="round"
  />
);

export const Gear: React.FC<{ size?: number; color?: string }> = ({
  size = 26,
  color = C.ink,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M19.4 13a7.8 7.8 0 000-2l2-1.6a.5.5 0 00.1-.6l-1.9-3.2a.5.5 0 00-.6-.2l-2.4 1a7.6 7.6 0 00-1.7-1L14.5 2.6a.5.5 0 00-.5-.4h-3.8a.5.5 0 00-.5.4L9.3 5.4a7.6 7.6 0 00-1.7 1l-2.4-1a.5.5 0 00-.6.2L2.7 8.8a.5.5 0 00.1.6L4.8 11a7.8 7.8 0 000 2l-2 1.6a.5.5 0 00-.1.6l1.9 3.2a.5.5 0 00.6.2l2.4-1a7.6 7.6 0 001.7 1l.4 2.8a.5.5 0 00.5.4h3.8a.5.5 0 00.5-.4l.4-2.8a7.6 7.6 0 001.7-1l2.4 1a.5.5 0 00.6-.2l1.9-3.2a.5.5 0 00-.1-.6zM12 15.5A3.5 3.5 0 1115.5 12 3.5 3.5 0 0112 15.5z" />
  </svg>
);
