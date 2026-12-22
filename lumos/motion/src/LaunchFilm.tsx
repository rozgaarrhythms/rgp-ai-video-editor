// LUM-001 Bat Shadow Lamp — 16:9 launch film, 1920x1080 @30, cut to launch-bed.mp3 (92.3 BPM).
// Scene grammar reanimated from Manvendra's Gold Family + SNOTE reels (spec: .reanimate/lumos-launch/spec.md):
// revolving glow ground, centred headline over a floating product, left feature rows, centred brand lockup,
// dark-glass carousel, whips with directional blur, zoom-throughs. Lumos type, colour and assets throughout.
import React, { useId } from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT_FACES, LAYERS, T } from './brand';
import { Logo } from './BatShadowLamp';
import beatsData from './data/beats.json';
import explodeMeta from './data/explode_v2.json';
import { LOGO_O_CLIP, LOGO_VIEWBOX } from './logoPaths';

const W = 1920;
const H = 1080;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const BF = (i: number) => Math.round(beatsData.beats[i] * 30);
const E = {
  expoOut: Easing.out(Easing.exp),
  expoIn: Easing.in(Easing.exp),
  quintInOut: Easing.inOut(Easing.poly(5)),
  backOut: Easing.out(Easing.back(1.4)),
  cubicOut: Easing.out(Easing.cubic),
};
const prog = (f: number, a: number, b: number, e = E.expoOut) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const logLerp = (a: number, b: number, p: number) => Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * p);

// ---------- cuts (beats → frames) ----------
export const FILM = {
  hook: 0,
  brand: BF(8),
  hero: BF(12),
  features: BF(16),
  explode: BF(24),
  wall: BF(28),
  clip: BF(32),
  lightOn: BF(36),
  carousel: BF(40),
  cta: BF(44),
  hit: BF(48),
  total: BF(48) + 48,
};
const FEAT = [BF(16), BF(18), BF(20), BF(22), BF(24)];
const DOWNBEATS = Array.from({ length: 11 }, (_, i) => BF(8 + i * 4));

// ---------- ground: Ink with a revolving indigo glow seen through three orbiting windows ----------
const Aurora: React.FC<{ dim: number }> = ({ dim }) => {
  const f = useCurrentFrame();
  const kick = DOWNBEATS.reduce((m, b) => (f >= b ? Math.max(m, Math.exp(-(f - b) / 7)) : m), 0);
  const a = f * 0.3;
  const win = (i: number) => {
    const t = f / 30 + i * 2.1;
    const x = 50 + Math.cos(t * 0.35 + i) * 38;
    const y = 50 + Math.sin(t * 0.27 + i * 1.7) * 34;
    return `radial-gradient(ellipse 34% 44% at ${x}% ${y}%, black 0%, transparent 70%)`;
  };
  const mask = [0, 1, 2].map(win).join(', ');
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: (0.62 + kick * 0.1) * (1 - dim), maskImage: mask, WebkitMaskImage: mask }}>
        <AbsoluteFill
          style={{
            transform: `scale(1.7) rotate(${a}deg)`,
            background: `conic-gradient(from 0deg at 50% 50%, ${C.indigo}, ${C.navy}, ${C.periwinkle}, ${C.indigoDeep}, ${C.ink}, ${C.indigo})`,
            filter: 'blur(60px)',
          }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 55% 55% at 50% 50%, rgba(11,13,23,0.55) 0%, rgba(11,13,23,0) 75%)' }} />
    </AbsoluteFill>
  );
};

const Finish: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.62) 100%)' }} />
      <AbsoluteFill style={{ mixBlendMode: 'overlay', opacity: 0.08 }}>
        <svg width={W} height={H}>
          <filter id="grain16"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 8} /></filter>
          <rect width={W} height={H} filter="url(#grain16)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

/** Directional blur (SVG gaussian with separate x / y deviation): whips and flights. */
const DirBlur: React.FC<{ bx: number; by: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bx, by, children, style }) => {
  const id = useId().replace(/:/g, '');
  const on = bx + by > 0.4;
  return (
    <AbsoluteFill style={style}>
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <filter id={id} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Whip in from one side, whip out to the other, with matching blur. */
const whip = (f: number, len: number, inDir: [number, number] = [1, 0], outDir: [number, number] = [-1, 0], n = 8) => {
  const pi = 1 - prog(f, 0, n, E.expoOut);
  const po = prog(f, len - n, len, E.expoIn);
  const x = (pi * inDir[0] + po * outDir[0]) * W;
  const y = (pi * inDir[1] + po * outDir[1]) * H;
  const b = (pi + po) * 46;
  return { x, y, bx: Math.abs(inDir[0] * pi + outDir[0] * po) > 0 ? b : 0, by: Math.abs(inDir[1] * pi + outDir[1] * po) > 0 ? b : 0 };
};

// ---------- kinetic type: letters rise out of a baseline mask with blur (GF KineticCopy at 30 fps) ----------
type Seg = { t: string; accent?: boolean; glow?: boolean };
const accentStyle: React.CSSProperties = {
  backgroundImage: `linear-gradient(180deg, ${C.lavender} 0%, ${C.periwinkle} 45%, ${C.indigo} 100%)`,
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
};
const glowStyle: React.CSSProperties = { color: C.glow, textShadow: '0 0 40px rgba(255,191,128,0.55), 0 0 90px rgba(255,191,128,0.3)' };

const KLine: React.FC<{
  segs: Seg[]; at: number; size: number; y: number; x?: number; align?: 'center' | 'left' | 'right'; font?: React.CSSProperties;
  stagger?: number; out?: number; color?: string; width?: number;
}> = ({ segs, at, size, y, x = 0, align = 'center', font = T.title, stagger, out, color = C.white, width = W }) => {
  const f = useCurrentFrame();
  // GF reference: a whole headline builds in ~0.25 s (measured at 60 fps), so the stagger spreads ~5 frames over the line
  const n = segs.reduce((m, s) => m + s.t.length, 0);
  const st = stagger ?? Math.min(0.8, 5 / Math.max(1, n));
  const exit = out === undefined ? 0 : prog(f, out, out + 8, E.expoIn);
  let k = 0;
  return (
    <div style={{ position: 'absolute', top: y, left: x, width, textAlign: align, opacity: 1 - exit, transform: `translateY(${-exit * size * 0.6}px)`, filter: exit > 0 ? `blur(${exit * 10}px)` : undefined }}>
      <div style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.14, lineHeight: 1.05, whiteSpace: 'nowrap' }}>
        {segs.map((s, si) =>
          [...s.t].map((ch, ci) => {
            const p = prog(f, at + k * st, at + k * st + 8, E.expoOut);
            k++;
            return (
              <span
                key={`${si}-${ci}`}
                style={{
                  ...font, fontSize: size, color, display: 'inline-block', whiteSpace: 'pre',
                  transform: `translateY(${(1 - p) * 135}%)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
                  ...(s.accent ? accentStyle : {}), ...(s.glow ? glowStyle : {}),
                }}
              >
                {ch}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );
};

const Kick: React.FC<{ text: string; at: number; y: number; x?: number; align?: 'center' | 'left'; out?: number; spaced?: boolean; size?: number }> = ({
  text, at, y, x = 0, align = 'center', out, spaced, size = 22,
}) => {
  const f = useCurrentFrame();
  const o = prog(f, at, at + 10) * (out === undefined ? 1 : 1 - prog(f, out, out + 8));
  const w = prog(f, at, at + 16, E.cubicOut) * 56;
  return (
    <div style={{ position: 'absolute', top: y, left: x, width: align === 'center' ? W : 'auto', display: 'flex', justifyContent: align === 'center' ? 'center' : 'flex-start', alignItems: 'center', gap: 16, opacity: o }}>
      {!spaced && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, width: w, overflow: 'hidden' }}>
          {LAYERS.slice(0, 4).map((c) => <div key={c} style={{ height: 3, background: c, width: 56 }} />)}
        </div>
      )}
      <div style={{ ...T.kicker, fontSize: size, color: C.lavender, letterSpacing: spaced ? '0.62em' : T.kicker.letterSpacing }}>{text}</div>
    </div>
  );
};

/** A plate image positioned by centre; children are laid out in plate space (u, v → px), so callout dots follow any transform. */
const PlateBox: React.FC<{ src: string; w: number; ar: number; cx: number; cy: number; transform?: string; style?: React.CSSProperties; imgStyle?: React.CSSProperties; children?: React.ReactNode }> = ({
  src, w, ar, cx, cy, transform, style, imgStyle, children,
}) => {
  const h = w / ar;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform, transformStyle: 'preserve-3d', ...style }}>
      <Img src={staticFile(src)} style={{ width: w, height: h, ...imgStyle }} />
      {children}
    </div>
  );
};

const Dot: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 200, mass: 0.5 } });
  const ring = (f - at) % 24;
  return (
    <svg style={{ position: 'absolute', left: x - 60, top: y - 60, overflow: 'visible' }} width={120} height={120}>
      <circle cx={60} cy={60} r={14 + ring * 1.4} fill="none" stroke={C.periwinkle} strokeWidth={2} opacity={f >= at ? (1 - ring / 24) * 0.8 : 0} />
      <circle cx={60} cy={60} r={22 * p} fill={C.indigo} opacity={0.22} />
      <circle cx={60} cy={60} r={14 * p} fill="none" stroke={C.lavender} strokeWidth={2.5} />
      <circle cx={60} cy={60} r={6 * p} fill={C.mist} />
    </svg>
  );
};

// ---------- 1 · hook: giant type pull-out, then the lamp rises from below and floats ----------
const HERO_AR = 1744 / 2336;

const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pull = prog(f, 0, 44, E.quintInOut);
  const cam = logLerp(2.3, 1, pull);
  const camX = (1 - pull) * 420;
  const textUp = whip(f, BF(6) + 10, [0, 0], [0, -1], 10);
  const rise = spring({ frame: f - BF(6), fps, config: { damping: 20, stiffness: 70, mass: 1 } });
  const t = Math.max(0, f - BF(6) - 14);
  const silence = prog(f, BF(7) + 8, BF(8) - 2, E.cubicOut);
  return (
    <AbsoluteFill>
      {f < BF(6) + 10 && (
        <DirBlur bx={(1 - pull) * 10} by={textUp.by}>
          <AbsoluteFill style={{ transform: `translate(${camX}px, ${textUp.y}px) scale(${cam})`, transformOrigin: '42% 40%' }}>
            <KLine segs={[{ t: 'Small lamp.' }]} at={BF(0)} size={190} y={250} font={T.display} stagger={1} />
            <KLine segs={[{ t: 'Giant ' }, { t: 'shadow.', glow: true }]} at={BF(4)} size={190} y={500} font={T.display} stagger={1} />
          </AbsoluteFill>
        </DirBlur>
      )}
      {f >= BF(6) - 2 && (
        <AbsoluteFill style={{ opacity: 1 - silence * 0.35 }}>
          <div
            style={{
              position: 'absolute', left: W / 2 - 300, top: 900, width: 600, height: 70, borderRadius: '50%',
              background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(10px)', opacity: rise * 0.9,
            }}
          />
          <PlateBox
            src="v2/png/P1_hero.png" w={560} ar={HERO_AR} cx={W / 2} cy={545 + (1 - rise) * 900 + Math.sin(t / 17) * 10}
            transform={`rotate(${(1 - rise) * -6 + Math.sin(t / 29) * 1.2}deg)`}
            style={{ filter: 'drop-shadow(0 40px 60px rgba(0,0,0,0.6))' }}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// ---------- brand Layer Wipe, 16:9 ----------
const Wipe16: React.FC<{ at: number; dir?: 1 | -1 }> = ({ at, dir = 1 }) => {
  const f = useCurrentFrame();
  if (f < at - 12 || f > at + 14) return null;
  const h = H / LAYERS.length;
  return (
    <AbsoluteFill>
      {LAYERS.map((c, i) => {
        const d = i * 1.2;
        const inP = interpolate(f, [at - 11 + d, at - 1 + d * 0.3], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const outP = interpolate(f, [at + 1 + d * 0.5, at + 11 + d], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        return <div key={c} style={{ position: 'absolute', left: 0, top: i * h - 1, width: W, height: h + 2, background: c, transform: `translateX(${(-1 + inP + outP) * W * dir}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

// ---------- 2 · brand lockup, exit = zoom through the logo's "o" ----------
const LOGO_W = 780;
const [lvx, lvy, lvw, lvh] = LOGO_VIEWBOX.split(' ').map(Number);
const LOGO_H = (LOGO_W * lvh) / lvw;
const LOGO_TOP = 545 - LOGO_H / 2;
const O_X = W / 2 - LOGO_W / 2 + (LOGO_O_CLIP.cx - lvx) * (LOGO_W / lvw);
const O_Y = LOGO_TOP + (LOGO_O_CLIP.cy - lvy) * (LOGO_W / lvw);

const Sheen: React.FC<{ at: number; x: number; y: number; w: number; h: number }> = ({ at, x, y, w, h }) => {
  const f = useCurrentFrame();
  const p = prog(f, at, at + 16, E.quintInOut);
  if (f < at || f > at + 17) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', mixBlendMode: 'screen', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', top: -h, left: -w * 0.3 + p * w * 1.6, width: w * 0.18, height: h * 3, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(242,245,255,0.55) 50%, rgba(255,255,255,0) 100%)' }} />
    </div>
  );
};

const Brand: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const dive = prog(f, len - 14, len, E.expoIn);
  const s = logLerp(1, 70, dive);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${O_X}px ${O_Y + 6}px` }}>
      <KLine segs={[{ t: 'Introducing' }]} at={4} size={40} y={372} font={{ ...T.body, fontWeight: 500 }} color={C.lavender} />
      <div style={{ position: 'absolute', top: LOGO_TOP, left: W / 2 - LOGO_W / 2 }}>
        <Logo width={LOGO_W} at={6} />
      </div>
      <Sheen at={BF(10) - FILM.brand} x={W / 2 - LOGO_W / 2} y={LOGO_TOP - 10} w={LOGO_W} h={LOGO_H + 20} />
      <Kick text="Bat Shadow Lamp" at={22} y={680} spaced size={26} />
    </AbsoluteFill>
  );
};

// ---------- 3 · hero: centred headline over the floating lamp ----------
const Hero: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const flash = 1 - prog(f, 0, 12, E.cubicOut);
  const zin = logLerp(1.25, 1, prog(f, 0, 16));
  const pulse = [BF(14), BF(15)].reduce((m, b) => (f + FILM.hero >= b ? Math.max(m, Math.exp(-(f + FILM.hero - b) / 6)) : m), 0);
  const w = whip(f, len, [0, 0], [-1, 0]);
  return (
    <AbsoluteFill>
      <DirBlur bx={w.bx} by={0}>
        <AbsoluteFill style={{ transform: `translateX(${w.x}px)` }}>
          <KLine segs={[{ t: 'Printed ' }, { t: 'layer by layer.', accent: true }]} at={6} size={84} y={110} />
          <PlateBox
            src="v2/png/P1_hero.png" w={500 * zin * (1 + pulse * 0.035)} ar={HERO_AR} cx={W / 2} cy={640 + Math.sin(f / 17) * 9}
            transform={`rotate(${Math.sin(f / 29) * 1.1}deg)`} style={{ filter: 'drop-shadow(0 40px 60px rgba(0,0,0,0.6))' }}
          />
        </AbsoluteFill>
      </DirBlur>
      <AbsoluteFill style={{ background: C.indigoDeep, opacity: flash * 0.9 }} />
    </AbsoluteFill>
  );
};

// ---------- 4 · feature rows (GF "Track your balance" layout), whip to the next ----------
type Feat = { src: string; ar: number; w: number; pt: [number, number]; l1: string; l2: string; sub: string; masked?: boolean };
const FEATS: Feat[] = [
  { src: 'v2/png/P2_rim_side.png', ar: 2688 / 1520, w: 1040, pt: [0.825, 0.275], l1: 'Bat-wing', l2: 'rim.', sub: 'Cut to throw the shadow' },
  { src: 'v2/png/P3_switch.png', ar: HERO_AR, w: 620, pt: [0.62, 0.86], l1: 'Push-button', l2: 'switch.', sub: 'One click, lights on' },
  { src: 'v2/png/P4_led.png', ar: HERO_AR, w: 700, pt: [0.5, 0.25], l1: 'Straw Hat', l2: 'LED.', sub: 'Warm light from the centre rod', masked: true },
  { src: 'v2/png/P5_emblem_top.png', ar: 1, w: 780, pt: [0.3, 0.7], l1: 'Two-colour', l2: 'emblem.', sub: 'Printed into the floor' },
];

const FeatureRow: React.FC<{ d: Feat; i: number; len: number; last: boolean }> = ({ d, i, len, last }) => {
  const f = useCurrentFrame();
  const w = whip(f, len, [1, 0], last ? [0, -1] : [-1, 0]);
  const tilt = interpolate(f, [0, 10], [-34, -12], { ...clamp, easing: E.expoOut }) + f * 0.12;
  const h = d.w / d.ar;
  const mask = d.masked ? { maskImage: 'radial-gradient(ellipse 50% 48% at 50% 42%, black 60%, transparent 100%)', WebkitMaskImage: 'radial-gradient(ellipse 50% 48% at 50% 42%, black 60%, transparent 100%)' } : {};
  return (
    <DirBlur bx={w.bx} by={w.by}>
      <AbsoluteFill style={{ transform: `translate(${w.x}px, ${w.y}px)` }}>
        <Kick text={`0${i + 1} / 04`} at={3} y={330} x={150} align="left" />
        <KLine segs={[{ t: d.l1 }]} at={4} size={104} y={378} x={150} align="left" width={780} />
        <KLine segs={[{ t: d.l2, accent: true }]} at={8} size={104} y={490} x={150} align="left" width={780} />
        <KLine segs={[{ t: d.sub }]} at={13} size={32} y={622} x={154} align="left" width={700} font={{ ...T.body }} color={C.lavender} />
        <div style={{ position: 'absolute', inset: 0, perspective: 1800 }}>
          <PlateBox
            src={d.src} w={d.w} ar={d.ar} cx={1345} cy={560}
            transform={`rotateY(${tilt}deg) scale(${1 + f * 0.0015})`}
            style={{ filter: d.masked ? undefined : 'drop-shadow(0 34px 50px rgba(0,0,0,0.55))' }} imgStyle={mask}
          >
            <Dot x={d.pt[0] * d.w} y={d.pt[1] * h} at={10} />
          </PlateBox>
        </div>
      </AbsoluteFill>
    </DirBlur>
  );
};

const Features: React.FC = () => (
  <AbsoluteFill>
    {FEATS.map((d, i) => (
      <Sequence key={d.src} from={FEAT[i] - FEAT[0]} durationInFrames={FEAT[i + 1] - FEAT[i]}>
        <FeatureRow d={d} i={i} len={FEAT[i + 1] - FEAT[i]} last={i === FEATS.length - 1} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

// ---------- 5 · exploded view: spread on the downbeat, labels on beats, collapse + push into the LED ----------
const EXS = 0.36;
const EX_CY = 585;
const EX_PTS: Record<string, [number, number]> = { shell: [1185, 150], rod: [760, 815], emblem: [960, 1440], base: [745, 1905], tray: [1000, 2470] };
const PART_ORDER = ['tray', 'cells', 'emblem', 'rod', 'base', 'shell'];

const Label16: React.FC<{ x: number; y: number; at: number; side: 'l' | 'r'; title: string; sub: string; ly: number }> = ({ x, y, at, side, title, sub, ly }) => {
  const f = useCurrentFrame();
  const lead = prog(f, at + 2, at + 12, E.cubicOut);
  const lx = side === 'r' ? 1260 : 660;
  const ex = side === 'r' ? lx - 18 : lx + 18;
  const ey = ly + 22;
  if (f < at) return null;
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <line x1={x} y1={y} x2={x + (ex - x) * lead} y2={y + (ey - y) * lead} stroke={C.lavender} strokeWidth={3} strokeLinecap="round" strokeDasharray="0 9" />
      </svg>
      <Dot x={x} y={y} at={at} />
      <div style={{ position: 'absolute', top: ly, left: side === 'r' ? lx : lx - 520, width: 520, textAlign: side === 'r' ? 'left' : 'right' }}>
        <KLine segs={[{ t: title }]} at={at + 6} size={40} y={0} x={0} width={520} align={side === 'r' ? 'left' : 'right'} />
        <KLine segs={[{ t: sub }]} at={at + 9} size={26} y={50} x={0} width={520} align={side === 'r' ? 'left' : 'right'} font={T.body} color={C.lavender} />
      </div>
    </>
  );
};

const Explode: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { w, h, parts } = explodeMeta;
  const mid = h / 2;
  const spread = spring({ frame: f - 2, fps, config: { damping: 200, stiffness: 60 } });
  const collapse = prog(f, len - 16, len - 4, E.quintInOut);
  const k = 0.42 + 0.58 * spread - 0.75 * collapse;
  const inW = whip(f, len, [0, 1], [0, 0]);
  const partY = (name: string) => {
    const p = parts.find((q) => q.name === name)!;
    return (p.y0 + p.y1) / 2;
  };
  const toScreen = (ix: number, iy: number): [number, number] => {
    const p = parts.find((q) => iy >= q.y0 && iy < q.y1) ?? parts[0];
    const c = (p.y0 + p.y1) / 2;
    return [W / 2 + (ix - w / 2) * EXS, EX_CY + (iy - mid + (c - mid) * (k - 1)) * EXS];
  };
  const [ledX, ledY] = toScreen(EX_PTS.rod[0], EX_PTS.rod[1] - 40);
  const dive = prog(f, len - 10, len, E.expoIn);
  const lab = (n: string) => toScreen(...EX_PTS[n]);
  const out = 1 - prog(f, len - 18, len - 10);
  const L0 = BF(25) - FILM.explode, L1 = BF(26) - FILM.explode, L2 = BF(27) - FILM.explode;
  return (
    <AbsoluteFill style={{ transform: `scale(${logLerp(1, 60, dive)})`, transformOrigin: `${ledX}px ${ledY}px` }}>
      <DirBlur bx={0} by={inW.by}>
        <AbsoluteFill style={{ transform: `translateY(${inW.y}px)` }}>
          <KLine segs={[{ t: 'Inside the ' }, { t: 'lamp.', accent: true }]} at={4} size={64} y={46} out={len - 18} />
          {PART_ORDER.map((n) => {
            const p = parts.find((q) => q.name === n)!;
            const c = partY(n);
            return (
              <Img
                key={n}
                src={staticFile(`v2/png/X_${n}.png`)}
                style={{
                  position: 'absolute', left: W / 2 - (w / 2) * EXS, top: EX_CY + (p.y0 - mid + (c - mid) * (k - 1)) * EXS,
                  width: w * EXS, height: (p.y1 - p.y0) * EXS, filter: 'drop-shadow(0 16px 26px rgba(0,0,0,0.5))',
                }}
              />
            );
          })}
          <AbsoluteFill style={{ opacity: out }}>
            <Label16 {...xy(lab('shell'))} at={L0} side="r" ly={150} title="Shell" sub="Bat-wing rim" />
            <Label16 {...xy(lab('rod'))} at={L0 + 3} side="r" ly={420} title="LED rod" sub="Straw Hat LED" />
            <Label16 {...xy(lab('emblem'))} at={L1} side="l" ly={470} title="Emblem floor" sub="Two-colour print" />
            <Label16 {...xy(lab('base'))} at={L1 + 3} side="l" ly={650} title="Base" sub="Push switch" />
            <Label16 {...xy(lab('tray'))} at={L2} side="l" ly={850} title="Tray" sub="Batteries + wall-mount keyholes" />
          </AbsoluteFill>
        </AbsoluteFill>
      </DirBlur>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${ledX}px ${ledY}px, ${C.glow} 0%, rgba(255,191,128,0) 40%)`, opacity: dive }} />
    </AbsoluteFill>
  );
};
const xy = ([x, y]: [number, number]) => ({ x, y });

// ---------- 6 · the wall: the 9:16 MAGI clip as a card over its own blurred copy ----------
const CLIP_HEAD = 6; // frames trimmed so the clip starts on beat 32 and the light lands on beat 36
const CLIP_LEN = 156 - CLIP_HEAD;
const WallFrame: React.FC<{ rel: number; style: React.CSSProperties; muted?: boolean }> = ({ rel, style, muted }) => {
  const clipStart = FILM.clip - FILM.wall;
  if (rel < clipStart) return <Img src={staticFile('v2/png/W1_off.png')} style={style} />;
  if (rel >= clipStart + CLIP_LEN - 1)
    return <Freeze frame={154}><OffthreadVideo src={staticFile('v2/magi2_wall.mp4')} muted style={style} /></Freeze>;
  return (
    <Sequence from={clipStart} layout="none">
      <OffthreadVideo src={staticFile('v2/magi2_wall.mp4')} startFrom={CLIP_HEAD} muted={muted} style={style} />
    </Sequence>
  );
};

const Wall: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const flash = 1 - prog(f, 0, 14, E.cubicOut);
  const zin = logLerp(1.6, 1, prog(f, 0, 18));
  const lit = FILM.lightOn - FILM.wall;
  const bloom = interpolate(f, [lit - 4, lit + 6, lit + 40], [0, 0.32, 0.1], clamp);
  const cardH = 930;
  const cardW = (cardH * 9) / 16;
  const out = whip(f, len, [0, 0], [-1, 0]);
  return (
    <AbsoluteFill>
      <DirBlur bx={out.bx} by={0}>
        <AbsoluteFill style={{ transform: `translateX(${out.x}px)` }}>
          <AbsoluteFill style={{ filter: 'blur(38px) brightness(0.5) saturate(1.1)', transform: 'scale(1.15)' }}>
            <WallFrame rel={f} muted style={{ position: 'absolute', left: 0, top: (H - (W * 16) / 9) / 2, width: W, height: (W * 16) / 9, objectFit: 'cover' }} />
          </AbsoluteFill>
          <div
            style={{
              position: 'absolute', left: W / 2 - cardW / 2, top: H / 2 - cardH / 2, width: cardW, height: cardH, borderRadius: 28, overflow: 'hidden',
              transform: `scale(${zin})`, boxShadow: '0 40px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(199,206,255,0.22)',
            }}
          >
            <WallFrame rel={f} style={{ width: cardW, height: cardH }} />
          </div>
          <KLine segs={[{ t: 'Hang it' }]} at={8} size={80} y={410} x={140} align="left" width={600} out={FILM.clip - FILM.wall - 10} />
          <KLine segs={[{ t: 'on the ' }, { t: 'wall.', accent: true }]} at={12} size={80} y={505} x={140} align="left" width={600} out={FILM.clip - FILM.wall - 10} />
          <KLine segs={[{ t: 'One ' }, { t: 'click.', accent: true }]} at={FILM.clip - FILM.wall + 4} size={80} y={460} x={140} align="left" width={600} />
          <KLine segs={[{ t: 'Your wall' }]} at={lit} size={80} y={410} x={1265} align="left" width={640} />
          <KLine segs={[{ t: 'does the ' }, { t: 'rest.', glow: true }]} at={lit + 6} size={80} y={505} x={1265} align="left" width={640} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 70% at 50% 38%, ${C.glow} 0%, rgba(255,191,128,0) 70%)`, opacity: bloom, mixBlendMode: 'screen' }} />
        </AbsoluteFill>
      </DirBlur>
      <AbsoluteFill style={{ background: C.glow, opacity: flash * 0.85, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};

// ---------- 7 · dark-glass carousel (GF S11 numbers: slot x = s·680, z = −|s|·320, rotateY −s·38°) ----------
const CARDS: Seg[][] = [
  [{ t: 'Small' }, { t: 'lamp.', accent: true }],
  [{ t: 'Giant' }, { t: 'shadow.', glow: true }],
  [{ t: 'Lit in' }, { t: 'one click.', accent: true }],
];
const Carousel: React.FC<{ len: number }> = ({ len }) => {
  const f = useCurrentFrame();
  const b1 = BF(41) - FILM.carousel, b2 = BF(42) - FILM.carousel;
  const pos = -1.6 * (1 - prog(f, 0, 12)) + prog(f, b1 - 4, b1 + 6, E.quintInOut) + prog(f, b2 - 4, b2 + 6, E.quintInOut);
  const out = prog(f, len - 12, len, E.expoIn);
  return (
    <AbsoluteFill style={{ perspective: 2000, opacity: 1 - out, transform: `scale(${1 + out * 0.25})`, filter: out > 0 ? `blur(${out * 14}px)` : undefined }}>
      {CARDS.map((segs, i) => {
        const s = i - pos;
        const a = Math.abs(s);
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: W / 2 - 330, top: H / 2 - 190, width: 660, height: 380, borderRadius: 32,
              transform: `translateX(${s * 680}px) translateZ(${-a * 320}px) rotateY(${-s * 38}deg)`,
              background: 'linear-gradient(160deg, rgba(35,44,128,0.55) 0%, rgba(18,21,40,0.85) 60%)', border: '1px solid rgba(199,206,255,0.22)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.5)', opacity: interpolate(a, [0, 1.2, 2.2], [1, 0.55, 0], clamp),
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            }}
          >
            <div style={{ ...T.title, fontSize: 88, color: C.white, lineHeight: 1.05, ...(segs[0].accent ? accentStyle : {}) }}>{segs[0].t}</div>
            <div style={{ ...T.title, fontSize: 88, lineHeight: 1.05, ...(segs[1].glow ? glowStyle : accentStyle) }}>{segs[1].t}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- 8 · CTA: the end card of bat-shadow-lamp_hybrid.mp4, laid out for 16:9 ----------
const CTA: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = prog(f, 0, 16, E.cubicOut);
  const cta = spring({ frame: f - 30, fps, config: { damping: 16, stiffness: 140 } });
  const sub = prog(f, 24, 36);
  const hit = FILM.hit - FILM.cta;
  const punch = f >= hit ? Math.exp(-(f - hit) / 8) : 0;
  const lw = 840;
  const lh = (lw * lvh) / lvw;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: 'blur(22px) brightness(0.38)', transform: 'scale(1.08)', opacity: bg }}>
        <Freeze frame={154}>
          <OffthreadVideo src={staticFile('clips/magi2_payoff.mp4')} muted style={{ position: 'absolute', left: 0, top: (H - (W * 16) / 9) / 2, width: W, height: (W * 16) / 9 }} />
        </Freeze>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 46%, rgba(52,67,201,${0.35 * bg}) 0%, rgba(11,13,23,${0.55 * bg}) 70%)` }} />
      <div style={{ position: 'absolute', top: 300, left: W / 2 - lw / 2, transform: `scale(${1 + punch * 0.04})` }}>
        <Logo width={lw} at={6} />
      </div>
      <Sheen at={hit} x={W / 2 - lw / 2} y={290} w={lw} h={lh + 20} />
      <KLine segs={[{ t: 'Bat Shadow Lamp' }]} at={18} size={64} y={500} />
      <div style={{ position: 'absolute', top: 600, width: W, textAlign: 'center', ...T.body, fontSize: 32, color: C.lavender, opacity: sub }}>Shadow lamps, 3D-printed in India</div>
      <div style={{ position: 'absolute', top: 690, width: W, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            ...T.title, fontSize: 34, color: C.white, background: C.indigo, padding: '24px 52px', borderRadius: 999,
            transform: `scale(${(0.8 + cta * 0.2) * (1 + punch * 0.06)})`, opacity: Math.min(1, cta * 1.5), boxShadow: `0 12px ${40 + punch * 40}px rgba(84,104,255,${0.45 + punch * 0.3})`,
          }}
        >
          Shop at lumos3d.in
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- film ----------
export const LaunchFilm: React.FC = () => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [FILM.wall - 2, FILM.wall + 6, FILM.carousel - 4, FILM.carousel + 6], [0, 1, 1, 0], clamp);
  const seq = (from: number, to: number, node: React.ReactNode) => (
    <Sequence from={from} durationInFrames={to - from}>{node}</Sequence>
  );
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <style>{FONT_FACES}</style>
      <Aurora dim={dim} />
      {seq(FILM.hook, FILM.brand, <Hook />)}
      {seq(FILM.brand, FILM.hero, <Brand len={FILM.hero - FILM.brand} />)}
      {seq(FILM.hero, FILM.features, <Hero len={FILM.features - FILM.hero} />)}
      {seq(FILM.features, FILM.explode, <Features />)}
      {seq(FILM.explode, FILM.wall, <Explode len={FILM.wall - FILM.explode} />)}
      {seq(FILM.wall, FILM.carousel, <Wall len={FILM.carousel - FILM.wall} />)}
      {seq(FILM.carousel, FILM.cta, <Carousel len={FILM.cta - FILM.carousel} />)}
      {seq(FILM.cta, FILM.total, <CTA />)}
      <Wipe16 at={FILM.brand} />
      <Audio
        src={staticFile('clips/launch-bed.mp3')}
        volume={(fr) => {
          const fade = interpolate(fr, [0, FILM.total - 40, FILM.total - 1], [0.9, 0.9, 0], clamp);
          const duck = interpolate(fr, [FILM.clip - 4, FILM.clip + 4, FILM.clip + CLIP_LEN - 10, FILM.clip + CLIP_LEN + 6], [1, 0.6, 0.6, 1], clamp);
          return fade * duck;
        }}
      />
      <Finish />
    </AbsoluteFill>
  );
};
