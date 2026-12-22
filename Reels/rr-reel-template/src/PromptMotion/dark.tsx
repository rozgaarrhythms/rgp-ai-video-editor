import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { Chip, Clip, Counter, Eyebrow, Pill, Typed, Window, mono, ramp } from '../Type7/primitives';
import { redact } from '../Print/film';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';

/*
 * 023 Prompt Motion, DARK. The same cut as the print film (same beats.ts, same
 * mix), on 020 Claude-Mem's dark Type 5 stage. He is in colour from frame 0
 * (Manvendra, 7 Oct: the black-and-white opening was a one-time thing).
 * The site has no dark theme; its captures were recorded with the page chrome
 * inverted and every image and video inverted back exactly (DARK=1 captures).
 * The site is never named on screen. Times are WORD time minus beat start.
 */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const DARK_FRAMES = MAIN_FRAMES + END_FRAMES;

const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `promptmotion/${p}`;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const tint = (pct: number) => `color-mix(in srgb, ${C.red} ${pct}%, transparent)`;
const big: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 112, lineHeight: 0.92, letterSpacing: '-0.045em', color: C.ink };

const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 90, height: CARD.bottom - LOW.top + 90,
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.86) 38%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}>
        {children}
      </div>
    </>
  );
};

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px">{children}</Chip>
  </div>
);

const Slam: React.FC<{ f: number; at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode }> = ({
  f, at, x, y, size = 56, rot = -6, children,
}) => {
  const t = ramp(f, at, 0.28, EASE.back);
  return t > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 6, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`, opacity: Math.min(1, t * 2), boxShadow: `0 0 40px ${tint(45)}` }}>
      <Chip size={size} pad="10px 28px" style={{ fontWeight: 800 }}>{children}</Chip>
    </div>
  ) : null;
};

/* ═══════════════════════════ HOOK 0.00-3.40 (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const line = (at: number) => ramp(f, at, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="OPUS 5.5 · MOTION DESIGN" at={-0.3} />
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 6 }}>
        <Chip t={ramp(f, 0.3, 0.3, EASE.back)} size={28} pad="8px 18px" style={{ fontWeight: 800 }}>SINCE OPUS 5.5 DROPPED</Chip>
      </div>
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 84 }}>
        {['MOTION', 'DESIGNERS'].map((w, i) => (
          <div key={w} style={{ ...big, opacity: Math.min(1, line(1.6 + i * 0.16) * 2), transform: `translateY(${(1 - line(1.6 + i * 0.16)) * 30}px)` }}>{w}</div>
        ))}
        <div style={{ ...mono(44, C.muted, '0.08em'), fontWeight: 800, marginTop: 18, opacity: ramp(f, 2.4, 0.25) }}>ARE SHIPPING</div>
      </div>
      <Slam f={f} at={2.7} x={470} y={BAND.top + 340} size={54}>INSANE WORK</Slam>
    </S>
  );
};

/* ═══════════════════════════ THE BUILDER 3.40-5.62 (off) */
const Creator: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 1.6, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="THE BUILDER" />
      <Window f={f} x={60} y={262} w={960} h={816} label="x.com/p4nthera_" at={-0.1}>
        <Img src={staticFile(M('profile-dark.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
        <div style={{
          position: 'absolute', left: 14, top: 512, width: 336, height: 58, border: `4px solid ${C.red}`, borderRadius: 10,
          opacity: ring, transform: `scale(${1.4 - 0.4 * ring})`, boxShadow: `0 0 26px ${tint(60)}`,
        }} />
      </Window>
      <Slam f={f} at={0.46} x={540} y={760} size={38} rot={-5}>MOTION DESIGNER</Slam>
      <div style={{ position: 'absolute', left: 60, top: 1130, display: 'flex', gap: 18, alignItems: 'center' }}>
        <Chip t={ramp(f, 1.62, 0.3, EASE.back)} size={28} pad="9px 18px" style={{ fontWeight: 800 }}>+ DESIGN ENGINEER</Chip>
        <Pill t={ramp(f, 1.85, 0.3)} size={28} color={C.ink}>@p4nthera_</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CLASSIFIED 5.62-7.40 (square) */
const NAME = [6, 6];
const Redact: React.FC<SceneProps> = ({ f }) => {
  const bar = ramp(f, 1.0, 0.22, EASE.out);
  let k = 0;
  return (
    <S>
      <TopChip f={f}>HE BUILT A SITE</TopChip>
      <Lower f={f}>
        <div style={mono(22, C.dim, '0.24em')}>SITE NAME</div>
        <div style={{ position: 'relative', display: 'flex', gap: 30, marginTop: 16, height: 62 }}>
          {NAME.map((n, w) => (
            <div key={w} style={{ display: 'flex', gap: 7 }}>
              {Array.from({ length: n }, () => {
                const t = ramp(f, 0.32 + (k++) * 0.05, 0.12, EASE.back);
                return <div key={k} style={{ width: 34, height: 52, background: C.ink, borderRadius: 3, opacity: t, transform: `translateY(${(1 - t) * 10}px)` }} />;
              })}
            </div>
          ))}
          <div style={{
            position: 'absolute', left: -8, top: -6, height: 64, width: 560 * bar, background: C.ink, borderRadius: 4, overflow: 'hidden',
            boxShadow: `0 0 30px ${tint(55)}, 6px 6px 0 ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ ...mono(30, '#0A0A0A', '0.5em'), fontWeight: 800, opacity: ramp(f, 1.15, 0.2), whiteSpace: 'nowrap' }}>REDACTED</span>
          </div>
        </div>
        <Slam f={f} at={1.1} x={600} y={18} size={38} rot={-8}>CLASSIFIED</Slam>
        <div style={{ ...mono(24, C.muted, '0.16em'), fontWeight: 700, marginTop: 26, opacity: ramp(f, 1.35, 0.25) }}>
          THE NAME GOES TO <span style={{ color: C.red }}>YOUR DMS</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ THE WORK 7.40-10.00 (wide) */
const TILES = ['shneural', 'emollick', 'stephanlivera', 'himanshutwtxs'];
const Share: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="SHARED BY THE DESIGNERS" />
    {TILES.map((n, i) => {
      const t = ramp(f, 0.05 + i * 0.12, 0.35, EASE.back);
      const x = 60 + (i % 2) * 490, y = BAND.top + 14 + Math.floor(i / 2) * 250;
      return (
        <div key={n} style={{
          position: 'absolute', left: x, top: y, width: 470, height: 226, overflow: 'hidden', borderRadius: 10,
          border: `1.5px solid ${C.hair}`, boxShadow: '0 24px 60px rgba(0,0,0,0.6)', background: '#0E0E11', opacity: Math.min(1, t * 2),
          transform: `translateY(${(1 - t) * 24}px) scale(${0.96 + 0.04 * t})`,
        }}>
          <Clip src={M(`clip-${n}.mp4`)} f={f} srcIn={0.4 * i} />
          <div style={{ position: 'absolute', left: 10, [i < 2 ? 'top' : 'bottom']: 10, padding: '4px 12px', borderRadius: 999, background: 'rgba(8,8,10,0.82)', ...mono(17, C.ink, '0.06em') }}>@{n}</div>
        </div>
      );
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: BAND.top + 214, display: 'flex', justifyContent: 'center', gap: 20, zIndex: 3 }}>
      <Chip t={ramp(f, 0.66, 0.3, EASE.back)} size={30} pad="10px 20px" bg={C.ink} style={{ fontWeight: 800 }}>MOTION GRAPHICS</Chip>
      <Chip t={ramp(f, 1.54, 0.3, EASE.back)} size={30} pad="10px 20px" style={{ fontWeight: 800 }}>MADE WITH OPUS 5.5</Chip>
    </div>
  </S>
);

/* ═══════════════════════════ THE FEED 10.00-13.25 (off) */
const Scroll: React.FC<SceneProps> = ({ f }) => {
  const p = ramp(f, 0.2, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="THE FEED · NAME WITHHELD" />
      <Window f={f} x={60} y={262} w={960} h={1010} label="the feed · name withheld" at={-0.12}>
        <Clip src={M('feed-dark.mp4')} f={f} srcIn={0.6} style={{ objectPosition: 'top' }} />
      </Window>
      <div style={{
        position: 'absolute', left: 84, top: 1052, width: 560, height: 196, boxSizing: 'border-box', padding: '20px 28px', borderRadius: 12,
        background: 'rgba(8,8,10,0.94)', border: `1.5px solid ${C.hair}`, boxShadow: `0 0 0 1px ${tint(30)}, 0 30px 70px rgba(0,0,0,0.7)`,
        opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 30}px)`,
      }}>
        <Counter t={ramp(f, 0.22, 0.55)} to={231} size={110} color={ramp(f, 0.22, 0.55) > 0.99 ? C.red : C.ink} />
        <div style={{ ...mono(22, C.muted, '0.18em'), marginTop: 12, fontWeight: 700 }}>VIDEOS · PROMPTS INCLUDED</div>
      </div>
      <Slam f={f} at={1.24} x={690} y={1110} size={54} rot={-8}>INSANE.</Slam>
    </S>
  );
};

/* ═══════════════════════════ ONE POST 13.25-16.40 (off) */
const Post: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 1.55, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="OPEN ANY POST" />
      <Window f={f} x={60} y={262} w={960} h={1030} label="open any post · @shneural" at={-0.12}>
        <Clip src={M('post-dark.mp4')} f={f} srcIn={1.9} style={{ objectPosition: 'top' }} />
        <div style={{
          position: 'absolute', left: 12, top: 452, width: 936, height: 118, border: `4px solid ${C.red}`, borderRadius: 18,
          opacity: ring, transform: `scale(${1.25 - 0.25 * ring})`, boxShadow: `0 0 30px ${tint(55)}`,
        }} />
      </Window>
      <div style={{ position: 'absolute', left: 600, top: 716, opacity: ring, zIndex: 4 }}>
        <Chip t={ramp(f, 1.83, 0.3, EASE.back)} size={28} pad="9px 18px" style={{ fontWeight: 800 }}>THE EXACT PROMPT</Chip>
      </div>
      {f / FPS >= 2.4 ? (
        <Window f={f} x={90} y={1010} w={900} h={224} label="or a skill · @LexnLin" at={2.4}>
          <Img src={staticFile(M('skill.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 900, filter: 'invert(1)' }} />
        </Window>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ YOURS 16.40-18.10 (square) */
const Replicate: React.FC<SceneProps> = ({ f }) => {
  const copied = ramp(f, 0.58, 0.25, EASE.back);
  return (
    <S>
      <TopChip f={f}>COPY THE RECIPE</TopChip>
      <Lower f={f}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 88, boxSizing: 'border-box', borderRadius: 14, border: `1.5px solid ${copied > 0.5 ? C.red : C.hair}`, background: 'rgba(255,255,255,0.04)', padding: '0 14px 0 24px', marginTop: 20 }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 24, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            make a dynamic 15-second motion graphics video that shows…
          </span>
          <Chip t={Math.max(0.5, copied)} size={24} pad="12px 20px" bg={copied > 0.5 ? C.red : C.dead} style={{ fontWeight: 800 }}>{copied > 0.5 ? 'COPIED ✓' : 'COPY'}</Chip>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 26, ...mono(26, C.ink, '0.1em'), fontWeight: 800, opacity: ramp(f, 1.05, 0.25) }}>
          <span>PASTE IN OPUS 5.5</span><span style={{ color: C.red }}>→</span><span>YOUR VERSION</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ CTA 18.10-20.03 (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.08, 0.25, EASE.back);
  const typing = f / FPS >= 0.3;
  return (
    <S>
      <Lower f={f}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.04em' : 0 }}>
            {typing ? <Typed text="MOTION" t={ramp(f, 0.3, 0.35)} /> : 'Add a comment...'}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.3, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, creator: Creator, redact: Redact, share: Share, scroll: Scroll, post: Post, replicate: Replicate, cta: Cta,
};

/** Type 5's locked caption, white on the dark stage; `{{n}}` draws a white redaction bar. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{redact(cap.text, C.ink, C.red)}</span>
    </div>
  );
};

const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

/** 023 PROMPT MOTION, DARK: the print film's cut on the Claude-Mem dark stage. */
export const PromptMotionDark: React.FC = () => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile(M('mix.wav'))} />
      {main ? (
        <>
          <Speaker beats={BEATS} src={M('speaker.mp4')} face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
