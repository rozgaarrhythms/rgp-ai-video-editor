// 075 One Insult: cut-out collage copy of Manvendra's reference (spec: .reanimate/glowy-skin/spec.md).
// Same script and timing, every picture replaced. Moves come from ../Collage/kit (lexicon IDs).
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, Easing } from 'remotion';
import {
  Anger, Bubble, CREAM, Cutout, Drift, FONT, Film, Highlighter, INK, MARKER, PEN_YELLOW, PaperLabel, Plate,
  Scribble, Underline, blurPulse, clamp, pop, ramp, s, shake, typed, useStep,
} from '../Collage/kit';
import { HAVE } from './have';

export const ONEINSULT_FRAMES = 812;
const A = (f: string) => staticFile(`oneinsult/${f}`);

/** A named hole for an asset that has not arrived yet. */
const Slot: React.FC<{ name: string; x: number; y: number; w: number; h: number }> = ({ name, x, y, w, h }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: '6px dashed #F0313D', background: 'rgba(240,49,61,.12)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 40, color: '#F0313D', textAlign: 'center' }}>
    {name}
  </div>
);
const has = (f: string) => HAVE.has(f);

// cut points (seconds in the reference)
const CUT = [0, 1.4, 4.87, 6.27, 10.33, 12.93, 16.13, 19.27, 21.8, 23.4, 27.07].map(s);
const at = (abs: number, start: number) => s(abs) - start;

// ---------------------------------------------------------------- 1 "One insult"
const S1: React.FC = () => {
  const f = useStep();
  const flyCar = ramp(f, 0, 6, 1, 0);
  const flyMan = ramp(f, 0, 4, 1, 0);
  const label = f >= 10 ? 'One Insult' : f >= 4 ? 'One' : '';
  return (
    <AbsoluteFill style={{ background: '#2a2118' }}>
      <Drift dur={42} from={1.02} to={1.1} y={[60, -140]}>
        {has('street.jpg') ? <Plate src={A('street.jpg')} filter="sepia(0.85) contrast(1.05) brightness(0.9)" /> : <Slot name="street.jpg (sepia)" x={0} y={0} w={1080} h={1920} />}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 52%, #6b5133 52%, #4a3622 100%)', opacity: 0.85 }} />
        <Cutout src={A('tractor.png')} x={520} y={830} w={560} filter="sepia(0.6) contrast(1.05)" seed="tr" />
        <Cutout src={A('ferr-bust.png')} x={300 - flyMan * 300} y={560 + flyMan * 260} w={380} rot={-6 - flyMan * 25} filter="grayscale(1) sepia(0.35) contrast(1.1)" seed="fm" />
        <Cutout src={A('f250.png')} x={-120 - flyCar * 500} y={1080 + flyCar * 80} w={760} rot={-flyCar * 30} filter="grayscale(0.85) sepia(0.3)" seed="fc" />
        <PaperLabel text={label} x={300} y={840} size={64} rot={-4} scale={pop(f, 4, 4)} />
        <Scribble x={260} y={800} w={480} h={180} at={8} dur={10} seed="s1" />
      </Drift>
      {/* TYP-03 foreground marquee: the insult itself, out of focus, in front of everything */}
      <div style={{ position: 'absolute', left: 40 - f * 22, top: 1500, fontFamily: FONT, fontWeight: 700, fontSize: 190, color: '#d8cbb4', filter: 'blur(5px)', opacity: 0.8, whiteSpace: 'nowrap' }}>
        Stick to tractors
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2 "created one of the greatest supercar brands in history"
const S2: React.FC = () => {
  const f = useStep();
  const st = CUT[1];
  const driveX = interpolate(f, [0, 8], [-1300, 40], { ...clamp, easing: Easing.out(Easing.cubic) });
  const wheelie = f < 8 ? 0 : interpolate(f, [8, 12, 16, 20], [0, -7, 1.5, 0], clamp);
  const open = ramp(f, 28, 34, 0, 1, Easing.inOut(Easing.cubic)); // CAM-02 letterbox expand
  const bottomText = f >= at(3.32, st) ? 'Brands' : f >= at(2.72, st) ? 'Greatest supercar' : f >= at(2.3, st) ? 'Greatest' : '';
  const hist = at(4.0, st);
  return (
    <AbsoluteFill style={{ background: CREAM }}>
      <Drift dur={104} from={1} to={1.07} origin="50% 45%">
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 1010, overflow: 'hidden' }}>
          <Plate src={A('sky.jpg')} pos="50% 30%" style={{ opacity: open }} />
        </div>
        {/* top white panel collapses into the road band */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 840 * (1 - open), background: CREAM }} />
        {/* road band */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 870, height: 140, background: '#2b2b2b', borderTop: '6px solid #4a4a4a', borderBottom: '8px solid #b98d2f' }}>
          <div style={{ position: 'absolute', left: -((f * 18) % 160), top: 64, width: 2400, height: 8, background: 'repeating-linear-gradient(90deg,#eee 0 80px,transparent 80px 160px)' }} />
        </div>
        <Cutout src={A('countach.png')} x={driveX} y={628} w={1000} rot={wheelie} origin="12% 88%" edge={0} seed="cc" />
        <PaperLabel text={f >= at(3.2, st) ? 'Lamborghini' : ''} x={600} y={640} size={34} rot={-6} scale={pop(f, at(3.2, st), 4)} />
        {f >= hist && (
          <div style={{ position: 'absolute', left: 130, top: 300, transform: `scale(${pop(f, hist, 4)})`, transformOrigin: '20% 50%',
            fontFamily: FONT, fontWeight: 700, fontSize: 210, color: INK }}>History</div>
        )}
        <Scribble x={90} y={290} w={830} h={270} at={hist + 2} dur={10} seed="s2" />
        <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 500,
          fontSize: bottomText === 'Brands' ? 140 : 96, color: INK, opacity: bottomText === 'Greatest' ? 0.55 : 1 }}>{bottomText}</div>
      </Drift>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 "Ferruccio Lamborghini"
const S3: React.FC = () => {
  const f = useStep();
  const name = 'Ferruccio Lamborghini';
  const t = typed(name, f, 4, 17);
  return (
    <AbsoluteFill>
      <Drift dur={42} from={1.02} to={1.12} origin="50% 18%">
        {has('ferr-portrait.jpg') ? <Plate src={A('ferr-portrait.jpg')} filter="grayscale(1) contrast(1.15)" /> : <Slot name="ferr-portrait.jpg (B&W)" x={0} y={0} w={1080} h={1920} />}
      </Drift>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, transparent 55%, rgba(0,0,0,.75) 75%)' }} />
      <div style={{ position: 'absolute', left: 90, top: 1300, fontFamily: FONT, fontWeight: 700, fontSize: 82, color: '#fff', textShadow: '0 3px 14px rgba(0,0,0,.9)' }}>{t}</div>
      <Underline x={80} y={1400} w={920} k={t.length / name.length} seed="u3" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 4+5 "owned a Ferrari, but he kept having problems with its clutch"
const GridPaper: React.FC = () => (
  <AbsoluteFill style={{ background: '#EEEDEA', backgroundImage: 'linear-gradient(#d5d8de 2px, transparent 2px), linear-gradient(90deg, #d5d8de 2px, transparent 2px)', backgroundSize: '56px 56px' }} />
);
const S45: React.FC = () => {
  const f = useStep();
  const st = CUT[3];
  const ownedAt = 2;
  const badgeAt = at(6.53, st);
  const handIn = at(7.2, st);
  const hk = ramp(f, handIn, handIn + 4, 1, 0, Easing.out(Easing.quad));
  const page = at(7.93, st);
  const pk = ramp(f, page, page + 8, 1, 0, Easing.out(Easing.cubic));
  const hit = at(8.8, st);
  const sh = shake(f, hit, 6, 18);
  const blur = blurPulse(f, hit + 3, 3, 12);
  const circle = at(9.07, st);
    return (
    <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}deg)`, filter: blur ? `blur(${blur}px)` : undefined }}>
      <GridPaper />
      <Drift dur={122} from={1} to={1.08} origin="50% 30%">
        <Cutout src={A('f250.png')} x={110} y={600} w={860} rot={-7} seed="f4" />
        <div style={{ position: 'absolute', left: 120, top: 980, fontFamily: FONT, fontWeight: 600, fontSize: 120, color: INK }}>{typed('Owned a', f, ownedAt, 14)}</div>
        {f >= badgeAt && (
          <div style={{ position: 'absolute', left: 300, top: 230, transform: `scale(${pop(f, badgeAt, 4)})`, transformOrigin: '50% 60%' }}>
            {has('ferrari-badge.png') ? <Img src={A('ferrari-badge.png')} style={{ width: 300, position: 'absolute', left: 90, top: -170 }} /> : null}
            <div style={{ position: 'relative', background: '#8E1418', color: '#fff', fontFamily: FONT, fontStyle: 'italic', fontWeight: 700, fontSize: 110,
              padding: '4px 40px', borderRadius: 16, transform: 'rotate(-3deg)', boxShadow: '0 8px 14px rgba(0,0,0,.35)' }}>Ferrari</div>
          </div>
        )}
        {/* CUT-03 replacement: open hand slaps in, swaps to a fist on the badge */}
        {f >= handIn && (
          <div style={{ position: 'absolute', left: 300 - hk * 700, top: -140 + hk * 1300 + ramp(f, page, page + 8, 0, 1400, Easing.in(Easing.cubic)), width: 420, transformOrigin: '50% 60%',
            transform: `rotate(${-12 + hk * 30}deg) scale(${f >= handIn + 4 && f < handIn + 8 ? '1.08, 0.9' : '1, 1'}) translate(${shake(f, handIn + 4, 4, 10).x}px, ${shake(f, handIn + 4, 4, 10).y}px)` }}>
            {/* suit sleeve, cuff at the wrist (the palm photo is cropped at the wrist) */}
            <div style={{ position: 'absolute', left: 70, top: 690, width: 290, height: 1500, background: '#121212', borderRadius: 26 }}>
              <div style={{ height: 64, background: '#f2f2f2', borderRadius: '26px 26px 0 0' }} />
            </div>
            <Img src={A('hand.png')} style={{ position: 'relative', width: 420 }} />
          </div>
        )}
      </Drift>
      {/* SPC-01 the notebook page slides up over everything */}
      {f >= page && (
        <div style={{ position: 'absolute', left: -40, top: 560 + pk * 1500, width: 1160, height: 1500, transform: `rotate(${-3 + pk * 7}deg)`,
          background: '#FAFAF7', backgroundImage: 'linear-gradient(90deg, transparent 150px, #e8a0a0 150px, #e8a0a0 154px, transparent 154px), repeating-linear-gradient(transparent 0 62px, #b9c9e6 62px 65px)',
          clipPath: 'polygon(0 2%, 8% 0, 17% 2%, 26% 0.5%, 37% 2.2%, 49% 0.4%, 61% 2%, 72% 0.3%, 84% 1.8%, 93% 0.2%, 100% 1.5%, 100% 100%, 0 100%)',
          boxShadow: '0 -10px 40px rgba(0,0,0,.25)' }}>
          <div style={{ position: 'absolute', left: 120, top: 150, width: 560, height: 520, border: '12px solid #D2161E', transform: 'rotate(-4deg)', background: '#ddd', overflow: 'hidden' }}>
            {has('clutch.jpg') ? <Img src={A('clutch.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.2)' }} /> : <Slot name="clutch.jpg" x={0} y={0} w={536} h={496} />}
          </div>
          <div style={{ position: 'absolute', left: 720, top: 170, width: 420, fontFamily: FONT, fontStyle: 'italic', fontWeight: 500, fontSize: 46, lineHeight: '64px', color: '#1d3fa8', transform: 'rotate(-3deg)' }}>
            250 GT 2+2<br />clutch slipping<br />again. And<br />again.
          </div>
          <Highlighter text={typed('Clutch', f, at(8.1, st), 12)} x={150} y={730} size={96} rot={-3} />
          <Scribble x={90} y={110} w={640} h={600} at={circle} dur={8} color="#151515" stroke={10} seed="s5" />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6 "So he went straight to Enzo Ferrari" (CUT-04/05/06)
const WALK_W = 560;
const WALK_H = Math.round(560 * 1322 / 691);
const S6: React.FC = () => {
  const f = useStep();
  const cyc = (f % 16) / 16; // ~16-frame stride, like the reference
  const sw = Math.sin(cyc * Math.PI * 2);
  const bob = Math.abs(Math.sin(cyc * Math.PI * 2)) * -16;
  const post = interpolate(f, [26, 62], [1300, -420], clamp);
  return (
    <AbsoluteFill style={{ background: '#2a2522' }}>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${-f * 3.2}px) scale(1.25)`, transformOrigin: '0 50%' }}>
        {has('street.jpg') ? <Plate src={A('street.jpg')} filter="saturate(0.8) brightness(0.85)" /> : <Slot name="street.jpg" x={0} y={0} w={1080} h={1920} />}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(#3a3a38, #222)' }} />
      {/* CUT-04 puppet rig: one cut-out clipped into torso + two legs, legs swing on the hip pivot.
          CUT-05 composite: Ferruccio's head on a stand-in suit body. */}
      <div style={{ position: 'absolute', left: 250, top: 640 + bob, width: WALK_W, height: WALK_H, transform: `rotate(${sw * 1.5}deg)`, transformOrigin: '50% 55%',
        filter: 'grayscale(1) contrast(1.1) drop-shadow(5px 0 0 #F5F0E8) drop-shadow(-5px 0 0 #F5F0E8) drop-shadow(0 5px 0 #F5F0E8) drop-shadow(0 -5px 0 #F5F0E8) drop-shadow(0 16px 18px rgba(0,0,0,.5))' }}>
        {[
          { clip: 'polygon(0 54%, 47% 52%, 47% 100%, 0 100%)', rot: -sw * 13 },
          { clip: 'polygon(47% 52%, 100% 52%, 100% 100%, 47% 100%)', rot: sw * 13 },
          { clip: 'polygon(0 0, 100% 0, 100% 58%, 0 58%)', rot: 0 },
        ].map((part, i) => (
          <Img key={i} src={A('walker.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', clipPath: part.clip,
            transform: `rotate(${part.rot}deg)`, transformOrigin: '50% 54%' }} />
        ))}
        <Img src={A('ferr-head.png')} style={{ position: 'absolute', left: 222, top: -40, width: 185, transform: `rotate(${sw * -2}deg)`, transformOrigin: '50% 90%' }} />
      </div>
      {/* multiplane: a foreground lamp post whips past faster than the wall */}
      <div style={{ position: 'absolute', left: post, top: 260, width: 46, height: 1700, background: 'linear-gradient(90deg,#0c0c0c,#3b3b3b,#0c0c0c)', filter: 'blur(3px)' }}>
        <div style={{ position: 'absolute', left: -50, top: -120, width: 146, height: 170, background: '#151515', borderRadius: '50% 50% 10px 10px' }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7 "Enzo's response? Stick to making tractors."
const S7: React.FC = () => {
  const f = useStep();
  const st = CUT[5];
  const punch = at(14.25, st);
  const z = ramp(f, punch, punch + 4, 1, 1.16, Easing.out(Easing.cubic));
  const bgBlur = blurPulse(f, punch + 1, 4, 16);
  const swing = Math.sin(f / 14) * 16;
  const say = at(14.53, st);
  const nod = [14.58, 14.8, 15.1].reduce((a, t) => a + (f >= at(t, st) && f < at(t, st) + 4 ? 2.5 : 0), 0);
  return (
    <AbsoluteFill style={{ background: '#151515' }}>
      <Drift dur={96} from={1.02} to={1.06}>
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: '52% 35%' }}>
          <AbsoluteFill style={{ filter: `blur(${bgBlur}px)` }}>
            {has('office.jpg') ? <Plate src={A('office.jpg')} filter="grayscale(0.7) brightness(0.55) contrast(1.2)" /> : <Slot name="office.jpg" x={0} y={0} w={1080} h={1920} />}
          </AbsoluteFill>
          <Cutout src={A('enzo1.png')} x={240} y={620} w={600} edge={0} rot={nod} origin="50% 80%" filter="grayscale(1) contrast(1.15)" />
          {/* CAM-03 the desk lamp's cone swings across him */}
          <div style={{ position: 'absolute', left: 300, top: 40, width: 600, height: 1500, transform: `rotate(${swing}deg)`, transformOrigin: '50% 0%',
            background: 'linear-gradient(180deg, rgba(255,236,190,.55), rgba(255,236,190,0) 85%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen' }} />
          <div style={{ position: 'absolute', left: 470, top: -40, width: 160, height: 120, background: '#0d0d0d', borderRadius: '50% 50% 8px 8px', transform: `rotate(${swing}deg)`, transformOrigin: '50% 0%' }} />
          <Bubble lines={['Stick to', 'making', 'tractors.']} x={70} y={430} w={330} scale={pop(f, say, 4)} />
          <Anger x={640} y={600} size={110} scale={f >= say ? pop(f, say + 1, 4) * (1 + 0.08 * Math.sin(f / 2)) : 0} />
        </AbsoluteFill>
        {/* out-of-focus foreground lamp */}
        <div style={{ position: 'absolute', left: -80, right: -80, top: 1560, height: 520, borderRadius: '40px 40px 0 0', background: 'linear-gradient(#2a211b, #0d0b09)', filter: 'blur(16px)' }} />
      </Drift>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 8 "So Lamborghini did exactly the opposite."
const S8: React.FC = () => {
  const f = useStep();
  const st = CUT[6];
  const flip = at(17.27, st);
  const ry = f < flip ? 0 : f < flip + 2 ? interpolate(f, [flip, flip + 2], [0, 90]) : interpolate(f, [flip + 2, flip + 6], [-90, 0], clamp);
  const second = f >= flip + 2;
  const cap = typed('Lamborghini did exactly the opposite.', f, 2, 14);
  return (
    <AbsoluteFill style={{ background: '#000', perspective: 1600 }}>
      <div style={{ position: 'absolute', left: 150, top: 420, width: 780, height: 1040, borderRadius: 70, overflow: 'hidden', transform: `rotateY(${ry}deg) scale(${1 + f * 0.0007})`, background: '#222' }}>
        {second ? (
          <Img src={A('miura-photo.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '45% 50%', filter: 'grayscale(1) contrast(1.15)' }} />
        ) : has('ferr-350gtv.jpg') ? (
          <Img src={A('ferr-350gtv.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '52% 50%', filter: 'grayscale(1) contrast(1.15)' }} />
        ) : (
          <Slot name="ferr-portrait-2.jpg" x={0} y={0} w={780} h={1040} />
        )}
      </div>
      <div style={{ position: 'absolute', left: 200, top: 1210, width: 680, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 66, lineHeight: 1.15, color: MARKER, textShadow: '0 2px 8px #000' }}>{cap}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9 "He built a car to beat Ferrari."
const S9: React.FC = () => {
  const f = useStep();
  const roll = ramp(f, 2, 12, 0, 1, Easing.out(Easing.cubic)); // CAM-01 shutter roll-up
  const a = typed('He built a car', f, 4, 15);
  const b = typed('to beat ', f, at(20.1, CUT[7]), 15);
  const c = typed('Ferrari.', f, at(20.6, CUT[7]), 15);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, #b9b9b6, #6f6f6c)' }}>
      <Drift dur={76} from={1} to={1.07}>
        <div style={{ position: 'absolute', left: 60, top: 560, width: 960, height: 1180, overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,.4)' }}>
          <Img src={A('ferr-v12.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '30% 50%', filter: 'grayscale(1) contrast(1.15)' }} />
        </div>
        <div style={{ position: 'absolute', left: 80, top: 330, fontFamily: FONT, fontWeight: 700, fontSize: 66, lineHeight: 1.2, color: INK }}>
          {a}<br />{b}<span style={{ color: '#E2B400' }}>{c}</span>
        </div>
      </Drift>
      <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-roll * 1950}px)` }}>
        <Plate src={A('garage.jpg')} pos="50% 60%" filter="grayscale(0.6) brightness(0.9)" />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 26, background: '#3a3a3a' }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10 "And that's how one insult" (TYP-02)
const S10: React.FC = () => {
  const f = useStep();
  const st = CUT[8];
  const W: [string, number, number][] = [["that's", at(21.87, st), 170], ['How', at(22.0, st), 360], ['one', at(22.2, st), 360], ['insult', at(22.4, st), 240]];
  const shown = W.filter(([, t]) => f >= t);
  const lift = shown.length * -110;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, #ecebe7 30%, #9d9c98 100%)', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ transform: `translateY(${lift + 220}px)`, textAlign: 'center', fontFamily: FONT, fontWeight: 800, color: '#262626', lineHeight: 0.92 }}>
        {shown.map(([w, t, size]) => (
          <div key={w} style={{ fontSize: size, filter: `blur(${interpolate(f - t, [0, 2, 4], [10, 3, 0], clamp)}px)`, opacity: interpolate(f - t, [0, 2], [0.5, 1], clamp) }}>{w}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11 "started one of the biggest rivalries in automotive history."
const S11: React.FC = () => {
  const f = useStep();
  const st = CUT[9];
  const boxAt = at(25.4, st);
  return (
    <AbsoluteFill style={{ background: '#0b0f12' }}>
      <Drift dur={110} from={1.02} to={1.1} origin="50% 40%">
        <Plate src={A('sky.jpg')} pos="60% 50%" filter="grayscale(0.85) brightness(0.55) contrast(1.6) sepia(0.15) hue-rotate(170deg)" />
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, bottom: 0, overflow: 'hidden' }}><Plate src={A('track.jpg')} pos="50% 85%" filter="grayscale(0.8) brightness(0.4) contrast(1.3)" /></div>
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,14,18,.2), rgba(10,14,18,.85))' }} />
        <Cutout src={A('countach.png')} x={300} y={1240} w={460} edge={0} />
        <Cutout src={A('f250.png')} x={330} y={1360} w={400} edge={0} style={{ transform: 'scaleX(-1)' }} />
        <Cutout src={A('enzo2.png')} x={60} y={640} w={470} edge={0} filter="grayscale(1) brightness(0.8) contrast(1.15)" />
        <Cutout src={A('ferr-bust.png')} x={540} y={600} w={470} edge={0} filter="grayscale(1) brightness(0.8) contrast(1.15)" />
      </Drift>
      {f >= boxAt && (
        <div style={{ position: 'absolute', left: 200, top: 1040, width: 680, height: 230, transform: `scale(${pop(f, boxAt, 4)})`, background: '#9E1414', border: '4px solid #f3e9e9',
          borderRadius: 14, fontFamily: FONT, fontWeight: 600, color: PEN_YELLOW, padding: '18px 36px', lineHeight: 1.05 }}>
          <div style={{ fontSize: 74 }}>{typed('Automotive', f, boxAt + 2, 16)}</div>
          <div style={{ fontSize: 104 }}>{typed('history', f, at(26.2, st), 16)}</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const SCENES = [S1, S2, S3, S45, S6, S7, S8, S9, S10, S11];
const SPANS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]];

export const OneInsult: React.FC<{ withAudio?: boolean }> = ({ withAudio = true }) => (
  <Film>
    {SCENES.map((Scene, i) => {
      const [a, b] = SPANS[i];
      return (
        <Sequence key={i} from={CUT[a]} durationInFrames={CUT[b] - CUT[a]}>
          <Scene />
        </Sequence>
      );
    })}
    {withAudio && <Audio src={A('ref-audio.m4a')} />}
  </Film>
);
