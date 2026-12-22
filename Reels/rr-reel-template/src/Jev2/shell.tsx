import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { BEATS, CAPS, FPS as F } from './beats';
import type { Beat, Clone } from './beats';
import { C, CARD, FONT, H, SAFE, W, EASE } from './theme';
import { ramp } from './primitives';

/* ------------------------------------------------------------ beat lookup */

export const beatAt = (frame: number): Beat => {
  const s = frame / F;
  for (let i = BEATS.length - 1; i >= 0; i--) if (s >= BEATS[i].start) return BEATS[i];
  return BEATS[0];
};

/* ------------------------------------------------------------ clone cards */

/**
 * HYPERFRAMES. Each clone treatment is a rectangle on the stage, and all the
 * carded ones share a left edge (36), a width (1008) and a bottom edge (1396).
 * Only the top edge moves - Type 5's invariant, inherited wholesale, because
 * it is the thing that makes a shape change read as a camera decision instead
 * of a cut.
 *
 * `hero` and `pip` break the shared edge on purpose: hero is a full-bleed
 * entrance and pip is furniture, so neither is pretending to be the same
 * camera as the others.
 */
const RECT: Record<Exclude<Clone, 'off' | 'cut'>, { x: number; y: number; w: number; h: number; r: number }> = {
  wide:   { x: CARD.x, y: CARD.bottom - 568,  w: CARD.w, h: 568,  r: CARD.radius },
  square: { x: CARD.x, y: CARD.bottom - 1008, w: CARD.w, h: 1008, r: CARD.radius },
  tall:   { x: CARD.x, y: CARD.bottom - 1260, w: CARD.w, h: 1260, r: CARD.radius },
  hero:   { x: 0,      y: H - 1350,           w: W,      h: 1350, r: 0 },
  pip:    { x: W - 360 - 44, y: SAFE.bottom - 360 - 28, w: 360, h: 360, r: 18 },
};

const SRC: Record<Exclude<Clone, 'off' | 'cut'>, string> = {
  wide: 'jev2/clone-wide.mp4',
  square: 'jev2/clone-square.mp4',
  tall: 'jev2/clone-tall.mp4',
  hero: 'jev2/clone-hero.mp4',
  pip: 'jev2/clone-pip.mp4',
};

/**
 * He is mounted for his beat and never for longer. The proxies are all the
 * same 72s timeline, so `startFrom` keeps lip sync no matter which shape is on
 * screen, and a shape change mid-sentence stays in sync with itself.
 */
export const CloneCard: React.FC = () => {
  const frame = useCurrentFrame();
  const b = beatAt(frame);
  if (b.clone === 'off') return null;

  const local = frame - Math.round(b.start * F);
  // 6 frames in, 5 frames out. Fast enough to read as an edit, not a dissolve.
  const t = Math.min(ramp(local, 0, 0.2, EASE.out),
                     1 - ramp(local, b.dur - 0.17, 0.17, EASE.out));
  if (t <= 0.001) return null;

  if (b.clone === 'cut') {
    // Matted, standing ON the stage rather than in a card. Always right of
    // centre: every diagram in this film is left-anchored (eyebrow at x=60,
    // boxes from x=60-90), so a fixed right-hand slot means a cutout beat
    // never has to negotiate with the drawing beside it.
    const s = 0.97 + 0.03 * t;
    return (
      <AbsoluteFill style={{ opacity: t }}>
        <div style={{
          position: 'absolute', left: 420, top: CARD.bottom - 660,
          width: 660, height: 660, transform: `scale(${s})`, transformOrigin: 'bottom center',
        }}>
          <OffthreadVideo src={staticFile('jev2/clone-cut.mp4')}
            muted style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      </AbsoluteFill>
    );
  }

  const r = RECT[b.clone];
  // Cards grow from their own bottom edge, which is the edge that never moves.
  const s = 0.985 + 0.015 * t;
  return (
    <AbsoluteFill style={{ opacity: t }}>
      <div style={{
        position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h,
        borderRadius: r.r, overflow: 'hidden',
        transform: `scale(${s})`, transformOrigin: 'bottom center',
        border: r.r ? `1.5px solid rgba(255,255,255,0.13)` : 'none',
        boxShadow: r.r ? '0 24px 70px rgba(0,0,0,0.55)' : 'none',
      }}>
        <OffthreadVideo src={staticFile(SRC[b.clone])} muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ b-roll */

const DiogoBroll: React.FC = () => {
  const localFrame = useCurrentFrame();
  const dur = 4.86 - 2.62;
  const t = Math.min(ramp(localFrame, 0, 0.2), 1 - ramp(localFrame, dur - 0.16, 0.16));
  return (
    <div style={{
      position: 'absolute', left: CARD.x, top: 700, width: CARD.w, height: 568,
      borderRadius: CARD.radius, overflow: 'hidden', opacity: t,
      border: '1.5px solid rgba(255,255,255,0.14)',
      transform: `scale(${0.97 + 0.03 * t})`,
    }}>
      <OffthreadVideo src={staticFile('jev2/diogo.mp4')}
        muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};

const BermanBroll: React.FC = () => {
  const localFrame = useCurrentFrame();
  const t = Math.min(ramp(localFrame, 0, 0.3), 1 - ramp(localFrame, 14.6, 0.4));
  return (
    <AbsoluteFill>
      <div style={{
        position: 'absolute', left: 0, top: 560, width: W, height: 608,
        opacity: t * 0.62, filter: 'grayscale(0.35) contrast(1.1)',
      }}>
        <OffthreadVideo src={staticFile('jev2/berman.mp4')}
          muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>
      <div style={{
        position: 'absolute', left: 0, top: 540, width: W, height: 650,
        background: `linear-gradient(${C.stage} 0%, transparent 16%, transparent 82%, ${C.stage} 100%)`,
        opacity: t,
      }} />
    </AbsoluteFill>
  );
};

export const Broll: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={Math.round(2.62 * F)} durationInFrames={Math.round((4.86 - 2.62) * F)}>
        <DiogoBroll />
      </Sequence>
      <Sequence from={Math.round(22.28 * F)} durationInFrames={Math.round((37.28 - 22.28) * F)}>
        <BermanBroll />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- captions */

/**
 * Deliberately subordinate. Fixed position, one line, small mono, no per-word
 * theatrics: the brief is that the MOTION carries the idea, so the caption is
 * an accessibility layer for silent playback, not the subject. If Manvendra wants it
 * gone it is one flag.
 */
export const Captions: React.FC<{ show?: boolean }> = ({ show = true }) => {
  const frame = useCurrentFrame();
  if (!show) return null;
  const s = frame / F;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = Math.min(ramp((s - cap.start) * F, 0, 0.13),
                     1 - ramp((s - cap.start) * F, (cap.end - cap.start) - 0.1, 0.1));
  return (
    <div style={{
      position: 'absolute', left: 90, right: 90, top: SAFE.bottom - 46,
      textAlign: 'center', opacity: t * 0.9,
    }}>
      <span style={{
        fontFamily: FONT.mono, fontSize: 25, lineHeight: 1.34, color: 'rgba(255,255,255,0.82)',
        letterSpacing: '0.01em',
      }}>{cap.text}</span>
    </div>
  );
};

/* --------------------------------------------------------------- furniture */

/** Chapter ticks on the bottom edge. One mark per beat, current one lit. */
export const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const s = frame / F;
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top: SAFE.bottom + 44,
      display: 'flex', gap: 4, alignItems: 'center',
    }}>
      {BEATS.map((b) => {
        const on = s >= b.start && s < b.end;
        const past = s >= b.end;
        return (
          <div key={b.id} style={{
            flex: b.dur, height: on ? 4 : 2,
            background: on ? C.red : past ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.11)',
          }} />
        );
      })}
    </div>
  );
};

export const Handle: React.FC = () => (
  <div style={{
    position: 'absolute', left: 0, right: 0, top: H - 86, textAlign: 'center',
    fontFamily: FONT.mono, fontSize: 20, letterSpacing: '0.22em',
    color: 'rgba(255,255,255,0.33)',
  }}>@ROZGAARRHYTHMS</div>
);

/* ------------------------------------------------------------------- stage */

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.stage, overflow: 'hidden' }}>{children}</AbsoluteFill>
);
