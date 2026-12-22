// LUM-001 Bat Shadow Lamp — v2 launch motion, 1080x1920 @30.
// Product plates: Higgsfield GPT Image 2.5 (sunburst) from Manvendra's photos → optional Unlimited-SVG (RGP | Lumos/v2).
// Wall payoff: MAGI-2 first/last frame (lamp off → press → giant bat shadow). Same kit, type and callouts as v1.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT_FACES, T } from './brand';
import { Anchors, Callout, Grain, Kicker, Kinetic, LayerWipe, SafeGuides, Scrim, Stage } from './kit';
import { EndCard as EndCardV1, Logo } from './BatShadowLamp';
import beatsData from './data/beats.json';
import explodeMeta from './data/explode_v2.json';

export type PlateFormat = 'png' | 'svg';
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// MAGI-2 clip is 5.2 s (25 fps); the light comes on 2.4 s in (clip frame 60).
const WALL = 156;
export const CUT2 = { hook: 0, features: 96, explode: 336, wall: 516, end: 516 + WALL, total: 516 + WALL + 96 };

// Timing. 'v2' = the approved 7 Dec render (fixed 60-frame beats, v1 music).
// 'beat' = cut to Manvendra's launch-bed.mp3 (92.3 BPM, downbeats every 4 beats, drop on beat 8 at 5.155 s).
export type Timing = 'v2' | 'beat';
const BF = (i: number) => Math.round(beatsData.beats[i] * 30);
type TM = {
  cut: { hook: number; features: number; explode: number; wall: number; end: number; total: number };
  marks: number[]; // feature beat starts, relative to the features scene, plus its end
  hook: { small: number; giant: number; out: number; riseAt: number; stiff: number };
  explodeLabels: number[]; explodeOut: number;
  wall: { startFrom: number; late: number; clickOut: number };
  music: string; endCard: 'v2' | 'hybrid';
};
export const timing = (t: Timing): TM => {
  if (t === 'v2')
    return {
      cut: CUT2, marks: [0, 60, 120, 180, 240],
      hook: { small: 6, giant: 22, out: 86, riseAt: 0, stiff: 55 },
      explodeLabels: [56, 62, 68, 74, 80], explodeOut: 160,
      wall: { startFrom: 0, late: 84, clickOut: 66 }, music: 'clips/music.mp3', endCard: 'v2',
    };
  const f = BF(8), x = BF(24), w = BF(32), e = BF(40), end = BF(46);
  return {
    cut: { hook: 0, features: f, explode: x, wall: w, end: e, total: end },
    marks: [8, 12, 16, 20, 24].map((i) => BF(i) - f),
    hook: { small: BF(2), giant: BF(4), out: BF(7) + 6, riseAt: 6, stiff: 30 },
    explodeLabels: [25, 26, 27, 28, 29].map((i) => BF(i) - x), explodeOut: BF(32) - x - 14,
    // trim 6 frames off the clip head so the clip starts on beat 32 and the light lands on beat 36
    wall: { startFrom: 6, late: BF(36) - w, clickOut: BF(36) - w - 8 },
    music: 'clips/launch-bed.mp3', endCard: 'hybrid',
  };
};

// ---------- plates + synthetic anchor tracks ----------
type Pose = { x: number; y: number; s: number; r: number };
type PlateDef = { name: string; iw: number; ih: number; w: number };
const PLATES: Record<string, PlateDef> = {
  hero: { name: 'P1_hero', iw: 1744, ih: 2336, w: 700 },
  rim: { name: 'P2_rim_side', iw: 2688, ih: 1520, w: 1250 },
  switch: { name: 'P3_switch', iw: 1744, ih: 2336, w: 700 },
  led: { name: 'P4_led', iw: 1744, ih: 2336, w: 1100 },
  emblem: { name: 'P5_emblem_top', iw: 2048, ih: 2048, w: 860 },
};

const src = (fmt: PlateFormat, name: string) => staticFile(`v2/${fmt}/${name}.${fmt}`);

const toScreen = (p: Pose, d: PlateDef, u: number, v: number): [number, number] => {
  const h = (d.w * d.ih) / d.iw;
  const dx = (u - 0.5) * d.w * p.s;
  const dy = (v - 0.5) * h * p.s;
  const a = (p.r * Math.PI) / 180;
  return [p.x + dx * Math.cos(a) - dy * Math.sin(a), p.y + dx * Math.sin(a) + dy * Math.cos(a)];
};

const track = (len: number, pose: (f: number) => Pose, d: PlateDef, pts: Record<string, [number, number]>): Anchors => ({
  width: 1080, height: 1920, fps: 30,
  frames: Array.from({ length: len }, (_, f) => {
    const p = pose(f);
    return Object.fromEntries(Object.entries(pts).map(([k, [u, v]]) => [k, [...toScreen(p, d, u, v), 0]])) as Record<string, [number, number, number]>;
  }),
});

const Plate: React.FC<{ fmt: PlateFormat; d: PlateDef; p: Pose; style?: React.CSSProperties }> = ({ fmt, d, p, style }) => {
  const h = (d.w * d.ih) / d.iw;
  return (
    <Img
      src={src(fmt, d.name)}
      style={{
        position: 'absolute', left: p.x - d.w / 2, top: p.y - h / 2, width: d.w, height: h,
        transform: `rotate(${p.r}deg) scale(${p.s})`, ...style,
      }}
    />
  );
};

// ---------- 1 · hook: the lamp rises from below and floats ----------
const heroPose = (f: number, fps = 30, riseAt = 0, stiff = 55): Pose => {
  const rise = spring({ frame: f - riseAt, fps, config: { damping: 22, stiffness: stiff, mass: 1.1 } });
  const t = Math.max(0, f - 20 - riseAt);
  return {
    x: 540 + Math.sin(t / 41) * 6,
    y: 1120 + (1 - rise) * 980 + Math.sin(t / 19) * 11 * Math.min(1, t / 20),
    s: 0.94 + rise * 0.06 + t * 0.0004,
    r: (1 - rise) * -5 + Math.sin(t / 33) * 1.1,
  };
};

const Hook: React.FC<{ fmt: PlateFormat; tm: TM }> = ({ fmt, tm }) => {
  const f = useCurrentFrame();
  const h = tm.hook;
  const p = heroPose(f, 30, h.riseAt, h.stiff);
  const lift = interpolate(p.y, [1100, 1140], [1, 0.7], clamp);
  return (
    <AbsoluteFill>
      <Stage floorY={4000} bloomY={1080} glow={interpolate(f, [0, 30], [0.4, 1], clamp)} />
      {/* soft contact shadow far below: it tightens as the lamp settles, so the lamp reads as floating */}
      <div
        style={{
          position: 'absolute', left: 540 - 260 * lift, top: 1650, width: 520 * lift, height: 60, borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 70%)', filter: 'blur(10px)',
          opacity: interpolate(f, [8, 30], [0, 0.9], clamp),
        }}
      />
      <Plate fmt={fmt} d={PLATES.hero} p={p} style={{ filter: 'drop-shadow(0 40px 60px rgba(0,0,0,0.55))' }} />
      <Scrim top={0.55} bottom={0} />
      <Kicker text="Lumos3D · Shadow lamps" at={Math.max(2, h.small - 4)} y={300} out={h.out} />
      <Kinetic lines={['Small lamp.']} at={h.small} y={352} size={92} out={h.out} />
      <Kinetic lines={['Giant shadow.']} at={h.giant} y={456} size={92} color={C.glow} out={h.out} />
    </AbsoluteFill>
  );
};

// ---------- 2 · four callouts, whip-swapped plates ----------
const whip = (f: number, BEAT: number) => {
  const inP = interpolate(f, [0, 10], [1, 0], { ...clamp, easing: Easing.out(Easing.poly(5)) });
  const outP = interpolate(f, [BEAT - 8, BEAT], [0, 1], { ...clamp, easing: Easing.in(Easing.poly(5)) });
  return { dx: inP * 760 - outP * 760, blur: (inP + outP) * 26 };
};

type BeatDef = {
  key: keyof typeof PLATES; at: [number, number]; pt: [number, number]; side: 'left' | 'right'; labelY: number;
  title: string; sub: string; full?: boolean; w?: number;
};
const BEATS: BeatDef[] = [
  { key: 'rim', at: [540, 1010], pt: [0.825, 0.275], side: 'left', labelY: 470, title: 'Bat-wing rim', sub: 'Cut to throw the shadow' },
  { key: 'switch', at: [600, 1000], pt: [0.62, 0.86], side: 'left', w: 440, labelY: 1330, title: 'Push-button switch', sub: 'One click, lights on' },
  { key: 'led', at: [560, 1010], pt: [0.5, 0.25], side: 'left', w: 350, labelY: 590, title: 'Straw Hat LED', sub: 'Warm light, centre rod', full: true },
  { key: 'emblem', at: [540, 900], pt: [0.3, 0.7], side: 'left', w: 460, labelY: 1330, title: 'Two-colour emblem', sub: 'Printed into the floor' },
];

const beatPose = (b: BeatDef, len: number) => (f: number): Pose => {
  const { dx } = whip(f, len);
  return { x: b.at[0] + dx, y: b.at[1], s: 1 + f * (b.full ? 0.0012 : 0.0008), r: 0 };
};

const Beat: React.FC<{ fmt: PlateFormat; b: BeatDef; i: number; len: number }> = ({ fmt, b, i, len }) => {
  const f = useCurrentFrame();
  const d = PLATES[b.key];
  const pose = beatPose(b, len);
  const A = React.useMemo(() => track(len, pose, d, { pt: b.pt }), [b, len]);
  const { blur } = whip(f, len);
  return (
    <AbsoluteFill>
      {b.full ? (
        <AbsoluteFill style={{ background: C.ink }}>
          {/* the LED plate is a photo on a dark ground: sit it on Ink and fade its top edge in */}
          <Plate
            fmt="png" d={d} p={pose(f)}
            style={{
              filter: `blur(${blur}px)`,
              maskImage: 'radial-gradient(ellipse 52% 50% at 50% 42%, black 62%, transparent 100%)',
              WebkitMaskImage: 'radial-gradient(ellipse 52% 50% at 50% 42%, black 62%, transparent 100%)',
            }}
          />
        </AbsoluteFill>
      ) : (
        <>
          <Stage floorY={4000} bloomY={b.at[1]} />
          <Plate fmt={fmt} d={d} p={pose(f)} style={{ filter: `blur(${blur}px) drop-shadow(0 30px 50px rgba(0,0,0,0.5))` }} />
        </>
      )}
      <Callout anchors={A} name="pt" from={12} to={len - 10} side={b.side} w={b.w} labelY={b.labelY} index={`0${i + 1}`} title={b.title} sub={b.sub} />
    </AbsoluteFill>
  );
};

const Counter: React.FC<{ marks: number[] }> = ({ marks }) => {
  const f = useCurrentFrame();
  const n = Math.max(1, Math.min(4, marks.filter((m) => f >= m).length));
  return (
    <div style={{ position: 'absolute', top: 268, right: 96, ...T.title, fontSize: 26, color: C.lavender, opacity: interpolate(f, [4, 14], [0, 1], clamp), fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: C.white }}>{String(n).padStart(2, '0')}</span> / 04
    </div>
  );
};

const Features: React.FC<{ fmt: PlateFormat; tm: TM }> = ({ fmt, tm }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    {BEATS.map((b, i) => (
      <Sequence key={b.key} from={tm.marks[i]} durationInFrames={tm.marks[i + 1] - tm.marks[i]}>
        <Beat fmt={fmt} b={b} i={i} len={tm.marks[i + 1] - tm.marks[i]} />
      </Sequence>
    ))}
    <Kicker text="Bat Shadow Lamp" at={4} y={268} align="left" x={96} />
    <Counter marks={tm.marks.slice(0, 4)} />
  </AbsoluteFill>
);

// ---------- 3 · exploded view: the six printed parts spread apart ----------
const EX = { s: 0.5, cx: 540, cy: 1010 };
const PART_ORDER = ['tray', 'cells', 'emblem', 'rod', 'base', 'shell']; // back → front
const EX_PTS: Record<string, [number, number]> = { shell: [1185, 150], rod: [760, 815], emblem: [960, 1440], base: [745, 1905], tray: [1000, 2470] };

const Explode: React.FC<{ fmt: PlateFormat; tm: TM }> = ({ tm }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = 0.5 + 0.5 * spring({ frame: f - 6, fps, config: { damping: 200, stiffness: 45 } });
  const drift = 1 + f * 0.0005;
  const { w, h, parts } = explodeMeta;
  const mid = h / 2;
  const yOff = (y: number) => (y - mid) * (k - 1); // extra offset applied to a part whose centre is at image y
  const partOf = (y: number) => parts.find((p) => y >= p.y0 && y < p.y1) ?? parts[0];
  const screen = (ix: number, iy: number, fr: number): [number, number] => {
    const kk = 0.5 + 0.5 * spring({ frame: fr - 6, fps, config: { damping: 200, stiffness: 45 } });
    const pp = partOf(iy);
    const c = (pp.y0 + pp.y1) / 2;
    const dd = 1 + fr * 0.0005;
    return [EX.cx + (ix - w / 2) * EX.s * dd, EX.cy + (iy - mid + (c - mid) * (kk - 1)) * EX.s * dd];
  };
  const A: Anchors = React.useMemo(
    () => ({ width: 1080, height: 1920, fps: 30, frames: Array.from({ length: 180 }, (_, fr) => Object.fromEntries(Object.entries(EX_PTS).map(([n, [ix, iy]]) => [n, [...screen(ix, iy, fr), 0]]))) as Anchors['frames'] }),
    [],
  );
  const common = { anchors: A, compact: true };
  const L = { side: 'left' as const, x: 80, w: 215 };
  const R = { side: 'right' as const, x: 785, w: 215 };
  return (
    <AbsoluteFill>
      <Stage floorY={4000} bloomY={980} glow={0.9} />
      {PART_ORDER.map((n) => {
        const p = parts.find((q) => q.name === n)!;
        const c = (p.y0 + p.y1) / 2;
        return (
          <Img
            key={n}
            src={staticFile(`v2/png/X_${n}.png`)}
            style={{
              position: 'absolute', left: EX.cx - (w / 2) * EX.s * drift, top: EX.cy + (p.y0 - mid + yOff(c)) * EX.s * drift,
              width: w * EX.s * drift, height: (p.y1 - p.y0) * EX.s * drift, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.45))',
            }}
          />
        );
      })}
      <Kicker text="Inside the lamp" at={6} y={268} align="left" x={96} out={tm.explodeOut + 6} />
      <Callout {...common} name="shell" from={tm.explodeLabels[0]} to={tm.explodeOut} {...R} labelY={330} title="Shell" sub="Bat-wing rim" />
      <Callout {...common} name="rod" from={tm.explodeLabels[1]} to={tm.explodeOut} {...R} labelY={600} title="LED rod" sub="Straw Hat LED" />
      <Callout {...common} name="emblem" from={tm.explodeLabels[2]} to={tm.explodeOut} {...L} labelY={880} title="Emblem floor" sub="Two-colour print" />
      <Callout {...common} name="base" from={tm.explodeLabels[3]} to={tm.explodeOut} {...L} labelY={1110} title="Base" sub="Push switch" />
      <Callout {...common} name="tray" from={tm.explodeLabels[4]} to={tm.explodeOut} {...L} labelY={1330} title="Tray" sub="Batteries + wall-mount keyholes" />
    </AbsoluteFill>
  );
};

// ---------- 4 · the wall: off → press → giant bat shadow (MAGI-2) ----------
const WallClip: React.FC<{ hold?: boolean; startFrom?: number; len?: number }> = ({ hold, startFrom = 0, len = WALL }) => {
  const f = useCurrentFrame();
  if (hold) return <Freeze frame={WALL - 2}><OffthreadVideo src={staticFile('v2/magi2_wall.mp4')} muted style={{ width: 1080, height: 1920 }} /></Freeze>;
  // the clip is shorter than the slot after a head trim: hold its last frame
  if (f >= WALL - startFrom - 1) return <Freeze frame={WALL - 2}><OffthreadVideo src={staticFile('v2/magi2_wall.mp4')} muted style={{ width: 1080, height: 1920 }} /></Freeze>;
  return <OffthreadVideo src={staticFile('v2/magi2_wall.mp4')} startFrom={startFrom} style={{ width: 1080, height: 1920 }} />;
};

const Wall: React.FC<{ tm: TM }> = ({ tm }) => (
  <AbsoluteFill>
    <WallClip startFrom={tm.wall.startFrom} />
    <Scrim top={0.35} bottom={0.8} />
    <Kicker text="Hang it on the wall" at={4} y={1130} out={tm.wall.clickOut - 2} />
    <Kinetic lines={['One click.']} at={10} y={1190} size={92} out={tm.wall.clickOut} />
    <Kinetic lines={['Your wall', 'does the rest.']} at={tm.wall.late} y={1190} size={92} stagger={8} />
  </AbsoluteFill>
);

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cta = spring({ frame: f - 30, fps, config: { damping: 16, stiffness: 140 } });
  const sub = interpolate(f, [24, 36], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `blur(${bg * 22}px) brightness(${1 - bg * 0.62})`, transform: `scale(${1 + bg * 0.06})` }}>
        <WallClip hold />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 50% at 50% 46%, rgba(52,67,201,${0.35 * bg}) 0%, rgba(11,13,23,${0.55 * bg}) 70%)` }} />
      <div style={{ position: 'absolute', top: 700, left: 0, width: 1080, display: 'flex', justifyContent: 'center' }}>
        <Logo width={720} at={6} />
      </div>
      <Kinetic lines={['Bat Shadow Lamp']} at={18} y={900} size={60} font={T.title} />
      <div style={{ position: 'absolute', top: 990, width: 1080, textAlign: 'center', ...T.body, fontSize: 30, color: C.lavender, opacity: sub }}>
        Shadow lamps, 3D-printed in India
      </div>
      <div style={{ position: 'absolute', top: 1080, width: 1080, display: 'flex', justifyContent: 'center' }}>
        <div
          style={{
            ...T.title, fontSize: 32, color: C.white, background: C.indigo, padding: '22px 44px', borderRadius: 999,
            transform: `scale(${0.8 + cta * 0.2})`, opacity: Math.min(1, cta * 1.5), boxShadow: '0 12px 40px rgba(84,104,255,0.45)',
          }}
        >
          Shop at lumos3d.in
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const BatShadowLampV2: React.FC<{ guides?: boolean; fmt?: PlateFormat; timing?: Timing }> = ({ guides = false, fmt = 'png', timing: tk = 'v2' }) => {
  const tm = timing(tk);
  const K = tm.cut;
  const beat = tk === 'beat';
  return (
  <AbsoluteFill style={{ background: C.ink }}>
    <style>{FONT_FACES}</style>
    <Sequence from={K.hook} durationInFrames={K.features}><Hook fmt={fmt} tm={tm} /></Sequence>
    <Sequence from={K.features} durationInFrames={K.explode - K.features}><Features fmt={fmt} tm={tm} /></Sequence>
    <Sequence from={K.explode} durationInFrames={K.wall - K.explode}><Explode fmt={fmt} tm={tm} /></Sequence>
    <Sequence from={K.wall} durationInFrames={K.end - K.wall}><Wall tm={tm} /></Sequence>
    <Sequence from={K.end} durationInFrames={K.total - K.end}>{tm.endCard === 'hybrid' ? <EndCardV1 variant="magi" startBlurred /> : <EndCard />}</Sequence>
    <Audio
      src={staticFile(tm.music)}
      volume={(f) => {
        const fade = interpolate(f, [0, beat ? 1 : 6, K.total - (beat ? 30 : 24), K.total - 1], [beat ? 0.9 : 0, 0.9, 0.9, 0], clamp);
        // the MAGI clip carries its own click; launch-bed is a full mix, so duck it less
        const lo = beat ? 0.6 : 0.35;
        const duck = interpolate(f, [K.wall - 6, K.wall + 4, K.end - 10, K.end + 6], [1, lo, lo, 1], clamp);
        return fade * duck;
      }}
    />
    <LayerWipe at={K.features} />
    <LayerWipe at={K.explode} dir={-1} />
    <LayerWipe at={K.wall} />
    <Grain />
    {guides && <SafeGuides />}
  </AbsoluteFill>
  );
};
