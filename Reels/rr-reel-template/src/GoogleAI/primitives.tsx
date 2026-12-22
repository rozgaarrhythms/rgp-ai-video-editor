import React from 'react';
import { interpolate } from 'remotion';
import { C, EASE, FONT, FPS, SHADOW } from './theme';

/** Eased 0→1 ramp. `delay` and `dur` are seconds, relative to the caller's frame. */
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

/** Ramps up, holds, then ramps back down, for things that arrive and leave. */
export const pulse = (frame: number, inAt: number, outAt: number, dur = 0.3): number =>
  Math.min(ramp(frame, inAt, dur), 1 - ramp(frame, outAt, dur));

/** The house entrance: rise, settle, fade. */
export const Enter: React.FC<{
  frame: number;
  delay?: number;
  dur?: number;
  y?: number;
  scaleFrom?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ frame, delay = 0, dur = 0.55, y = 34, scaleFrom = 0.94, children, style }) => {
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

export const Card: React.FC<{
  children?: React.ReactNode;
  style?: React.CSSProperties;
  accent?: string;
  glow?: number;
}> = ({ children, style, accent = C.border, glow = 0 }) => (
  <div
    style={{
      background: C.card,
      border: `1.5px solid ${accent}`,
      borderRadius: 20,
      boxShadow: glow
        ? `0 0 ${44 * glow}px color-mix(in srgb, ${C.red} ${35 * glow}%, transparent), ${SHADOW.panel}`
        : SHADOW.panel,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Label: React.FC<{
  children: React.ReactNode;
  size?: number;
  weight?: number;
  color?: string;
  spacing?: number;
  style?: React.CSSProperties;
}> = ({ children, size = 24, weight = 600, color = C.muted, spacing = 0.08, style }) => (
  <div
    style={{
      fontFamily: FONT.black,
      fontSize: size,
      fontWeight: weight,
      color,
      letterSpacing: `${spacing}em`,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Headline face. */
export const Head: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 68, color = C.ink, style }) => (
  <div
    style={{
      fontFamily: FONT.black,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 1.0,
      letterSpacing: '-0.03em',
      color,
      textTransform: 'uppercase',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Integer counter that races to a target and stops hard. */
export const Counter: React.FC<{
  t: number;
  to: number;
  size?: number;
  color?: string;
  pad?: number;
}> = ({ t, to, size = 96, color = C.ink, pad = 0 }) => {
  const v = Math.round(to * t);
  return (
    <span
      style={{
        fontFamily: FONT.black,
        fontWeight: 900,
        fontSize: size,
        color,
        letterSpacing: '-0.04em',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
      }}
    >
      {pad ? String(v).padStart(pad, '0') : v}
    </span>
  );
};

/** Text that types itself, character by character. */
export const Typed: React.FC<{
  text: string;
  t: number;
  caret?: boolean;
  style?: React.CSSProperties;
}> = ({ text, t, caret = true, style }) => {
  const n = Math.round(text.length * t);
  return (
    <span style={style}>
      {text.slice(0, n)}
      {caret && t < 1 ? <span style={{ color: C.red, marginLeft: 2 }}>▌</span> : null}
    </span>
  );
};

/** Rounded check that stamps in. */
export const Check: React.FC<{ t: number; size?: number; color?: string }> = ({
  t,
  size = 36,
  color = C.green,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', opacity: t }}>
    <circle cx="12" cy="12" r="11" fill="none" stroke={color} strokeWidth="1.6" opacity={0.4} />
    <path
      d="M6.6 12.4l3.5 3.5 7.2-7.6"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={18}
      strokeDashoffset={18 * (1 - t)}
    />
  </svg>
);

/** Alert Shield icon. */
export const ShieldAlert: React.FC<{ size?: number; color?: string }> = ({
  size = 32,
  color = C.red,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" strokeWidth="2.5" />
  </svg>
);

/** Lock icon for restricted access. */
export const LockIcon: React.FC<{ size?: number; color?: string }> = ({
  size = 32,
  color = C.amber,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

/** Terminal alert tag. */
export const TerminalTag: React.FC<{ text: string; color?: string }> = ({
  text,
  color = C.red,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '6px 14px',
      borderRadius: 8,
      background: `color-mix(in srgb, ${color} 14%, transparent)`,
      border: `1px solid color-mix(in srgb, ${color} 40%, transparent)`,
      fontFamily: FONT.mono,
      fontSize: 18,
      fontWeight: 700,
      color,
      letterSpacing: '0.04em',
    }}
  >
    <div style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
    {text}
  </div>
);

