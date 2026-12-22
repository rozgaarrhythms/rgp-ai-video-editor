import React from 'react';
import { CAPS, PUB, TOTAL_SECONDS } from './data';
import { FRAME, HEADLINE, HEADLINE_TO, STICKERS } from './stickers';
import { UgcFilm, ugcFrames } from '../Ugc/kit';

/* 068 GTA 6 Part 1. UGC Sticker style (Type 9 base layer, no motion design). */
export const GTA6P1_FRAMES = ugcFrames(TOTAL_SECONDS);
export const Gta6P1: React.FC = () => (
  <UgcFilm pub={PUB} total={TOTAL_SECONDS} caps={CAPS} zooms={[{ at: 0, s: FRAME.s, x: FRAME.x, y: FRAME.y }]} headline={HEADLINE} headlineTo={HEADLINE_TO} stickers={STICKERS} />
);
