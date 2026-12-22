import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from '../Php2Shell/scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

export const PHP2SHELLA_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);

/** 041 PHP2SHELL HOOK A (scale shock): Type 7 dark patch notice, body shared via src/Php2Shell/scenes.tsx. */
export const Php2ShellA: React.FC = () => (
  <Reel pub="php2shella" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
