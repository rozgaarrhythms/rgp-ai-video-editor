import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BEATS, BeatId, TOTAL_SECONDS } from './beats';
import { Captions, Footage, Progress, Stage, useMotionOnly } from './shell';
import { FPS } from './theme';
import {
  Cta,
  Eleven,
  Engage,
  Free,
  Game,
  Growth,
  Handles,
  Killer,
  Pull,
  Repo,
  SceneProps,
  Segment,
  Stop,
  Tracker,
} from './scenes';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  repo: Repo,
  growth: Growth,
  free: Free,
  eleven: Eleven,
  handles: Handles,
  engage: Engage,
  killer: Killer,
  tracker: Tracker,
  pull: Pull,
  segment: Segment,
  stop: Stop,
  game: Game,
  cta: Cta,
};

/**
 * Graphics are mounted for their beat and never for longer. Unlike Type 1
 * there is no hero window to hide behind. The footage never leaves except in
 * `killer`, so a graphic that overstayed would simply be sitting on his face.
 *
 * NOT a <Sequence>, deliberately. A Sequence rebases useCurrentFrame() to its
 * own start, and these scenes hang overlays off the live card rectangle, which
 * is a function of the film's absolute time. Under a Sequence every scene
 * measured the card as it looked N seconds after the beat it belongs to and
 * pinned its chip to open air. Slicing the beat here instead keeps
 * useCurrentFrame() global everywhere, and the scene still gets its own local
 * frame as the prop it already took.
 */
const GraphicsLayer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {BEATS.map((b) => {
        const from = Math.round(b.start * FPS);
        const to = Math.round(b.end * FPS);
        if (frame < from || frame >= to) return null;
        const Scene = SCENES[b.id];
        return <Scene key={b.id} frame={frame - from} dur={to - from} />;
      })}
    </AbsoluteFill>
  );
};

/**
 * The bar and the caption are the only two things that survive a motion-only
 * beat, so they fade with it rather than against it. Otherwise the frame goes
 * from "video with furniture" to "furniture floating on black".
 */
const Furniture: React.FC = () => {
  const gone = useMotionOnly();
  return (
    <AbsoluteFill style={{ opacity: 1 - gone * 0.85 }}>
      <Progress />
    </AbsoluteFill>
  );
};

/**
 * TYPE 5: IN-FRAME MOTION.
 *
 * Audio is Manvendra's own mix, passed through untouched: he cleaned the voice and
 * laid the music before handing the file over, so nothing here touches it.
 * The proxies are muted and this is the only sound in the film.
 */
export const LinkedInTool: React.FC = () => {
  useFonts();
  return (
    <Stage>
      <Audio src={staticFile('linkedin/li-audio.wav')} />
      <Footage />
      <Furniture />
      <GraphicsLayer />
      <Captions />
      {/* Top and bottom falloff, so the card never fights the IG chrome. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, transparent 13%, transparent 86%, rgba(0,0,0,0.45) 100%)',
        }}
      />
    </Stage>
  );
};
