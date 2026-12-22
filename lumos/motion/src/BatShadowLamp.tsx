// LUM-001 Bat Shadow Lamp — 24 s launch motion, 1080x1920 @30.
// Shots are Blender renders (RGP | Lumos/blender/shots.py); this file is the motion layer.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT_FACES, T } from './brand';
import { Anchors, Callout, Frames, Grain, Kicker, Kinetic, LayerWipe, SafeGuides, Scrim, Stage } from './kit';
import { LOGO_LETTERS, LOGO_O_CLIP, LOGO_O_STRIPES, LOGO_VIEWBOX } from './logoPaths';
import orbitA from './data/anchors_orbit.json';
import explodeA from './data/anchors_explode.json';

export type Variant = 'blender' | 'magi';
// MAGI-2 payoff clip: 5.2 s first/last-frame generation from two Blender stills (RGP | Lumos/qc/magi)
const MAGI_FRAMES = 156;
export const cuts = (v: Variant) => {
  const payoffLen = v === 'magi' ? MAGI_FRAMES : 120;
  const end = 510 + payoffLen;
  return { hook: 0, orbit: 90, explode: 330, payoff: 510, payoffLen, end, total: end + 90 };
};
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const Counter: React.FC<{ marks: number[] }> = ({ marks }) => {
  const f = useCurrentFrame();
  const n = marks.filter((m) => f >= m).length;
  const o = interpolate(f, [4, 14], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 268, right: 96, ...T.title, fontSize: 26, color: C.lavender, opacity: o, fontVariantNumeric: 'tabular-nums' }}>
      <span style={{ color: C.white }}>{String(Math.max(1, n)).padStart(2, '0')}</span> / 04
    </div>
  );
};

const Hook: React.FC = () => (
  <AbsoluteFill>
    <Frames shot="hook" count={90} />
    <Scrim top={0.75} bottom={0.35} />
    <Kicker text="Lumos3D · Shadow lamps" at={2} y={300} out={80} />
    <Kinetic lines={['Small lamp.']} at={6} y={352} size={92} out={80} />
    <Kinetic lines={['Giant shadow.']} at={24} y={456} size={92} color={C.glow} out={80} />
  </AbsoluteFill>
);

const ORBIT_SCALE = 0.78;
const ORBIT_OFF: [number, number] = [0, -20];

const Orbit: React.FC = () => {
  const A = orbitA as unknown as Anchors;
  const o = { anchors: A, scale: ORBIT_SCALE, offset: ORBIT_OFF };
  return (
    <AbsoluteFill>
      <Stage floorY={960 + (1196 - 960) * ORBIT_SCALE + ORBIT_OFF[1]} bloomY={900} floorW={480} />
      <AbsoluteFill style={{ transform: `translate(${ORBIT_OFF[0]}px, ${ORBIT_OFF[1]}px) scale(${ORBIT_SCALE})` }}>
        <Frames shot="orbit" count={240} />
      </AbsoluteFill>
      <Kicker text="Bat Shadow Lamp" at={4} y={268} align="left" x={96} />
      <Counter marks={[8, 66, 126, 186]} />
      <Callout {...o} name="switch" from={8} to={50} side="left" labelY={1300} index="01" title="Push-button switch" sub="One click, lights on" />
      <Callout {...o} name="wingtip" from={66} to={110} side="right" labelY={420} index="02" title="Bat-wing rim" sub="Cut to throw the shadow" />
      <Callout {...o} name="cap" from={126} to={170} side="left" labelY={420} index="03" title="Warm LED core" sub="Soft, warm-white glow" />
      <Callout {...o} name="emblem" from={186} to={232} side="right" labelY={1300} index="04" title="Two-colour emblem" sub="Printed into the floor" />
    </AbsoluteFill>
  );
};

const EXPLODE_SCALE = 0.86;
const EXPLODE_OFF: [number, number] = [0, -10];

const Explode: React.FC = () => {
  const A = explodeA as unknown as Anchors;
  const common = { anchors: A, scale: EXPLODE_SCALE, offset: EXPLODE_OFF, compact: true };
  const L = { side: 'left' as const, x: 80, w: 215 };
  const R = { side: 'right' as const, x: 785, w: 215 };
  return (
    <AbsoluteFill>
      <Stage floorY={2400} bloomY={900} glow={0.9} />
      <AbsoluteFill style={{ transform: `translate(${EXPLODE_OFF[0]}px, ${EXPLODE_OFF[1]}px) scale(${EXPLODE_SCALE})` }}>
        <Frames shot="explode" count={180} />
      </AbsoluteFill>
      <Kicker text="Inside the lamp" at={6} y={268} align="left" x={96} out={160} />
      <Callout {...common} name="rim" from={62} to={146} {...R} labelY={300} title="Shell" sub="Bat-wing rim" />
      <Callout {...common} name="cap" from={68} to={146} {...R} labelY={560} title="LED core" sub="Warm-white" />
      <Callout {...common} name="emblem" from={74} to={146} {...L} labelY={880} title="Emblem floor" sub="Two-colour print" />
      <Callout {...common} name="base" from={80} to={146} {...L} labelY={1120} title="Base" sub="Push switch" />
      <Callout {...common} name="tray" from={86} to={146} {...L} labelY={1340} title="Tray" sub="Batteries + wall-mount keyholes" />
    </AbsoluteFill>
  );
};

const PayoffPlate: React.FC<{ variant: Variant; hold?: boolean }> = ({ variant, hold }) =>
  variant === 'magi' ? (
    hold ? (
      <Freeze frame={MAGI_FRAMES - 2}><OffthreadVideo src={staticFile('clips/magi2_payoff.mp4')} muted style={{ width: 1080, height: 1920 }} /></Freeze>
    ) : (
      <OffthreadVideo src={staticFile('clips/magi2_payoff.mp4')} style={{ width: 1080, height: 1920 }} />
    )
  ) : (
    <Frames shot="payoff" count={120} hold={hold ? 120 : undefined} />
  );

const Payoff: React.FC<{ variant: Variant }> = ({ variant }) => {
  const late = variant === 'magi' ? 96 : 70;
  return (
    <AbsoluteFill>
      <PayoffPlate variant={variant} />
      <Scrim top={0.7} bottom={0.3} />
      <Kinetic lines={['One click.']} at={22} y={330} size={92} out={late - 8} />
      <Kinetic lines={['Your wall', 'does the rest.']} at={late} y={330} size={92} stagger={8} />
    </AbsoluteFill>
  );
};

export const Logo: React.FC<{ width: number; at: number }> = ({ width, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [vx, vy, vw, vh] = LOGO_VIEWBOX.split(' ').map(Number);
  const letters = spring({ frame: f - at, fps, config: { damping: 200, stiffness: 120 } });
  return (
    <svg viewBox={LOGO_VIEWBOX} width={width} height={(width * vh) / vw} style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id="lo">
          <ellipse cx={LOGO_O_CLIP.cx} cy={LOGO_O_CLIP.cy} rx={LOGO_O_CLIP.rx} ry={LOGO_O_CLIP.ry} />
        </clipPath>
      </defs>
      {LOGO_LETTERS.map((p, i) => (
        <path key={i} d={p.d} fill={p.fill} opacity={letters} transform={`translate(0 ${(1 - letters) * 18})`} />
      ))}
      <g clipPath="url(#lo)">
        {LOGO_O_STRIPES.map((r, i) => {
          // printed bottom-up, like the lamp itself
          const k = LOGO_O_STRIPES.length - 1 - i;
          const p = interpolate(f, [at + 4 + k * 3, at + 14 + k * 3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
          return <rect key={i} x={r.x} y={r.y} width={r.w * p} height={r.h} fill={r.fill} />;
        })}
      </g>
      <rect x={vx} y={vy} width={0} height={0} />
    </svg>
  );
};

export const EndCard: React.FC<{ variant: Variant; startBlurred?: boolean }> = ({ variant, startBlurred }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  // startBlurred: used after a scene that is not the v1 payoff (v2 beat cut), so the v1 desk shot never shows sharp
  const bg = startBlurred ? 1 : interpolate(f, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cta = spring({ frame: f - 30, fps, config: { damping: 16, stiffness: 140 } });
  const sub = interpolate(f, [24, 36], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: `blur(${bg * 22}px) brightness(${1 - bg * 0.62})`, transform: `scale(${1 + bg * 0.06})` }}>
        <PayoffPlate variant={variant} hold />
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

export const BatShadowLamp: React.FC<{ guides?: boolean; variant?: Variant }> = ({ guides = false, variant = 'blender' }) => {
  const CUT = cuts(variant);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <style>{FONT_FACES}</style>
      <Sequence from={CUT.hook} durationInFrames={CUT.orbit - CUT.hook}><Hook /></Sequence>
      <Sequence from={CUT.orbit} durationInFrames={CUT.explode - CUT.orbit}><Orbit /></Sequence>
      <Sequence from={CUT.explode} durationInFrames={CUT.payoff - CUT.explode}><Explode /></Sequence>
      <Sequence from={CUT.payoff} durationInFrames={CUT.end - CUT.payoff}><Payoff variant={variant} /></Sequence>
      <Sequence from={CUT.end} durationInFrames={CUT.total - CUT.end}><EndCard variant={variant} /></Sequence>
      <Audio
        src={staticFile('clips/music.mp3')}
        volume={(f) => {
          const fade = interpolate(f, [0, 6, CUT.total - 24, CUT.total - 1], [0, 0.9, 0.9, 0], clamp);
          // duck under the MAGI clip's own click + swell
          const duck = variant === 'magi' ? interpolate(f, [CUT.payoff - 6, CUT.payoff + 4, CUT.end - 10, CUT.end + 6], [1, 0.35, 0.35, 1], clamp) : 1;
          return fade * duck;
        }}
      />
      {variant === 'blender' && (
        // the switch click, lifted from the MAGI-2 clip's native audio, lands on the Blender light-up (payoff frame 20)
        <Sequence from={CUT.payoff + 17} durationInFrames={21}>
          <Audio src={staticFile('clips/magi2_payoff.mp4')} startFrom={21} endAt={42} volume={1.4} />
        </Sequence>
      )}
      <LayerWipe at={CUT.orbit} />
      <LayerWipe at={CUT.explode} dir={-1} />
      <LayerWipe at={CUT.payoff} />
      <Grain />
      {guides && <SafeGuides />}
    </AbsoluteFill>
  );
};
