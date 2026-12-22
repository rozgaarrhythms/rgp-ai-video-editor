import React from 'react';
import { Composition } from 'remotion';
import { SplitScreen, TOTAL_FRAMES } from './SplitScreen';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="SplitScreen"
    component={SplitScreen}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={TOTAL_FRAMES}
  />
);

