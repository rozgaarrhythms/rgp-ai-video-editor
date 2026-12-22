import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, Video } from 'remotion';
import { staticFile, interpolate } from 'remotion';
import { useFonts } from './hooks/useFonts';
import { SplitOverlay } from './components/SplitOverlay';
import { MotionOverlay } from './components/MotionOverlay';
import { SPEAKER_VIDEO, scenes } from './sequence';
import { Scene } from './types';

type SceneResult = {
  scene: Scene;
  frameInScene: number;
  sceneIndex: number;
  sceneDurationFrames: number;
};

const getSceneAtFrame = (frame: number, fps: number): SceneResult | null => {
  let cumulative = 0;
  for (let i = 0; i < scenes.length; i++) {
    const sceneFrames = Math.round(scenes[i].duration * fps);
    if (frame < cumulative + sceneFrames) {
      return {
        scene: scenes[i],
        frameInScene: frame - cumulative,
        sceneIndex: i,
        sceneDurationFrames: sceneFrames,
      };
    }
    cumulative += sceneFrames;
  }
  return null;
};

export const RRReel: React.FC = () => {
  useFonts();

  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const result = getSceneAtFrame(frame, fps);
  const scene = result?.scene ?? null;
  const frameInScene = result?.frameInScene ?? 0;
  const sceneIndex = result?.sceneIndex ?? 0;
  const sceneDurationFrames = result?.sceneDurationFrames ?? fps * 3;

  // Ken Burns: alternate zoom direction every scene
  const zoomIn = sceneIndex % 2 === 0;
  const scaleStart = zoomIn ? 1.0 : 1.07;
  const scaleEnd = zoomIn ? 1.07 : 1.0;
  const driftXStart = zoomIn ? -8 : 8;
  const driftXEnd = zoomIn ? 8 : -8;
  const driftYStart = zoomIn ? -4 : 4;
  const driftYEnd = zoomIn ? 4 : -4;

  const kbScale = interpolate(frameInScene, [0, sceneDurationFrames], [scaleStart, scaleEnd]);
  const kbX = interpolate(frameInScene, [0, sceneDurationFrames], [driftXStart, driftXEnd]);
  const kbY = interpolate(frameInScene, [0, sceneDurationFrames], [driftYStart, driftYEnd]);

  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {/* Speaker video with Ken Burns zoom/drift */}
      <Video
        src={staticFile(SPEAKER_VIDEO)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${kbScale}) translate(${kbX}px, ${kbY}px)`,
          transformOrigin: 'center center',
        }}
      />

      {/* Mode overlays */}
      {scene?.mode === 'split' && (
        <SplitOverlay content={scene.content} frame={frameInScene} fps={fps} />
      )}
      {scene?.mode === 'motion' && (
        <MotionOverlay content={scene.content} frame={frameInScene} fps={fps} />
      )}
    </AbsoluteFill>
  );
};
