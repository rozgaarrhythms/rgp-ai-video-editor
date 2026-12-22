import React from 'react';
import type { SceneProps } from '../Type7/shell';
import { PrintFilm, printFrames } from '../Print/film';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

export const TOTAL_FRAMES = printFrames(TOTAL_SECONDS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, repo: Sc.Repo, lists: Sc.Lists, rules: Sc.Rules, inside: Sc.Inside, gemini: Sc.Gemini, gemrpd: Sc.GemRpd,
  groq: Sc.Groq, mistral: Sc.Mistral, cloud: Sc.Cloud, zai: Sc.Zai, hfoll: Sc.HfOll, nvidia: Sc.Nvidia, openr: Sc.OpenR,
  count: Sc.Count, swap: Sc.Swap, perfect: Sc.Perfect, cta: Sc.Cta,
};

/** 021 FREE LLM APIs, Type 5 printed on beige graph paper (the 011 V3-light style, shared kit src/Print/). */
export const FreeLLM: React.FC = () => (
  <PrintFilm beats={BEATS} caps={CAPS} face={FACE} totalSeconds={TOTAL_SECONDS} scenes={SCENES}
    bulletin="021" speaker="freellm/speaker.mp4" mix="freellm/mix.wav" monoUntil={1.85} />
);
