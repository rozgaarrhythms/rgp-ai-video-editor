// 082 Harness² card board: every top-canvas card in sequence on the white grid canvas, with Manvendra's band below.
// His footage isn't in yet, so the band is a grey 16:9 placeholder at the 077 V2 / 079 geometry (x 36,
// 1008 x 567, bottom y 1396; never cropped to his face). Captions sit centred on the seam (CEO rule).
// The cut film keys these same components to his words once the Flow parts land.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BAND, CARDS, FONT, K, eOut, ramp } from './cards';
import { DARK } from '../theme';

const FPS = 30;
export const CARD_S = 3;
export const HARNESS082_CARDS_FRAMES = CARDS.length * CARD_S * FPS;
const SEAM_WORDS: [string, string][] = [
  ['twenty six thousand', 'starred'], ['the', 'harness'], ['and', 'compares'], ['saves the', 'lessons'],
  ['in a', 'notebook'], ['now the', 'honest part'], ['the', 'free demo'], ['leave a', 'comment'],
];

export const GridCanvas: React.FC = () => (
  <AbsoluteFill style={{
    background: K.paper,
    backgroundImage: DARK
      ? 'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)'
      : 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(rgba(0,0,0,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.025) 1px, transparent 1px)',
    backgroundSize: '216px 216px, 216px 216px, 54px 54px, 54px 54px',
    backgroundPosition: '0 -14px, 0 0, 0 -14px, 0 0',
  }} />
);

export const BandPlaceholder: React.FC = () => (
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', background: 'repeating-linear-gradient(135deg, #C9C9C9 0 22px, #C2C2C2 22px 44px)', boxShadow: '0 0 0 1.5px #E4E1DC, 0 30px 60px rgba(0,0,0,0.18)', display: 'grid', placeItems: 'center', fontFamily: FONT, color: '#5E5E5E', textAlign: 'center' }}>
    <div>
      <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: '0.04em' }}>SPEAKER · 16:9 BAND</div>
      <div style={{ fontWeight: 600, fontSize: 26, marginTop: 8 }}>Flow footage pending · whole frame, never cropped</div>
    </div>
  </div>
);

/** The caption on the seam: connective words in ink on white, the hero word reversed out of red. */
export const SeamCaption: React.FC<{ t: number; lead: string; hero: string }> = ({ t, lead, hero }) => {
  const a = eOut(ramp(t, 0.15, 0.2));
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.y - 42, display: 'flex', justifyContent: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '8px 12px 8px 26px', borderRadius: 20, boxShadow: '0 0 0 1.5px #E6E3DE, 0 14px 30px rgba(0,0,0,0.14)', fontFamily: FONT, fontWeight: 800, fontSize: 48, letterSpacing: '-0.015em', color: K.ink }}>
        {lead}
        <span style={{ background: K.red, color: '#fff', padding: '2px 16px 4px', borderRadius: 12 }}>{hero}</span>
      </div>
    </div>
  );
};

export const Harness082Cards: React.FC = () => {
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
