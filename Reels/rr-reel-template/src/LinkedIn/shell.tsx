import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { BEATS, TOTAL_SECONDS } from './beats';
import { CAPTIONS } from './captions';
import { ramp } from './primitives';
import { BAND, C, CARD, CARD_H, CARD_SRC, FONT, FPS, Layout, SHADOW } from './theme';

export const useSecond = (): number => useCurrentFrame() / FPS;

/** How long a reframe takes. Long enough to read as a move, short enough to land on the word. */
const REFRAME = 0.44;

/**
 * Each proxy is a different crop of the same 4K frame, so a plain object-fit
 * would centre on the frame and drift the subject sideways mid-reframe. These
 * are where he actually sits in each proxy, measured off the 4K master:
 * face centre x = 1632 of 3840.
 */
const SUBJECT_X: Record<Layout, string> = {
  wide: '42.5%',
  square: '45.9%',
  tall: '50%',
  motion: '42.5%',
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
const useReframe = (): { from: Frame; to: Frame; t: number } => {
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

/** The card's live rectangle, so a scene can hang an overlay off its real edge. */
export const useCardRect = (): { x: number; y: number; w: number; h: number } => {
  const { from, to, t } = useReframe();
  const h = CARD_H[from.layout] + (CARD_H[to.layout] - CARD_H[from.layout]) * t;
  return { x: CARD.x, y: CARD.bottom - h, w: CARD.w, h };
};

/**
 * THE FOOTAGE.
 *
 * Manvendra's recording, whole. No matte, no cutout, no plate behind him. The room
 * is the set and it stays in shot. What moves is the card it is framed in:
 * three aspect ratios sharing one bottom edge, eased between on the word that
 * starts the beat.
 *
 * Both the outgoing and incoming crop are mounted through the reframe and
 * cross-dissolved in the same animating rect. Because each carries its own
 * subject-x, his face does not slide during the handover: the frame changes
 * shape around a head that stays put, which is the whole illusion.
 */
export const Footage: React.FC = () => {
  const frame = useCurrentFrame();
  const { from, to, t } = useReframe();
  const rect = useCardRect();
  const gone = useMotionOnly();

  // Never static: a 4% push across the whole film, plus a drop as the graphics
  // take the frame so the handover has somewhere to go.
  const drift = 1.0 + (frame / (FPS * TOTAL_SECONDS)) * 0.04;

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
      {/* Hairline, so the rounded corners read as an edge against the void. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: CARD.radius,
          border: '1px solid rgba(255,244,214,0.14)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

/**
 * A 5px rule on the card's bottom edge, filling left to right across the film.
 *
 * It sits on the one line in the layout that never moves, which is why it can
 * stay put while everything above it changes shape, and in the motion-only
 * beats, where the footage is gone entirely, it is the only thing holding the
 * frame together.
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
        background: 'rgba(255,255,255,0.10)',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: `${p * 100}%`, height: '100%', background: C.red }} />
    </div>
  );
};

/**
 * Captions sit at one fixed y for the whole film, below every card, in every
 * layout. That constant is inherited straight from Type 1 and does the same
 * job here: it is why a 16:9 → 4:5 reframe reads as one continuous video.
 */
export const Captions: React.FC = () => {
  const s = useSecond();
  const cap = CAPTIONS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;

  const local = (s - cap.start) * FPS;
  const t = ramp(local, 0, 0.1);

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: BAND.captionY,
        textAlign: 'center',
        opacity: t,
        transform: `translateY(${(1 - t) * 7}px)`,
      }}
    >
      <span
        style={{
          fontFamily: FONT.black,
          fontWeight: 700,
          fontSize: 54,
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
