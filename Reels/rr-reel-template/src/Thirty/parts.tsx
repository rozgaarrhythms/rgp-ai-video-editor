import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT } from '../Type7/theme';
import { ramp } from '../Type7/primitives';

/*
 * Shared by 050 Thirty (src/Thirty) and 051 ToolPage (src/ToolPage): RR's own
 * covers as proof, and the checklist row that goes red to green.
 */
export const GREEN = '#3DDC84';
export const L = 80, R = 1000, RL = 887, EY = 262;

export const Cover: React.FC<{ id: string; x: number; y: number; w: number; t?: number; grey?: number; style?: React.CSSProperties }> = ({
  id, x, y, w, t = 1, grey = 0, style,
}) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: (w * 16) / 9, borderRadius: 12, overflow: 'hidden',
    border: `1.5px solid ${C.hair}`, opacity: t, boxShadow: '0 24px 60px rgba(0,0,0,0.6)', boxSizing: 'border-box', ...style,
  }}>
    <Img src={staticFile(`rrcovers/${id}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: `grayscale(${grey}) brightness(${1 - 0.5 * grey})` }} />
  </div>
);

export const Mark: React.FC<{ ok: number; size?: number }> = ({ ok, size = 30 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
    <circle cx="12" cy="12" r="10.5" fill={ok > 0.5 ? GREEN : 'none'} stroke={ok > 0.5 ? GREEN : C.red} strokeWidth="2" />
    {ok > 0.5
      ? <path d="M7 12.5l3.2 3.2L17 9" stroke="#06140C" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke={C.red} strokeWidth="2.4" strokeLinecap="round" />}
  </svg>
);

/**
 * Checklist rows. Each lands red at `showAt + i*stagger`, then flips green in
 * order across `greenAt .. greenAt + span`. Labels optional; without them a row
 * is a bar, so no count or title is ever asserted on screen.
 */
export const Rows: React.FC<{
  f: number; x: number; y: number; w: number; n: number; gap?: number; showAt: number; stagger?: number;
  greenAt: number; span: number; labels?: string[]; size?: number;
}> = ({ f, x, y, w, n, gap = 46, showAt, stagger = 0.05, greenAt, span, labels, size = 30 }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const t = ramp(f, showAt + i * stagger, 0.25);
      const ok = ramp(f, greenAt + (i * span) / Math.max(1, n), 0.12);
      return (
        <div key={i} style={{ position: 'absolute', left: x, top: y + i * gap, width: w, display: 'flex', alignItems: 'center', gap: 16,
          opacity: t, transform: `translateX(${(1 - t) * 14}px)` }}>
          <Mark ok={ok} size={size} />
          {labels ? (
            <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: size, color: ok > 0.5 ? C.ink : C.muted, whiteSpace: 'nowrap' }}>{labels[i]}</span>
          ) : (
            <div style={{ height: size * 0.36, borderRadius: 6, width: `${46 + ((i * 37) % 42)}%`, background: ok > 0.5 ? 'rgba(61,220,132,0.55)' : 'rgba(240,49,61,0.45)' }} />
          )}
        </div>
      );
    })}
  </>
);

export const Pop: React.FC<{ f: number; at: number; x: number; y: number; children: React.ReactNode; out?: number }> = ({ f, at, x, y, children, out }) => {
  const t = ramp(f, at, 0.3, EASE.back);
  const o = out === undefined ? 1 : 1 - ramp(f, out, 0.2);
  return t > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t) * o, transform: `scale(${0.85 + 0.15 * t})`, transformOrigin: 'left center' }}>{children}</div>
  ) : null;
};
