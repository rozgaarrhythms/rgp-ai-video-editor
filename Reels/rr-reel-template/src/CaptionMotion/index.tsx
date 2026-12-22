import React from 'react';
import {
  AbsoluteFill, Audio, OffthreadVideo, interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { CARDS, Card } from './cards';
import { BLOCKS, TOTAL_SECONDS } from './blocks';
import { SCENES, SceneProps } from './scenes';
import {
  CAP, CARD_R, C, EASE, FONT, FPS, GRADIENTS, H, Layout, SHADOW, SLOT, STAGE_ZONE, TYPE, W,
} from './stage';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** How long a reframe takes. Matches Type 5, where it was tuned against a cut. */
const REFRAME = 0.5;

const useBlock = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  let i = BLOCKS.findIndex((b) => s >= b.start && s < b.end);
  if (i < 0) i = s < 0 ? 0 : BLOCKS.length - 1;
  const cur = BLOCKS[i];
  const prev = BLOCKS[Math.max(0, i - 1)];
  const t = interpolate(f, [cur.start * FPS, (cur.start + REFRAME) * FPS], [0, 1], {
    ...clamp, easing: EASE.out,
  });
  return { i, cur, prev, t, s, f };
};

/** The speaker's rectangle in each layout. `motion` parks him off the bottom. */
const rectFor = (layout: Layout) => {
  switch (layout) {
    case 'full': return { x: 0, y: 0, w: W, h: H, r: 0, crop: '16x9' as const };
    case 'right': return { ...SLOT.right, r: CARD_R, crop: '9x16' as const };
    case 'left': return { ...SLOT.left, r: CARD_R, crop: '9x16' as const };
    default: return { x: W / 2 - 180, y: H + 40, w: 360, h: 640, r: CARD_R, crop: '9x16' as const };
  }
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * THE SPEAKER.
 *
 * Type 5's reframe, in landscape. The rectangle eases between layouts and both
 * the outgoing and incoming crop are mounted through the change, cross-faded in
 * the same animating box, so his face does not jump.
 *
 * Two crops exist because a 9:16 card cannot be made by squeezing the 16:9 one.
 * It needs its own pre-cropped file, centred on his face at x=1472 of the 4K
 * master. Scaling the wide one into a tall box would put him off centre and
 * soft at the same time.
 *
 * There is no blurred bed anywhere in here. The recording is 16:9 and the
 * master is 16:9, so the frame is never the wrong shape and never needs one.
 */
const Speaker: React.FC = () => {
  const { i, cur, prev, t } = useBlock();
  const a = rectFor(prev.layout);
  const b = rectFor(cur.layout);

  const x = lerp(a.x, b.x, t);
  const y = lerp(a.y, b.y, t);
  const w = lerp(a.w, b.w, t);
  const h = lerp(a.h, b.h, t);
  const r = lerp(a.r, b.r, t);

  // Crafted zoom: a resting scale per block, eased into, never a constant push.
  const ladder = [1.0, 1.05, 1.02, 1.07];
  const zoom = lerp(ladder[Math.max(0, i - 1) % 4], ladder[i % 4], t);

  const layers: Array<['16x9' | '9x16', number]> =
    a.crop === b.crop ? [[b.crop, 1]] : [[a.crop, 1 - t], [b.crop, t]];

  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h,
      borderRadius: r, overflow: 'hidden',
      boxShadow: r > 2 ? SHADOW.card : 'none',
    }}>
      {layers.map(([crop, o]) => (
        <OffthreadVideo
          key={crop}
          src={staticFile(crop === '16x9' ? 'mcpcli/mcp-16x9.mp4' : 'mcpcli/mcp-9x16.mp4')}
          muted
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%',
            objectFit: 'cover', opacity: o,
            transform: `scale(${zoom})`, transformOrigin: '50% 40%',
          }}
        />
      ))}
      {/* Only the full-frame layout puts type on him, so only it needs a floor. */}
      {b.crop === '16x9' ? (
        <AbsoluteFill style={{
          background:
            'linear-gradient(to bottom, transparent 52%, rgba(5,5,5,0.34) 72%, rgba(5,5,5,0.80) 100%)',
          opacity: t,
          pointerEvents: 'none',
        }} />
      ) : null}
    </div>
  );
};

/* ── captions: the style Manvendra approved, unchanged ───────────────────── */

const Hero: React.FC<{ text: string; grad: string; t: number }> = ({ text, grad, t }) => (
  <span style={{
    fontFamily: FONT.serif, fontWeight: 700, fontStyle: 'italic',
    fontSize: TYPE.hero, lineHeight: 1.05, letterSpacing: '-0.015em',
    backgroundImage: grad, WebkitBackgroundClip: 'text', backgroundClip: 'text',
    color: 'transparent',
    padding: '0.05em 0.18em 0.32em 0.05em',
    margin: '-0.05em -0.18em -0.32em -0.05em',
    filter: 'drop-shadow(0 6px 18px rgba(0,0,0,0.85)) drop-shadow(0 1px 2px rgba(0,0,0,0.9))',
    display: 'inline-block',
    transform: `translateY(${(1 - t) * 14}px) scale(${0.92 + t * 0.08})`,
    opacity: t,
  }}>{text}</span>
);

const Small: React.FC<{ text: string; lit: boolean; t: number }> = ({ text, lit, t }) => (
  <span style={{
    fontFamily: FONT.sans, fontWeight: 500, fontSize: TYPE.small,
    lineHeight: 1.05, letterSpacing: '-0.01em',
    color: lit ? C.ink : C.muted,
    textShadow: '0 3px 14px rgba(0,0,0,0.92), 0 1px 2px rgba(0,0,0,0.95)',
    display: 'inline-block',
    transform: `translateY(${(1 - t) * 9}px)`,
    opacity: t,
  }}>{text}</span>
);

/**
 * Captions move with the layout, not with the speaker. In `full` they cross his
 * chest; in the card layouts they drop into the open half, under the graphic.
 * The style itself never changes, which is what keeps it reading as one film
 * while everything around it rearranges.
 */
const Captions: React.FC = () => {
  const { cur, prev, t, s, f } = useBlock();
  const ci = CARDS.findIndex((c) => s >= c.start && s < c.end);
  if (ci < 0) return null;
  const card: Card = CARDS[ci];

  const A = CAP[prev.layout];
  const B = CAP[cur.layout];
  const cx = lerp(A.cx, B.cx, t);
  const cy = lerp(A.cy, B.cy, t);
  const maxW = lerp(A.maxW, B.maxW, t);

  const enter = interpolate(f, [card.start * FPS, card.start * FPS + 8], [0, 1], {
    ...clamp, easing: EASE.out,
  });
  const grad = GRADIENTS[ci % GRADIENTS.length];

  return (
    <div style={{
      position: 'absolute', left: cx - maxW / 2, top: cy - 120, width: maxW, height: 240,
      display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center',
      justifyContent: 'center', gap: '0 14px', textAlign: 'center',
    }}>
      {card.words.map((w, i) => {
        const wt = interpolate(f, [w.s * FPS - 2, w.s * FPS + 6], [0, 1], { ...clamp, easing: EASE.out });
        const tt = Math.min(enter, wt);
        return i === card.hero
          ? <Hero key={i} text={w.t} grad={grad} t={tt} />
          : <Small key={i} text={w.t} lit={s >= w.s && s < w.e} t={tt} />;
      })}
    </div>
  );
};

/** The graphic for the current block, in whatever room its layout leaves free. */
const Graphics: React.FC = () => {
  const { cur, t, f } = useBlock();
  if (cur.scene === 'none') return null;
  const Comp = SCENES[cur.scene];
  if (!Comp) return null;
  const p: SceneProps = {
    frame: f - cur.start * FPS,
    dur: Math.round((cur.end - cur.start) * FPS),
    zone: STAGE_ZONE[cur.layout],
    props: cur.props ?? {},
  };
  return <AbsoluteFill style={{ opacity: t }}><Comp {...p} /></AbsoluteFill>;
};

/**
 * TYPE 6: CAPTION MOTION. 16:9 master.
 *
 * Type 5's reframing, Type 4's landscape stage, and a caption system that is
 * the subject rather than the label. Audio is the recording's own track,
 * untouched.
 */
export const CaptionMotion: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <Audio src={staticFile('mcpcli/mcp-audio.wav')} />
      <AbsoluteFill style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
        backgroundSize: '38px 38px',
      }} />
      <Speaker />
      <Graphics />
      <Captions />
    </AbsoluteFill>
  );
};
