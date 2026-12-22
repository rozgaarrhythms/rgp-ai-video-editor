import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

/** 074 PRIVATELM, AI on your phone / no internet: the 011 Apple Design build, under 20 s before the end screen. */
export const PRIVATELM_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);
export const PrivateLm: React.FC = () => (
  <Reel pub="privatelm" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
