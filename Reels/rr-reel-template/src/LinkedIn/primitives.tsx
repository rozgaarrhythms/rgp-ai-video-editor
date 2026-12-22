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

/** The house entrance: rise, settle, fade. Used by nearly every element. */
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
        ? `0 0 ${44 * glow}px color-mix(in srgb, ${C.red} ${30 * glow}%, transparent), ${SHADOW.panel}`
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
}> = ({ children, size = 24, weight = 500, color = C.muted, spacing = 0.08, style }) => (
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

/** Headline face. The one thing on screen allowed to be loud. */
export const Head: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, size = 76, color = C.ink, style }) => (
  <div
    style={{
      fontFamily: FONT.black,
      fontWeight: 900,
      fontSize: size,
      lineHeight: 0.94,
      letterSpacing: '-0.035em',
      color,
      textTransform: 'uppercase',
      ...style,
    }}
  >
    {children}
  </div>
);

/** The LinkedIn mark. The only place the platform blue is allowed to appear. */
export const InGlyph: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
    <rect width="24" height="24" rx="5" fill={C.linkedin} />
    <path
      fill="#FFFFFF"
      d="M7.1 9.3H4.6v9.1h2.5V9.3zM5.85 5.6a1.45 1.45 0 100 2.9 1.45 1.45 0 000-2.9zM19.4 13.2c0-2.6-1.4-3.8-3.2-3.8-1.5 0-2.2.8-2.6 1.4V9.3H11.1c0 .7 0 9.1 0 9.1h2.5v-5.1c0-.3 0-.5.1-.7.2-.5.7-1.1 1.5-1.1 1 0 1.5.8 1.5 2v4.9h2.5v-5.2z"
    />
  </svg>
);

/** Rounded check that stamps in. Used wherever a capability lands. */
export const Check: React.FC<{ t: number; size?: number; color?: string }> = ({
  t,
  size = 40,
  color = C.green,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block', opacity: t }}>
    <circle cx="12" cy="12" r="11" fill="none" stroke={color} strokeWidth="1.6" opacity={0.45} />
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

/** An X that draws itself. The counterpart to Check. */
export const Cross: React.FC<{ t: number; size?: number; color?: string }> = ({
  t,
  size = 34,
  color = C.red,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: 'block' }}>
    <path
      d="M7 7l10 10M17 7L7 17"
      stroke={color}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeDasharray={15}
      strokeDashoffset={15 * (1 - t)}
    />
  </svg>
);

/** A person, as a coloured initial. Cheaper and more legible than a face. */
export const Avatar: React.FC<{
  initials: string;
  hue: number;
  size?: number;
  ring?: string;
}> = ({ initials, hue, size = 54, ring }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size,
      flexShrink: 0,
      background: `hsl(${hue} 42% 30%)`,
      border: ring ? `2px solid ${ring}` : `1px solid ${C.borderHi}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: FONT.black,
      fontWeight: 700,
      fontSize: size * 0.36,
      color: `hsl(${hue} 70% 86%)`,
      letterSpacing: '0.02em',
    }}
  >
    {initials}
  </div>
);

/** Integer counter that races to a target and stops hard. */
export const Counter: React.FC<{
  t: number;
  to: number;
  size?: number;
  color?: string;
  pad?: number;
}> = ({ t, to, size = 120, color = C.ink, pad = 0 }) => {
  const v = Math.round(to * t);
  return (
    <span
      style={{
        fontFamily: FONT.black,
        fontWeight: 900,
        fontSize: size,
        color,
        letterSpacing: '-0.05em',
        fontVariantNumeric: 'tabular-nums',
        lineHeight: 1,
      }}
    >
      {pad ? String(v).padStart(pad, '0') : v}
    </span>
  );
};

/** Text that types itself, character by character, at a readable clip. */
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
      {caret && t < 1 ? (
        <span style={{ color: C.red, marginLeft: 2 }}>▌</span>
      ) : null}
    </span>
  );
};
