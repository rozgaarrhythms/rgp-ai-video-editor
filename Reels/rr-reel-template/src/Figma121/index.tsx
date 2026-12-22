// 121 Figma canvas in ChatGPT card board: every top-canvas card in sequence on the 082 grid canvas (render with
// --props='{"dark":true}' for the black canvas), Manvendra's band below as a grey 16:9 placeholder (Flow footage pending;
// whole frame, never cropped). Captions on the seam. Figma121Sheet holds each card at its settled moment, one frame per card.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BandPlaceholder, GridCanvas, SeamCaption } from '../Harness082';
import { CARDS } from './cards';

const FPS = 30;
export const CARD_S = 3.6;
const CF = Math.round(CARD_S * FPS);
export const FIGMA121_CARDS_FRAMES = CARDS.length * CF;
export const FIGMA121_SHEET_FRAMES = CARDS.length;
const SEAM_WORDS: [string, string][] = [
  ['inside', 'ChatGPT'], ['the actual file', 'live'], ['could only', 'make'], ['the whole', 'canvas'],
  ['the clever part', 'context'], ['long', 'paragraphs'], ['fix things', 'yourself'], ['every change', 'live'],
  ['through', 'MCP'], ['pen.dev and', 'Paper'], ['one honest', 'catch'], ['leave a', 'comment'],
];

export const Figma121Cards: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridCanvas />
      <BandPlaceholder />
      {CARDS.map((Card, i) => (
        <Sequence key={i} from={i * CF} durationInFrames={CF} layout="none">
          <Card t={(frame - i * CF) / FPS} />
          <SeamCaption t={(frame - i * CF) / FPS} lead={SEAM_WORDS[i][0]} hero={SEAM_WORDS[i][1]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Figma121Sheet: React.FC = () => {
  useFonts();
  const i = useCurrentFrame();
  const Card = CARDS[i];
  return (
    <AbsoluteFill>
      <GridCanvas />
      <BandPlaceholder />
      <Card t={CARD_S - 0.05} />
      <SeamCaption t={CARD_S} lead={SEAM_WORDS[i][0]} hero={SEAM_WORDS[i][1]} />
    </AbsoluteFill>
  );
};
