import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { BEATS, TOTAL_SECONDS } from './beats';
import { CAPTIONS } from './captions';
import { ramp } from './primitives';
import { BAND, C, CARD, CARD_H, CARD_SRC, FONT, FPS, Layout, SHADOW } from './theme';

export const useSecond = (): number => useCurrentFrame() / FPS;

/** How long a reframe takes. */
const REFRAME = 0.44;

/**
 * Subject anchor per proxy crop.
 * The subject sits at X = 948 of 1920 (49.4%).
 * In square & tall crops, the crop window was centered directly on 948, so the subject is dead center (50.0%).
 */
const SUBJECT_X: Record<Layout, string> = {
  wide: '49.4%',
  square: '50.0%',
  tall: '50.0%',
  motion: '49.4%',
};

export const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.stage }}>
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${C.dim} 1px, transparent 1px)`,
        backgroundSize: '34px 34px',
        opacity: 0.14,
      }}
    />
    {children}
  </AbsoluteFill>
);

type Frame = { layout: Layout; t: number };

/** The layout right now, plus how far through the reframe out of the previous one. */
export const useReframe = (): { from: Frame; to: Frame; t: number } => {
  const s = useSecond();
  let i = BEATS.findIndex((b) => s >= b.start && s < b.end);
  if (i < 0) i = s < 0 ? 0 : BEATS.length - 1;
  const cur = BEATS[i];
  const prev = BEATS[Math.max(0, i - 1)];
  const t = ramp((s - cur.start) * FPS, 0, REFRAME);
  return { from: { layout: prev.layout, t: 1 - t }, to: { layout: cur.layout, t }, t };
};

/** 1 while the graphics own the whole frame and the footage is gone. */
export const useMotionOnly = (): number => {
  const { from, to, t } = useReframe();
  const a = from.layout === 'motion' ? 1 : 0;
  const b = to.layout === 'motion' ? 1 : 0;
  return a + (b - a) * t;
};

/** The card's live rectangle. */
export const useCardRect = (): { x: number; y: number; w: number; h: number } => {
  const { from, to, t } = useReframe();
  const h = CARD_H[from.layout] + (CARD_H[to.layout] - CARD_H[from.layout]) * t;
  return { x: CARD.x, y: CARD.bottom - h, w: CARD.w, h };
};

/**
 * THE FOOTAGE CARD.
 *
 * Subject stays in his room. The card reframes smoothly across 16:9, 1:1, and 4:5,
 * sharing the locked bottom edge at y = 1396.
 */
export const Footage: React.FC = () => {
  const frame = useCurrentFrame();
  const { from, to, t } = useReframe();
  const rect = useCardRect();
  const gone = useMotionOnly();

  // Subtle 3.5% camera drift across the reel
  const drift = 1.0 + (frame / (FPS * TOTAL_SECONDS)) * 0.035;

  const layers: Array<[Layout, number]> =
    from.layout === to.layout ? [[to.layout, 1]] : [[from.layout, 1 - t], [to.layout, t]];

  return (
    <div
      style={{
        position: 'absolute',
        left: rect.x,
        top: rect.y + gone * 46,
        width: rect.w,
        height: rect.h,
        borderRadius: CARD.radius,
        overflow: 'hidden',
        opacity: 1 - gone,
        transform: `scale(${1 - gone * 0.04})`,
        boxShadow: SHADOW.card,
      }}
    >
      {layers.map(([layout, o]) => (
        <OffthreadVideo
          key={layout}
          src={staticFile(CARD_SRC[layout])}
          muted
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: `${SUBJECT_X[layout]} 50%`,
            opacity: o,
            transform: `scale(${drift})`,
          }}
        />
      ))}
      {/* Hairline border */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: CARD.radius,
          border: '1.2px solid rgba(255,255,255,0.12)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

/**
 * Progress bar locked to the card's bottom edge (y = 1394).
 */
export const Progress: React.FC = () => {
  const s = useSecond();
  const p = Math.min(1, Math.max(0, s / TOTAL_SECONDS));
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.x,
        top: CARD.bottom - 2,
        width: CARD.w,
        height: 5,
        borderRadius: 3,
        background: 'rgba(255,255,255,0.12)',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: `${p * 100}%`, height: '100%', background: C.red }} />
    </div>
  );
};

/**
 * Fixed baseline captions below the card.
 */
export const Captions: React.FC = () => {
  const s = useSecond();
  const cap = CAPTIONS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;

  const local = (s - cap.start) * FPS;
  const t = ramp(local, 0, 0.08);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: BAND.captionY,
        textAlign: 'center',
        opacity: t,
        transform: `translateY(${(1 - t) * 6}px)`,
        padding: '0.05em 0.18em 0.25em 0.05em',
      }}
    >
      <span
        style={{
          fontFamily: FONT.black,
          fontWeight: 800,
          fontSize: 52,
          lineHeight: 1.05,
          color: C.ink,
          letterSpacing: '-0.02em',
          textShadow: SHADOW.caption,
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

