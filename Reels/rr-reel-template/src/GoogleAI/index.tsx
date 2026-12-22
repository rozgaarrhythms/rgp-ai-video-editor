import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BEATS, BeatId, TOTAL_SECONDS } from './beats';
import { Captions, Footage, Progress, Stage, useMotionOnly } from './shell';
import { FPS } from './theme';
import {
  Breach,
  Contrast,
  Cta,
  Dossier,
  Governance,
  ModelReveal,
  Patch,
  Provoke,
  Restricted,
  SceneProps,
  Weapon,
} from './scenes';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  breach: Breach,
  weapon: Weapon,
  contrast: Contrast,
  governance: Governance,
  model: ModelReveal,
  patch: Patch,
  restricted: Restricted,
  provoke: Provoke,
  dossier: Dossier,
  cta: Cta,
};

/**
 * Graphics are mounted for their beat and never for longer.
 * Keeps useCurrentFrame() global so scenes can hang overlays off the live card rect.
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

const Furniture: React.FC = () => {
  const gone = useMotionOnly();
  return (
    <AbsoluteFill style={{ opacity: 1 - gone * 0.85 }}>
      <Progress />
    </AbsoluteFill>
  );
};

/**
 * TYPE 5: IN-FRAME MOTION — Google AI Hacked Three Companies.
 *
 * Audio is Manvendra's original mix, passed through untouched.
 * The proxies are muted and this is the only audio in the reel.
 */
export const GoogleAITool: React.FC = () => {
  useFonts();
  return (
    <Stage>
      <Audio src={staticFile('googleai/googleai-audio.wav')} />
      <Footage />
      <Furniture />
      <GraphicsLayer />
      <Captions />
      {/* Top and bottom gradient falloff for IG chrome */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, transparent 14%, transparent 85%, rgba(0,0,0,0.5) 100%)',
        }}
      />
    </Stage>
  );
};

