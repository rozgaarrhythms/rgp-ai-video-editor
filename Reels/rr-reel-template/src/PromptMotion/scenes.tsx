import React from 'react';
import { Img, staticFile } from 'remotion';
import { EASE, FONT } from '../Type7/theme';
import { ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';
import { Clip, InkChip, Mono, P, Stamp, type } from '../Print/print';
import { BAND, Bands, CardTag, CommentCta, Footage, Panel, Readout, S } from '../Print/parts';

/*
 * 023 Prompt Motion, printed. Times inside a scene are WORD time minus beat
 * start (data/transcript.json). The site is NEVER named on screen: the captures
 * were made with the name hidden in the page, and the spoken name is a redaction
 * bar. Colour only for him after the hook and the motion work on the feed.
 */
const M = (p: string) => `promptmotion/${p}`;

/* ═══════════════════════════ HOOK 0.00-3.40 (wide) */
/* 'Opus' 0.32, 'dropped' 1.24, 'motion designers' 1.76-1.90, 'shipping' 2.48, 'insane' 2.70. */
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const line = (at: number) => ramp(f, at, 0.35, EASE.back);
  const big: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 112, lineHeight: 0.92, letterSpacing: '-0.045em', color: P.ink };
  return (
    <S>
      <Bands f={f} x={660} y={BAND.top + 40} w={360} h={250} color={P.red} op={0.85} />
      <div style={{ position: 'absolute', left: 64, top: BAND.top + 4 }}>
        <InkChip t={ramp(f, 0.3, 0.3, EASE.back)} hot size={28}>SINCE OPUS 5.5 DROPPED</InkChip>
      </div>
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 84 }}>
        {['MOTION', 'DESIGNERS'].map((w, i) => (
          <div key={w} style={{ ...big, opacity: Math.min(1, line(1.6 + i * 0.16) * 2), transform: `translateY(${(1 - line(1.6 + i * 0.16)) * 30}px)` }}>{w}</div>
        ))}
        <div style={{ ...type(46, P.ink, '0.04em', 800), marginTop: 18, opacity: ramp(f, 2.4, 0.25) }}>ARE SHIPPING</div>
      </div>
      <div style={{ position: 'absolute', left: 470, top: BAND.top + 330 }}>
        <Stamp text="INSANE WORK" t={ramp(f, 2.7, 0.28, EASE.back)} size={58} rot={-6} />
      </div>
    </S>
  );
};

/* ═══════════════════════════ THE BUILDER 3.40-5.62 (off) */
/* 'motion designer' 0.46-0.72, 'design engineer' 1.62-1.82. His X profile, 7 Oct 2026. */
export const Creator: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 1.6, 0.35, EASE.back);
  return (
    <S>
      <Clip f={f} x={60} y={300} w={960} h={768} fig="FIG. 00" label="x.com/p4nthera_" at={-0.1} tilt={-0.8}>
        <Mono src={M('profile.png')} />
        <div style={{
          position: 'absolute', left: 14, top: 512, width: 336, height: 58, border: `4px solid ${P.red}`, borderRadius: 10,
          opacity: ring, transform: `scale(${1.4 - 0.4 * ring})`,
        }} />
      </Clip>
      <div style={{ position: 'absolute', left: 520, top: 760 }}>
        <Stamp text="MOTION DESIGNER" t={ramp(f, 0.46, 0.28, EASE.back)} size={40} rot={-5} />
      </div>
      <div style={{ position: 'absolute', left: 64, top: 1120, display: 'flex', gap: 22 }}>
        <InkChip t={ramp(f, 1.62, 0.3, EASE.back)} hot size={28}>+ DESIGN ENGINEER</InkChip>
        <InkChip t={ramp(f, 1.85, 0.3, EASE.back)} size={28}>@p4nthera_</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CLASSIFIED 5.62-7.40 (square) */
/* 'built' 0.04, 'prompt motion' 0.34-0.98. The name types in as ink blocks, then it is barred. */
const NAME = [6, 6];   // the shape of the name, never its letters
export const Redact: React.FC<SceneProps> = ({ f }) => {
  const bar = ramp(f, 1.0, 0.22, EASE.out);
  let k = 0;
  return (
    <S>
      <CardTag f={f} at={0.0}>HE BUILT A SITE</CardTag>
      <Panel f={f} at={0.0} h={214}>
        <div style={{ ...type(19, P.ink2, '0.2em', 800) }}>SITE NAME</div>
        <div style={{ position: 'relative', display: 'flex', gap: 30, marginTop: 14, height: 62 }}>
          {NAME.map((n, w) => (
            <div key={w} style={{ display: 'flex', gap: 7 }}>
              {Array.from({ length: n }, () => {
                const t = ramp(f, 0.32 + (k++) * 0.05, 0.12, EASE.back);
                return <div key={k} style={{ width: 34, height: 52, background: P.ink, opacity: t, transform: `translateY(${(1 - t) * 10}px)` }} />;
              })}
            </div>
          ))}
          <div style={{ position: 'absolute', left: -8, top: -6, height: 64, width: 560 * bar, background: P.ink, boxShadow: `8px 8px 0 ${P.red}` }} />
          <div style={{ position: 'absolute', left: 600, top: -14, whiteSpace: 'nowrap' }}>
            <Stamp text="CLASSIFIED" t={ramp(f, 1.1, 0.26, EASE.back)} size={40} rot={-8} />
          </div>
        </div>
        <div style={{ ...type(20, P.ink, '0.16em', 800), marginTop: 22, opacity: ramp(f, 1.35, 0.25) }}>
          THE NAME GOES TO <span style={{ color: P.red }}>YOUR DMS</span>
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ THE WORK 7.40-10.00 (wide) */
/* 'share' 0.08, 'graphics' 0.66, 'Opus 5.5' 1.54-1.86. Four creators' clips from the feed, in colour. */
const TILES = ['shneural', 'emollick', 'stephanlivera', 'himanshutwtxs'];
export const Share: React.FC<SceneProps> = ({ f }) => (
  <S>
    {TILES.map((n, i) => {
      const t = ramp(f, 0.05 + i * 0.12, 0.35, EASE.back);
      const x = 60 + (i % 2) * 490, y = BAND.top + 14 + Math.floor(i / 2) * 250;
      return (
        <div key={n} style={{
          position: 'absolute', left: x, top: y, width: 470, height: 226, overflow: 'hidden', border: `2.5px solid ${P.ink}`,
          boxShadow: `${8 * t}px ${8 * t}px 0 ${P.red}`, background: P.sheet, opacity: Math.min(1, t * 2),
          transform: `translateY(${(1 - t) * 24}px) rotate(${(i % 2 ? 0.8 : -0.8) * (1 - t)}deg)`,
        }}>
          <Footage src={M(`clip-${n}.mp4`)} f={f} srcIn={0.4 * i} />
          <div style={{ position: 'absolute', left: 0, [i < 2 ? 'top' : 'bottom']: 0, padding: '5px 12px', background: P.ink, ...type(17, P.sheet, '0.08em', 700) }}>@{n}</div>
        </div>
      );
    })}
    <div style={{ position: 'absolute', left: 0, right: 0, top: BAND.top + 212, display: 'flex', justifyContent: 'center', gap: 22, zIndex: 3 }}>
      <InkChip t={ramp(f, 0.66, 0.3, EASE.back)} size={30}>MOTION GRAPHICS</InkChip>
      <InkChip t={ramp(f, 1.54, 0.3, EASE.back)} hot size={30}>MADE WITH OPUS 5.5</InkChip>
    </div>
  </S>
);

/* ═══════════════════════════ THE FEED 10.00-13.25 (off) */
/* 'Just scrolling' 0.12-0.22, 'insane' 1.24, 'how far' 1.90-2.10. The feed, name hidden in the page. */
export const Scroll: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Clip f={f} x={60} y={300} w={960} h={960} fig="FIG. 03" label="the feed · name withheld" at={-0.12} tilt={0.6}>
      <Footage src={M('feed.mp4')} f={f} srcIn={0.6} fit="cover" style={{ objectPosition: 'top' }} />
    </Clip>
    <div style={{
      position: 'absolute', left: 84, top: 1030, width: 560, height: 200, background: P.sheet, border: `2.5px solid ${P.ink}`,
      boxShadow: `10px 10px 0 ${P.ink}`, opacity: ramp(f, 0.2, 0.2), transform: `rotate(-1.2deg) translateY(${(1 - ramp(f, 0.2, 0.35, EASE.back)) * 30}px)`,
    }}>
      <Readout f={f} at={0.22} to={231} x={28} y={14} size={120} label="VIDEOS · PROMPTS INCLUDED" />
    </div>
    <div style={{ position: 'absolute', left: 676, top: 1074 }}>
      <Stamp text="INSANE." t={ramp(f, 1.24, 0.28, EASE.back)} size={56} rot={-8} />
    </div>
  </S>
);

/* ═══════════════════════════ ONE POST 13.25-16.40 (off) */
/* 'Open any post' 0.07-0.55, 'exact' 1.47, 'prompt' 1.83, 'skill' 2.43.
   post.mp4 holds on the clip, scrolls at 2.6 s to the prompt; srcIn 1.9 lands it on 'exact'. */
export const Post: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 1.55, 0.35, EASE.back);
  const sk = ramp(f, 2.4, 0.4, EASE.back);
  return (
    <S>
      <Clip f={f} x={60} y={300} w={960} h={980} fig="FIG. 04" label="open any post · @shneural" at={-0.12} tilt={-0.5}>
        <Footage src={M('post.mp4')} f={f} srcIn={1.9} fit="cover" style={{ objectPosition: 'top' }} />
        <div style={{
          position: 'absolute', left: 12, top: 452, width: 936, height: 118, border: `5px solid ${P.red}`, borderRadius: 18,
          opacity: ring, transform: `scale(${1.25 - 0.25 * ring})`,
        }} />
      </Clip>
      <div style={{ position: 'absolute', left: 600, top: 668, opacity: ring }}>
        <InkChip t={ramp(f, 1.83, 0.3, EASE.back)} hot size={28}>THE EXACT PROMPT</InkChip>
      </div>
      {sk > 0 ? (
        <Clip f={f} x={90} y={1000} w={900} h={176} fig="FIG. 04b" label="or a skill · @LexnLin" at={2.4} tilt={1.2} shadow={P.ink}>
          <Img src={staticFile(M('skill.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 900, filter: 'grayscale(1) contrast(1.15)', mixBlendMode: 'multiply' }} />
        </Clip>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ YOURS 16.40-18.10 (square) */
/* 'replicate' 0.58, 'yourself' 1.10. The same prompt, copied. */
export const Replicate: React.FC<SceneProps> = ({ f }) => {
  const copied = ramp(f, 0.58, 0.25, EASE.back);
  return (
    <S>
      <CardTag f={f} at={0.0}>COPY THE RECIPE</CardTag>
      <Panel f={f} at={0.0} h={214}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 84, border: `2.5px solid ${P.ink}`, background: '#FFFFFF', padding: '0 14px 0 22px' }}>
          <span style={{ flex: 1, ...type(23, P.ink, 0, 600), whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            make a dynamic 15-second motion graphics video that shows…
          </span>
          <InkChip t={Math.max(0.6, copied)} hot={copied > 0.5} size={24} pad="12px 20px">{copied > 0.5 ? 'COPIED ✓' : 'COPY'}</InkChip>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24, ...type(26, P.ink, '0.1em', 800), opacity: ramp(f, 1.05, 0.25) }}>
          <span>PASTE IN OPUS 5.5</span><span style={{ color: P.red }}>→</span><span>YOUR VERSION</span>
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ CTA 18.10-20.03 (tall) */
/* 'MOTION' 0.32, 'send' 1.08. */
export const Cta: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Panel f={f} at={0.0} h={200}>
      <CommentCta f={f} word="MOTION" typeAt={0.3} sendAt={1.08} />
    </Panel>
  </S>
);
