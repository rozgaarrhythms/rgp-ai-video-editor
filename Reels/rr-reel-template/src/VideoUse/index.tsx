import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { FPS } from '../DesignSkills/theme';
import { Captions, Minimap, SectionChip, Stage, makeUseHero } from '../type1/chrome';
import { BEATS, BeatId, HERO_WINDOWS, MINIMAP, SECTIONS, TOTAL_SECONDS } from './beats';
import { Speaker } from './speaker';
import { CAPTIONS } from './captions';
import {
  Approve,
  Checklist,
  Cta,
  DropIn,
  Fade30,
  FillerWords,
  Finish,
  Hook,
  NoPop,
  PlainEnglish,
  SceneProps,
  SelfReview,
  SkillCard,
  ThreePasses,
  WordBoundary,
} from './scenes';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const useHero = makeUseHero(HERO_WINDOWS);
const Blank: React.FC<SceneProps> = () => null;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook,
  skillCard: SkillCard,
  dropIn: DropIn,
  plainEnglish: PlainEnglish,
  approve: Approve,
  fillerWords: FillerWords,
  wordBoundary: WordBoundary,
  fade30: Fade30,
  noPop: NoPop,
  finish: Finish,
  bestPart: Blank,
  selfReview: SelfReview,
  checklist: Checklist,
  threePasses: ThreePasses,
  cta: Cta,
};

const BeatScene: React.FC<{ id: BeatId; dur: number }> = ({ id, dur }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[id];
  return <Scene frame={frame} dur={dur} />;
};

/**
 * Graphics recede while the speaker owns the frame. Beats are not unmounted, so
 * one that starts under a hero window is already mid-animation when the
 * graphics return — that is what stops the return feeling like a restart.
 */
const GraphicsLayer: React.FC = () => {
  const hero = useHero();
  return (
    <AbsoluteFill
      style={{
        opacity: 1 - hero,
        transform: `scale(${1 - hero * 0.05}) translateY(${hero * -26}px)`,
      }}
    >
      <Minimap sections={SECTIONS} labels={MINIMAP} />
      <SectionChip sections={SECTIONS} />
      {BEATS.map((b) => (
        <Sequence
          key={b.id}
          from={Math.round(b.start * FPS)}
          durationInFrames={Math.round((b.end - b.start) * FPS)}
          layout="none"
        >
          <BeatScene id={b.id} dur={Math.round((b.end - b.start) * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Body: React.FC = () => {
  const hero = useHero();
  return (
    <>
      <Speaker hero={hero} />
      <GraphicsLayer />
    </>
  );
};

export const VideoUse: React.FC = () => {
  useFonts();
  return (
    <Stage>
      <Audio src={staticFile('speaker/002-audio.wav')} />
      <Body />
      <Captions captions={CAPTIONS} />
    </Stage>
  );
};
