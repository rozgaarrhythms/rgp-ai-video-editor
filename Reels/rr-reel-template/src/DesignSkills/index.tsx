import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BEATS, BeatId, TOTAL_SECONDS } from './beats';
import { Captions, Minimap, SectionChip, Speaker, Stage, useHero } from './shell';
import { BED, CUES } from './audio';
import DUCK from './duck.json';
import { FPS, ThemeName } from './theme';
import {
  AntiSlop,
  BriefScan,
  CommandGrid,
  CommandPills,
  DesignLanguage,
  FigmaIngest,
  Hallucinated,
  Hook,
  LlmRow,
  PointAtPage,
  SceneProps,
  ShipsProduction,
} from './scenesA';
import {
  AnimateBanner,
  CtaComment,
  CtaYouTube,
  ElementPosition,
  EmilCard,
  Summary,
  TextSpacing,
  YearsOfCraft,
} from './scenesB';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const Blank: React.FC<SceneProps> = () => null;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook,
  commandGrid: CommandGrid,
  commandPills: CommandPills,
  pointAtPage: PointAtPage,
  shipsProduction: ShipsProduction,
  antiSlop: AntiSlop,
  llmRow: LlmRow,
  briefScan: BriefScan,
  designLanguage: DesignLanguage,
  hallucinated: Hallucinated,
  figmaIngest: FigmaIngest,
  emilCard: EmilCard,
  yearsOfCraft: YearsOfCraft,
  animateBanner: AnimateBanner,
  elementPosition: ElementPosition,
  textSpacing: TextSpacing,
  andSoForth: Blank,
  summary: Summary,
  ctaComment: CtaComment,
  ctaYouTube: CtaYouTube,
};

const BeatScene: React.FC<{ id: BeatId; dur: number }> = ({ id, dur }) => {
  const frame = useCurrentFrame();
  const Scene = SCENES[id];
  return <Scene frame={frame} dur={dur} />;
};

/**
 * Graphics recede while the speaker owns the frame. They are not unmounted —
 * a beat that starts under a hero window is already mid-animation when the
 * graphics come back, which is what stops the return from feeling like a
 * restart.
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
      <Minimap />
      <SectionChip />
      {BEATS.map((b) => {
        const from = Math.round(b.start * FPS);
        const dur = Math.round((b.end - b.start) * FPS);
        return (
          <Sequence key={b.id} from={from} durationInFrames={dur} layout="none">
            <BeatScene id={b.id} dur={dur} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Music bed plus one cue per thing that moves on screen. The bed runs the whole
 * way at a level chosen to sit under the voice rather than beside it; the cues
 * are placed on the exact frame their element lands, which is what makes them
 * read as part of the animation instead of as added sound.
 */
const SoundDesign: React.FC = () => (
  <>
    <Audio
      src={staticFile(BED.file)}
      volume={(f) => {
        const d = (DUCK.duck as number[])[Math.min(f, DUCK.duck.length - 1)] ?? 0;
        return BED.open + (BED.ducked - BED.open) * d;
      }}
    />
    {CUES.map((c, i) => (
      <Sequence
        key={`${c.sfx}-${i}`}
        from={Math.max(0, Math.round(c.at * FPS))}
        durationInFrames={Math.round(1.4 * FPS)}
        layout="none"
      >
        <Audio src={staticFile(`audio/${c.sfx}.mp3`)} volume={c.vol} />
      </Sequence>
    ))}
  </>
);

export const DesignSkills: React.FC<{ theme?: ThemeName }> = ({ theme = 'dark' }) => {
  useFonts();
  return (
    <Stage theme={theme}>
      <Audio src={staticFile('speaker/001-audio.wav')} />
      <SoundDesign />
      <Speaker />
      <GraphicsLayer />
      <Captions />
    </Stage>
  );
};
