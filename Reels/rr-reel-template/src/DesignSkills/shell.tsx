import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { HERO_WINDOWS, SECTIONS } from './beats';
import { Gear, ramp } from './primitives';
import { BAND, C, CARD, FONT, FPS, H, PLATE, SPEAKER_MODE, ThemeName, W, themeVars } from './theme';
import { CAPTIONS } from './captions';

const SKILLS = ['Impeccable', 'Taste', 'Emil Kowalski'];

/** Pure black with a faint dot grid, so the void reads as a surface not a hole. */
export const Stage: React.FC<{ theme?: ThemeName; children?: React.ReactNode }> = ({
  theme = 'dark',
  children,
}) => (
  // themeVars puts the palette on the root; every C.x below resolves against it.
  <AbsoluteFill style={{ ...themeVars(theme), background: C.stage }}>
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
          `radial-gradient(115% 68% at 50% 34%, ${C.lift} 0%, transparent 62%)`,
      }}
    />
    {children}
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background:
          `linear-gradient(to bottom, ${C.vigTop} 0%, transparent 14%, transparent 84%, ${C.vigBot} 100%)`,
      }}
    />
  </AbsoluteFill>
);

const useSecond = (): number => useCurrentFrame() / FPS;

export const SectionChip: React.FC = () => {
  const s = useSecond();
  const frame = useCurrentFrame();
  const active = SECTIONS.find((x) => s >= x.start && s < x.end);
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
        boxShadow: C.shadowChip,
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

/** Tiny index of the three skills, mirroring the hook card. Shows progress. */
export const Minimap: React.FC = () => {
  const s = useSecond();
  const active = SECTIONS.find((x) => s >= x.start && s < x.end);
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
      {SKILLS.map((name, i) => {
        const on = active.index === i + 1;
        return (
          <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <div
              style={{
                width: 7,
                height: 7,
                borderRadius: 2,
                background: on ? C.red : C.dim,
              }}
            />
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
          textShadow: C.capShadow,
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

const heroAmount = (s: number): number => {
  let v = 0;
  for (const [a, b] of HERO_WINDOWS) {
    const rise = ramp((s - a) * FPS, 0, 0.42);
    const fall = 1 - ramp((s - b) * FPS, 0, 0.42);
    v = Math.max(v, Math.min(rise, fall));
  }
  return v;
};

/** How much the motion zone should get out of the way right now. */
export const useHero = (): number => heroAmount(useSecond());

/**
 * The recording's own room, graded down to a backdrop, with rounded top
 * corners and a straight bottom running off the frame. The speaker is anchored
 * above its top edge so he reads as standing in front of it rather than
 * trapped inside it. Fades out for hero, where the void is the better stage.
 */
const RoomCard: React.FC<{ hero: number }> = ({ hero }) => {
  const frame = useCurrentFrame();
  const drift = 1.02 + (frame / (FPS * 97)) * 0.05;
  const t = 1 - hero;

  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.left,
        top: CARD.top,
        width: CARD.width,
        height: H - CARD.top + CARD.bleed,
        borderRadius: `${CARD.radius}px ${CARD.radius}px 0 0`,
        overflow: 'hidden',
        opacity: t,
        transform: `translateY(${hero * 40}px)`,
        boxShadow: C.shadowCard,
      }}
    >
      <img
        src={staticFile('speaker/001-room-card.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${drift})`,
        }}
      />
      {/* Hairline top edge so the rounded corners read against pure black. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: `${CARD.radius}px ${CARD.radius}px 0 0`,
          border: `1px solid ${C.cardEdge}`,
          borderBottom: 'none',
        }}
      />
    </div>
  );
};

export const Speaker: React.FC = () => {
  const h = useHero();
  const scale =
    SPEAKER_MODE.strip.scale + (SPEAKER_MODE.hero.scale - SPEAKER_MODE.strip.scale) * h;
  const headY = SPEAKER_MODE.strip.headY + (SPEAKER_MODE.hero.headY - SPEAKER_MODE.strip.headY) * h;

  const left = W / 2 - PLATE.anchorX * scale;
  const top = headY - PLATE.anchorY * scale;

  return (
    <AbsoluteFill>
      <RoomCard hero={h} />
      {/* Warm ground glow: separates the cutout from the card behind it. */}
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 520,
          top: headY + 100,
          width: 1040,
          height: 760,
          background:
            `radial-gradient(50% 50% at 50% 50%, ${C.halo} 0%, transparent 70%)`,
          filter: 'blur(16px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: PLATE.w * scale,
          height: PLATE.h * scale,
          // Dark lifts him with a warm halo. Light grounds him with a shadow.
          // Same job, opposite mechanism; a halo is invisible on beige.
          filter: C.speakerFx,
        }}
      >
        <OffthreadVideo
          src={staticFile('speaker/001-cutout.webm')}
          transparent
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </AbsoluteFill>
  );
};
