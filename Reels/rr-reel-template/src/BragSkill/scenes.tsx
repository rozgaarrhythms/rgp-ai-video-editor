import React from 'react';
import { Img, staticFile } from 'remotion';
import { EASE, FONT } from '../Type7/theme';
import { Typed, ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';
import { BigNum, Clip, InkChip, Mono, P, Stamp, type } from '../Print/print';
import { BAND, Bands, CardTag, CommentCta, Footage, Panel, Readout, S, Tick, sec } from '../Print/parts';

/*
 * 022 /brag, printed. Times inside a scene are WORD time minus beat start
 * (data/transcript.json). Ink on paper; colour only for him after the hook and
 * for /brag's own output videos, which are the thing being bragged about.
 */
const M = (p: string) => `brag/${p}`;
const REPO = 'github.com/latent-spaces/brag';

/* ═══════════════════════════ HOOK 0.00-3.15 (wide) */
/* 'designers' 0.26, 'worried' 0.98, 'free' 1.58, 'Brag' 2.68. */
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const line = (at: number) => ramp(f, at, 0.35, EASE.back);
  const big: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 112, lineHeight: 0.92, letterSpacing: '-0.045em', color: P.ink };
  const brag = ramp(f, 2.62, 0.35, EASE.back);
  const reg = 16 - 10 * ramp(f, 2.75, 0.5, EASE.out);
  return (
    <S>
      <Bands f={f} x={640} y={BAND.top} w={380} h={250} color={P.red} op={0.85} />
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 10 }}>
        {['MOTION', 'DESIGNERS'].map((w, i) => (
          <div key={w} style={{ ...big, opacity: Math.min(1, line(-0.25 + i * 0.4) * 2), transform: `translateY(${(1 - line(-0.25 + i * 0.4)) * 30}px)` }}>{w}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 700, top: BAND.top + 196 }}>
        <Stamp text="WORRIED?" t={ramp(f, 0.98, 0.28, EASE.back)} size={58} rot={-7} />
      </div>
      <div style={{ position: 'absolute', left: 64, top: BAND.top + 250 }}>
        <InkChip t={ramp(f, 1.58, 0.3, EASE.back)} size={28}>A FREE CLAUDE CODE SKILL</InkChip>
      </div>
      {brag > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: BAND.top + 318, opacity: Math.min(1, brag * 2), transform: `scale(${1.25 - 0.25 * brag})`, transformOrigin: 'left center' }}>
          <div style={{ position: 'relative', fontFamily: FONT.sans, fontWeight: 800, fontStyle: 'italic', fontSize: 150, lineHeight: 1, letterSpacing: '-0.04em' }}>
            <span style={{ color: P.ink, position: 'absolute', left: reg, top: reg * 0.6 }}>/brag</span>
            <span style={{ color: P.red, position: 'relative' }}>/brag</span>
          </div>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ THE REPO 3.15-5.20 (off) */
/* 'almost' 0.13, '14,000' 0.37, 'stars' 1.19, 'GitHub' 1.65. 13,768 on 6 Oct 2026. */
export const Stars: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 0.37, 0.35, EASE.back);
  const wipe = ramp(f, 1.0, 0.9, EASE.inOut);
  return (
    <S>
      <Clip f={f} x={60} y={300} w={960} h={520} fig="FIG. 00" label={REPO} at={-0.1} tilt={-0.8}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 960, transform: `scale(${1 + 0.015 * sec(f)})`, transformOrigin: '92% 8%' }}>
          <Mono src={M('repo-top.png')} />
          <div style={{
            position: 'absolute', left: 848, top: 52, width: 96, height: 32, border: `4px solid ${P.red}`, borderRadius: 8,
            opacity: ring, transform: `scale(${1.5 - 0.5 * ring})`,
          }} />
        </div>
      </Clip>
      <Readout f={f} at={0.37} to={13768} x={60} y={900} size={150} label="GITHUB STARS · ALMOST 14,000" />
      <div style={{ position: 'absolute', left: 64, top: 1130 }}>
        <InkChip t={ramp(f, 1.65, 0.3, EASE.back)} hot size={26}>MIT · FREE · OPEN SOURCE</InkChip>
      </div>
      <Clip f={f} x={600} y={920} w={420} h={300} fig="FIG. 00b" label="star history" at={0.9} tilt={1.2}>
        <Img src={staticFile(M('stars.png'))} style={{
          position: 'absolute', left: 0, top: 0, width: 420, filter: 'grayscale(1) contrast(1.4)', mixBlendMode: 'multiply',
          clipPath: `inset(0 ${100 - 100 * wipe}% 0 0)`,
        }} />
      </Clip>
    </S>
  );
};

/* ═══════════════════════════ ONE COMMAND 5.20-7.25 (square) */
/* 'slash' 0.52, 'Brag' 0.76, 'reads' 1.44, 'code' 1.76. */
const FILES = ['package.json', 'app/page.tsx', 'README.md', 'styles.css'];
export const Slash: React.FC<SceneProps> = ({ f }) => (
  <S>
    <CardTag f={f} at={0.05}>FINISH A PROJECT, THEN</CardTag>
    <Panel f={f} at={0.0} h={210}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <span style={type(44, P.red, 0, 800)}>&gt;</span>
        <span style={type(44, P.ink, '0.01em', 800)}><Typed text="/brag" t={ramp(f, 0.45, 0.35)} /></span>
        <span style={{ marginLeft: 'auto', ...type(20, P.ink2, '0.18em', 700), opacity: ramp(f, 1.44, 0.3) }}>READS YOUR CODE</span>
      </div>
      <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'nowrap' }}>
        {FILES.map((n, i) => {
          const t = ramp(f, 1.2 + i * 0.14, 0.25, EASE.back);
          return (
            <div key={n} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '9px 14px', border: `2.5px solid ${P.ink}`,
              background: t > 0.5 ? P.ink : 'transparent', ...type(21, t > 0.5 ? P.sheet : P.dim, '0.02em', 700),
              opacity: 0.35 + 0.65 * t, whiteSpace: 'nowrap',
            }}>
              <span style={{ color: P.red }}>{t > 0.5 ? '✓' : '·'}</span>{n}
            </div>
          );
        })}
      </div>
    </Panel>
  </S>
);

/* ═══════════════════════════ 01 WRITES A STORY 7.25-8.45 (off) */
/* 'writes' 0.51, 'story' 0.83. Five frames of /brag's own horse-tinder brag, as a storyboard in ink. */
const FR = { x: 60, y: 790, w: 960, h: 470 };
const Board: React.FC<{ f: number; at: number; colour?: number }> = ({ f, at, colour = 0 }) => {
  const cw = 300, ch = 169, gap = 30;
  const pos = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]];
  const times = ['0:00', '0:04', '0:08', '0:13', '0:19'];
  return (
    <>
      {pos.map(([cx, cy], i) => {
        const t = ramp(f, at + i * 0.09, 0.3, EASE.back);
        return (
          <div key={i} style={{
            position: 'absolute', left: FR.x + cx * (cw + gap), top: FR.y + cy * (ch + 66), width: cw, height: ch,
            border: `2.5px solid ${P.ink}`, background: P.sheet, boxShadow: `${6 * t}px ${6 * t}px 0 ${P.red}`,
            opacity: Math.min(1, t * 2) * (1 - colour), transform: `translateY(${(1 - t) * 20}px)`, overflow: 'hidden',
          }}>
            <Img src={staticFile(M(`board-${i}.png`))} style={{ width: '100%', height: '100%', filter: 'grayscale(1) contrast(1.25)', mixBlendMode: 'multiply' }} />
            <div style={{ position: 'absolute', left: -2, bottom: -30, ...type(18, P.ink, '0.12em', 800) }}>{`SC ${i + 1} · ${times[i]}`}</div>
          </div>
        );
      })}
    </>
  );
};
const PLAN = ['ANGLE', 'HOOK · 0-2 s', 'SCENES · TEXT · TIMING', 'TRANSITIONS', 'SFX CUES'];
export const Story: React.FC<SceneProps> = ({ f }) => (
  <S>
    <BigNum f={f} n="01" name="WRITES A STORY" sub="BRAG-PLAN.MD · STORYBOARD" y={330} size={180} />
    <Clip f={f} x={600} y={330} w={420} h={330} fig="FIG. 02" label="brag-plan.md" at={0.1} tilt={1.4}>
      <div style={{ padding: '26px 26px' }}>
        {PLAN.map((l, i) => (
          <div key={l} style={{ ...type(24, P.ink, '0.06em', 700), marginBottom: 16, opacity: ramp(f, 0.4 + i * 0.1, 0.2) }}>
            <span style={{ color: P.red, marginRight: 12 }}>{String(i + 1).padStart(2, '0')}</span>{l}
          </div>
        ))}
      </div>
    </Clip>
    <Board f={f} at={0.5} />
  </S>
);

/* ═══════════════════════════ 02 BUILDS THE MOTION 8.45-10.04 (off) */
/* 'builds' 0.39, 'motion' 0.73, 'graphics' 0.93. The storyboard becomes the real thing. */
export const Motion: React.FC<SceneProps> = ({ f }) => {
  const go = ramp(f, 0.6, 0.35, EASE.inOut);
  return (
    <S>
      <BigNum f={f} n="02" name="BUILDS THE MOTION" sub="FIG. 03 · /BRAG'S OWN HORSE-TINDER BRAG" y={330} size={180} />
      <Board f={f} at={-1} colour={go} />
      {go > 0 ? (
        <Clip f={f} x={FR.x} y={700} w={FR.w} h={540} fig="FIG. 03" label="examples/horse-tinder/brag.mp4" at={0.6} tilt={-0.6}>
          <Footage src={M('horse.mp4')} f={f} srcIn={0.3} />
        </Clip>
      ) : null}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', justifyContent: 'center' }}>
        <InkChip t={ramp(f, 0.93, 0.3, EASE.back)} hot size={28}>MOTION GRAPHICS · BUILT IN CODE</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 03 MUSIC + SFX 10.04-12.20 (square) */
/* 'music' 0.74, 'sound effects' 1.32-1.52. Credits from the README. */
const CUES = [1.32, 1.44, 1.58, 1.74];
export const Music: React.FC<SceneProps> = ({ f }) => {
  const draw = ramp(f, 0.6, 1.2, EASE.inOut);
  const W = 640;
  return (
    <S>
      <CardTag f={f} at={0.05}>03 · MUSIC + SOUND EFFECTS</CardTag>
      <Panel f={f} at={0.0} h={210}>
        {[['MUSIC', 0], ['SFX', 1]].map(([l, row]) => (
          <div key={l as string} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 62, borderBottom: row === 0 ? `1.5px solid ${P.hair}` : 'none' }}>
            <span style={{ ...type(22, P.ink, '0.16em', 800), width: 96 }}>{l}</span>
            <svg width={W} height={56} style={{ overflow: 'visible' }}>
              {row === 0
                ? Array.from({ length: 64 }, (_, i) => {
                    const x = i * (W / 64);
                    const h = 8 + 38 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23 + sec(f) * 3));
                    return x / W <= draw ? <rect key={i} x={x} y={28 - h / 2} width={W / 64 - 3} height={h} fill={P.ink} /> : null;
                  })
                : CUES.map((at, i) => {
                    const t = ramp(f, at, 0.2, EASE.back);
                    const x = 60 + i * 150;
                    return t > 0 ? <rect key={i} x={x - 14 * t} y={28 - 14 * t} width={28 * t} height={28 * t} fill={P.red} stroke={P.ink} strokeWidth={2} transform={`rotate(45 ${x} 28)`} /> : null;
                  })}
            </svg>
          </div>
        ))}
        <div style={{ ...type(18, P.ink2, '0.14em', 700), marginTop: 12, opacity: ramp(f, 1.6, 0.3) }}>BUNDLED · MUSIC ENDE.APP · SFX KENNEY</div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ 04 RENDERS 12.20-15.40 (off) */
/* 'renders' 0.62, '20-second' 1.1-1.3, 'video' 1.82, 'post copy' 2.42-2.62.
   The vertical film is /brag's own launch video, made by /brag on its own repo. */
export const Render: React.FC<SceneProps> = ({ f }) => {
  const fill = ramp(f, 1.05, 0.55, EASE.inOut);
  const RW = 460;
  return (
    <S>
      <BigNum f={f} n="04" name="RENDERS" sub="A LAUNCH VIDEO + POST COPY" y={330} size={180} />
      <Clip f={f} x={590} y={300} w={430} h={764} fig="FIG. 05" label="brag-about-brag.mp4" at={0.3} tilt={1}>
        <Footage src={M('about.mp4')} f={f} srcIn={0} />
      </Clip>
      <div style={{ position: 'absolute', left: 60, top: 780, width: RW, opacity: ramp(f, 0.9, 0.2) }}>
        <div style={{ position: 'relative', height: 30, borderBottom: `3px solid ${P.ink}` }}>
          {Array.from({ length: 21 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: (i / 20) * RW, bottom: 0, width: 2, height: i % 5 ? 10 : 22, background: P.ink }} />
          ))}
          <div style={{ position: 'absolute', left: 0, bottom: -3, height: 9, width: RW * fill, background: P.red }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, ...type(20, P.ink, '0.12em', 800) }}>
          <span>0:00</span><span style={{ color: fill > 0.98 ? P.red : P.ink }}>0:20</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 900, width: RW, border: `2.5px solid ${P.ink}`, background: P.sheet, boxShadow: `8px 8px 0 ${P.ink}`, padding: '20px 24px', boxSizing: 'border-box', opacity: ramp(f, 1.6, 0.25) }}>
        <div style={{ ...type(20, P.ink2, '0.18em', 800), marginBottom: 18 }}>BRAG-OUTPUT/</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Tick f={f} at={1.82} label="brag.mp4" size={28} />
          <Tick f={f} at={2.42} label="share copy" size={28} />
          <Tick f={f} at={2.8} label="brag-plan.md" size={28} />
        </div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ /BRAG-SLIM 15.40-18.05 (wide) */
/* 'Opus' 0.24, '5.5' 0.5, 'builds' 1.34, 'every frame' 1.56-1.86, 'itself' 2.14.
   The README: on Opus 5.5 /brag switches to /brag-slim, no Hyperframes, one file. */
export const Opus: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Clip f={f} x={60} y={BAND.top + 10} w={460} h={460} fig="FIG. 06" label="/brag-slim" at={-0.1} tilt={-1}>
      <Footage src={M('slim.mp4')} f={f} srcIn={1.2} />
    </Clip>
    <div style={{ position: 'absolute', left: 580, top: BAND.top + 20, width: 440 }}>
      <InkChip t={ramp(f, 0.24, 0.3, EASE.back)} hot size={32}>ON OPUS 5.5</InkChip>
      <div style={{ ...type(54, P.ink, '-0.02em', 800), marginTop: 30, opacity: ramp(f, 0.6, 0.3) }}>/brag-slim</div>
      <div style={{ ...type(22, P.ink, '0.14em', 700), marginTop: 18, opacity: ramp(f, 0.9, 0.3) }}>ONE MARKDOWN FILE</div>
      <div style={{ ...type(22, P.ink, '0.14em', 700), marginTop: 10, opacity: ramp(f, 1.1, 0.3) }}>NO HYPERFRAMES</div>
      <div style={{ marginTop: 34, marginLeft: -6, whiteSpace: 'nowrap' }}>
        <Stamp text="EVERY FRAME, ITSELF" t={ramp(f, 1.6, 0.28, EASE.back)} size={30} rot={-4} />
      </div>
    </div>
  </S>
);

/* ═══════════════════════════ CTA 18.05-20.03 (tall) */
/* 'BRAG' 0.41, 'send' 1.13. */
export const Cta: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Panel f={f} at={0.0} h={200}>
      <CommentCta f={f} word="BRAG" typeAt={0.38} sendAt={1.13} />
    </Panel>
  </S>
);
