import React from 'react';
import { interpolate, spring, useCurrentFrame } from 'remotion';
import { C, FONT, FPS, SHADOW } from './theme';

export const Gear: React.FC<{ size?: number; color?: string }> = ({
  size = 28,
  color = C.ink,
}) => {
  const frame = useCurrentFrame();
  const rot = (frame * 1.5) % 360;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
};

export const SectionChip: React.FC<{
  chapter: number;
  title: string;
}> = ({ chapter, title }) => {
  const frame = useCurrentFrame();
  const enter = spring({ frame, fps: FPS, config: { damping: 14 } });
  const opacity = interpolate(enter, [0, 1], [0, 1]);
  const translateY = interpolate(enter, [0, 1], [-18, 0]);

  const cleanTitle = title.replace(/^\d+[\.\s_-]+\s*/, '');
  return (
    <div
      style={{
        position: 'absolute',
        top: 100,
        left: 36,
        display: 'flex',
        alignItems: 'center',
        height: 52,
        paddingRight: 24,
        background: C.cardHi,
        border: `1.5px solid ${C.borderHi}`,
        borderRadius: 12,
        overflow: 'hidden',
        boxShadow: SHADOW.card,
        opacity,
        transform: `translateY(${translateY}px)`,
        zIndex: 50,
      }}
    >
      <div style={{ width: 8, height: '100%', background: C.red }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 16 }}>
        <Gear size={22} color={C.cream} />
        <span
          style={{
            fontFamily: FONT.black,
            fontWeight: 800,
            fontSize: 22,
            color: C.ink,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}
        >
          {String(chapter).padStart(2, '0')}. {cleanTitle}
        </span>
      </div>
    </div>
  );
};

export const Minimap: React.FC<{
  activeChapter: number;
  totalChapters?: number;
}> = ({ activeChapter, totalChapters = 6 }) => {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 70,
        left: 0,
        right: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        zIndex: 40,
      }}
    >
      {Array.from({ length: totalChapters }).map((_, i) => {
        const isActive = i + 1 === activeChapter;
        const isPast = i + 1 < activeChapter;
        return (
          <div
            key={i}
            style={{
              width: isActive ? 28 : 10,
              height: 10,
              borderRadius: 5,
              background: isActive ? C.red : isPast ? C.cream : C.borderHi,
              transition: 'all 0.3s ease',
              boxShadow: isActive ? SHADOW.glowRed : 'none',
            }}
          />
        );
      })}
    </div>
  );
};

export const Badge: React.FC<{
  text: string;
  color?: string;
  bg?: string;
  border?: string;
}> = ({ text, color = C.cream, bg = C.cardHi, border = C.borderHi }) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      padding: '8px 16px',
      background: bg,
      border: `1px solid ${border}`,
      borderRadius: 10,
      fontFamily: FONT.black,
      fontSize: 18,
      fontWeight: 700,
      color,
      letterSpacing: '0.02em',
    }}
  >
    <span>{text}</span>
  </div>
);

