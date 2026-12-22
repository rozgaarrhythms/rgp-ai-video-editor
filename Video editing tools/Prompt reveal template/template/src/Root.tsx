import React from 'react';
import { Composition } from 'remotion';
import { PromptReveal, TOTAL_FRAMES } from './PromptReveal';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="PromptReveal"
    component={PromptReveal}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={TOTAL_FRAMES}
  />
);
