import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';
import { EASE, FONT } from '../Type7/theme';
import { ramp } from '../Type7/primitives';

/*
 * THE PRINT KIT, shared. Lifted from 011 V3-light (src/AppleDesign/light/print.tsx,
 * now frozen) when Manvendra asked for the "beige background style" on 021 and 022.
 * Asset paths are full public paths here; the Apple copy still reads apple/.
 *
 * A two-colour technical print. Black ink and one red on
 * off-white graph paper. Everything that is a picture is printed in
 * monochrome halftone; colour is rationed to one subject per film (him after
 * the hook, plus whatever the film is ABOUT: Apple's lens, /brag's own output).
 *
 * Red is #CF2029, RR's red deepened for a light ground (#F0313D reads 2.9:1
 * on cream and fails; see Type 1.2). It is rationed exactly as on the dark
 * stage: chips, stamps, the offset shadow, the active state.
 */
export const P = {
  paper: '#EFEADD',
  sheet: '#F6F2E8',
  ink: '#0D0D0D',
  ink2: 'rgba(13,13,13,0.66)',
  dim: 'rgba(13,13,13,0.42)',
  hair: 'rgba(13,13,13,0.24)',
  faint: 'rgba(13,13,13,0.10)',
  red: '#CF2029',
};

export const type = (size: number, color: string = P.ink, ls: string | number = '0.1em', weight = 600): React.CSSProperties => ({
  fontFamily: FONT.sans, fontSize: size, color, letterSpacing: ls, fontWeight: weight,
});

/* ---------------------------------------------------------------- ground */

/**
 * Off-white graph paper: 27 px minor (2.5% ink), 135 px major (5%), grain on the
 * paper itself. Softened at Manvendra's ask, 4 Oct. The grain sits UNDER the children
 * (Manvendra, 6 Oct: "put it behind the person talking"); it textures the sheet, never
 * his face or the footage.
 */
export const PaperStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: P.paper, overflow: 'hidden' }}>
    <AbsoluteFill style={{
      backgroundImage: [
        `repeating-linear-gradient(0deg, rgba(13,13,13,0.05) 0 1px, transparent 1px 135px)`,
        `repeating-linear-gradient(90deg, rgba(13,13,13,0.05) 0 1px, transparent 1px 135px)`,
        `repeating-linear-gradient(0deg, rgba(13,13,13,0.025) 0 1px, transparent 1px 27px)`,
        `repeating-linear-gradient(90deg, rgba(13,13,13,0.025) 0 1px, transparent 1px 27px)`,
      ].join(','),
      backgroundPosition: '0 0, 0 0, 0 0, 0 0',
    }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 55%, rgba(120,100,60,0.10) 100%)' }} />
    <Img src={staticFile('print/grain.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'multiply', pointerEvents: 'none' }} />
    {children}
  </AbsoluteFill>
);

/* -------------------------------------------------------------- halftone */

/**
 * A halftone dot field drawn in code: one circle per cell, radius from
 * `fn(u, v)` in 0..1 (u, v across the field). Rows are offset half a cell,
 * like a 45 degree screen. This is the poster's shader.
 */
export const Halftone: React.FC<{
  x: number; y: number; w: number; h: number; pitch?: number; color?: string;
  fn: (u: number, v: number) => number; op?: number;
}> = ({ x, y, w, h, pitch = 14, color = P.ink, fn, op = 1 }) => {
  const dots: React.ReactNode[] = [];
  const rows = Math.ceil(h / pitch), cols = Math.ceil(w / pitch);
  for (let j = 0; j <= rows; j++) {
    for (let i = 0; i <= cols; i++) {
      const px = i * pitch + (j % 2 ? pitch / 2 : 0), py = j * pitch;
      const k = Math.max(0, Math.min(1, fn(px / w, py / h)));
      if (k < 0.04) continue;
      dots.push(<circle key={`${i}-${j}`} cx={px} cy={py} r={(pitch / 2) * 0.98 * Math.sqrt(k)} />);
    }
  }
  return (
    <svg style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity: op }} width={w} height={h}>
      <g fill={color}>{dots}</g>
    </svg>
  );
};

/**
 * Real halftone of a video frame (the classic contrast trick): the footage,
 * darkened and softened, is screened against a radial dot cell and then
 * thresholded by a huge contrast. Dot size follows the picture's darkness.
 */
export const HalftoneVideo: React.FC<{
  src: string; left: number; top: number; vw: number; vh: number; pitch?: number; op?: number;
}> = ({ src, left, top, vw, vh, pitch = 7, op = 0.5 }) => (
  <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: op }}>
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#fff', filter: 'contrast(30)' }}>
      <OffthreadVideo src={staticFile(src)} muted style={{
        position: 'absolute', left, top, width: vw, height: vh, maxWidth: 'none',
        filter: 'grayscale(1) brightness(0.62) blur(1.6px)',
      }} />
      <div style={{
        position: 'absolute', inset: 0, mixBlendMode: 'screen',
        backgroundImage: 'radial-gradient(circle, #000 0%, #fff 100%)', backgroundSize: `${pitch}px ${pitch}px`,
      }} />
    </div>
  </div>
);

/* ----------------------------------------------------------- print parts */

/** Registration mark: ring and cross, the printer's alignment target. */
export const RegMark: React.FC<{ x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 26, color = P.ink }) => (
  <svg style={{ position: 'absolute', left: x - size, top: y - size, overflow: 'visible' }} width={size * 2} height={size * 2}>
    <circle cx={size} cy={size} r={size * 0.5} fill="none" stroke={color} strokeWidth={1.5} />
    <path d={`M0 ${size} L${size * 2} ${size} M${size} 0 L${size} ${size * 2}`} stroke={color} strokeWidth={1.5} />
  </svg>
);

/** Ink crop marks, outside a rectangle's corners. */
export const InkCrop: React.FC<{ x: number; y: number; w: number; h: number; t?: number; gap?: number; arm?: number }> = ({
  x, y, w, h, t = 1, gap = 12, arm = 26,
}) => {
  const a = arm * t;
  const c = (px: number, py: number, sx: number, sy: number) =>
    `M${px + sx * (gap + a)} ${py + sy * gap} L${px + sx * gap} ${py + sy * gap} L${px + sx * gap} ${py + sy * (gap + a)}`;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
      <path d={[c(x, y, -1, -1), c(x + w, y, 1, -1), c(x, y + h, -1, 1), c(x + w, y + h, 1, 1)].join(' ')}
        stroke={P.ink} strokeWidth={1.5} fill="none" />
    </svg>
  );
};

/**
 * A printed clipping pasted onto the sheet: ink border, an offset screen-print
 * shadow, a FIG. tab, crop marks. It lands with a slight drop and rotation,
 * like paper. Children are the picture, printed through `mono`.
 */
export const Clip: React.FC<{
  x: number; y: number; w: number; h: number; f: number; fig: string; label: string;
  at?: number; tilt?: number; shadow?: string; children?: React.ReactNode;
}> = ({ x, y, w, h, f, fig, label, at = 0, tilt = 0, shadow = P.red, children }) => {
  const t = ramp(f, at, 0.45, EASE.back);
  const o = ramp(f, at, 0.15);
  const sh = 6 + 8 * ramp(f, at + 0.1, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: x, top: y, width: w, height: h, opacity: o,
        transform: `translateY(${(1 - t) * 26}px) rotate(${tilt + (1 - t) * 2.5}deg) scale(${0.97 + 0.03 * t})`,
        border: `2.5px solid ${P.ink}`, background: P.sheet, boxShadow: `${sh}px ${sh}px 0 ${shadow}`,
      }}>
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>{children}</div>
        <div style={{
          position: 'absolute', left: -2.5, top: -40, height: 38, display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 14px', background: P.ink, ...type(19, P.sheet, '0.12em', 700), whiteSpace: 'nowrap',
        }}>
          <span>{fig}</span><span style={{ opacity: 0.7, fontWeight: 600 }}>{label}</span>
        </div>
      </div>
      <InkCrop x={x} y={y} w={w} h={h} t={t} />
    </>
  );
};

/** A page capture printed in ink: grayscale, a little contrast, multiplied onto the sheet. */
export const Mono: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => (
  <Img src={staticFile(src)} style={{
    position: 'absolute', left: 0, top: 0, width: '100%',
    filter: 'grayscale(1) contrast(1.18) brightness(1.04)', mixBlendMode: 'multiply', ...style,
  }} />
);

/** Ink label with a red offset shadow. `hot` swaps to a red plate with an ink shadow. */
export const InkChip: React.FC<{ children: React.ReactNode; t?: number; size?: number; hot?: boolean; pad?: string }> = ({
  children, t = 1, size = 26, hot, pad = '8px 18px',
}) => (
  <span style={{
    display: 'inline-block', padding: pad, background: hot ? P.red : P.ink, ...type(size, P.sheet, '0.1em', 800),
    boxShadow: `${5 * t}px ${5 * t}px 0 ${hot ? P.ink : P.red}`, opacity: Math.min(1, t * 2),
    transform: `scale(${0.86 + 0.14 * t})`, whiteSpace: 'nowrap',
  }}>{children}</span>
);

/** Outlined rubber stamp, red, slammed in. */
export const Stamp: React.FC<{ text: string; t: number; size?: number; rot?: number }> = ({ text, t, size = 60, rot = -6 }) => {
  if (t <= 0) return null;
  return (
    <div style={{
      display: 'inline-block', border: `5px solid ${P.red}`, padding: '6px 26px', ...type(size, P.red, '0.08em', 800),
      transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`, opacity: Math.min(1, t * 2), background: 'rgba(246,242,232,0.6)',
    }}>{text}</div>
  );
};

/** The section numeral: ink over a red plate that lands out of register, then settles. */
export const BigNum: React.FC<{ f: number; n: string; name: string; sub?: string; x?: number; y?: number; at?: number; size?: number }> = ({
  f, n, name, sub, x = 60, y = 250, at = 0, size = 210,
}) => {
  const t = ramp(f, at, 0.4, EASE.back);
  const reg = 22 - 14 * ramp(f, at + 0.1, 0.6, EASE.out);
  const num: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 0.8, letterSpacing: '-0.05em' };
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 24}px)` }}>
      <div style={{ position: 'relative' }}>
        <span style={{ ...num, color: P.red, position: 'absolute', left: reg * 0.6, top: reg * 0.45 }}>{n}</span>
        <span style={{ ...num, color: P.ink, position: 'relative' }}>{n}</span>
        <span style={{ ...type(26, P.red, '0.14em', 800), position: 'absolute', left: -2, top: -34 }}>No.</span>
      </div>
      <div style={{ ...type(38, P.ink, '0.06em', 800), marginTop: 22 }}>{name}</div>
      {sub ? <div style={{ ...type(21, P.ink2, '0.16em', 600), marginTop: 8 }}>{sub}</div> : null}
    </div>
  );
};

/** Technical annotation: a small ink label tied to a point by a hairline with a dot. */
export const Callout: React.FC<{ from: { x: number; y: number }; to: { x: number; y: number }; text: string; t: number; align?: 'l' | 'r' }> = ({
  from, to, text, t, align = 'l',
}) => (
  <>
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: t }} width={1} height={1}>
      <path d={`M${from.x} ${from.y} L${from.x + (to.x - from.x) * t} ${from.y + (to.y - from.y) * t}`} stroke={P.ink} strokeWidth={1.5} />
      <circle cx={to.x} cy={to.y} r={5 * t} fill={P.red} stroke={P.ink} strokeWidth={1.5} />
    </svg>
    <div style={{
      position: 'absolute', top: from.y - 15, ...(align === 'l' ? { right: 1080 - from.x + 8 } : { left: from.x + 8 }),
      ...type(20, P.ink, '0.12em', 700), opacity: t, whiteSpace: 'nowrap',
    }}>{text}</div>
  </>
);
