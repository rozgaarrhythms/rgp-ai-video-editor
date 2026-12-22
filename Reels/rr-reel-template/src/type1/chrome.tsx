/**
 * Type 1 chrome — the parts of the format that never change between videos.
 *
 * The stage, the section chip, the progress minimap and the caption line are
 * fixed by the format; only their contents vary. The speaker is deliberately
 * NOT here: his treatment is fitted to each shoot (001 sits in front of a
 * recovered room card, 002 is a handheld selfie with no usable room), so each
 * video owns its own Speaker while sharing everything below.
 */
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ramp } from '../DesignSkills/primitives';
import { Gear } from '../DesignSkills/primitives';
import { BAND, C, FONT, FPS } from '../DesignSkills/theme';

export type Section = { label: string; index: number; start: number; end: number };
export type Caption = { text: string; start: number; end: number };

/** Pure black with a faint dot grid, so the void reads as a surface not a hole. */
export const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: C.stage }}>
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${C.dim} 1px, transparent 1px)`,
        backgroundSize: '34px 34px',
        opacity: 0.16,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(115% 68% at 50% 34%, rgba(255,255,255,0.045) 0%, rgba(0,0,0,0) 62%)',
      }}
    />
    {children}
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background:
          'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 84%, rgba(0,0,0,0.5) 100%)',
      }}
    />
  </AbsoluteFill>
);

export const useSecond = (): number => useCurrentFrame() / FPS;

export const SectionChip: React.FC<{ sections: Section[] }> = ({ sections }) => {
  const s = useSecond();
  const frame = useCurrentFrame();
  const active = sections.find((x) => s >= x.start && s < x.end);
  if (!active) return null;

  const local = frame - active.start * FPS;
  const t = ramp(local, 0, 0.45);
  const title = active.index ? `${active.index}. ${active.label}` : active.label;

  return (
    <div
      style={{
        position: 'absolute',
        left: 268,
        top: BAND.chipY,
        display: 'flex',
        alignItems: 'center',
        height: BAND.chipH,
        paddingRight: 34,
        background: C.cardHi,
        borderRadius: 12,
        overflow: 'hidden',
        opacity: t,
        transform: `translateX(${(1 - t) * -26}px)`,
        boxShadow: '0 18px 44px rgba(0,0,0,0.8)',
      }}
    >
      <div style={{ width: 9, height: '100%', background: C.red }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, paddingLeft: 22 }}>
        <Gear size={28} />
        <span
          style={{
            fontFamily: FONT.black,
            fontWeight: 700,
            fontSize: 34,
            color: C.ink,
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </span>
      </div>
    </div>
  );
};

/** Tiny index of the video's sections, showing how far through we are. */
export const Minimap: React.FC<{ sections: Section[]; labels: string[] }> = ({
  sections,
  labels,
}) => {
  const s = useSecond();
  const active = sections.find((x) => s >= x.start && s < x.end);
  if (!active) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        top: BAND.chipY - 26,
        width: 168,
        background: C.card,
        border: `1px solid ${C.border}`,
        borderRadius: 9,
        padding: '11px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 7,
        opacity: 0.92,
      }}
    >
      {labels.map((name, i) => {
        const on = active.index === i + 1;
        return (
          <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div style={{ width: 7, height: 7, borderRadius: 2, background: on ? C.red : C.dim }} />
            <span
              style={{
                fontFamily: FONT.black,
                fontWeight: on ? 700 : 500,
                fontSize: 15,
                color: on ? C.ink : C.dim,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {i + 1}. {name}
            </span>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Captions sit at one fixed y for the whole film, in both speaker modes. That
 * constant is what lets the speaker jump from strip to hero without the cut
 * feeling like a different video.
 */
export const Captions: React.FC<{ captions: Caption[] }> = ({ captions }) => {
  const s = useSecond();
  const cap = captions.find((c) => s >= c.start && s < c.end);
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
          textShadow: '0 4px 26px rgba(0,0,0,0.95), 0 2px 6px rgba(0,0,0,0.9)',
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

/** How much the speaker should own the frame right now. */
export const makeUseHero =
  (heroWindows: [number, number][]) =>
  (): number => {
    const s = useSecond();
    let v = 0;
    for (const [a, b] of heroWindows) {
      const rise = ramp((s - a) * FPS, 0, 0.42);
      const fall = 1 - ramp((s - b) * FPS, 0, 0.42);
      v = Math.max(v, Math.min(rise, fall));
    }
    return v;
  };
