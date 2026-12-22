import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { CARD, FPS } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer } from '../Type7/shell';
import type { Cap, SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import type { Face, SpeakerSkin, SpkBeat } from '../Type7/speaker';
import { ramp } from '../Type7/primitives';
import { HalftoneVideo, P, PaperStage, RegMark, type } from './print';

/**
 * The print film: 011 V3-light's frame, generalised. Graph paper, a bulletin
 * masthead whose running head names the current plate, Type 5's locked caption
 * in ink, the progress bar on the card edge, and the speaker printed with an
 * ink border and a red offset shadow.
 *
 * He is monochrome halftone until `monoUntil` (the hook only, Manvendra 4 Oct: "black
 * & white me, but not for the whole video"), then in full colour. Put an `off`
 * beat right after the hook so the switch happens while he is off the sheet.
 *
 * The RR end screen is drawn OUTSIDE the paper, so no grain touches the brand asset.
 */
export type PrintBeat = SpkBeat & { id: string; head: string };

const PRINT = { border: `3px solid ${P.ink}`, shadow: `14px 14px 0 ${P.red}`, bg: P.paper, radius: 4 };
const MONO: SpeakerSkin = {
  ...PRINT,
  videoFilter: 'grayscale(1) contrast(1.22) brightness(1.06) sepia(0.12)',
  overlay: (v) => <HalftoneVideo {...v} pitch={7} op={0.42} />,
};

export const printFrames = (totalSeconds: number) => Math.round(totalSeconds * FPS) + END_FRAMES;

const Masthead: React.FC<{ beats: PrintBeat[]; bulletin: string }> = ({ beats, bulletin }) => {
  const s = useCurrentFrame() / FPS;
  const b = beats.find((x) => s >= x.start && s < x.end) ?? beats[beats.length - 1];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, right: 60, top: 198, display: 'flex', justifyContent: 'space-between', ...type(20, P.ink, '0.18em', 800) }}>
        <span>RR · TECHNICAL BULLETIN No. {bulletin}</span>
        <span style={{ color: P.red }}>{b.head}</span>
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

/** Type 5's locked caption (Helvetica Neue Bold 54, y 1432), in ink for a light ground. */
const Captions: React.FC<{ caps: Cap[] }> = ({ caps }) => {
  const s = useCurrentFrame() / FPS;
  const cap = caps.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: P.ink, letterSpacing: '-0.02em' }}>{redact(cap.text)}</span>
    </div>
  );
};

/** `{{n}}` in a caption is a word he says that the screen must not: an ink bar n characters wide (023). */
export const redact = (text: string, bar: string = P.ink, shadow: string = P.red) =>
  text.split(/(\{\{\d+\}\})/).map((part, i) => {
    const m = part.match(/^\{\{(\d+)\}\}$/);
    return m ? (
      <span key={i} style={{ display: 'inline-block', width: `${Number(m[1]) * 0.52}em`, height: '0.78em', background: bar, verticalAlign: '-0.06em', boxShadow: `5px 5px 0 ${shadow}` }} />
    ) : part;
  });

const EdgeProgress: React.FC<{ main: number }> = ({ main }) => {
  const k = useCurrentFrame() / main;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 16, height: 4, background: P.faint }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: P.red }} />
    </div>
  );
};

export const PrintFilm: React.FC<{
  beats: PrintBeat[]; caps: Cap[]; face: Face; totalSeconds: number;
  scenes: Record<string, React.FC<SceneProps>>; bulletin: string;
  speaker: string; mix: string; monoUntil: number;
}> = ({ beats, caps, face, totalSeconds, scenes, bulletin, speaker, mix, monoUntil }) => {
  useFonts();
  const frame = useCurrentFrame();
  const main = Math.round(totalSeconds * FPS);
  const skin = frame / FPS < monoUntil ? MONO : PRINT;
  return (
    <AbsoluteFill>
      <Audio src={staticFile(mix)} />
      {frame < main ? (
        <PaperStage>
          <Masthead beats={beats} bulletin={bulletin} />
          <Speaker beats={beats} src={speaker} face={face} skin={skin} />
          <GraphicsLayer beats={beats} scenes={scenes} />
          <EdgeProgress main={main} />
          <Captions caps={caps} />
        </PaperStage>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
