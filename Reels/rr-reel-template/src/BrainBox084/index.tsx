// 084 AI Brain Box card board, full frame (faceless VO): every card in sequence on the 082 white grid canvas, no
// person band. The film itself is MotionBuilder composition MB084 (layout "fullCards"). BrainBox084Sheet is a
// one-frame contact sheet of every card at its settled state (work/cards_preview.png).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { GridCanvas } from '../Harness082';
import { CARDS } from './cards';

const FPS = 30;
export const CARD_S = 3;
export const BRAINBOX084_CARDS_FRAMES = CARDS.length * CARD_S * FPS;

const Board: React.FC<{ i: number; t: number }> = ({ i, t }) => {
  const { C } = CARDS[i];
  return (
    <AbsoluteFill>
      <GridCanvas />
      <C t={t} />
    </AbsoluteFill>
  );
};

export const BrainBox084Cards: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {CARDS.map((_, i) => (
        <Sequence key={i} from={i * CARD_S * FPS} durationInFrames={CARD_S * FPS} layout="none">
          <Board i={i} t={(frame - i * CARD_S * FPS) / FPS} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const COLS = 8;
const S = 0.4;
export const SHEET_W = COLS * 1080 * S + (COLS + 1) * 16;
export const SHEET_H = Math.ceil(CARDS.length / COLS) * (1920 * S + 56) + 16;
export const BrainBox084Sheet: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: '#DCD9D3' }}>
      {CARDS.map((c, i) => {
        const x = 16 + (i % COLS) * (1080 * S + 16);
        const y = 16 + Math.floor(i / COLS) * (1920 * S + 56);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y }}>
            <div style={{ fontFamily: 'PlusJakartaSans', fontWeight: 800, fontSize: 24, color: '#0D0D0D', height: 40 }}>{i + 1} · Part {c.part}</div>
            <div style={{ width: 1080 * S, height: 1920 * S, overflow: 'hidden', position: 'relative', boxShadow: '0 6px 18px rgba(0,0,0,0.18)' }}>
              <div style={{ width: 1080, height: 1920, transform: `scale(${S})`, transformOrigin: '0 0', position: 'relative' }}>
                <Board i={i} t={2.95} />
              </div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
