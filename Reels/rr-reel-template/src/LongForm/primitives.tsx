/**
 * TYPE 4 primitives. The parts every scene is assembled from.
 *
 * Read this file to change how Type 4 looks. Read scenes.tsx to change what it
 * says. Nothing here knows about the fruit fly video.
 */
import React from 'react';
import {
  AbsoluteFill, Img, OffthreadVideo, Video, Easing,
  interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { T4, sticker, EASE } from './theme';

const bez = (c: readonly number[]) => Easing.bezier(c[0], c[1], c[2], c[3]);

/** 0 to 1 over `len` frames starting at `delay`, on the arrival curve. */
export const rise = (frame: number, delay = 0, len = 14) =>
  interpolate(frame, [delay, delay + len], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: bez(EASE.in),
  });

/** Fades in, holds, fades out. For anything that must not outstay its beat. */
export const window_ = (frame: number, dur: number, inF = 10, outF = 10) =>
  Math.min(rise(frame, 0, inF),
    interpolate(frame, [dur - outF, dur], [1, 0], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: bez(EASE.both),
    }));

/* ── the cream ground ──────────────────────────────────────────────── */

/**
 * The plate. A perspective grid on cream with a heavy corner vignette.
 * The grid drifts about eight pixels across a whole beat, which is not
 * consciously visible and is the entire reason the scene does not feel dead.
 */
export const Plate: React.FC<{ children?: React.ReactNode; drift?: number }> = ({
  children, drift = 1,
}) => {
  const f = useCurrentFrame();
  const d = f * 0.055 * drift;
  return (
    <AbsoluteFill style={{ background: T4.plate.ground, overflow: 'hidden' }}>
      <AbsoluteFill
        style={{
          backgroundImage: `
            linear-gradient(${T4.plate.grid} 2px, transparent 2px),
            linear-gradient(90deg, ${T4.plate.grid} 2px, transparent 2px),
            linear-gradient(${T4.plate.gridSoft} 1px, transparent 1px),
            linear-gradient(90deg, ${T4.plate.gridSoft} 1px, transparent 1px)`,
          backgroundSize: '192px 192px, 192px 192px, 48px 48px, 48px 48px',
          backgroundPosition: `${d}px ${d * 0.45}px`,
          opacity: 0.72,
        }}
      />
      <AbsoluteFill
        style={{
          background: `
            radial-gradient(90% 68% at 50% 42%, rgba(255,255,255,0.42) 0%, transparent 68%),
            radial-gradient(118% 88% at 50% 48%, transparent 42%, ${T4.plate.vignette} 100%)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/** Real presenter footage, trimmed and rate-matched to the camera audio. */
export const PresenterVideo: React.FC<{
  file: string; start: number; speed: number; style?: React.CSSProperties;
}> = ({ file, start, speed, style }) => (
  <Video
    src={staticFile(`type4/006/${file}`)}
    startFrom={Math.round(start * 30)}
    playbackRate={speed}
    muted
    style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }}
  />
);

/* ── the dark ground ───────────────────────────────────────────────── */

export const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: T4.stage.ground, overflow: 'hidden' }}>{children}</AbsoluteFill>
);

/* ── asset slots ───────────────────────────────────────────────────── */

/**
 * An asset that may not exist yet.
 *
 * This is the load-bearing idea of the whole build: the edit is watchable
 * before a single asset arrives. A missing file draws its own slot, named, so
 * Manvendra can play the cut and see exactly what is outstanding and how much room it
 * has. `have` is written by tools/type4/emit.py, which scans public/ at emit
 * time, so this never guesses and never 404s a render.
 */
export const Slot: React.FC<{
  file: string; have: boolean; label?: string;
  width?: number | string; height?: number | string;
  style?: React.CSSProperties; strokeR?: number; dark?: boolean;
}> = ({ file, have, label, width, height, style, strokeR = 7, dark = false }) => {
  const t = dark ? T4.stage : T4.plate;
  if (have) {
    return (
      <Img
        src={staticFile(`type4/006/${file}`)}
        style={{ width, height, objectFit: 'contain', filter: sticker(strokeR), ...style }}
      />
    );
  }
  return (
    <div
      style={{
        width: width ?? 320, height: height ?? 320,
        display: 'grid', placeItems: 'center', gap: 8, padding: 18,
        border: `2px dashed ${dark ? t.faint : T4.plate.faint}`,
        borderRadius: 6,
        background: dark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.42)',
        ...style,
      }}
    >
      <div style={{
        font: `900 13px/1.2 ${T4.fonts.sans}`, letterSpacing: '.14em',
        color: t.accent, textTransform: 'uppercase', textAlign: 'center',
      }}>asset pending</div>
      <div style={{
        font: `500 15px/1.35 ui-monospace, Menlo, monospace`,
        color: dark ? t.muted : T4.plate.muted, textAlign: 'center', wordBreak: 'break-all',
      }}>{file}</div>
      {label ? (
        <div style={{
          font: `700 13px/1.3 ${T4.fonts.sans}`, color: dark ? t.faint : T4.plate.faint,
          textAlign: 'center', maxWidth: 300,
        }}>{label}</div>
      ) : null}
    </div>
  );
};

/** Same contract as Slot, for footage. */
export const ClipSlot: React.FC<{
  file: string; have: boolean; label?: string; style?: React.CSSProperties;
  fit?: 'cover' | 'contain'; loop?: boolean;
}> = ({ file, have, label, style, fit = 'cover', loop = false }) => {
  if (have) {
    const mediaStyle: React.CSSProperties = {
      width: '100%', height: '100%', objectFit: fit, ...style,
    };
    const src = staticFile(`type4/006/${file}`);
    if (loop) {
      // OffthreadVideo intentionally has no loop API. Remotion's Video keeps
      // short source clips alive for long beats without inventing trim data.
      return <Video src={src} muted loop style={mediaStyle} />;
    }
    return (
      <OffthreadVideo
        src={src}
        muted
        style={mediaStyle}
      />
    );
  }
  return (
    <AbsoluteFill style={{
      display: 'grid', placeItems: 'center', gap: 10,
      background: '#141414',
      border: `2px dashed ${T4.stage.faint}`, ...style,
    }}>
      <div style={{
        font: `900 15px/1.2 ${T4.fonts.sans}`, letterSpacing: '.18em',
        color: T4.stage.accent, textTransform: 'uppercase',
      }}>clip pending</div>
      <div style={{ font: `500 20px/1.4 ui-monospace, Menlo, monospace`, color: T4.stage.muted }}>{file}</div>
      {label ? (
        <div style={{ font: `700 16px/1.4 ${T4.fonts.sans}`, color: T4.stage.faint, maxWidth: 720, textAlign: 'center' }}>
          {label}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ── annotation layer ──────────────────────────────────────────────── */

/** The source chip. Slides up from under itself and stays put. */
export const Chip: React.FC<{
  text: string; delay?: number; accent?: boolean; dark?: boolean;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, accent = false, dark = true, style }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 12);
  const t = dark ? T4.stage : T4.plate;
  return (
    <div style={{
      opacity: p, transform: `translateY(${(1 - p) * 14}px)`,
      background: accent ? t.accent : (dark ? T4.stage.chip : '#16140F'),
      color: dark ? T4.stage.ink : '#F5F0E8',
      font: `900 20px/1 ${T4.fonts.sans}`, letterSpacing: '.14em',
      padding: '13px 18px', borderRadius: 3, textTransform: 'uppercase',
      display: 'inline-block', ...style,
    }}>{text}</div>
  );
};

/** A label on the plate. Quieter than a chip, used beside cutouts. */
export const Label: React.FC<{
  text: string; delay?: number; size?: number; accent?: boolean;
  style?: React.CSSProperties;
}> = ({ text, delay = 0, size = 22, accent = false, style }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 12);
  return (
    <div style={{
      opacity: p, transform: `translateY(${(1 - p) * 8}px)`,
      font: `900 ${size}px/1.15 ${T4.fonts.sans}`, letterSpacing: '.1em',
      color: accent ? T4.plate.accent : T4.plate.ink, textTransform: 'uppercase',
      textAlign: 'center', ...style,
    }}>{text}</div>
  );
};

/**
 * The dashed connector, drawn on rather than faded in.
 * `from` and `to` are percentages of the frame, so callers position in the same
 * units they lay out in.
 */
export const Connector: React.FC<{
  from: [number, number]; to: [number, number];
  delay?: number; arrow?: boolean; bend?: number; color?: string;
}> = ({ from, to, delay = 0, arrow = true, bend = 0, color = T4.plate.muted }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 18);
  const id = `arw-${from[0]}-${from[1]}-${to[0]}-${to[1]}`.replace(/\./g, '_');
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 - bend;
  const d = bend
    ? `M ${from[0]} ${from[1]} Q ${mx} ${my} ${to[0]} ${to[1]}`
    : `M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}>
        <defs>
          <marker id={id} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto">
            <path d="M0,0 L5,2.5 L0,5 z" fill={color} />
          </marker>
        </defs>
        <path
          d={d} fill="none" stroke={color}
          strokeWidth={0.34} strokeDasharray="1.6 1.4" strokeLinecap="round"
          pathLength={1} strokeDashoffset={0}
          style={{ strokeDasharray: `${p} ${1 - p}` } as React.CSSProperties}
          markerEnd={arrow && p > 0.96 ? `url(#${id})` : undefined}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </AbsoluteFill>
  );
};

/** Progress / state ring. Green fills, red is the caveat. */
export const Ring: React.FC<{
  x: number; y: number; r: number; delay?: number;
  color?: string; track?: string; to?: number;
}> = ({ x, y, r, delay = 0, color = '#3FD44E', track = 'rgba(0,0,0,0.28)', to = 0.78 }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 26) * to;
  const C = 2 * Math.PI * r;
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width="100%" height="100%" viewBox="0 0 1920 1080" style={{ overflow: 'visible' }}>
        <circle cx={x} cy={y} r={r} fill="none" stroke={track} strokeWidth={12}
          strokeDasharray="18 14" strokeLinecap="round" />
        <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={12}
          strokeLinecap="round" strokeDasharray={`${C * p} ${C}`}
          transform={`rotate(-90 ${x} ${y})`}
          style={{ filter: `drop-shadow(0 0 10px ${color}88)` }} />
      </svg>
    </AbsoluteFill>
  );
};

/** The expert name stack. Three bars, each one beat behind the last. */
export const LowerThird: React.FC<{ lines: string[]; delay?: number }> = ({ lines, delay = 0 }) => (
  <div style={{ position: 'absolute', left: 92, bottom: 108, display: 'flex', flexDirection: 'column', gap: 5 }}>
    {lines.map((l, i) => {
      const first = i === 0;
      return (
        <Chip key={l} text={l} delay={delay + i * 5} accent={first}
          style={{
            font: `${first ? 900 : 700} ${first ? 30 : 21}px/1 ${T4.fonts.sans}`,
            letterSpacing: first ? '.02em' : '.08em',
            textTransform: first ? 'none' : 'uppercase',
            alignSelf: 'flex-start',
          }} />
      );
    })}
  </div>
);

/** The amber sweep. Wipes across one line of a document, once. */
export const Highlight: React.FC<{
  x: number; y: number; w: number; h?: number; delay?: number;
}> = ({ x, y, w, h = 30, delay = 0 }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 16);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w * p, height: h,
      background: T4.highlight, mixBlendMode: 'multiply',
      borderRadius: 2, transformOrigin: 'left center',
    }} />
  );
};

/** The editorial word. Cormorant italic, used once per scene at most. */
export const Editorial: React.FC<{
  children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties;
}> = ({ children, size = 64, color = T4.plate.accent, style }) => (
  <span style={{
    font: `italic 700 ${size}px/1.05 ${T4.fonts.serif}`, color, letterSpacing: 0, ...style,
  }}>{children}</span>
);
