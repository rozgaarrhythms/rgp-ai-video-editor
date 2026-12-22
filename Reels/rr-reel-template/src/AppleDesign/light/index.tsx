import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../../RREndScreen';
import { CARD } from '../../Type7/theme';
import { BRAND } from '../../brand';
import { GraphicsLayer } from '../../Type7/shell';
import type { SceneProps } from '../../Type7/shell';
import { Speaker } from '../../Type7/speaker';
import type { SpeakerSkin } from '../../Type7/speaker';
import { ramp } from '../../Type7/primitives';
import { BEATS, CAPS, FACE, FPS, TOTAL_SECONDS } from '../beats';
import type { BeatId } from '../beats';
import { HalftoneVideo, P, PaperStage, RegMark, type } from './print';
import * as Sc from './scenes';

const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const TOTAL_FRAMES = MAIN_FRAMES + END_FRAMES;

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Sc.Hook, glass: Sc.Glass, icon: Sc.Icon, png: Sc.Png, sfs: Sc.Sfs,
  match: Sc.Match, four: Sc.Four, kit: Sc.Kit, cta: Sc.Cta,
};

/** Each beat's plate name, for the masthead's running head. */
const HEAD: Record<BeatId, string> = {
  hook: 'PLATE 011', glass: 'FIG. 01 · LIQUID GLASS', icon: 'FIG. 02 · ICON COMPOSER', png: 'FIG. 02 · ICON COMPOSER',
  sfs: 'FIG. 03 · SF SYMBOLS', match: 'FIG. 03 · SF SYMBOLS', four: 'FIG. 04 · DESIGN AWARDS', kit: 'FIG. 05 · RESOURCES', cta: 'FIG. 06 · THE LINK',
};

/**
 * He is printed in monochrome halftone for the hook only (Manvendra, 4 Oct: "I liked
 * the starting but black & white me, but not for the whole video"). He is off
 * screen from 3.14 to 8.78 while the Liquid Glass lens brings colour back to
 * the sheet, and returns in full, untouched colour. The ink border and red
 * offset shadow stay throughout.
 */
const COLOUR_FROM = 3.14;
const PRINT = { border: `3px solid ${P.ink}`, shadow: `14px 14px 0 ${P.red}`, bg: P.paper, radius: 4 };
const MONO: SpeakerSkin = {
  ...PRINT,
  videoFilter: 'grayscale(1) contrast(1.22) brightness(1.06) sepia(0.12)',
  overlay: (v) => <HalftoneVideo {...v} pitch={7} op={0.42} />,
};
const COLOUR: SpeakerSkin = PRINT;

const Masthead: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const b = BEATS.find((x) => s >= x.start && s < x.end) ?? BEATS[BEATS.length - 1];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 198, display: 'flex', justifyContent: 'space-between', ...type(20, P.ink, '0.18em', 800) }}>
        <span>RR · TECHNICAL BULLETIN No. 011</span>
        <span style={{ color: P.red }}>{HEAD[b.id]}</span>
      </div>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 232, height: 3, background: P.ink }} />
      <div style={{ position: 'absolute', left: 60, right: 60, top: 239, height: 1, background: P.ink }} />
      <RegMark x={30} y={216} size={14} />
      <RegMark x={1050} y={216} size={14} />
      <RegMark x={30} y={1460} size={14} />
      <RegMark x={1050} y={1460} size={14} />
    </>
  );
};

/** Type 5's locked caption, in ink for a light ground (as Type 1.2 did): same face, size and line. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: P.ink, letterSpacing: '-0.02em' }}>{cap.text}</span>
    </div>
  );
};

const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 16, height: 4, background: P.faint }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: P.red }} />
    </div>
  );
};

/**
 * 011 APPLE DESIGN PLAYBOOK, V2 LIGHT. The approved V1's beats, words and
 * speaker frames, printed as a two-colour technical bulletin on graph paper.
 */
export const AppleDesignLight: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const main = frame < MAIN_FRAMES;
  const skin = frame / FPS < COLOUR_FROM ? MONO : COLOUR;
  return (
    <AbsoluteFill>
      <Audio src={staticFile('apple/mix.wav')} />
      {main ? (
        <PaperStage>
          <Masthead />
          <Speaker beats={BEATS} src="apple/speaker.mp4" face={FACE} skin={skin} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </PaperStage>
      ) : null}
      {/* The RR end screen stays clean: outside the paper, so no grain over the brand asset. */}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
