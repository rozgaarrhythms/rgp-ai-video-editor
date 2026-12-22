import React from 'react';
import { EASE, FPS } from '../Type7/theme';
import type { Path } from '../Type7/geometry';

/**
 * The cast. OpenAI's four dot characters, drawn in vector so they can act
 * inside a mechanism (ride a wire, sit on a laptop, drop into a slot) instead
 * of being pasted in as a soft crop of the press art.
 *
 * Colours are sampled from the official art (9to5Google hero, DevDay stage).
 * They are the product's identity, so they are allowed where Type 7 otherwise
 * rations colour: on the characters and on the beads that are the characters
 * in transit. Red stays RR's signal for chips and active states.
 */
export type Kind = 'blue' | 'green' | 'yellow' | 'pink';

export const DOT: Record<Kind, { base: string; hi: string; lo: string }> = {
  blue:   { base: '#1E7BFF', hi: '#79B8FF', lo: '#0044B8' },
  green:  { base: '#A8DC4A', hi: '#DDF59A', lo: '#679A1E' },
  yellow: { base: '#FFC21A', hi: '#FFE68A', lo: '#D98A00' },
  pink:   { base: '#FF2FC8', hi: '#FF96E4', lo: '#B8008A' },
};
export const KINDS: Kind[] = ['blue', 'green', 'yellow', 'pink'];

const INK = '#111113';

/** Body silhouettes in a 100x100 box, character standing on y = 100. */
const BODY: Record<Kind, React.ReactNode> = {
  blue: (
    <>
      <circle cx="30" cy="68" r="24" />
      <circle cx="54" cy="58" r="28" />
      <circle cx="76" cy="70" r="22" />
      <rect x="8" y="66" width="86" height="34" rx="16" />
    </>
  ),
  green: (
    <>
      <ellipse cx="50" cy="74" rx="42" ry="30" />
      <rect x="8" y="74" width="84" height="26" rx="12" />
      <circle cx="32" cy="46" r="16" />
      <circle cx="68" cy="46" r="16" />
    </>
  ),
  yellow: <path d="M50 14 C66 14 94 70 94 84 C94 97 80 100 50 100 C20 100 6 97 6 84 C6 70 34 14 50 14 Z" />,
  pink: (
    <path d="M50 99 C20 82 4 64 8 44 C11 28 30 21 42 32 C46 36 48 39 50 42 C52 39 54 36 58 32 C70 21 89 28 92 44 C96 64 80 82 50 99 Z" />
  ),
};

/** Faces. `blink` is 0 open to 1 shut. */
const face = (k: Kind, blink: number): React.ReactNode => {
  const ey = 1 - 0.9 * blink;
  if (k === 'blue') {
    return (
      <>
        <ellipse cx="50" cy="36" rx="31" ry="12" fill={INK} transform="rotate(-8 50 36)" />
        <circle cx="47" cy="22" r="5" fill={INK} />
        <ellipse cx="42" cy="72" rx="3.4" ry={5.6 * ey} fill={INK} />
        <ellipse cx="60" cy="72" rx="3.4" ry={5.6 * ey} fill={INK} />
      </>
    );
  }
  if (k === 'green') {
    return (
      <>
        {[32, 68].map((x) => (
          <g key={x}>
            <circle cx={x} cy="45" r="11" fill="#FAFAF5" />
            <ellipse cx={x + (x < 50 ? 2 : -2)} cy="46" rx="6.2" ry={6.2 * ey} fill={INK} />
            <circle cx={x + (x < 50 ? 4 : 0)} cy="43" r="1.8" fill="#fff" opacity={1 - blink} />
          </g>
        ))}
      </>
    );
  }
  if (k === 'yellow') {
    return (
      <>
        <circle cx="38" cy="66" r="11" fill="none" stroke={INK} strokeWidth="3" />
        <circle cx="62" cy="66" r="11" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M49 65 Q50 63 51 65" stroke={INK} strokeWidth="2.6" fill="none" />
        <path d="M27 64 L19 61 M73 64 L81 61" stroke={INK} strokeWidth="2.6" />
        <path d="M32 67 Q38 72 44 67" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d="M56 67 Q62 72 68 67" stroke={INK} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </>
    );
  }
  return (
    <>
      <circle cx="37" cy="58" r="9.5" fill={INK} />
      <circle cx="63" cy="58" r="9.5" fill={INK} />
      <path d="M46 57 Q50 54 54 57" stroke={INK} strokeWidth="2.6" fill="none" />
      <circle cx="34" cy="55" r="2.2" fill="#fff" opacity={0.35} />
      <circle cx="60" cy="55" r="2.2" fill="#fff" opacity={0.35} />
    </>
  );
};

/**
 * One character. `x, y` is where it stands (bottom centre), `size` its width.
 * Pops in with a back ease on `t`, breathes with a squash on `f`, blinks on a
 * per-kind offset so a row of four never blinks in unison.
 */
export const Dot: React.FC<{
  kind: Kind; x: number; y: number; size: number; f: number; t?: number;
  squash?: number; tilt?: number; shadow?: boolean;
}> = ({ kind, x, y, size, f, t = 1, squash = 0, tilt = 0, shadow = true }) => {
  if (t <= 0) return null;
  const s = EASE.back(Math.min(1, t));
  const k = KINDS.indexOf(kind);
  const sec = f / FPS + k * 0.61;
  const br = Math.sin(sec * Math.PI * 2 * 0.9) * 0.025;
  const sy = 1 + br - squash * 0.22;
  const sx = 1 - br * 0.8 + squash * 0.18;
  const ph = (sec % 2.6) / 2.6;
  const blink = ph > 0.94 ? Math.sin(((ph - 0.94) / 0.06) * Math.PI) : 0;
  const col = DOT[kind];
  const id = `dot-${kind}-${Math.round(size)}-${Math.round(x)}-${Math.round(y)}`;
  return (
    <div style={{
      position: 'absolute', left: x - size / 2, top: y - size, width: size, height: size,
      transform: `rotate(${tilt}deg) scale(${s * sx}, ${s * sy})`, transformOrigin: '50% 100%',
      opacity: Math.min(1, t * 3),
    }}>
      {shadow ? (
        <div style={{
          position: 'absolute', left: '12%', right: '12%', bottom: -size * 0.04, height: size * 0.09,
          borderRadius: '50%', background: 'rgba(0,0,0,0.55)', filter: `blur(${size * 0.04}px)`,
        }} />
      ) : null}
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ position: 'absolute', overflow: 'visible' }}>
        <defs>
          <clipPath id={`${id}-c`}>{BODY[kind]}</clipPath>
          <radialGradient id={`${id}-g`} cx="0.36" cy="0.3" r="0.85">
            <stop offset="0" stopColor={col.hi} />
            <stop offset="0.45" stopColor={col.base} />
            <stop offset="1" stopColor={col.lo} />
          </radialGradient>
          <filter id={`${id}-fz`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed={k + 3} />
            <feDisplacementMap in="SourceGraphic" scale="2.2" />
          </filter>
        </defs>
        <g filter={`url(#${id}-fz)`}>
          <rect x="0" y="0" width="100" height="100" fill={`url(#${id}-g)`} clipPath={`url(#${id}-c)`} />
        </g>
        {face(kind, blink)}
      </svg>
    </div>
  );
};

/** A dot in transit: the character reduced to a bead with two eyes. */
export const Bead: React.FC<{ kind: Kind; x: number; y: number; r?: number; op?: number }> = ({
  kind, x, y, r = 11, op = 1,
}) => {
  const col = DOT[kind];
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r} fill={col.base} />
      <circle cx={x - r * 0.3} cy={y - r * 0.32} r={r * 0.45} fill={col.hi} opacity={0.55} />
      <ellipse cx={x - r * 0.3} cy={y + r * 0.05} rx={r * 0.13} ry={r * 0.22} fill={INK} />
      <ellipse cx={x + r * 0.3} cy={y + r * 0.05} rx={r * 0.13} ry={r * 0.22} fill={INK} />
    </g>
  );
};

/**
 * Type 7's packets, recast: the things travelling the wire are dots. Kinds
 * cycle so a busy wire reads as several agents, not one signal.
 */
export const Beads: React.FC<{
  path: Path; f: number; n?: number; speed?: number; t?: number; r?: number; kinds?: Kind[]; offset?: number;
}> = ({ path, f, n = 3, speed = 0.6, t = 1, r = 10, kinds = KINDS, offset = 0 }) => {
  if (t <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      {Array.from({ length: n }, (_, i) => {
        const u = ((f / FPS) * speed + i / n + offset) % 1;
        const p = path.at(u);
        const edge = Math.min(1, u / 0.06, (1 - u) / 0.06);
        return <Bead key={i} kind={kinds[i % kinds.length]} x={p.x} y={p.y} r={r} op={t * edge} />;
      })}
    </svg>
  );
};

/** A single bead making one trip from a to b between two times (seconds). */
export const Trip: React.FC<{ path: Path; f: number; a: number; b: number; kind?: Kind; r?: number }> = ({
  path, f, a, b, kind = 'blue', r = 12,
}) => {
  const s = f / FPS;
  if (s < a || s > b + 0.15) return null;
  const u = EASE.inOut(Math.min(1, (s - a) / (b - a)));
  const p = path.at(u);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <Bead kind={kind} x={p.x} y={p.y} r={r} op={s > b ? 1 - (s - b) / 0.15 : 1} />
    </svg>
  );
};

