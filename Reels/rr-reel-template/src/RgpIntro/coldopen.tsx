import React from 'react';
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { C, FPS } from '../Type7/theme';
import { GraphicsLayer } from '../Type7/shell';
import { makeScenes } from './scenes';
import { BEATS, CAPS, FACE, WORDS } from './beats';

/*
 * 072 RGP COLD OPEN, 1920x1080 (Type 4/6 lineage). Reused unchanged at the head of every RGP YouTube episode.
 * Same beats, same timings, same scene components as the Instagram cut (RgpIntro): the 9:16 scenes render in a
 * virtual 1080x1920 canvas and are scaled into the landscape layout, so the two cuts cannot drift apart.
 * Ends on "So let's get into it" (parts 1 to 11); the IG-only CTA beat is left out. No end screen: the episode
 * that stitches it carries one.
 */
const CTA = BEATS.find((b) => b.id === 'cta')!;
export const COLDOPEN_FRAMES = Math.round(CTA.start * FPS);
const BODY = BEATS.filter((b) => b.id !== 'cta');
const SCENES = makeScenes(BEATS, WORDS);

type R = { x: number; y: number; w: number; h: number; r: number };
const FULL: R = { x: 0, y: 0, w: 1920, h: 1080, r: 0 };
const CARD: R = { x: 1315, y: 56, w: 545, h: 968, r: 26 };
const rectFor = (spk: string) => (spk === 'off' ? CARD : FULL);
const lerp = (a: R, b: R, k: number): R => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k, r: a.r + (b.r - a.r) * k });

/** The 9:16 scene canvas, cropped to [top, bottom] and scaled into a landscape box. */
const Canvas: React.FC<{ x: number; y: number; scale: number; top: number; bottom: number; op: number }> = ({ x, y, scale, top, bottom, op }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 1080 * scale, height: (bottom - top) * scale, overflow: 'hidden', opacity: op }}>
    <div style={{ position: 'absolute', left: 0, top: -top * scale, width: 1080, height: 1920, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      <GraphicsLayer beats={BODY} scenes={SCENES} />
    </div>
  </div>
);

export const RgpColdOpen: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const i = Math.max(0, BODY.findIndex((b) => s >= b.start && s < b.end));
  const beat = BODY[i];
  const prev = BODY[i - 1];
  const k = interpolate(s - beat.start, [0, 0.35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const rect = prev ? lerp(rectFor(prev.spk), rectFor(beat.spk), k) : rectFor(beat.spk);
  const wide = beat.spk !== 'off';
  const lower = beat.spk === 'square' || beat.spk === 'tall';
  // face-centred crop: the video is sized to the rect's height and slid so the face sits mid-card
  const vh = Math.max(rect.h, rect.w * (1080 / 1920));
  const vw = vh * (1920 / 1080);
  const vx = Math.min(0, Math.max(rect.w - vw, rect.w / 2 - FACE.cx * (vw / 1920)));
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  return (
    <AbsoluteFill style={{ background: C.stage, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, borderRadius: rect.r, overflow: 'hidden', boxShadow: rect.r ? '0 30px 80px rgba(0,0,0,0.6)' : 'none' }}>
        <OffthreadVideo src={staticFile('rgpintro/speaker.mp4')} muted style={{ position: 'absolute', left: vx, top: (rect.h - vh) / 2, width: vw, height: vh }} />
      </div>
      {wide ? (
        <>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(8,8,10,0.92) 0%, rgba(8,8,10,0.7) 34%, rgba(8,8,10,0) 58%)', opacity: k }} />
          {lower
            ? <Canvas x={60} y={300} scale={0.6} top={340} bottom={1420} op={1} />
            : <Canvas x={70} y={90} scale={0.78} top={230} bottom={880} op={1} />}
        </>
      ) : (
        <Canvas x={(1315 - 1080 * 0.84) / 2} y={20} scale={0.84} top={230} bottom={1420} op={1} />
      )}
      {cap ? (
        <div style={{ position: 'absolute', left: wide ? 0 : 40, width: wide ? 1920 : 1235, top: 990, textAlign: 'center' }}>
          <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 46, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.9)' }}>{cap.text}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
