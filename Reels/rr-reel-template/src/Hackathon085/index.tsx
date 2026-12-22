// 085 Hackathon Winner Setup card board: every top-canvas card in sequence on the 082 white grid canvas, with
// Manvendra's band below as a grey 16:9 placeholder (Flow footage pending; whole frame, never cropped to his face).
// Captions sit centred on the seam. The cut film keys these same components to his words once the parts land.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BandPlaceholder, GridCanvas, SeamCaption } from '../Harness082';
import { CARDS } from './cards';

const FPS = 30;
export const CARD_S = 3;
export const HACKATHON085_CARDS_FRAMES = CARDS.length * CARD_S * FPS;
const SEAM_WORDS: [string, string][] = [
  ['open', 'source'], ['won it in', 'New York'], ['three hundred thousand', 'stars'], ['seventy two', 'agents'],
  ['a whole', 'dev team'], ['gets', 'better'], ['one', 'command'], ['pick one', 'method'], ['comment', 'below'],
];

export const Hackathon085Cards: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GridCanvas />
      <BandPlaceholder />
      {CARDS.map((Card, i) => (
        <Sequence key={i} from={i * CARD_S * FPS} durationInFrames={CARD_S * FPS} layout="none">
          <Card t={(frame - i * CARD_S * FPS) / FPS} />
          <SeamCaption t={(frame - i * CARD_S * FPS) / FPS} lead={SEAM_WORDS[i][0]} hero={SEAM_WORDS[i][1]} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
