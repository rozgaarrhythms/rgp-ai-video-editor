import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {BRAND} from '../brand';
import {RREndScreenVertical} from '../RREndScreen';
import {
  EqualizerPanel,
  MediaPoolPanel,
  MiddleBarSection,
  MixerPanel,
  TimelinePanel,
  TitleBarOverlay,
  TrackBottomOverlay,
  ViewerSection,
} from './Panels';
import {SNOTE_SCENES} from './snoteData';

export const SNOTE_POV_FPS = 30;
export const SNOTE_FILM_FRAMES = 40 * SNOTE_POV_FPS; // 1200 frames (40.0s)
export const SNOTE_END_FRAMES = 108; // 3.6s RR End Screen
export const SNOTE_POV_TOTAL_FRAMES = SNOTE_FILM_FRAMES + SNOTE_END_FRAMES; // 1308 frames (43.6s)

/**
 * The 1179 × 1720 live composite stage built directly on IMG_0024.jpg:
 * - Real dark-room MacBook Pro photograph (`snote-pov/stage.png`)
 * - Perspective-warped (`matrix3d`) DaVinci Resolve panels:
 *   - Media Pool with 15 SNOTE stems + active level meters + 3 AI Agent cursors
 *   - 16:9 Viewer playing SNOTE showreel + live vector bounding boxes + 4 AI Agent cursors
 *   - Viewer Scrubber + ticking timecode
 *   - Equalizer panel with live parametric EQ curve + 2 AI Agent cursors
 *   - Middle Edit Toolbar + 4 AI Agent cursors + live orange timecode readout
 *   - Multi-Track Timeline (`V1` + `A1..A14`) + continuous moving red playhead + 7 AI Agent cursors
 *   - Right Audio Mixer stereo LED meters + 1 AI Agent cursor
 *   - Bottom-left DaVinci Resolve 21 status + `sd-tracks` cursor
 */
export const SnoteStage1179x1720: React.FC<{frame: number; fps: number}> = ({frame, fps}) => {
  const sec = Math.min(40, Math.max(0, frame / fps));
  const f60 = Math.min(2399, Math.max(0, (frame / fps) * 60));

  // Subtle dynamic screen reflection bloom onto the physical MacBook keyboard below (y: 950..1450)
  const activeScene =
    SNOTE_SCENES.find((s) => f60 >= s.startF && f60 < s.endF) ?? SNOTE_SCENES[0];

  return (
    <div
      style={{
        position: 'relative',
        width: 1179,
        height: 1720,
        overflow: 'hidden',
        backgroundColor: '#050508',
      }}
    >
      {/* 1. Base Photograph Plate (IMG_0024.jpg) */}
      <Img
        src={staticFile('snote-pov/stage.png')}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: 1179,
          height: 1720,
          objectFit: 'cover',
        }}
      />

      {/* 2. Perspective-Warped Live DaVinci Resolve Panels & 21 AI Agent Cursors */}
      <TitleBarOverlay sec={sec} />
      <MediaPoolPanel sec={sec} f60={f60} />
      <ViewerSection sec={sec} f60={f60} />
      <EqualizerPanel sec={sec} f60={f60} />
      <MiddleBarSection sec={sec} f60={f60} />
      <TimelinePanel sec={sec} f60={f60} />
      <MixerPanel sec={sec} f60={f60} />
      <TrackBottomOverlay f60={f60} />

      {/* 3. Subtle Live Screen Spill onto the MacBook Pro Keyboard & Trackpad */}
      <div
        style={{
          position: 'absolute',
          left: 180,
          top: 940,
          width: 880,
          height: 520,
          background: `radial-gradient(ellipse at 50% 0%, ${activeScene.color}16 0%, transparent 72%)`,
          mixBlendMode: 'screen',
          pointerEvents: 'none',
          zIndex: 25,
        }}
      />
    </div>
  );
};

/**
 * 1. Native Aspect Composition (1178 × 1720, 30fps, 1200 frames = 40.0s)
 * Pure IMG_0024.jpg stage with organic handheld camera drift and untouched SNOTE audio.
 */
export const SnoteAgentsPOVNative: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Organic handheld camera breath (slow push-in + gentle sinusoidal float)
  const pushScale = interpolate(frame, [0, SNOTE_FILM_FRAMES], [1.012, 1.048], {
    extrapolateRight: 'clamp',
  });
  const driftX = Math.sin(frame * 0.032) * 6.5 + Math.cos(frame * 0.017) * 3.5;
  const driftY = Math.cos(frame * 0.027) * 5.5 + Math.sin(frame * 0.019) * 3.0;
  const driftRot = Math.sin(frame * 0.021) * 0.22;

  return (
    <AbsoluteFill style={{backgroundColor: '#050508', overflow: 'hidden'}}>
      <Audio src={staticFile('snote-pov/showreel.wav')} />

      <div
        style={{
          width: 1179,
          height: 1720,
          transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(${pushScale}) rotate(${driftRot}deg)`,
          transformOrigin: '590px 520px',
        }}
      >
        <SnoteStage1179x1720 frame={frame} fps={fps} />
      </div>
    </AbsoluteFill>
  );
};

/**
 * 2. RR Vertical Reel Master (1080 × 1920, 30fps, 1308 frames = 43.6s)
 * - Follows POV 1.1: Phone/Laptop on a Real Screen spec (`Video-Architecture.html`)
 * - Never stretches IMG_0024.jpg: frames the 1179 × 1720 stage inside 1080 × 1920
 *   with organic handheld camera drift, top editorial hook pill, and untouched SNOTE audio
 * - Ends on the locked 3.6s silent `RREndScreenVertical` (frames 1200..1307).
 */
export const SnoteAgentsPOV: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  // Handheld camera drift + slow push-in toward the laptop screen & timeline
  const baseScale = interpolate(frame, [0, SNOTE_FILM_FRAMES], [0.965, 1.015], {
    extrapolateRight: 'clamp',
  });
  const driftX = Math.sin(frame * 0.032) * 7.5 + Math.cos(frame * 0.017) * 4.0;
  const driftY = Math.cos(frame * 0.027) * 6.0 + Math.sin(frame * 0.019) * 3.5;
  const driftRot = Math.sin(frame * 0.021) * 0.24;

  const sec = Math.min(40, frame / fps);
  const activeScene =
    SNOTE_SCENES.find((s) => sec * 60 >= s.startF && sec * 60 < s.endF) ?? SNOTE_SCENES[0];

  return (
    <AbsoluteFill style={{backgroundColor: '#050508', overflow: 'hidden'}}>
      {/* Main 40.0s POV Film (frames 0..1199) */}
      <Sequence from={0} durationInFrames={SNOTE_FILM_FRAMES}>
        <AbsoluteFill style={{backgroundColor: '#050508', overflow: 'hidden'}}>
          {/* Untouched SNOTE Showreel Master Audio */}
          <Audio src={staticFile('snote-pov/showreel.wav')} />

          {/* Centered 1179×1720 Stage inside 1080×1920 without any aspect stretching */}
          <div
            style={{
              position: 'absolute',
              left: (1080 - 1179) / 2,
              top: 128,
              width: 1179,
              height: 1720,
              transform: `translate3d(${driftX}px, ${driftY}px, 0) scale(${baseScale}) rotate(${driftRot}deg)`,
              transformOrigin: '590px 540px',
            }}
          >
            <SnoteStage1179x1720 frame={frame} fps={fps} />
          </div>

          {/* Top & Bottom Dark-Room Vignette Blend so the 1179×1720 photo melts into 1080×1920 */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 170,
              background:
                'linear-gradient(to bottom, #050508 0%, rgba(5,5,8,0.82) 48%, rgba(5,5,8,0) 100%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: 180,
              background:
                'linear-gradient(to top, #050508 0%, rgba(5,5,8,0.78) 45%, rgba(5,5,8,0) 100%)',
              pointerEvents: 'none',
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Locked 3.6s Silent RR Vertical End Screen (frames 1200..1307) */}
      <Sequence from={SNOTE_FILM_FRAMES} durationInFrames={SNOTE_END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
