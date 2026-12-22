import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BEATS, FPS, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import { Broll, Captions, CloneCard, Handle, Progress, Stage } from './shell';
import { C } from './theme';
import {
  Caveat, Cheaper, Classes, Comment, Cost, Decider, Decides, Emails, Executes,
  Faster, Feed, Flight, Follow, Founder, Inputs, Launch, Lineage, Messy,
  Monolith, NotThat, Pdf, Probs, SceneProps, Sentence, Structured, Terse,
  Tokens, Verbose, Why, YouTube, ZoomOut,
} from './scenes';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  lineage: Lineage, founder: Founder, notthat: NotThat, decider: Decider,
  inputs: Inputs, probs: Probs, launch: Launch, flight: Flight, feed: Feed,
  emails: Emails, classes: Classes, tokens: Tokens, cost: Cost, why: Why,
  verbose: Verbose, sentence: Sentence, terse: Terse, messy: Messy,
  structured: Structured, faster: Faster, cheaper: Cheaper, caveat: Caveat,
  monolith: Monolith, decides: Decides, executes: Executes, zoomout: ZoomOut,
  pdf: Pdf, youtube: YouTube, comment: Comment, follow: Follow,
};

/**
 * NOT a <Sequence>, and this is load-bearing.
 *
 * A Sequence rebases useCurrentFrame() to its own start. Several scenes here
 * hang packets and reticles off the film's absolute time (Packets walks a path
 * by f/FPS, Broll's plate is positioned by absolute seconds), so under a
 * Sequence every one of them would measure time from the wrong origin and
 * render silently wrong. Slicing the beat here keeps useCurrentFrame() global
 * and still hands each scene the local frame it already takes as a prop.
 *
 * Same trap Type 5 hit. Do not "tidy" this into Sequences.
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
        return <Scene key={b.id} f={frame - from} dur={to - from} />;
      })}
    </AbsoluteFill>
  );
};

/**
 * JEV 2. Architecture-driven motion on a near-black stage.
 *
 * Layer order is the whole design: the clone sits UNDER the graphics, so a
 * diagram can cross him and he reads as part of the same board rather than a
 * window pasted on top. He is on screen for 42% of the film and absent for the
 * rest, by beat, never by fade.
 *
 * Audio is the clone track passed through untouched. Every proxy is muted and
 * this is the only sound in the film.
 */
export const Jev2: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  useFonts();
  return (
    <Stage>
      <Audio src={staticFile('jev2/jev2-audio.wav')} />
      <Broll />
      <CloneCard />
      <GraphicsLayer />
      <Captions show={captions} />
      <Progress />
      <Handle />
      {/* Falloff top and bottom so nothing ever fights the IG chrome. */}
      <AbsoluteFill style={{
        pointerEvents: 'none',
        background:
          `linear-gradient(to bottom, ${C.stage} 0%, transparent 11%,` +
          ` transparent 88%, ${C.stage} 100%)`,
      }} />
    </Stage>
  );
};
