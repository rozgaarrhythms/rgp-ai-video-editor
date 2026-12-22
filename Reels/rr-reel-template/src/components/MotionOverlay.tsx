import React from 'react';
import { AbsoluteFill, interpolate, Video } from 'remotion';
import { staticFile } from 'remotion';
import { SceneContent } from '../types';
import { MotionCard } from './MotionCard';

type Props = {
  content: SceneContent;
  frame: number;
  fps: number;
};

export const MotionOverlay: React.FC<Props> = ({ content, frame, fps }) => {
  if (!content) return null;

  const opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: 'clamp' });

  // B-roll: full screen video from Higgsfield / Nano Banana
  if (content.type === 'broll') {
    return (
      <AbsoluteFill style={{ opacity }}>
        <Video
          src={staticFile(`broll/${content.src}`)}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </AbsoluteFill>
    );
  }

  // Text card: full screen color-blocked panel
  return (
    <AbsoluteFill
      style={{
        background: content.bg,
        opacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-start',
        padding: '0 80px',
      }}
    >
      <MotionCard content={content} frame={frame} fps={fps} size="full" />
    </AbsoluteFill>
  );
};
