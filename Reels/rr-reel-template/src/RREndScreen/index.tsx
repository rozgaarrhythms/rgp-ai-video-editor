import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';

export const END_FRAMES = 108; // 3.6s at 30 fps; final design holds for > 2s.
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const out = Easing.bezier(0.16, 1, 0.3, 1);

const EndScreen: React.FC<{ shape: '16x9' | '9x16' }> = ({ shape }) => {
  const frame = useCurrentFrame();
  const baseOpacity = interpolate(frame, [0, 11], [0.48, 1], { ...clamp, easing: out });
  // 1% entrance scale keeps the vertical brand line inside the y=250 Reel safe zone.
  const baseScale = interpolate(frame, [0, 32], [1.01, 1], { ...clamp, easing: out });
  const igEnter = interpolate(frame, [14, 29], [0, 1], { ...clamp, easing: out });
  const ytEnter = interpolate(frame, [23, 38], [0, 1], { ...clamp, easing: out });
  const layer = (part: string, opacity: number, rise = 0): React.ReactNode =>
    <Img src={staticFile(`rr-end-screen/${part}-${shape}.png`)} style={{
      position: 'absolute', width: '100%', height: '100%',
      opacity, transform: `translateY(${rise}px)`,
    }} />;
  return <AbsoluteFill style={{ background: '#070707', overflow: 'hidden' }}>
    <AbsoluteFill style={{ transform: `scale(${baseScale})`, opacity: baseOpacity }}>
      {layer('base', 1)}
    </AbsoluteFill>
    {layer('ig', igEnter, (1 - igEnter) * 26)}
    {layer('yt', ytEnter, (1 - ytEnter) * 26)}
  </AbsoluteFill>;
};

export const RREndScreenLandscape: React.FC = () => <EndScreen shape="16x9" />;
export const RREndScreenVertical: React.FC = () => <EndScreen shape="9x16" />;
