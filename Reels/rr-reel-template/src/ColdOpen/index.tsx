import React from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { useNumFont } from './useNumFont';
import { Act1 } from './act1';
import { Glow } from './Glow';
import { Speaker } from './speaker';
import { EndTitle, Talk, TalkOver, TalkUnder } from './talk';
import { Body, BODY_END } from './body';
import { C, FPS, TL, TOTAL_FRAMES } from './theme';

export { TOTAL_FRAMES };
export const EP1_FRAMES = Math.round(BODY_END * FPS);

/** EP1 cold open. Picture only reads timeline.json; the mix is tools/mix.py from the same file. */
export const ColdOpen: React.FC = () => {
  useFonts();
  useNumFont();
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Act1><Glow /></Act1>
      <Act2 />
      <Audio src={staticFile('coldopen/mix.wav')} />
    </AbsoluteFill>
  );
};

const Act2: React.FC = () => (
  <AbsoluteFill>
    <Glow2 />
    <TalkUnder />
    <Speaker />
    <Talk />
    <TalkOver />
    <EndTitle />
  </AbsoluteFill>
);

const Glow2: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  return s >= TL.crt.end ? <Glow /> : null;
};

/** The whole episode: the approved cold open, then the body, then the RR end screen. */
export const EP1: React.FC = () => {
  useFonts();
  useNumFont();
  return (
    <AbsoluteFill style={{ background: C.ground }}>
      <Act1><Glow /></Act1>
      <Act2 />
      <Body />
      <Audio src={staticFile('coldopen/mix_full.wav')} />
    </AbsoluteFill>
  );
};
