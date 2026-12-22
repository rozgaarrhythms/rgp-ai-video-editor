import React from 'react';
import { interpolate, spring } from 'remotion';
import { TextCardContent } from '../types';

type Props = {
  content: TextCardContent;
  frame: number;
  fps: number;
  // 'full' = motion overlay (full screen card)
  // 'split' = inside the split panel (top 60% of frame, full width)
  size: 'full' | 'split';
};

const SIZES = {
  full: {
    tag: 22,
    headline: 108,
    sub: 38,
    gap: 28,
    letterSpacing: '0.18em',
    headlineTracking: '-0.025em',
    translateY: 44,
    accentLineWidth: 72,
  },
  split: {
    tag: 20,
    headline: 88,
    sub: 32,
    gap: 22,
    letterSpacing: '0.18em',
    headlineTracking: '-0.025em',
    translateY: 32,
    accentLineWidth: 56,
  },
};

const springCfg = { damping: 200, stiffness: 180, mass: 0.6 };

export const MotionCard: React.FC<Props> = ({ content, frame, fps, size }) => {
  const s = SIZES[size];

  // Staggered entrance: accent line → tag → headline → sub
  const lineP  = spring({ frame: frame - 0,  fps, config: springCfg });
  const tagP   = spring({ frame: frame - 4,  fps, config: springCfg });
  const headP  = spring({ frame: frame - 8,  fps, config: springCfg });
  const subP   = spring({ frame: frame - 13, fps, config: springCfg });

  const slide = (p: number) => ({
    opacity: interpolate(p, [0, 1], [0, 1]),
    transform: `translateY(${interpolate(p, [0, 1], [s.translateY, 0])}px)`,
  });

  // Accent line draws in from left
  const lineWidth = interpolate(lineP, [0, 1], [0, s.accentLineWidth]);

  const isRed = content.bg === '#F0313D';
  const isDark = content.bg === '#0D0D0D';
  const accentColor = isRed ? 'rgba(255,255,255,0.55)' : '#F0313D';
  const lineColor = isRed ? 'rgba(255,255,255,0.4)' : '#F0313D';
  const mutedColor = isDark || isRed ? 'rgba(255,255,255,0.5)' : 'rgba(13,13,13,0.5)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: s.gap, width: '100%' }}>

      {/* Animated accent line — draws left to right */}
      <div style={{
        width: lineWidth,
        height: 3,
        background: lineColor,
        borderRadius: 2,
      }} />

      {content.tag && (
        <div style={{
          ...slide(tagP),
          fontFamily: '"HelveticaNeue", "Helvetica Neue", Arial, sans-serif',
          fontSize: s.tag,
          fontWeight: 500,
          letterSpacing: s.letterSpacing,
          textTransform: 'uppercase',
          color: accentColor,
        }}>
          {content.tag}
        </div>
      )}

      <div style={{
        ...slide(headP),
        fontFamily: '"HelveticaNeue", "Helvetica Neue", Arial, sans-serif',
        fontSize: s.headline,
        fontWeight: 900,
        letterSpacing: s.headlineTracking,
        lineHeight: 1.03,
        color: content.textColor,
        whiteSpace: 'pre-line',
      }}>
        {content.headline}
      </div>

      {content.sub && (
        <div style={{
          ...slide(subP),
          fontFamily: '"HelveticaNeue", "Helvetica Neue", Arial, sans-serif',
          fontSize: s.sub,
          fontWeight: 300,
          lineHeight: 1.5,
          color: mutedColor,
        }}>
          {content.sub}
        </div>
      )}

    </div>
  );
};
