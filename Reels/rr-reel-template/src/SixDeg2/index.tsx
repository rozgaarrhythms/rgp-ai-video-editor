/**
 * 077 SIX DEGREES BEHIND THE SCENES, V2. Manvendra rejected V1 (24 Nov 01:03): "use Type 6 edit style, keep me as
 * landscape only, and add the little motion on the top to showcase the concept... the face is super zoomed".
 *
 * Layout (9:16): his WHOLE 16:9 take as a band (Type 5 geometry: x 36, 1008 x 567, bottom edge y 1396), the Six
 * Degrees network drawn above it (y 270 to 800), and Type 6 caption cards over his chest inside the band's
 * lower third (one serif italic gradient hero word per card, cards change about every second). V1's cut, title,
 * proofs and audio are kept: the stage (build/stage16.mp4) is the same EDL as V1, so the mix carries over.
 */
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { CARDS } from './cards';
import WORDS from './words.json';
import { FONT as CF, GRADIENTS } from '../CaptionMotion/stage';
import { C, EASE, FONT } from '../Type7/theme';
import { Node, Packets, Wire } from '../Type7/primitives';
import { elbow } from '../Type7/geometry';

export const FPS = 30;
export const STAGE_S = 49.1333;
export const SIXDEG2_FRAMES = Math.round(STAGE_S * FPS) + END_FRAMES;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const BAND = { x: 36, y: 829, w: 1008, h: 567, r: 26 };
const TITLE_OUT = 4.6;
const BROLL = [
  { kind: 'rec' as const, start: 23.9, dur: 4.5 },
  { kind: 'shot' as const, start: 33.26, dur: 9.44 },
];

/** Seconds at which the n-th occurrence of `w` (punctuation ignored) is spoken, after `after`. */
const W = WORDS as [string, number][];
const at = (w: string, after = 0, n = 0) => {
  const hits = W.filter(([x, t]) => t >= after && x.replace(/[^\w'-]/g, '').toLowerCase() === w.toLowerCase());
  return hits[n] ? hits[n][1] : 999;
};

/* ── the band: his whole frame, never cropped to his face ─────────────────────────── */
const Band: React.FC<{ t: number }> = ({ t }) => (
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,0.55)' }}>
    <OffthreadVideo src={staticFile('sixdeg2/stage.mp4')} muted style={{ width: '100%', height: '100%', transform: `scale(${1 + Math.min(1, t / STAGE_S) * 0.03})` }} />
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 50%, rgba(5,5,5,0.45) 74%, rgba(5,5,5,0.82) 100%)' }} />
  </div>
);

/* ── Type 6 caption cards, over his chest in the band's lower third ───────────────── */
const Captions: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const ci = CARDS.findIndex((c) => s >= c.start && s < c.end);
  if (ci < 0 || s >= STAGE_S) return null;
  const card = CARDS[ci];
  const enter = interpolate(f, [card.start * FPS, card.start * FPS + 8], [0, 1], { ...clamp, easing: EASE.out });
  const grad = GRADIENTS[ci % GRADIENTS.length];
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1232, height: 150, display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center', gap: '0 12px' }}>
      {card.words.map((w, i) => {
        const tt = Math.min(enter, interpolate(f, [w.s * FPS - 2, w.s * FPS + 6], [0, 1], { ...clamp, easing: EASE.out }));
        return i === card.hero ? (
          <span key={i} style={{
            fontFamily: CF.serif, fontWeight: 700, fontStyle: 'italic', fontSize: 92, lineHeight: 1.05, letterSpacing: '-0.015em',
            backgroundImage: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
            padding: '0.05em 0.18em 0.32em 0.05em', margin: '-0.05em -0.18em -0.32em -0.05em',
            filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.85)) drop-shadow(0 1px 2px rgba(0,0,0,0.9))', display: 'inline-block',
            transform: `translateY(${(1 - tt) * 14}px) scale(${0.92 + tt * 0.08})`, opacity: tt,
          }}>{w.t}</span>
        ) : (
          <span key={i} style={{
            fontFamily: CF.sans, fontWeight: 500, fontSize: 34, lineHeight: 1.05, letterSpacing: '-0.01em', color: s >= w.s && s < w.e ? '#fff' : 'rgba(255,255,255,0.7)',
            textShadow: '0 3px 14px rgba(0,0,0,0.92), 0 1px 2px rgba(0,0,0,0.95)', display: 'inline-block', transform: `translateY(${(1 - tt) * 9}px)`, opacity: tt,
          }}>{w.t}</span>
        );
      })}
    </div>
  );
};

/* ── the concept: Six Degrees as a network, lighting as he names each part ─────────── */
const NODES = {
  ceo: { x: 330, y: 300, w: 420, h: 110 },
  tg: { x: 80, y: 318, w: 190, h: 74 },
  ag: { x: 810, y: 318, w: 190, h: 74 },
  flow: { x: 80, y: 620, w: 205, h: 84 },
  vw: { x: 318, y: 620, w: 205, h: 84 },
  td: { x: 556, y: 620, w: 205, h: 84 },
  post: { x: 794, y: 620, w: 205, h: 84 },
};
const mid = (n: { x: number; y: number; w: number; h: number }) => ({ x: n.x + n.w / 2, y: n.y + n.h / 2 });
const P = {
  flow: elbow({ x: 540, y: 410 }, mid(NODES.flow), 'vhv'),
  vw: elbow({ x: 540, y: 410 }, mid(NODES.vw), 'vhv'),
  td: elbow({ x: 540, y: 410 }, mid(NODES.td), 'vhv'),
  post: elbow({ x: 540, y: 410 }, mid(NODES.post), 'vhv'),
  tg: elbow({ x: 330, y: 355 }, { x: 270, y: 355 }, 'hv'),
  ag: elbow({ x: 750, y: 355 }, { x: 810, y: 355 }, 'hv'),
  tdUp: elbow(mid(NODES.td), { x: 560, y: 410 }, 'vhv'),
};

const Network: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const o = interpolate(s, [TITLE_OUT - 0.1, TITLE_OUT + 0.4], [0, 1], clamp);
  if (o <= 0) return null;
  const on = (t: number, d = 0.3) => Math.min(1, Math.max(0, (s - t) / d));
  // anchors: what he says, when he says it
  const tCeo = Math.min(at('CEO'), 9.9);
  const tTg = at('telegram') < 999 ? at('telegram') : 5.2;
  const tSessions = at('sessions');
  const tAg = at('Antigravity');
  const tTd = at('designer.', 20);
  const tTrig = at('triggered');
  const tMsg = at('message', 34);
  const tEnd = at('together');
  const ceoOn = on(tCeo - 0.2), ses = on(tSessions - 0.3), td = Math.max(on(tTd - 0.4), on(tTrig - 0.2));
  const all = on(tEnd - 1.2);
  const accent = (x: number) => (x > 0.5 ? C.red : C.hair);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 80, top: 262, fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, letterSpacing: '0.16em', color: C.muted }}>SIX DEGREES · MY AI TEAM</div>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {(['flow', 'vw', 'td', 'post'] as const).map((k) => <Wire key={k} path={P[k]} t={ses} color={k === 'td' && td > 0.5 ? C.red : C.hair} sw={2} />)}
        <Wire path={P.tg} t={on(tTg - 0.2)} sw={2} />
        <Wire path={P.ag} t={on(tAg - 0.3)} sw={2} />
      </svg>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {ses > 0.9 ? (['flow', 'vw', 'post'] as const).map((k) => <Packets key={k} path={P[k]} f={f} n={2} speed={0.45} color={all > 0.5 ? C.red : 'rgba(255,255,255,0.75)'} r={5} />) : null}
        {s >= tTrig - 0.2 && s < tMsg + 3 ? <Packets path={P.tdUp} f={f} n={3} speed={0.9} color={C.red} r={7} /> : null}
        {s >= tMsg - 0.2 ? <Packets path={P.td} f={f} n={3} speed={0.7} color={C.red} r={7} /> : null}
        {all > 0.5 ? <Packets path={P.td} f={f} n={2} speed={0.45} color={C.red} r={5} /> : null}
      </svg>
      <Node {...NODES.ceo} label="SIX DEGREES" sub="CEO · RR CONTENT REPOSITORY" t={ceoOn} accent={accent(ceoOn)} size={34} strong />
      <Node {...NODES.tg} label="TELEGRAM" t={on(tTg - 0.2)} accent={accent(on(tTg - 0.2))} size={22} />
      <Node {...NODES.ag} label="ANTIGRAVITY" sub="OTHER LLM" t={on(tAg - 0.3)} accent={accent(on(tAg - 0.3))} size={22} />
      <Node {...NODES.flow} label="FLOW" sub="CLONE" t={ses} accent={accent(all)} size={22} />
      <Node {...NODES.vw} label="VIDEO WORK" sub="EDIT" t={ses} accent={accent(all)} size={22} />
      <Node {...NODES.td} label="THUMBNAIL" sub="DESIGNER" t={Math.max(ses, td)} accent={accent(Math.max(td, all))} size={22} />
      <Node {...NODES.post} label="POSTING" sub="TELEGRAM" t={ses} accent={accent(all)} size={22} />
    </AbsoluteFill>
  );
};

/* ── V1's title, now in the top area ─────────────────────────────────────────────── */
const Title: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  if (s > TITLE_OUT) return null;
  const inT = interpolate(f, [2, 14], [0, 1], clamp);
  const o = inT * interpolate(s, [TITLE_OUT - 0.3, TITLE_OUT], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: 80, top: 330, opacity: o, transform: `translateY(${(1 - inT) * 18}px)` }}>
      <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 46, color: '#fff' }}>my AI team is called</div>
      <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 148, color: C.red, letterSpacing: '-0.045em', lineHeight: 1, margin: '6px 0' }}>SIX DEGREES</div>
      <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontStyle: 'italic', fontSize: 46, color: '#fff' }}>and it runs everything now</div>
    </div>
  );
};

const CeoShot: React.FC<{ f: number }> = ({ f }) => {
  const k = 1080 / 1179, top = -840;
  const mark = interpolate(f, [30, 42], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Img src={staticFile('sixdeg/ceo-message.png')} style={{ position: 'absolute', left: 0, top, width: 1080 }} />
      <div style={{ position: 'absolute', left: 150 * k + 8, top: top + 1486 * k - 30, height: 60, width: 520 * k * mark, background: 'rgba(255,214,0,0.42)', borderRadius: 6, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

export const SixDeg2: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const s = f / FPS;
  const main = Math.round(STAGE_S * FPS);
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      {f < main ? (
        <>
          <Title s={s} f={f} />
          <Network s={s} f={f} />
          <Band t={s} />
          <Captions s={s} f={f} />
          {BROLL.map((b) => (
            <Sequence key={b.start} from={Math.round(b.start * FPS)} durationInFrames={Math.round(b.dur * FPS)} layout="none">
              {b.kind === 'rec' ? (
                <AbsoluteFill style={{ background: '#000' }}>
                  <OffthreadVideo src={staticFile('sixdeg/rec.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </AbsoluteFill>
              ) : <CeoShot f={f - Math.round(b.start * FPS)} />}
            </Sequence>
          ))}
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
