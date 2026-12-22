import React from 'react';
import { AbsoluteFill, interpolate, spring } from 'remotion';
import { SceneContent } from '../types';
import { MotionCard } from './MotionCard';

type Props = {
  content: SceneContent;
  frame: number;
  fps: number;
};

// Card takes top 60% of frame, speaker shows through bottom 40%
const CARD_HEIGHT_PCT = 60;

export const SplitOverlay: React.FC<Props> = ({ content, frame, fps }) => {
  if (!content || content.type !== 'text-card') return null;

  const position = content.position ?? 'top';

  // Panel slides in from its edge
  const panelP = spring({
    frame,
    fps,
    config: { damping: 280, stiffness: 180, mass: 0.5 },
  });

  const translateY = interpolate(
    panelP,
    [0, 1],
    [position === 'top' ? -100 : 100, 0]
  );

  // Subtle dividing line fades in
  const lineOpacity = interpolate(panelP, [0, 1], [0, 0.25]);

  return (
    <AbsoluteFill>
      {/* Horizontal dividing line */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          [position === 'top' ? 'top' : 'bottom']: `${CARD_HEIGHT_PCT}%`,
          width: '100%',
          height: 2,
          background: '#ffffff',
          opacity: lineOpacity,
          zIndex: 1,
        }}
      />

      {/* Card panel */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          [position]: 0,
          width: '100%',
          height: `${CARD_HEIGHT_PCT}%`,
          background: content.bg,
          transform: `translateY(${translateY}%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: '0 72px',
          zIndex: 2,
        }}
      >
        <MotionCard content={content} frame={frame} fps={fps} size="split" />
      </div>
    </AbsoluteFill>
  );
};
