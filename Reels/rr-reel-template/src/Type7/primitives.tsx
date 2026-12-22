import React from 'react';
import { Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS, SAFE, TYPE } from './theme';
import { Path, Pt, rnd } from './geometry';

/* ------------------------------------------------------------------ timing */

/** Eased 0->1 ramp. delay/dur in seconds, relative to the caller's frame. */
export const ramp = (f: number, delay: number, dur: number, ease = EASE.out) =>
  ease(interpolate(f, [delay * FPS, (delay + dur) * FPS], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }));

/** Arrives, holds, leaves. */
export const pulse = (f: number, inAt: number, outAt: number, d = 0.26) =>
  Math.min(ramp(f, inAt, d), 1 - ramp(f, outAt, d));

/** Never-still breathing, for reticles and idle states. */
export const breathe = (f: number, speed = 1, amt = 1) =>
  Math.sin((f / FPS) * Math.PI * 2 * speed) * amt;

/* ------------------------------------------------------------- ground plane */

/**
 * Graph paper. Always drifting - a static grid behind moving parts reads as a
 * texture, a drifting one reads as space the diagram sits in.
 */
export const Grid: React.FC<{ f: number; size?: number; op?: number; drift?: number }> = ({
  f, size = 54, op = 1, drift = 0.35,
}) => {
  const o = (f * drift) % size;
  return (
    <div style={{
      position: 'absolute', inset: -size * 2, opacity: op,
      backgroundImage:
        `linear-gradient(${C.grid} 1px, transparent 1px),` +
        `linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
      backgroundPosition: `${o}px ${o * 0.62}px`,
    }} />
  );
};

/* ----------------------------------------------------------------- framing */

/**
 * Detached corner brackets. Lifted from the source plate and from the TypeSafe
 * blog, where they bracket the headline. They say "this region is measured"
 * without drawing a box that would close it in.
 */
export const CropMarks: React.FC<{
  x: number; y: number; w: number; h: number;
  t?: number; arm?: number; gap?: number; color?: string; sw?: number;
}> = ({ x, y, w, h, t = 1, arm = 26, gap = 12, color = C.hair, sw = 1.5 }) => {
  const a = arm * t;
  const corner = (px: number, py: number, sx: number, sy: number, k: string) => (
    <path key={k}
      d={`M${px + sx * (gap + a)} ${py + sy * gap} L${px + sx * gap} ${py + sy * gap} L${px + sx * gap} ${py + sy * (gap + a)}`}
      stroke={color} strokeWidth={sw} fill="none" />
  );
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {corner(x, y, -1, -1, 'tl')}
      {corner(x + w, y, 1, -1, 'tr')}
      {corner(x, y + h, -1, 1, 'bl')}
      {corner(x + w, y + h, 1, 1, 'br')}
    </svg>
  );
};

/** Hairline rect whose stroke draws itself round the perimeter. */
export const DrawRect: React.FC<{
  x: number; y: number; w: number; h: number; t?: number;
  r?: number; color?: string; sw?: number; fill?: string;
}> = ({ x, y, w, h, t = 1, r = 4, color = C.hair, sw = 1.5, fill = 'none' }) => {
  const len = 2 * (w + h);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <rect x={x} y={y} width={w} height={h} rx={r} fill={fill}
        stroke={color} strokeWidth={sw}
        strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
    </svg>
  );
};

/**
 * The window affordance from the source plate: a mono caption row with a close
 * glyph. Used wherever something is being QUOTED rather than stated.
 */
export const Titlebar: React.FC<{
  label: string; w: number; t?: number; accent?: string; size?: number;
}> = ({ label, w, t = 1, accent = C.ink, size = 22 }) => (
  <div style={{
    width: w, height: 48, display: 'flex', alignItems: 'center',
    justifyContent: 'space-between', padding: '0 14px', boxSizing: 'border-box',
    border: `1.5px solid ${C.hair}`, background: 'rgba(8,8,10,0.55)',
    opacity: t,
  }}>
    <span style={{
      fontFamily: FONT.mono, fontSize: size, color: accent,
      letterSpacing: '0.12em', whiteSpace: 'nowrap',
    }}>{label}</span>
    <span style={{ fontFamily: FONT.mono, fontSize: size, color: C.dim }}>&#215;</span>
  </div>
);

/* ------------------------------------------------------------------- wires */

/**
 * A connector that draws itself. `t` is how much of it exists; `arrow` puts a
 * head on the far end once it is fully drawn.
 */
export const Wire: React.FC<{
  path: Path; t?: number; color?: string; sw?: number;
  arrow?: boolean; dashed?: boolean; op?: number;
}> = ({ path, t = 1, color = C.hair, sw = 1.5, arrow = false, dashed = false, op = 1 }) => {
  const head = arrow && t > 0.985;
  const p = path.at(1);
  const a = path.dir(1);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <path d={path.d} fill="none" stroke={color} strokeWidth={sw} opacity={op}
        strokeLinecap="round"
        strokeDasharray={dashed ? '6 7' : path.len}
        strokeDashoffset={dashed ? 0 : path.len * (1 - t)} />
      {head ? (
        <path d="M0 0 L-11 -5 L-11 5 Z" fill={color} opacity={op}
          transform={`translate(${p.x} ${p.y}) rotate(${a})`} />
      ) : null}
    </svg>
  );
};

/**
 * Dots travelling a wire. This is the single primitive that decides whether an
 * architecture diagram is alive or is a drawing of one, so most beats that put
 * a wire on screen should also put packets on it.
 */
export const Packets: React.FC<{
  path: Path; f: number; n?: number; speed?: number; color?: string;
  r?: number; t?: number; trail?: number;
}> = ({ path, f, n = 3, speed = 0.62, color = C.red, r = 5, t = 1, trail = 0.055 }) => {
  if (t <= 0) return null;
  const items: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u = ((f / FPS) * speed + i / n) % 1;
    for (let k = 0; k < 3; k++) {
      const p = path.at(Math.max(0, u - k * trail));
      items.push(
        <circle key={`${i}-${k}`} cx={p.x} cy={p.y} r={r * (1 - k * 0.26)}
          fill={color} opacity={t * (1 - k * 0.34) * (u < 0.02 ? u / 0.02 : 1)} />
      );
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {items}
    </svg>
  );
};

/**
 * Label tied to a point by a bent line with a head, exactly the move the source
 * plate makes on Diogo's face. The label sits at `x,y`; the line leaves its
 * corner and lands on `to`.
 */
export const Leader: React.FC<{
  from: Pt; to: Pt; t?: number; color?: string; sw?: number;
}> = ({ from, to, t = 1, color = C.hair, sw = 1.5 }) => {
  const midX = from.x + (to.x - from.x) * 0.42;
  const d = `M${from.x} ${from.y} L${midX} ${from.y} L${to.x} ${to.y}`;
  const len = Math.abs(midX - from.x) + Math.hypot(to.x - midX, to.y - from.y);
  const ang = Math.atan2(to.y - from.y, to.x - midX) * (180 / Math.PI);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <path d={d} fill="none" stroke={color} strokeWidth={sw}
        strokeDasharray={len} strokeDashoffset={len * (1 - t)} />
      {t > 0.985 ? (
        <path d="M0 0 L-10 -4.5 L-10 4.5 Z" fill={color}
          transform={`translate(${to.x} ${to.y}) rotate(${ang})`} />
      ) : null}
    </svg>
  );
};

/* ------------------------------------------------------------------- parts */

export type PortSide = 'l' | 'r' | 't' | 'b';

/**
 * A box with a name and optional named ports. Ports are addressable by
 * `portAt`, so wires attach to a module rather than near one.
 */
export const Node: React.FC<{
  x: number; y: number; w: number; h: number; label?: string;
  t?: number; accent?: string; fill?: string; sub?: string;
  size?: number; strong?: boolean;
}> = ({ x, y, w, h, label, t = 1, accent = C.hair, fill = C.panel, sub, size = 24, strong }) => {
  const s = 0.94 + 0.06 * t;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h,
      transform: `scale(${s})`, transformOrigin: 'center', opacity: t,
      border: `${strong ? 2 : 1.5}px solid ${accent}`,
      background: fill, borderRadius: 6,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: 5,
    }}>
      {label ? (
        <div style={{
          fontFamily: FONT.mono, fontSize: size, color: strong ? C.ink : C.muted,
          letterSpacing: '0.1em', textAlign: 'center', lineHeight: 1.15,
          padding: '0 8px',
        }}>{label}</div>
      ) : null}
      {sub ? (
        <div style={{
          fontFamily: FONT.mono, fontSize: size * 0.66, color: C.dim,
          letterSpacing: '0.08em',
        }}>{sub}</div>
      ) : null}
    </div>
  );
};

export const portAt = (
  box: { x: number; y: number; w: number; h: number }, side: PortSide, k = 0.5
): Pt => ({
  l: { x: box.x, y: box.y + box.h * k },
  r: { x: box.x + box.w, y: box.y + box.h * k },
  t: { x: box.x + box.w * k, y: box.y },
  b: { x: box.x + box.w * k, y: box.y + box.h },
}[side]);

/** A tick on a node edge, so the wire visibly plugs into something. */
export const Port: React.FC<{ p: Pt; side: PortSide; t?: number; color?: string; live?: boolean }> = ({
  p, side, t = 1, color = C.hair, live,
}) => {
  const n = 9 * t;
  const d = { l: [-n, 0], r: [n, 0], t: [0, -n], b: [0, n] }[side];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <path d={`M${p.x} ${p.y} L${p.x + d[0]} ${p.y + d[1]}`} stroke={color} strokeWidth={2} />
      <circle cx={p.x + d[0]} cy={p.y + d[1]} r={live ? 4.5 : 3}
        fill={live ? color : C.stage} stroke={color} strokeWidth={1.5} opacity={t} />
    </svg>
  );
};

/** Solid accent block with dark mono type. The film's loudest small object. */
export const Chip: React.FC<{
  children: React.ReactNode; t?: number; bg?: string; fg?: string;
  size?: number; pad?: string; style?: React.CSSProperties;
}> = ({ children, t = 1, bg = C.red, fg = '#0A0A0A', size = 24, pad = '7px 14px', style }) => (
  <span style={{
    display: 'inline-block', background: bg, color: fg, padding: pad,
    fontFamily: FONT.mono, fontSize: size, letterSpacing: '0.1em',
    transform: `scale(${0.86 + 0.14 * t})`, opacity: t, borderRadius: 3,
    whiteSpace: 'nowrap', ...style,
  }}>{children}</span>
);

/** Light outlined token. The quiet counterpart to Chip. */
export const Pill: React.FC<{
  children: React.ReactNode; t?: number; color?: string; size?: number;
}> = ({ children, t = 1, color = C.muted, size = 22 }) => (
  <span style={{
    display: 'inline-block', padding: '5px 12px', borderRadius: 999,
    border: `1.5px solid ${C.faint}`, background: 'rgba(255,255,255,0.03)',
    fontFamily: FONT.mono, fontSize: size, color, letterSpacing: '0.08em',
    opacity: t, whiteSpace: 'nowrap',
  }}>{children}</span>
);

/* -------------------------------------------------------------- readouts */

/** Horizontal probability bar with its own ticks and a right-aligned number. */
export const Gauge: React.FC<{
  x: number; y: number; w: number; label: string; pct: number;
  t?: number; color?: string; win?: boolean; h?: number;
}> = ({ x, y, w, label, pct, t = 1, color = C.ink, win, h = 15 }) => {
  const v = Math.round(pct * t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: Math.min(1, t * 3) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 9 }}>
        <span style={{ fontFamily: FONT.mono, fontSize: 24, color: win ? C.ink : C.muted, letterSpacing: '0.1em' }}>{label}</span>
        <span style={{
          fontFamily: FONT.mono, fontSize: win ? 34 : 26, color: win ? color : C.dim,
          fontVariantNumeric: 'tabular-nums', lineHeight: 1,
        }}>{v}%</span>
      </div>
      <div style={{ position: 'relative', width: w, height: h, border: `1.5px solid ${C.faint}` }}>
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: `${pct * t}%`, background: win ? color : C.dead,
        }} />
        {[25, 50, 75].map((p) => (
          <div key={p} style={{ position: 'absolute', left: `${p}%`, top: 0, bottom: 0, width: 1, background: C.stage }} />
        ))}
      </div>
    </div>
  );
};

/** Integer that races to a target and stops hard. Tabular, so it never jitters. */
export const Counter: React.FC<{
  t: number; to: number; size?: number; color?: string;
  prefix?: string; suffix?: string; group?: boolean; decimals?: number;
}> = ({ t, to, size = 110, color = C.ink, prefix = '', suffix = '', group = true, decimals = 0 }) => {
  const v = to * t;
  const s = decimals
    ? v.toFixed(decimals)
    : group ? Math.round(v).toLocaleString('en-US') : String(Math.round(v));
  return (
    <span style={{
      fontFamily: FONT.mono, fontSize: size, color, lineHeight: 1,
      fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em',
    }}>{prefix}{s}{suffix}</span>
  );
};

/**
 * Measurement line: ticks at both ends, arrowheads facing out, label centred
 * on the span. This is how the film states a number it wants believed.
 */
export const DimLine: React.FC<{
  x1: number; x2: number; y: number; label?: string; t?: number;
  color?: string; up?: boolean;
}> = ({ x1, x2, y, label, t = 1, color = C.amber, up = true }) => {
  const w = (x2 - x1) * t;
  const xe = x1 + w;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <path d={`M${x1} ${y - 11} L${x1} ${y + 11}`} stroke={color} strokeWidth={2} />
        <path d={`M${x1} ${y} L${xe} ${y}`} stroke={color} strokeWidth={2} />
        {t > 0.97 ? (
          <>
            <path d={`M${x2} ${y - 11} L${x2} ${y + 11}`} stroke={color} strokeWidth={2} />
            <path d="M0 0 L-12 -5 L-12 5 Z" fill={color} transform={`translate(${x2} ${y})`} />
            <path d="M0 0 L12 -5 L12 5 Z" fill={color} transform={`translate(${x1} ${y})`} />
          </>
        ) : null}
      </svg>
      {label && t > 0.5 ? (
        <div style={{
          position: 'absolute', left: x1, top: up ? y - 52 : y + 16, width: x2 - x1,
          textAlign: 'center', fontFamily: FONT.mono, fontSize: 34, color,
          letterSpacing: '0.08em', opacity: (t - 0.5) * 2,
        }}>{label}</div>
      ) : null}
    </>
  );
};

/** Crosshair with corner ticks. Always breathing, never parked. */
export const Reticle: React.FC<{
  x: number; y: number; w: number; h: number; f: number; t?: number; color?: string;
}> = ({ x, y, w, h, f, t = 1, color = C.red }) => {
  const b = breathe(f, 0.5, 3);
  const a = 20 * t;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={t}>
      {[[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].map(([ox, oy, sx, sy], i) => (
        <path key={i}
          d={`M${x + ox + sx * a} ${y + oy} L${x + ox} ${y + oy} L${x + ox} ${y + oy + sy * a}`}
          stroke={color} strokeWidth={2.5} fill="none" />
      ))}
      <path d={`M${x + w / 2} ${y - 16 - b} L${x + w / 2} ${y + 12 - b}`} stroke={color} strokeWidth={1.5} opacity={0.75} />
      <path d={`M${x - 16 - b} ${y + h / 2} L${x + 12 - b} ${y + h / 2}`} stroke={color} strokeWidth={1.5} opacity={0.75} />
    </svg>
  );
};

/** Diagonal hatch, for anything struck out, caveated or discounted. */
export const Hatch: React.FC<{
  x: number; y: number; w: number; h: number; t?: number; color?: string; gap?: number;
}> = ({ x, y, w, h, t = 1, color = C.amber, gap = 15 }) => {
  const id = `h${Math.round(x)}-${Math.round(y)}-${Math.round(w)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={t * 0.5}>
      <defs>
        <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2={gap} stroke={color} strokeWidth={1.6} />
        </pattern>
      </defs>
      <rect x={x} y={y} width={w * t} height={h} fill={`url(#${id})`} />
    </svg>
  );
};

/** Strike that draws across a dead thing. */
export const Strike: React.FC<{
  x: number; y: number; w: number; t?: number; color?: string; sw?: number;
}> = ({ x, y, w, t = 1, color = C.red, sw = 3 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
    <path d={`M${x} ${y} L${x + w * t} ${y}`} stroke={color} strokeWidth={sw} strokeLinecap="round" />
  </svg>
);

/** Indented branch rows, the source plate's CO-CREATED tree. */
export const Tree: React.FC<{
  x: number; y: number; rows: string[]; f: number; at?: number; step?: number;
  color?: string; size?: number;
}> = ({ x, y, rows, f, at = 0, step = 0.24, color = C.muted, size = 24 }) => (
  <div style={{ position: 'absolute', left: x, top: y }}>
    {rows.map((r, i) => {
      const t = ramp(f, at + i * step, 0.3);
      return (
        <div key={i} style={{
          fontFamily: FONT.mono, fontSize: size, color, letterSpacing: '0.08em',
          marginTop: i ? 7 : 0, marginLeft: i ? 20 : 0,
          opacity: t, transform: `translateX(${(1 - t) * -12}px)`,
        }}>{i ? '↳ ' : ''}{r}</div>
      );
    })}
  </div>
);

/** Text that types itself with a block caret. Labels only, never a sentence. */
export const Typed: React.FC<{
  text: string; t: number; style?: React.CSSProperties; caret?: boolean;
}> = ({ text, t, style, caret = true }) => {
  const n = Math.round(text.length * Math.max(0, Math.min(1, t)));
  return (
    <span style={{ whiteSpace: 'pre-line', ...style }}>
      {text.slice(0, n)}
      {caret && t < 1 && t > 0 ? <span style={{ color: C.red }}>&#9612;</span> : null}
    </span>
  );
};

/** Deterministic scatter of small marks. Never re-rolls between renders. */
export const scatter = (seed: number, n: number, w: number, h: number) => {
  const r = rnd(seed);
  return Array.from({ length: n }, () => ({
    x: r() * w, y: r() * h, a: r() * 360, s: 0.55 + r() * 0.9, k: r(),
  }));
};

/* ================================================================ Type 7 ==
 * Everything below was added when Jev 2's grammar became a shared kit. The
 * brief for the second build was "the same motion, plus the real assets", so
 * these are the PROOF primitives: someone else's page or clip, held up inside
 * the film's own frame grammar (titlebar, crop marks, leaders) so it reads as
 * quoted rather than pasted.
 * ========================================================================= */

export const mono = (size: number, color = C.muted, ls = '0.1em'): React.CSSProperties => ({
  fontFamily: FONT.mono, fontSize: size, color, letterSpacing: ls,
});

/** Section eyebrow, top left. The only fixed piece of type a scene gets. */
export const Eyebrow: React.FC<{ f: number; text: string; y?: number; at?: number; color?: string }> = ({
  f, text, y = SAFE.top, at = 0, color = C.dim,
}) => {
  const t = ramp(f, at, 0.35);
  return (
    <div style={{
      position: 'absolute', left: 60, top: y, opacity: t,
      transform: `translateX(${(1 - t) * -14}px)`, display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{ width: 26 * t, height: 2, background: C.red }} />
      <span style={mono(TYPE.eyebrow, color, '0.24em')}>{text}</span>
    </div>
  );
};

/**
 * A quoted surface: titlebar carrying the source URL, hairline border, crop
 * marks outside the corners. It opens top-down (a reveal, not a fade), and its
 * content is whatever the children draw inside a clipped box.
 */
export const Window: React.FC<{
  x: number; y: number; w: number; h: number; f: number; label: string;
  at?: number; children?: React.ReactNode; accent?: string; bg?: string;
}> = ({ x, y, w, h, f, label, at = 0, children, accent = C.ink, bg = '#0E0E11' }) => {
  const t = ramp(f, at, 0.42, EASE.inOut);
  const bar = 48;
  return (
    <>
      <div style={{
        position: 'absolute', left: x, top: y, width: w, height: bar + (h - bar) * t,
        overflow: 'hidden', borderRadius: 10, border: `1.5px solid ${C.hair}`, background: bg,
        opacity: Math.min(1, t * 4), boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{
          height: bar, display: 'flex', alignItems: 'center', gap: 14, padding: '0 16px',
          borderBottom: `1.5px solid ${C.faint}`, background: 'rgba(8,8,10,0.92)', position: 'relative', zIndex: 2,
        }}>
          <div style={{ display: 'flex', gap: 7 }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 11, height: 11, borderRadius: 6, border: `1.5px solid ${C.dim}` }} />
            ))}
          </div>
          <span style={{ ...mono(21, accent, '0.06em'), whiteSpace: 'nowrap', overflow: 'hidden' }}>{label}</span>
        </div>
        <div style={{ position: 'absolute', left: 0, top: bar, width: w, height: h - bar, overflow: 'hidden' }}>
          {children}
        </div>
      </div>
      <CropMarks x={x} y={y} w={w} h={h} t={t} gap={14} arm={30} />
    </>
  );
};

/**
 * A tall page capture scrolled inside its window. Pixels travel from `from`
 * to `to` (image px, already at card width) between `a` and `b` seconds, with
 * a slow push so the held part is never parked.
 */
export const PageScroll: React.FC<{
  src: string; f: number; w: number; from?: number; to?: number; a?: number; b?: number; push?: number;
}> = ({ src, f, w, from = 0, to = 0, a = 0.3, b = 2, push = 0.035 }) => {
  const k = ramp(f, a, Math.max(0.01, b - a), EASE.inOut);
  const y = from + (to - from) * k;
  const s = 1 + push * (f / FPS) / 3;
  return (
    <Img src={staticFile(src)} style={{
      position: 'absolute', left: 0, top: -y, width: w,
      transform: `scale(${s})`, transformOrigin: `50% ${y + 300}px`,
    }} />
  );
};

/**
 * A clip that starts at its own in-point when the beat starts. Scenes are not
 * Sequences (see Type7/shell.tsx), so the clip makes its own: global frame
 * minus the scene's local frame is the beat's start, which is where the
 * Sequence goes.
 */
export const Clip: React.FC<{
  src: string; f: number; srcIn?: number; style?: React.CSSProperties; rate?: number;
}> = ({ src, f, srcIn = 0, style, rate = 1 }) => {
  const g = useCurrentFrame();
  return (
    <Sequence from={g - f} layout="none">
      <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(srcIn * FPS)}
        playbackRate={rate} style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }} />
    </Sequence>
  );
};

/** A mark. `white` flattens a single-colour icon to ink. */
export const Logo: React.FC<{
  src: string; x: number; y: number; size: number; t?: number; white?: boolean; round?: boolean;
}> = ({ src, x, y, size, t = 1, white, round }) => (
  <Img src={staticFile(src)} style={{
    position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
    objectFit: 'contain', opacity: t, transform: `scale(${0.7 + 0.3 * t})`,
    filter: white ? 'brightness(0) invert(1)' : undefined, borderRadius: round ? size * 0.22 : 0,
  }} />
);

/**
 * The countdown number. Slams in oversized and settles, with the rank's
 * ordinal ticking on a rail beside it. Structure, not decoration: in a list
 * video the rank is the one thing the viewer is tracking.
 */
export const RankSlam: React.FC<{ f: number; n: number; x?: number; y?: number; at?: number; size?: number }> = ({
  f, n, x = 60, y = 250, at = 0, size = 230,
}) => {
  const t = ramp(f, at, 0.38, EASE.back);
  const flash = 1 - ramp(f, at + 0.05, 0.3);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2),
      transform: `scale(${1.5 - 0.5 * t})`, transformOrigin: 'left top', display: 'flex', alignItems: 'flex-start', gap: 10,
    }}>
      <span style={{ ...mono(34, C.red, '0.12em'), marginTop: size * 0.12 }}>No.</span>
      <span style={{
        fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 0.8, color: C.ink,
        letterSpacing: '-0.04em', textShadow: flash > 0 ? `0 0 ${40 * flash}px rgba(240,49,61,${flash})` : undefined,
      }}>{String(n).padStart(2, '0')}</span>
    </div>
  );
};

/**
 * owner / repo with a star count that races up. Drawn, not screenshotted:
 * a number in code is sharper than a number in a PNG, and it can count.
 */
export const RepoStamp: React.FC<{
  f: number; x: number; y: number; owner: string; repo: string; stars?: number; logo?: string; at?: number; w?: number;
}> = ({ f, x, y, owner, repo, stars, logo, at = 0, w = 960 }) => {
  const t = ramp(f, at, 0.35);
  const tc = ramp(f, at + 0.2, 0.9);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, opacity: t, transform: `translateY(${(1 - t) * 16}px)`,
      display: 'flex', alignItems: 'center', gap: 18,
    }}>
      {logo ? <Img src={staticFile(logo)} style={{ width: 58, height: 58, borderRadius: 12, objectFit: 'contain', background: '#fff' }} /> : null}
      <div style={{ flex: 1, whiteSpace: 'nowrap' }}>
        <span style={mono(30, C.muted, '0.02em')}>{owner} / </span>
        <span style={{ ...mono(34, C.ink, '0.02em'), fontWeight: 700 }}>{repo}</span>
      </div>
      {stars ? (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `1.5px solid ${C.hair}`, borderRadius: 8, padding: '8px 14px' }}>
          <span style={{ color: C.amber, fontSize: 28 }}>&#9733;</span>
          <Counter t={tc} to={stars} size={30} decimals={1} suffix="k" group={false} />
        </div>
      ) : null}
    </div>
  );
};

/** Phone outline. Hairline, rounded, a notch; the screen is the children. */
export const Phone: React.FC<{
  x: number; y: number; w: number; h: number; t?: number; children?: React.ReactNode;
}> = ({ x, y, w, h, t = 1, children }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: w * 0.14,
    border: `2px solid ${C.hair}`, background: '#050506', overflow: 'hidden', opacity: t,
    transform: `translateY(${(1 - t) * 40}px)`, boxShadow: '0 30px 80px rgba(0,0,0,0.7)',
  }}>
    {children}
    <div style={{
      position: 'absolute', left: w / 2 - w * 0.13, top: 14, width: w * 0.26, height: 22,
      borderRadius: 11, background: '#000', border: `1px solid ${C.faint}`,
    }} />
  </div>
);
