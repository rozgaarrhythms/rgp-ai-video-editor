import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

/** 073 RGP EPISODE 2, the music mixes itself (Instagram): 072's look, proofs from this video's own audio. */
export const RGPEP2_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);
export const RgpEp2: React.FC = () => (
  <Reel pub="rgpep2" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
