import React from 'react';
import type { SceneProps } from '../Type7/shell';
import { PrintFilm, printFrames } from '../Print/film';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

export const TOTAL_FRAMES = printFrames(TOTAL_SECONDS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, stars: Sc.Stars, slash: Sc.Slash, story: Sc.Story, motion: Sc.Motion,
  music: Sc.Music, render: Sc.Render, opus: Sc.Opus, cta: Sc.Cta,
};

/** 022 /BRAG, Type 5 printed on beige graph paper (the 011 V3-light style, shared kit src/Print/). */
export const BragSkill: React.FC = () => (
  <PrintFilm beats={BEATS} caps={CAPS} face={FACE} totalSeconds={TOTAL_SECONDS} scenes={SCENES}
    bulletin="022" speaker="brag/speaker.mp4" mix="brag/mix.wav" monoUntil={3.15} />
);
