import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { META, TOTAL_FRAMES } from './data';
import { SplitScreenShell } from './shell';

export { TOTAL_FRAMES };

export const SplitScreen: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#070707' }}>
      {META.hasAudio && <Audio src={staticFile('split-screen/audio.wav')} />}
      <SplitScreenShell />
    </AbsoluteFill>
  );
};

