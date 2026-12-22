/**
 * 077 SIX DEGREES BEHIND THE SCENES, Type 2 (Yap). Manvendra's own 4K take, cropped 9:16 on his face, dead air,
 * repeats and the long "I have created a ... page" list removed by tools/yap_assemble.py
 * (Main Files- RR/Six Degrees Behind the Scenes (077)/data/edl.json).
 *
 * Copied from src/Yap (the GGN reference) with 077's data. Differences, both from Manvendra / the CEO:
 *  - captions sit at the LOWEST safe line (y 1450) instead of measured placement. Manvendra's rule is chest level,
 *    but this framing is a tight head shot: his chest starts below y 1640, under Instagram's UI, so 1450 is
 *    the closest the safe zone allows. It sits on his chin, clear of eyes and mouth
 *  - two full-screen proof cutaways (the Claude app's session list, the CEO's message with "From: RR Content
 *    Repository" marked), each with the house shutter on the way in (baked into the final mix at mux)
 * Audio: the final mix (voice + bg-music.mp3, levelled) is muxed by ffmpeg; this render is picture only.
 */
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import DATA from './captions.json';

export const FPS = 30;
export const STAGE_S = 49.1333;
export const SIXDEG_FRAMES = Math.round(STAGE_S * FPS) + END_FRAMES;

type Cap = { text: string; start: number; end: number };
const CAPTIONS = DATA.captions as Cap[];

export const SPEC = {
  captionSize: 98, captionWeight: 700, captionTracking: '-0.01em', captionY: 1450,
  titleHugeSize: 150, titleSmallSize: 44, titleTop: 258, titleOut: 4.6,
  accent: '#FFC531',   // warm yellow against the pink room (house variation)
  pushTo: 1.045, leakDur: 0.45, titleDropY: 150,
};
/** Narrative sections: hook, the sessions, the proof, the CEO, the payoff. */
const SECTIONS = [0, 11.7, 22.3, 28.4, 35.6, 43.8];
/** Cutaways (stage seconds). Budget: 13.9 s of 49.1 s = 28%, inside the 30% the format allows. */
export const BROLL = [
  { kind: 'rec' as const, start: 23.9, dur: 4.5, over: 'a chat which I have named as thumbnail designer' },
  { kind: 'shot' as const, start: 33.26, dur: 9.44, over: 'the thumbnail designer has triggered the CEO ... the message' },
];

const useYapFonts = (): void => {
  const [handle] = React.useState(() => delayRender('Poppins'));
  React.useEffect(() => {
    Promise.all(
      [['Poppins', '600', 'normal', 'Poppins-SemiBold.ttf'], ['Poppins', '700', 'normal', 'Poppins-Bold.ttf'], ['Poppins', '600', 'italic', 'Poppins-SemiBoldItalic.ttf']].map(
        ([family, weight, style, file]) => new FontFace(family, `url(${staticFile(`yap/fonts/${file}`)})`, { weight, style }).load().then((f) => document.fonts.add(f)),
      ),
    ).then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);
};

const sectionAt = (t: number) => {
  let i = 0;
  while (i + 1 < SECTIONS.length && SECTIONS[i + 1] <= t) i += 1;
  return { start: SECTIONS[i], end: SECTIONS[i + 1] ?? STAGE_S };
};

const Plate: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const { start, end } = sectionAt(t);
  const push = interpolate(t, [start, end], [1, SPEC.pushTo], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const drop = interpolate(t, [SPEC.titleOut - 0.75, SPEC.titleOut - 0.05], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shiftY = SPEC.titleDropY * drop;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0B0A0C' }}>
      {shiftY > 1 && <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: shiftY + 6, background: 'linear-gradient(to bottom, #050406 0%, #14101A 100%)' }} />}
      <OffthreadVideo src={staticFile('sixdeg/stage.mp4')} muted style={{ width: '100%', height: '100%', transform: `translateY(${shiftY}px) scale(${push})`, transformOrigin: 'center center' }} />
    </AbsoluteFill>
  );
};

const LightLeak: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const hit = SECTIONS.find((s) => s > 0 && t >= s && t < s + SPEC.leakDur);
  if (hit === undefined) return null;
  const p = (t - hit) / SPEC.leakDur;
  const x = interpolate(p, [0, 1], [-30, 130]);
  const fade = Math.sin(p * Math.PI);
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', mixBlendMode: 'screen', opacity: fade * 0.9 }}>
      <AbsoluteFill style={{ background: `linear-gradient(102deg, rgba(255,255,255,0) ${x - 34}%, rgba(255,186,110,0.42) ${x - 9}%, rgba(255,238,198,0.80) ${x}%, rgba(255,170,86,0.38) ${x + 12}%, rgba(255,255,255,0) ${x + 38}%)` }} />
    </AbsoluteFill>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / FPS;
  const cap = CAPTIONS.find((c) => t >= c.start && t < c.end + 0.06);
  if (!cap || t >= STAGE_S) return null;
  const local = frame - Math.round(cap.start * FPS);
  const pop = spring({ frame: local, fps, config: { damping: 11, mass: 0.42, stiffness: 190 } });
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: SPEC.captionY - SPEC.captionSize * 0.72, textAlign: 'center', transform: `scale(${interpolate(pop, [0, 1], [0.66, 1])})`, opacity: interpolate(pop, [0, 0.25], [0, 1], { extrapolateRight: 'clamp' }) }}>
      <span style={{ fontFamily: 'Poppins, "Helvetica Neue", sans-serif', fontWeight: SPEC.captionWeight, fontSize: SPEC.captionSize, letterSpacing: SPEC.captionTracking, color: '#FFFFFF', textShadow: '0 5px 26px rgba(0,0,0,0.55), 0 2px 7px rgba(0,0,0,0.45)' }}>{cap.text}</span>
    </div>
  );
};

const TitleCard: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t > SPEC.titleOut) return null;
  const inT = interpolate(frame, [2, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const o = inT * interpolate(t, [SPEC.titleOut - 0.3, SPEC.titleOut], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const small: React.CSSProperties = { fontFamily: 'Poppins, sans-serif', fontWeight: 600, fontSize: SPEC.titleSmallSize, color: '#FFFFFF', letterSpacing: '-0.01em', textShadow: '0 4px 22px rgba(0,0,0,0.65)', lineHeight: 1.15 };
  return (
    <div style={{ position: 'absolute', left: 80, top: SPEC.titleTop, opacity: o, transform: `translateY(${(1 - inT) * 18}px)` }}>
      <div style={small}>my AI team is called</div>
      <div style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 132, color: SPEC.accent, letterSpacing: '-0.045em', lineHeight: 0.94, margin: '4px 0 2px', textShadow: '0 8px 34px rgba(0,0,0,0.7), 0 2px 10px rgba(0,0,0,0.5)' }}>SIX DEGREES</div>
      <div style={{ ...small, fontStyle: 'italic' }}>and it runs everything now</div>
    </div>
  );
};

/** The CEO's message, full width, scrolled so the sheet sits in the safe zone; the From line gets a marker. */
const CeoShot: React.FC = () => {
  const f = useCurrentFrame();
  const k = 1080 / 1179;
  const top = -840;
  const mark = interpolate(f, [30, 42], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('sixdeg/ceo-message.png')} style={{ position: 'absolute', left: 0, top, width: 1080 }} />
      <div style={{ position: 'absolute', left: 150 * k + 8, top: top + 1486 * k - 30, height: 60, width: 520 * k * mark, background: 'rgba(255,214,0,0.42)', borderRadius: 6, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

const Body: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const onBroll = BROLL.some((b) => t >= b.start && t < b.start + b.dur);
  return (
    <>
      <AbsoluteFill style={{ opacity: onBroll ? 0 : 1 }}>
        <Plate />
        <LightLeak />
      </AbsoluteFill>
      {BROLL.map((b) => (
        <Sequence key={b.start} from={Math.round(b.start * FPS)} durationInFrames={Math.round(b.dur * FPS)} layout="none">
          {b.kind === 'rec' ? (
            <AbsoluteFill style={{ background: '#000' }}>
              <OffthreadVideo src={staticFile('sixdeg/rec.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </AbsoluteFill>
          ) : <CeoShot />}
        </Sequence>
      ))}
    </>
  );
};

export const SixDeg: React.FC = () => {
  useYapFonts();
  const main = Math.round(STAGE_S * FPS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {useCurrentFrame() < main ? (
        <>
          <Body />
          <TitleCard />
          <Captions />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
