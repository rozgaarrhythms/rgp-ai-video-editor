import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { Captions, Falloff, GraphicsLayer, Handle, Progress, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { BEATS, CAPS, FPS, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

/** The film, then the RR end screen. Every RR video ends on it (Manvendra's rule). */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES + END_FRAMES;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  launch: Sc.Launch, laptop: Sc.Laptop, name: Sc.Name, inside: Sc.Inside, always: Sc.Always,
  muse: Sc.Muse, work: Sc.Work, identity: Sc.Identity, apps: Sc.Apps, goal: Sc.Goal,
  tasks: Sc.Tasks, keeps: Sc.Keeps, feedback: Sc.Feedback, pr: Sc.Pr, live: Sc.Live,
  plans: Sc.Plans, included: Sc.Included, cta: Sc.Cta,
};

/** Apple Vision at 2 fps, every take (data/face_rects.txt). One point, as on Top 6. */
const FACE = { srcW: 1920, srcH: 1080, cx: 960, eye: 312 };

/**
 * 016 OPENAI DOTS. Type 7, third build, with /brag (slim) on the motion beats.
 *
 * Same layer order as Jev 2 and Top 6: the speaker sits UNDER the graphics so
 * a mechanism can cross him, and he is never cut out of the street. Audio is
 * one pre-mixed file: voice untouched, the root bg-music.mp3 19 dB down and
 * lifted to carry the end screen, six cues.
 */
export const Dots: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile('dots/mix.wav')} />
      {main ? (
        <>
          <Speaker beats={BEATS} src="dots/speaker.mp4" face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <Captions caps={CAPS} show={captions} />
          <Progress beats={BEATS} />
          <Handle />
          <Falloff />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
