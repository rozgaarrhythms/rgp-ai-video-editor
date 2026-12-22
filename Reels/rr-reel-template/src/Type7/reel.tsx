import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD, EASE, FONT, FPS } from './theme';
import { GraphicsLayer, Stage } from './shell';
import type { Cap, SceneProps } from './shell';
import { Speaker } from './speaker';
import type { Face, Spk } from './speaker';
import { Chip, Typed, Window, mono, ramp } from './primitives';

/*
 * The talking-head reel kit, lifted from 025 AgentCraft so the AI-clone street
 * reels (026 Stickman, 027 Alpha Gen, 028 PNG to SVG) stop copying it. Pairs
 * with tools/type7/reel.py, which writes each film's beats.ts.
 */

export const BAND = { top: 292, bottom: 800 };
export const LOW = { top: 1126, h: 250 };
export const SQ_TOP = CARD.bottom - 1008;
export const TALL_TOP = CARD.bottom - 1260;
export const tint = (pct: number) => `color-mix(in srgb, ${C.red} ${pct}%, transparent)`;
export const big = (size = 112): React.CSSProperties => ({
  fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.045em', wordSpacing: '0.12em', color: C.ink,
});
export const rise = (t: number, px = 24): React.CSSProperties => ({ opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * px}px)` });
export const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Seconds into the beat at which the n-th (0-based) occurrence of `word` is spoken. */
export const wordAt = (words: [string, number][], beatStart: number) => (word: string, n = 0) => {
  const hits = words.filter(([w, t]) => t >= beatStart - 0.05 && w.replace(/[^\w'-]/g, '').toLowerCase() === word.toLowerCase());
  return hits[n] ? Math.max(0, hits[n][1] - beatStart) : 0;
};

export const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 110, height: CARD.bottom - LOW.top + 110,
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.84) 40%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, ...rise(t, 18) }}>{children}</div>
    </>
  );
};

export const Slam: React.FC<{ f: number; at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode; bg?: string }> = ({
  f, at, x, y, size = 56, rot = -6, children, bg,
}) => {
  const t = ramp(f, at, 0.28, EASE.back);
  return t > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 6, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`, opacity: Math.min(1, t * 2), boxShadow: `0 0 40px ${tint(45)}` }}>
      <Chip size={size} pad="10px 28px" bg={bg} style={{ fontWeight: 800 }}>{children}</Chip>
    </div>
  ) : null;
};

export const Ring: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; r?: number }> = ({ f, at, x, y, w, h, r = 10 }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h, border: `4px solid ${C.red}`, borderRadius: r, zIndex: 4,
      opacity: t, transform: `scale(${1.3 - 0.3 * t})`, boxShadow: `0 0 26px ${tint(60)}`,
    }} />
  );
};

/** A 16:9 still in the wide band above the speaker. */
export const BandShot: React.FC<{ f: number; src: string; label: string; at?: number; top?: number }> = ({ f, src, label, at = -0.1, top = 0 }) => (
  <Window f={f} x={130} y={BAND.top} w={820} h={509} label={label} at={at}>
    <Img src={staticFile(src)} style={{ position: 'absolute', left: 0, top: -top, width: 820 }} />
  </Window>
);

/** The comment field typing the DM trigger, then SEND. Lives in the tall card's lower third. */
export const CommentCta: React.FC<{ f: number; word: string; sendAt: number; note: string }> = ({ f, word, sendAt, note }) => {
  const sent = ramp(f, sendAt, 0.25, EASE.back);
  const typing = f / FPS >= 0.1;
  return (
    <Lower f={f}>
      <div style={{
        marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
        background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
      }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.04em' : 0 }}>
          {typing ? <Typed text={word} t={ramp(f, 0.1, 0.4)} /> : 'Add a comment...'}
        </span>
        <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
      </div>
      <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, sendAt + 0.15, 0.3) }}>{note}</div>
    </Lower>
  );
};

/** Type 5's locked caption, white on the dark stage (Helvetica Neue Bold 54, y 1432). */
const Captions: React.FC<{ caps: Cap[] }> = ({ caps }) => {
  const s = useCurrentFrame() / FPS;
  const cap = caps.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{cap.text}</span>
    </div>
  );
};

const EdgeProgress: React.FC<{ frames: number }> = ({ frames }) => {
  const k = useCurrentFrame() / frames;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

export const reelFrames = (totalSeconds: number) => Math.round(totalSeconds * FPS) + END_FRAMES;

/** The whole film: mix.wav, one speaker, the scenes, captions, then the RR end screen. */
export const Reel: React.FC<{
  pub: string; total: number; face: Face; caps: Cap[];
  beats: { id: string; start: number; end: number; spk: Spk }[];
  scenes: Record<string, React.FC<SceneProps>>;
  end?: React.FC;
}> = ({ pub, total, face, caps, beats, scenes, end: End = RREndScreenVertical }) => {
  useFonts();
  const main = Math.round(total * FPS);
  const on = useCurrentFrame() < main;
  return (
    <Stage>
      <Audio src={staticFile(`${pub}/mix.wav`)} />
      {on ? (
        <>
          <Speaker beats={beats} src={`${pub}/speaker.mp4`} face={face} />
          <GraphicsLayer beats={beats} scenes={scenes} />
          <EdgeProgress frames={main} />
          <Captions caps={caps} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}>
        <End />
      </Sequence>
    </Stage>
  );
};
