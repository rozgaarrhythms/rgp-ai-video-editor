import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {
  Bracket, BrandStrip, CRTOn, Collage, CutFlash, Drift, Flash, Grade, Grain, HitRGB, HUD, Invert, LightLeak, LiquidPeel, LogoPaper, Media, NeonIcon, NoSignal, PaperCutouts, PaperTear, RGB, Recursive, Run, S, Shake, WordSlam,
} from './fx';

// A 6 s, 180-frame hypercut skeleton that follows the copy-cat grammar. Every shot is a row of the storyboard's
// shot table. Swap the plates/*.svg placeholders for conformed clips (clips/<name>.mp4) and stills; nothing else changes.

const BRAND = {
  logo: 'logo.svg',
  hero: 'plates/p1.svg',
  wide: 'plates/p2.svg',
  lock: 'plates/p3.svg',
  icon: 'logo.svg',
  worlds: [
    {name: 'WORLD ONE', color: '#ff3d8b', plate: 'plates/p1.svg'},
    {name: 'WORLD TWO', color: '#5ff0ff', plate: 'plates/p2.svg'},
    {name: 'WORLD THREE', color: '#ff7a1a', plate: 'plates/p3.svg'},
    {name: 'WORLD FOUR', color: '#f0efec', plate: 'plates/p4.svg'},
    {name: 'WORLD FIVE', color: '#8fb9d8', plate: 'plates/p5.svg'},
    {name: 'WORLD SIX', color: '#e9e6df', plate: 'plates/p6.svg'},
  ],
};

const RackFocus: React.FC = () => {
  const f = useCurrentFrame();
  const blur = interpolate(f, [0, 7, 8], [16, 10, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: `blur(${blur}px)`}}>
        <Media src={BRAND.hero} push={[1, 1.05]} dur={11} />
      </AbsoluteFill>
      <Grade />
      <HUD left="BRAND // HERO PRODUCT" right="LOCATION // TIME" />
    </AbsoluteFill>
  );
};

const Punch: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{transform: `scale(${interpolate(f, [0, 3], [1.28, 1], {extrapolateRight: 'clamp'})})`}}>
      <RGB a={interpolate(f, [0, 4], [18, 4], {extrapolateRight: 'clamp'})}>
        <Media src={BRAND.hero} map={(x) => 20 + x * 2} />
        <Grade />
      </RGB>
      <HUD left="BRAND // MACRO" right="DETAIL // ONE" />
    </AbsoluteFill>
  );
};

const Wide: React.FC = () => (
  <AbsoluteFill>
    <Drift amt={7}>
      <Media src={BRAND.wide} />
    </Drift>
    <Grade />
    <PaperCutouts />
    <HUD left="WORLD TWO // WIDE" right="ARCHITECTURE // LINES" />
  </AbsoluteFill>
);

const Lock: React.FC = () => (
  <AbsoluteFill>
    <HitRGB peak={12} decay={6}>
      <Media src={BRAND.lock} />
      <Grade o={0.12} />
    </HitRGB>
    <Bracket />
    <HUD left="WORLD THREE // LOCK" right="SCAN // LOCKED" />
  </AbsoluteFill>
);

const CollageSlam: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Media src={BRAND.lock} />
      <Shake amt={f % 3 === 0 ? 14 : 0} decay={3} seed={`c${Math.floor(f / 3)}`}>
        <Collage prints={BRAND.worlds.slice(0, 4).map((w) => ({src: w.plate, title: w.name, sub: 'SKU 000000'}))} />
      </Shake>
      <HUD left="SIX WORLDS // ONE APP" right="COLLECTION // 2026" />
    </AbsoluteFill>
  );
};

const BrandRoll: React.FC<{i: number}> = ({i}) => {
  const w = BRAND.worlds[i];
  return (
    <Shake amt={18} decay={3} seed={`br${i}`}>
      <HitRGB peak={24} decay={3}>
        <Media src={w.plate} />
        <BrandStrip name={w.name} color={w.color} angle={i % 2 ? 7 : -8} seed={`strip${i}`} />
      </HitRGB>
    </Shake>
  );
};

/** Match-cut run: the same move continues across worlds, so each cut plays the next slice (offset + f). */
const MatchCut: React.FC<{i: number; offset: number}> = ({i, offset}) => {
  const w = BRAND.worlds[i];
  return (
    <AbsoluteFill>
      <HitRGB peak={16} decay={3}>
        <Media src={w.plate} map={(f) => 12 + (offset + f) * 2.6} />
        <Grade o={0.1} />
      </HitRGB>
      <LightLeak seed={`lk${i}`} />
      <WordSlam name={w.name} sub="SKU 000000" big={3} />
    </AbsoluteFill>
  );
};

const Stamps: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <RGB a={10}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 130, flexDirection: 'column'}}>
        {['#ff7a1a', '#ff3d8b', '#5ff0ff'].map((c) => (
          <NeonIcon key={c} src={BRAND.icon} color={c} w={420} />
        ))}
      </AbsoluteFill>
    </RGB>
    <CutFlash o={0.5} />
  </AbsoluteFill>
);

export const Hypercut: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <S f={[0, 4]}><CRTOn dur={4} /></S>
    <S f={[4, 15]}><RackFocus /></S>
    <S f={[15, 23]}><Punch /></S>
    <S f={[23, 25]}><Invert src={BRAND.hero} /></S>
    <S f={[25, 27]}><Flash o={[1, 0.8]} /></S>
    <S f={[27, 41]}><Wide /></S>
    <S f={[41, 47]}>
      <PaperTear dur={6} seed="tear" from={<><Media src={BRAND.wide} /><PaperCutouts doodles={false} /></>} to={<Media src={BRAND.lock} />} />
    </S>
    <S f={[47, 59]}><Lock /></S>
    <S f={[59, 71]}><CollageSlam /></S>
    <S f={[71, 77]}>
      <Media src={BRAND.worlds[0].plate} />
      <LiquidPeel dur={6}><CollageSlam /></LiquidPeel>
    </S>
    <Run at={77} runs={[4, 4, 4, 4, 4, 4]} render={(i) => <BrandRoll i={i} />} />
    <S f={[101, 103]}><NoSignal /></S>
    <Run at={103} runs={[6, 6, 5, 5, 5, 5]} render={(i, _len, off) => <MatchCut i={i} offset={off} />} />
    <S f={[135, 147]}>
      <Recursive dur={12} at={[0.5, 0.4]}>
        <Media src={BRAND.hero} />
      </Recursive>
    </S>
    <S f={[147, 151]}><Flash o={[1, 0.95, 0.9, 0.9]} /></S>
    <S f={[151, 163]}><Stamps /></S>
    <S f={[163, 173]}><Shake amt={14} decay={7} seed="logo"><LogoPaper src={BRAND.logo} /></Shake></S>
    <S f={[173, 180]}><LogoPaper src={BRAND.logo} settled /></S>
    <Grain />
  </AbsoluteFill>
);
