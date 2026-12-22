import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { CARD, EASE, FONT, FPS } from '../Type7/theme';
import { Counter, Typed, ramp } from '../Type7/primitives';
import { Halftone, InkChip, P, type } from './print';

/*
 * Scene parts for the print film, shared by 021 and 022. Layout per speaker frame:
 *   off     the whole sheet          wide    the band y 300 to 790
 *   square  card-edge tag + a printed panel over the card's foot
 *   tall    the panel only
 */
export const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
export const sec = (f: number) => f / FPS;
export const SQ_TOP = CARD.bottom - 1008;
export const BAND = { top: 300, bottom: 790 };

/** The printed panel over the card's foot (square and tall frames). */
export const Panel: React.FC<{ f: number; children: React.ReactNode; at?: number; h?: number }> = ({ f, children, at = 0.1, h = 220 }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: CARD.x + 30, width: CARD.w - 60, top: CARD.bottom - h - 26, height: h, boxSizing: 'border-box',
      background: P.sheet, border: `2.5px solid ${P.ink}`, boxShadow: `${10 * t}px ${10 * t}px 0 ${P.red}`, padding: '22px 30px',
      opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 30}px)`,
    }}>{children}</div>
  );
};

/** Ink tag on the square card's top edge. */
export const CardTag: React.FC<{ f: number; children: React.ReactNode; at?: number; top?: number }> = ({ f, children, at = 0.2, top = SQ_TOP }) => (
  <div style={{ position: 'absolute', left: CARD.x + 30, top: top - 22, zIndex: 5 }}>
    <InkChip t={ramp(f, at, 0.3, EASE.back)} size={26}>{children}</InkChip>
  </div>
);

/** Moving halftone bands: the poster's shader, never parked. */
export const Bands: React.FC<{ f: number; x: number; y: number; w: number; h: number; color?: string; op?: number; pitch?: number }> = ({
  f, x, y, w, h, color = P.ink, op = 1, pitch = 15,
}) => {
  const t = sec(f);
  return (
    <Halftone x={x} y={y} w={w} h={h} pitch={pitch} color={color} op={op}
      fn={(u, v) => (u * 1.25 - 0.25) * (0.55 + 0.45 * Math.sin(v * 7 - t * 2.2 + u * 3))} />
  );
};

/** A big ink numeral with a red plate that lands under it out of register. */
export const Readout: React.FC<{
  f: number; at: number; to: number; x: number; y: number; size?: number; prefix?: string; suffix?: string; label?: string; decimals?: number; group?: boolean;
}> = ({ f, at, to, x, y, size = 124, prefix = '', suffix = '', label, decimals = 0, group = true }) => {
  const c = ramp(f, at, 0.55, EASE.out);
  const plate = 10 * ramp(f, at + 0.5, 0.3, EASE.back);
  const num: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.04em', whiteSpace: 'nowrap' };
  const done = decimals ? to.toFixed(decimals) : group ? to.toLocaleString('en-US') : String(to);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ramp(f, at - 0.05, 0.12) }}>
      <div style={{ position: 'relative' }}>
        {plate > 0.5 ? <span style={{ ...num, color: P.red, position: 'absolute', left: plate, top: plate * 0.7 }}>{prefix}{done}{suffix}</span> : null}
        <span style={{ ...num, color: P.ink, position: 'relative' }}>
          {prefix}<Counter t={c} to={to} size={size} color={P.ink} decimals={decimals} group={group} />{c > 0.99 ? suffix : ''}
        </span>
      </div>
      {label ? <div style={{ ...type(22, P.ink2, '0.18em', 700), marginTop: 10, opacity: ramp(f, at + 0.3, 0.3) }}>{label}</div> : null}
    </div>
  );
};

/** A tick box that inks a red check on its word, with a label beside it. */
export const Tick: React.FC<{ f: number; at: number; label: string; sub?: string; cross?: boolean; size?: number }> = ({ f, at, label, sub, cross, size = 32 }) => {
  const t = ramp(f, at, 0.3, EASE.back);
  return (
    <div style={{ display: 'flex', gap: 18, alignItems: 'center', opacity: 0.3 + 0.7 * ramp(f, at - 0.1, 0.2) }}>
      <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0, border: `2.5px solid ${P.ink}`, background: P.sheet }}>
        {t > 0.05 ? <span style={{ position: 'absolute', left: cross ? 8 : 4, top: cross ? -6 : -12, ...type(cross ? 40 : 46, P.red, 0, 800), transform: `scale(${t})` }}>{cross ? '✕' : '✓'}</span> : null}
      </div>
      <div>
        <div style={{ ...type(size, P.ink, '0.04em', 800), textDecoration: cross && t > 0.5 ? `line-through ${P.red} 5px` : undefined }}>{label}</div>
        {sub ? <div style={{ ...type(21, P.ink2, '0.02em', 600), marginTop: 4 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** The comment-box CTA in a printed panel. */
export const CommentCta: React.FC<{ f: number; word: string; typeAt: number; sendAt: number }> = ({ f, word, typeAt, sendAt }) => {
  const sent = ramp(f, sendAt, 0.25, EASE.back);
  const on = sec(f) >= typeAt;
  return (
    <div>
      <div style={{ height: 96, boxSizing: 'border-box', border: `2.5px solid ${P.ink}`, background: '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 12px 0 28px', marginTop: 4 }}>
        <span style={{ flex: 1, ...type(46, on ? P.ink : P.dim, on ? '0.06em' : 0, 800) }}>
          {on ? <Typed text={word} t={ramp(f, typeAt, 0.35)} /> : 'Add a comment...'}
        </span>
        <InkChip t={Math.max(0.6, sent)} hot={sent > 0.5} size={26} pad="14px 24px">SEND</InkChip>
      </div>
      <div style={{ ...type(21, P.ink2, '0.18em', 700), marginTop: 16, textAlign: 'center', opacity: ramp(f, sendAt + 0.2, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
    </div>
  );
};

/**
 * A clip in colour, started at its own in-point when the beat starts. Scenes are
 * not Sequences (Type7/shell.tsx), so this builds its own from the global frame.
 */
export const Footage: React.FC<{ src: string; f: number; srcIn?: number; style?: React.CSSProperties; fit?: 'cover' | 'contain' }> = ({
  src, f, srcIn = 0, style, fit = 'cover',
}) => {
  const g = useCurrentFrame();
  return (
    <Sequence from={g - f} layout="none">
      <OffthreadVideo src={staticFile(src)} muted startFrom={Math.round(srcIn * FPS)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: fit, ...style }} />
    </Sequence>
  );
};
