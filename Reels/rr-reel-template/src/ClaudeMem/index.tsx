import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { ramp } from '../Type7/primitives';
import { BEATS, CAPS, FACE, FPS, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

/** The film, then the RR end screen (HARD RULE: every RR video ends on it). */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES + END_FRAMES;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, stars: Sc.Stars, name: Sc.Name, one: Sc.One, two: Sc.Two,
  three: Sc.Three, four: Sc.Four, install: Sc.Install, cta: Sc.Cta,
};

/** Type 5 captions: one fixed line at y 1432, Helvetica Neue Bold 54. Locked caption
 * style, exempt from the house face. Everything else in this film is Plus Jakarta Sans. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{cap.text}</span>
    </div>
  );
};

/** Type 5's progress bar, drawn ON the shared card bottom edge. */
const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

/**
 * 020 CLAUDE-MEM, Type 5 In-Frame Motion on 011 Apple Design's dark stage. His
 * AI-clone render in his pink room, reframed wide / square / tall on Type 5's
 * shared edge with a per-shot face track (one cut, 10.042 s). Every proof is
 * the repo, its docs or claude-mem.ai, captured dark on 6 Oct 2026.
 */
export const ClaudeMem: React.FC = () => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile('claudemem/mix.wav')} />
      {main ? (
        <>
          <Speaker beats={BEATS} src="claudemem/speaker.mp4" face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
