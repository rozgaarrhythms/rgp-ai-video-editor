import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

/** 071 AI RELAY: Manvendra's own recording, the 011 Apple Design build (Type 5 band on the Type 7 dark stage). */
export const RELAY_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);
export const Relay: React.FC = () => (
  <Reel pub="relay" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
