import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { TOTAL_FRAMES } from './beats';
import { JevShell } from './shell';

export { TOTAL_FRAMES };

export const JevModel: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#070707' }}>
      {/* Pristine 48kHz Stereo Audio */}
      <Audio src={staticFile('jev/jev-audio.wav')} />

      {/* Visual Shell */}
      <JevShell />
    </AbsoluteFill>
  );
};

