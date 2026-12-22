import React from 'react';
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  Video,
} from 'remotion';
import { BEATS } from './beats';
import { CAPTIONS } from './captions';
import { Minimap, SectionChip } from './primitives';
import {
  Scene1Hook,
  Scene2System1,
  Scene3Probabilistic,
  Scene4Triage,
  Scene5Hybrid,
  Scene6CTA,
  TopBoxContainer,
} from './scenes';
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
          gap: 10,
          padding: '10px 24px',
          background: 'rgba(7, 7, 7, 0.88)',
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
                fontFamily: FONT.black,
                fontSize: 28,
                fontWeight: 800,
                color: isWordActive ? C.red : C.cream,
                textTransform: 'uppercase',
                letterSpacing: '-0.01em',
                transform: isWordActive ? 'scale(1.08)' : 'scale(1)',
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

export const JevShell: React.FC = () => {
  const frame = useCurrentFrame();

  // Find active beat
  const activeBeat =
    BEATS.find((b) => frame >= b.startFrame && frame < b.endFrame) ||
    BEATS[BEATS.length - 1];

  return (
    <AbsoluteFill style={{ width: W, height: H, overflow: 'hidden' }}>
      {/* 1. Stage Background */}
      <StageBackground />

      {/* 2. Branded Top Section Chip */}
      <SectionChip chapter={activeBeat.chapter} title={activeBeat.name} />

      {/* 3. Top 50% Motion Design & B-Roll Box */}
      <TopBoxContainer>
        {frame < BEATS[1].startFrame && <Scene1Hook />}
        {frame >= BEATS[1].startFrame && frame < BEATS[2].startFrame && <Scene2System1 />}
        {frame >= BEATS[2].startFrame && frame < BEATS[3].startFrame && <Scene3Probabilistic />}
        {frame >= BEATS[3].startFrame && frame < BEATS[4].startFrame && <Scene4Triage />}
        {frame >= BEATS[4].startFrame && frame < BEATS[5].startFrame && <Scene5Hybrid />}
        {frame >= BEATS[5].startFrame && <Scene6CTA />}
      </TopBoxContainer>

      {/* 4. High-Contrast Kinetic Captions Band */}
      <KineticCaptions />

      {/* 5. Bottom 50% Talking Head Container (No Cutout) */}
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
          src={staticFile('jev/jev-talking-head.mp4')}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
          muted
        />
        {/* Subtle vignette on bottom edge of video */}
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

      {/* 6. Channel Handle Under Safezone */}
      <div
        style={{
          position: 'absolute',
          bottom: 115,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 8,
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

      {/* 7. Minimap Chapter Dots */}
      <Minimap activeChapter={activeBeat.chapter} totalChapters={6} />
    </AbsoluteFill>
  );
};

