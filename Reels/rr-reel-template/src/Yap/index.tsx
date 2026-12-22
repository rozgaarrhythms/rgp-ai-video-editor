/**
 * YAP, Type 2. "A person sits and talks."
 *
 * The footage arrives already assembled by tools/yap_assemble.py, which does
 * the only operation the format allows: removing the parts where nobody is
 * talking. This layer burns in the captions and the opening title, plus the two
 * house variations the creator asked for on top of the base spec: a slow push
 * inside each narrative section, and a warm sweep at the section joins.
 *
 * The push is deliberately slow (1.000 to 1.045 across a whole section, roughly
 * 0.3% per second). Jump cuts only read as intentional when the framing matches
 * either side, so anything faster would break the format. The scale resets only
 * at a section boundary, where the sweep covers it.
 */
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import DATA from './captions.json';
import { BROLL, SHUTTER_VOLUME } from './broll';

export const FPS = 30;
export const TOTAL_FRAMES = 2972;

type Caption = { text: string; start: number; end: number; pos: string; color: string };
const CAPTIONS = DATA.captions as Caption[];

/* ── tunables, mirrored into the spec markdown after every render ────────── */
export const SPEC = {
  captionSize: 98,          // was 121; reads on a phone without shouting
  captionWeight: 700,
  captionTracking: '-0.01em',
  titleHugeSize: 150,
  titleSmallSize: 44,
  titleTop: 258,            // just inside the 250px Instagram top chrome
  titleOut: 4.8,
  accent: '#FFC531',        // second colour, warm against the pink room
  pushTo: 1.045,            // slow push across a section
  leakDur: 0.45,
  // While the title is up he is pushed straight down out of it. A pure
  // translate, not a scale: scaling up to fill the gap moves his head back
  // toward the headline, which is the opposite of what is wanted. The strip
  // this exposes at the very top sits inside Instagram's 250px chrome, so it
  // is never seen; a dark fill there doubles as a scrim for the title.
  titleDropY: 150,
};

/** Narrative section starts. A sweep lands on each, and the push resets. */
const SECTIONS = [0, 11.54, 20.26, 45.42, 55.36, 70.34, 82.32, 88.06];

const useYapFonts = (): void => {
  const [handle] = React.useState(() => delayRender('Poppins'));
  React.useEffect(() => {
    Promise.all(
      [
        ['Poppins', '600', 'normal', 'Poppins-SemiBold.ttf'],
        ['Poppins', '700', 'normal', 'Poppins-Bold.ttf'],
        ['Poppins', '600', 'italic', 'Poppins-SemiBoldItalic.ttf'],
      ].map(([family, weight, style, file]) =>
        new FontFace(family, `url(${staticFile(`yap/fonts/${file}`)})`, { weight, style })
          .load()
          .then((f) => document.fonts.add(f))
      )
    )
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);
};

const sectionAt = (t: number): { start: number; end: number } => {
  let i = 0;
  while (i + 1 < SECTIONS.length && SECTIONS[i + 1] <= t) i += 1;
  return { start: SECTIONS[i], end: SECTIONS[i + 1] ?? TOTAL_FRAMES / FPS };
};

/**
 * The video plate: slow push, plus a downward shift while the title is up so
 * the headline is not sitting on his head. Scaling up alongside the shift keeps
 * the frame filled, since a bare translate would expose the top edge.
 */
const Plate: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const { start, end } = sectionAt(t);
  const push = interpolate(t, [start, end], [1, SPEC.pushTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const drop = interpolate(t, [SPEC.titleOut - 0.75, SPEC.titleOut - 0.05], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const shiftY = SPEC.titleDropY * drop;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0B0A0C' }}>
      {shiftY > 1 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 0,
            height: shiftY + 6,
            background: 'linear-gradient(to bottom, #050406 0%, #14101A 100%)',
          }}
        />
      )}
      <OffthreadVideo
        src={staticFile('yap/stage.mp4')}
        style={{
          width: '100%',
          height: '100%',
          transform: `translateY(${shiftY}px) scale(${push})`,
          transformOrigin: 'center center',
        }}
      />
    </AbsoluteFill>
  );
};

/** A warm streak crossing the frame on a section join. Screen-blended, ~0.45s. */
const LightLeak: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const hit = SECTIONS.find((s) => s > 0 && t >= s && t < s + SPEC.leakDur);
  if (hit === undefined) return null;

  const p = (t - hit) / SPEC.leakDur;
  const x = interpolate(p, [0, 1], [-30, 130]);
  const fade = Math.sin(p * Math.PI);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: fade * 0.9 }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(102deg,
            rgba(255,255,255,0) ${x - 34}%,
            rgba(255,186,110,0.42) ${x - 9}%,
            rgba(255,238,198,0.80) ${x}%,
            rgba(255,170,86,0.38) ${x + 12}%,
            rgba(255,255,255,0) ${x + 38}%)`,
        }}
      />
      <AbsoluteFill style={{ background: 'rgba(255,224,170,0.10)', opacity: fade }} />
    </AbsoluteFill>
  );
};

/**
 * One word at a time. Pops in with a small overshoot and cuts out. No outline
 * and no box; a soft shadow only, because the word sits over his shirt and
 * hands rather than clean background.
 */
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const cap = CAPTIONS.find((c) => t >= c.start && t < c.end + 0.06);
  if (!cap) return null;

  const local = frame - Math.round(cap.start * FPS);
  const pop = spring({ frame: local, fps, config: { damping: 11, mass: 0.42, stiffness: 190 } });
  const scale = interpolate(pop, [0, 1], [0.66, 1]);
  const y = cap.pos === 'high' ? DATA.highY : DATA.lowY;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: y - SPEC.captionSize * 0.72,
        textAlign: 'center',
        transform: `scale(${scale})`,
        opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }),
      }}
    >
      <span
        style={{
          fontFamily: 'Poppins, "Helvetica Neue", sans-serif',
          fontWeight: SPEC.captionWeight,
          fontSize: SPEC.captionSize,
          letterSpacing: SPEC.captionTracking,
          color: cap.color,
          textShadow:
            cap.color === '#FFFFFF'
              ? '0 5px 26px rgba(0,0,0,0.55), 0 2px 7px rgba(0,0,0,0.45)'
              : '0 5px 26px rgba(255,255,255,0.45)',
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

/** Top-left, small / huge / small, one line italic. The huge word takes the accent. */
const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t > SPEC.titleOut) return null;

  const inT = interpolate(frame, [2, 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outT = interpolate(t, [SPEC.titleOut - 0.3, SPEC.titleOut], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const o = inT * outT;
  const small: React.CSSProperties = {
    fontFamily: 'Poppins, sans-serif',
    fontWeight: 600,
    fontSize: SPEC.titleSmallSize,
    color: '#FFFFFF',
    letterSpacing: '-0.01em',
    textShadow: '0 4px 22px rgba(0,0,0,0.65)',
    lineHeight: 1.15,
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 74,
        top: SPEC.titleTop,
        opacity: o,
        transform: `translateY(${(1 - inT) * 18}px)`,
      }}
    >
      <div style={small}>if your office sends you to</div>
      <div
        style={{
          fontFamily: 'Poppins, sans-serif',
          fontWeight: 700,
          fontSize: SPEC.titleHugeSize,
          color: SPEC.accent,
          letterSpacing: '-0.045em',
          lineHeight: 0.94,
          margin: '4px 0 2px',
          textShadow: '0 8px 34px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)',
        }}
      >
        GURGAON
      </div>
      <div style={{ ...small, fontStyle: 'italic' }}>for a week, what to actually do</div>
    </div>
  );
};

/**
 * A cutaway. The picture is replaced; the speaker's audio underneath is
 * untouched because it lives on the plate's own track and keeps playing.
 *
 * Horizontal clips are centred at full width on black rather than cropped, so
 * nothing is thrown away and the caption lands on the black band below.
 */
const Cutaway: React.FC<{ file: string; orient: 'V' | 'H' }> = ({ file, orient }) => (
  <AbsoluteFill style={{ background: '#000' }}>
    <OffthreadVideo
      src={staticFile(`yap/broll/${file}`)}
      muted
      style={
        orient === 'V'
          ? { width: '100%', height: '100%', objectFit: 'cover' }
          : { position: 'absolute', top: '50%', left: 0, width: '100%', transform: 'translateY(-50%)' }
      }
    />
  </AbsoluteFill>
);

const useOnBroll = (): boolean => {
  const t = useCurrentFrame() / FPS;
  return BROLL.some((b) => t >= b.start && t < b.start + b.dur);
};

const Body: React.FC = () => {
  const onBroll = useOnBroll();
  return (
    <>
      {/* Kept mounted so its audio track never stops, just hidden. */}
      <AbsoluteFill style={{ opacity: onBroll ? 0 : 1 }}>
        <Plate />
        <LightLeak />
      </AbsoluteFill>
      {BROLL.map((b) => (
        <Sequence
          key={b.file + b.start}
          from={Math.round(b.start * FPS)}
          durationInFrames={Math.round(b.dur * FPS)}
          layout="none"
        >
          <Cutaway file={b.file} orient={b.orient} />
        </Sequence>
      ))}
      {/* A soft shutter marks each cut in, the way a real edit would. */}
      {BROLL.map((b) => (
        <Sequence
          key={'sfx' + b.start}
          from={Math.max(0, Math.round(b.start * FPS) - 2)}
          durationInFrames={18}
          layout="none"
        >
          <Audio src={staticFile('yap/shutter.mp3')} volume={SHUTTER_VOLUME} />
        </Sequence>
      ))}
    </>
  );
};

export const Yap: React.FC = () => {
  useYapFonts();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Body />
      <TitleCard />
      <Captions />
    </AbsoluteFill>
  );
};
