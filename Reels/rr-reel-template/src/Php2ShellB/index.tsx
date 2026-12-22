import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from '../Php2Shell/scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

export const PHP2SHELLB_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);

/** 042 PHP2SHELL HOOK B (quiet attack + AI): Type 7 dark patch notice, body shared via src/Php2Shell/scenes.tsx. */
export const Php2ShellB: React.FC = () => (
  <Reel pub="php2shellb" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
