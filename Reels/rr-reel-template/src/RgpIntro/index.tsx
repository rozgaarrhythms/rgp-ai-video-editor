import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

/** 072 RGP INTRO (Instagram Ep 1): AI clone, the 011 Apple Design build (Type 5 band on the Type 7 dark stage). */
export const RGPINTRO_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);
export const RgpIntro: React.FC = () => (
  <Reel pub="rgpintro" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
