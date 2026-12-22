import React from 'react';
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  Video,
} from 'remotion';
import { CAPTIONS, CHAPTERS, META } from './data';
import { Minimap, SectionChip } from './primitives';
import { TopBoxContainer, TopMediaRenderer } from './scenes';
import {
  BOT_BOX,
  C,
  CAPTION_BAND,
  FONT,
  FPS,
  H,
  SHADOW,
  W,
} from './theme';

export const StageBackground: React.FC = () => (
  <AbsoluteFill style={{ background: C.stage }}>
    {/* Dot Grid */}
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${C.borderHi} 1px, transparent 1px)`,
        backgroundSize: '36px 36px',
        opacity: 0.22,
      }}
    />
    {/* Radial spotlight */}
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(115% 68% at 50% 30%, rgba(255,255,255,0.035) 0%, rgba(0,0,0,0) 65%)',
      }}
    />
    {/* Vignette edges */}
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        background:
          'linear-gradient(to bottom, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 12%, rgba(0,0,0,0) 86%, rgba(0,0,0,0.7) 100%)',
      }}
    />
  </AbsoluteFill>
);

export const KineticCaptions: React.FC = () => {
  const frame = useCurrentFrame();
  const time = frame / FPS;

  const activeChunk = CAPTIONS.find(
    (c) => time >= c.start && time <= c.end + 0.15
  );

  if (!activeChunk) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CAPTION_BAND.y,
        height: CAPTION_BAND.h,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 35,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          padding: '10px 28px',
          background: 'rgba(7, 7, 7, 0.92)',
          backdropFilter: 'blur(12px)',
          border: `1.5px solid ${C.borderHi}`,
          borderRadius: 18,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.8)',
        }}
      >
        {activeChunk.words.map((w, idx) => {
          const isWordActive = time >= w.start && time <= w.end;
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                margin: '0 6px',
                flexShrink: 0,
                fontFamily: FONT.black,
                fontSize: 26,
                fontWeight: 800,
                color: isWordActive ? C.red : C.cream,
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
                transform: isWordActive ? 'scale(1.06)' : 'scale(1)',
                transition: 'all 0.08s ease',
                textShadow: isWordActive ? '0 0 16px rgba(240, 49, 61, 0.7)' : 'none',
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const SplitScreenShell: React.FC = () => {
  const frame = useCurrentFrame();

  const activeChapter =
    CHAPTERS.find((ch) => frame >= ch.startFrame && frame < ch.endFrame) ||
    CHAPTERS[CHAPTERS.length - 1] || {
      chapter: 1,
      title: META.title,
    };

  return (
    <AbsoluteFill style={{ width: W, height: H, overflow: 'hidden' }}>
      {/* 1. Background */}
      <StageBackground />

      {/* 2. Section Chip */}
      <SectionChip
        chapter={activeChapter.chapter}
        title={activeChapter.title}
      />

      {/* 3. Top Box (Overlay Media / B-Roll) */}
      <TopBoxContainer>
        <TopMediaRenderer />
      </TopBoxContainer>

      {/* 4. Kinetic Captions */}
      <KineticCaptions />

      {/* 5. Bottom Box (Talking Head - No Cutout) */}
      <div
        style={{
          position: 'absolute',
          left: BOT_BOX.x,
          top: BOT_BOX.y,
          width: BOT_BOX.w,
          height: BOT_BOX.h,
          borderRadius: BOT_BOX.radius,
          border: `1.5px solid rgba(255, 255, 255, 0.12)`,
          boxShadow: SHADOW.card,
          overflow: 'hidden',
          background: '#070707',
          zIndex: 25,
        }}
      >
        <Video
          src={staticFile('split-screen/talking-head.mp4')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 40,
            background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 6. Channel Watermark */}
      <div
        style={{
          position: 'absolute',
          bottom: 115,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 40,
        }}
      >
        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 16,
            fontWeight: 700,
            color: C.dim,
            letterSpacing: '0.04em',
          }}
        >
          @rozgaarrhythms
        </span>
      </div>

      {/* 7. Minimap */}
      <Minimap
        activeChapter={activeChapter.chapter}
        totalChapters={Math.max(CHAPTERS.length, 1)}
      />
    </AbsoluteFill>
  );
};

