// 088 Open Source App Stack card board: every top-canvas card in sequence on the 082 white grid canvas, with Manvendra's
// band below as a grey 16:9 placeholder (Flow footage pending; whole frame, never cropped). Captions on the seam.
// Stack088Sheet holds each card at its settled moment, one frame per card, for work/cards_preview.png.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BandPlaceholder, GridCanvas, SeamCaption } from '../Harness082';
import { CARDS } from './cards';

const FPS = 30;
export const CARD_S = 3.6;
const CF = Math.round(CARD_S * FPS);
export const STACK088_CARDS_FRAMES = CARDS.length * CF;
export const STACK088_SHEET_FRAMES = CARDS.length;
const SEAM_WORDS: [string, string][] = [
  ['stop paying for', 'seven tools'], ['hosting first', 'Coolify'], ['your backend', 'PocketBase'], ['for logins', 'Better Auth'],
  ['for analytics', 'Umami'], ['catches the', 'errors'], ['for UI design', 'Penpot'], ['for contracts', 'Documenso'],
  ['give it to', 'Claude Code'], ['comment', 'below'],
];

export const Stack088Cards: React.FC = () => {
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

export const Stack088Sheet: React.FC = () => {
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
