import React from 'react';
import { Reel, reelFrames } from '../Type7/reel';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';

/** 070 MCP CODE MODE: AI clone, the 011 Apple Design build (Type 5 band on the Type 7 dark stage). */
export const CODEMODE_FRAMES = reelFrames(TOTAL_SECONDS);
const SCENES = makeScenes(BEATS, WORDS);
export const CodeMode: React.FC = () => (
  <Reel pub="codemode" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
