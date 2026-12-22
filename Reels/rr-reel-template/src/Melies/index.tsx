import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { ramp } from '../Type7/primitives';
import { BEATS, CAPS, FPS, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

/** The film, then the RR end screen (HARD RULE: every RR video ends on it). */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES + END_FRAMES;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, count: Sc.Count, free: Sc.Free, move: Sc.Move, zooms: Sc.Zooms, light: Sc.Light,
  setups: Sc.Setups, comp: Sc.Comp, viral: Sc.Viral, every: Sc.Every, prompt: Sc.Prompt, cta: Sc.Cta,
};

/** Apple Vision at 2 fps over 10.5-30 s (data/face_rects.txt). */
const FACE = { srcW: 1920, srcH: 1080, cx: 891, eye: 350 };

/** Type 5 captions: one fixed line at y 1432, Helvetica Neue Bold 54. Locked caption
 * style, exempt from the house face. Everything else in this film is Plus Jakarta Sans. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{cap.text}</span>
    </div>
  );
};

/** Type 5's progress bar, drawn ON the shared card bottom edge. */
const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

/**
 * 012 MELIES, Type 5 In-Frame Motion. He never leaves the room he shot in:
 * one full-frame proxy reframed wide / square / tall on Type 5's shared edge
 * (36, 1008, 1396). Off before 10.08 s: Google Flow replaced his hair in the
 * first part, so those beats are the website and motion only.
 */
export const Melies: React.FC = () => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile('melies/mix.wav')} />
      {main ? (
        <>
          <Speaker beats={BEATS} src="melies/speaker.mp4" face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
