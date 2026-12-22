import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { CARDS } from './cards';
import { C, CAP, CARD_R, EASE, FONT, FPS, GRADIENTS, H, Layout, SHADOW, SLOT, TYPE, W } from '../CaptionMotion/stage';

export const TOTAL_FRAMES = 1113; // 37.10 seconds at 30 fps
type Block = { start: number; end: number; layout: Layout; scene: string };
const BLOCKS: Block[] = [
  { start: 0, end: 4.56, layout: 'full', scene: 'hook' },
  { start: 4.56, end: 9.84, layout: 'right', scene: 'comparison' },
  { start: 9.84, end: 16.66, layout: 'left', scene: 'steps' },
  { start: 16.66, end: 24.54, layout: 'full', scene: 'uses' },
  { start: 24.54, end: 30.10, layout: 'right', scene: 'cta' },
  { start: 30.10, end: 37.10, layout: 'full', scene: 'end' },
];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const blockAt = (s: number) => {
  const i = Math.max(0, BLOCKS.findIndex((b) => s >= b.start && s < b.end));
  return { i, cur: BLOCKS[i], prev: BLOCKS[Math.max(0, i - 1)] };
};

const rectFor = (layout: Layout) => layout === 'full'
  ? { x: 0, y: 0, w: W, h: H, r: 0, crop: 'wide' }
  : { ...(layout === 'left' ? SLOT.left : SLOT.right), r: CARD_R, crop: 'portrait' };

const Speaker: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const { i, cur, prev } = blockAt(s);
  const t = interpolate(f, [cur.start * FPS, (cur.start + 0.5) * FPS], [0, 1], { ...clamp, easing: EASE.out });
  const a = rectFor(prev.layout);
  const b = rectFor(cur.layout);
  const x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t);
  const w = lerp(a.w, b.w, t), h = lerp(a.h, b.h, t), r = lerp(a.r, b.r, t);
  const portrait = a.crop === b.crop ? (b.crop === 'portrait' ? 1 : 0)
    : b.crop === 'portrait' ? t : 1 - t;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h,
    borderRadius: r, overflow: 'hidden', boxShadow: r > 2 ? SHADOW.card : 'none',
    border: r > 2 ? '1px solid rgba(255,255,255,0.20)' : 'none' }}>
    <OffthreadVideo src={staticFile('bestcloning/wide.mp4')} muted style={{ position: 'absolute', inset: 0,
      width: '100%', height: '100%', objectFit: 'cover', opacity: 1 - portrait,
      transform: `scale(${1 + 0.025 * (i % 3)})` }} />
    <OffthreadVideo src={staticFile('bestcloning/portrait.mp4')} muted style={{ position: 'absolute', inset: 0,
      width: '100%', height: '100%', objectFit: 'cover', opacity: portrait,
      transform: `scale(${1 + 0.025 * (i % 3)})` }} />
    {b.crop === 'wide' && <AbsoluteFill style={{
      background: 'linear-gradient(to bottom, rgba(0,0,0,0.15), transparent 35%, transparent 52%, rgba(0,0,0,0.82) 100%)',
      opacity: t }} />}
  </div>;
};

const Label: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, letterSpacing: '0.15em',
    color: 'rgba(255,255,255,0.64)', textTransform: 'uppercase' }}>{children}</div>;

const Graphic: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const { cur } = blockAt(s);
  const t = interpolate(f, [cur.start * FPS, (cur.start + 0.48) * FPS], [0, 1], { ...clamp, easing: EASE.out });
  const onSide = cur.layout !== 'full';
  const side = cur.layout === 'right' ? 90 : 735;
  const shell: React.CSSProperties = { position: 'absolute', top: onSide ? 118 : 62,
    left: onSide ? side : 80, width: onSide ? 1035 : 1760,
    opacity: t, transform: `translateY(${(1 - t) * 20}px)`, pointerEvents: 'none' };
  const pill: React.CSSProperties = { border: '1px solid rgba(255,255,255,0.22)', borderRadius: 18,
    padding: '22px 26px', background: 'rgba(7,7,7,0.88)', boxShadow: '0 18px 38px rgba(0,0,0,0.35)' };
  if (cur.scene === 'hook') return <div style={shell}><Label>RR / AI TOOLS</Label>
    <div style={{ width: 250, height: 3, background: C.red, marginTop: 14 }} /></div>;
  if (cur.scene === 'comparison') return <div style={shell}>
    <Label>Tested the usual routes</Label>
    <div style={{ display: 'grid', gap: 14, marginTop: 26, maxWidth: 810 }}>
      {['Wav2Lip', 'LongCat Avatar', 'ComfyUI'].map((name, n) =>
        <div key={name} style={{ ...pill, display: 'flex', alignItems: 'center', gap: 24,
          opacity: s >= [5.72, 6.66, 7.54][n] ? 1 : 0.28 }}>
          <span style={{ color: C.red, fontFamily: FONT.sans, fontWeight: 900, fontSize: 26 }}>0{n + 1}</span>
          <span style={{ fontFamily: FONT.sans, fontWeight: 700, color: C.ink, fontSize: 48 }}>{name}</span>
        </div>)}
    </div></div>;
  if (cur.scene === 'steps') return <div style={shell}>
    <Label>Three steps</Label>
    <div style={{ display: 'grid', gap: 15, marginTop: 26, maxWidth: 955 }}>
      {[
        ['01', 'Create avatar', 10.18], ['02', 'Add 5 second voice', 13.36], ['03', 'Generate', 15.20],
      ].map(([num, name, at]) => <div key={num} style={{ ...pill, display: 'flex', gap: 26,
        opacity: s >= Number(at) ? 1 : 0.28 }}>
        <span style={{ fontFamily: FONT.sans, fontSize: 28, fontWeight: 900, color: C.red }}>{num}</span>
        <span style={{ fontFamily: FONT.sans, fontSize: 43, fontWeight: 700, color: C.ink }}>{name}</span>
      </div>)}
    </div></div>;
  if (cur.scene === 'uses') return <div style={shell}><Label>AI CLONE / CONTENT · VIDEOS · WORKFLOW</Label>
    <div style={{ width: 360, height: 3, background: C.red, marginTop: 14 }} /></div>;
  if (cur.scene === 'cta') return <div style={shell}>
    <Label>Full setup guide</Label>
    <div style={{ ...pill, width: 720, marginTop: 28 }}>
      <div style={{ color: C.dim, fontFamily: FONT.sans, fontSize: 30 }}>COMMENT</div>
      <div style={{ color: C.cream, fontFamily: FONT.serif, fontWeight: 700, fontStyle: 'italic',
        fontSize: 150, lineHeight: 1 }}>Clone</div>
      <div style={{ height: 4, width: 180, background: C.red, marginTop: 12 }} />
    </div></div>;
  return <div style={shell}><Label>Rozgaar Rhythms / useful AI tools</Label>
    <div style={{ width: 360, height: 3, background: C.red, marginTop: 14 }} /></div>;
};

const Captions: React.FC<{ s: number; f: number }> = ({ s, f }) => {
  const { cur, prev } = blockAt(s);
  const ci = CARDS.findIndex((c) => s >= c.start && s < c.end);
  if (ci < 0) return null;
  const card = CARDS[ci];
  const t = interpolate(f, [cur.start * FPS, (cur.start + 0.5) * FPS], [0, 1], { ...clamp, easing: EASE.out });
  const a = CAP[prev.layout], b = CAP[cur.layout];
  const cx = lerp(a.cx, b.cx, t), cy = lerp(a.cy, b.cy, t), width = lerp(a.maxW, b.maxW, t);
  const grad = GRADIENTS[ci % GRADIENTS.length];
  return <div style={{ position: 'absolute', left: cx - width / 2, top: cy - 134, width, minHeight: 268,
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center',
    justifyContent: 'center', gap: '0 15px', textAlign: 'center' }}>
    {card.words.map((word, i) => {
      const enter = interpolate(f, [word.s * FPS - 2, word.s * FPS + 6], [0, 1], { ...clamp, easing: EASE.out });
      const hero = i === card.hero;
      return <span key={`${word.s}-${i}`} style={{ fontFamily: hero ? FONT.serif : FONT.sans,
        fontWeight: hero ? 700 : 500, fontStyle: hero ? 'italic' : 'normal',
        fontSize: hero ? TYPE.hero : TYPE.small, lineHeight: 1.05,
        letterSpacing: hero ? '-0.015em' : '-0.01em',
        backgroundImage: hero ? grad : undefined,
        WebkitBackgroundClip: hero ? 'text' : undefined, backgroundClip: hero ? 'text' : undefined,
        color: hero ? 'transparent' : s >= word.s && s < word.e ? C.ink : C.muted,
        padding: hero ? '0.05em 0.18em 0.32em 0.05em' : 0,
        margin: hero ? '-0.05em -0.18em -0.32em -0.05em' : 0,
        filter: hero ? 'drop-shadow(0 6px 18px rgba(0,0,0,0.9)) drop-shadow(0 1px 2px rgba(0,0,0,0.95))' : undefined,
        textShadow: hero ? undefined : '0 3px 14px rgba(0,0,0,0.95), 0 1px 2px rgba(0,0,0,0.95)',
        display: 'inline-block', opacity: enter,
        transform: `translateY(${(1 - enter) * (hero ? 14 : 9)}px) scale(${hero ? 0.92 + enter * 0.08 : 1})`,
      }}>{word.t}</span>;
    })}
  </div>;
};

export const BestCloningCaptionMotion: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const s = f / FPS;
  return <AbsoluteFill style={{ background: C.stage }}>
    <Audio src={staticFile('bestcloning/audio.wav')} />
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)',
      backgroundSize: '38px 38px' }} />
    <Speaker s={s} f={f} />
    <Graphic s={s} f={f} />
    <Captions s={s} f={f} />
  </AbsoluteFill>;
};
