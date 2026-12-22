import React from 'react';
import type { SceneProps } from '../Type7/shell';
import { PrintFilm, printFrames } from '../Print/film';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

export const TOTAL_FRAMES = printFrames(TOTAL_SECONDS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, creator: Sc.Creator, redact: Sc.Redact, share: Sc.Share, scroll: Sc.Scroll,
  post: Sc.Post, replicate: Sc.Replicate, cta: Sc.Cta,
};

/** 023 PROMPT MOTION, Type 5 printed on beige graph paper (shared kit src/Print/). The site is never named on screen. */
export const PromptMotion: React.FC = () => (
  <PrintFilm beats={BEATS} caps={CAPS} face={FACE} totalSeconds={TOTAL_SECONDS} scenes={SCENES}
    bulletin="023" speaker="promptmotion/speaker.mp4" mix="promptmotion/mix.wav" monoUntil={3.4} />
);
