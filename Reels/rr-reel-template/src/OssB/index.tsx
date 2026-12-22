import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from '../OssScanner/scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

export const OSSB_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);

/** OSS Scanner Hook B: Type 7 dark, body shared via src/OssScanner/scenes.tsx. */
export const OssB: React.FC = () => (
  <Reel pub="ossb" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
