// 076 Runway Solaris: LOOK PREVIEW for the CEO gate (Manvendra's new direction, 24 Nov).
// Type 9's white card world (src/Walk/kit, rebuilt look) + 075's collage moves (sticker cut-outs, stepped pops,
// a drop with a bounce). Full screen, no band, no dark stage. Speaker = STAND-IN footage from 072 (same tee,
// same room) until 076's raw lands; the words are hand-timed for the preview only.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { C, Card, FONT, Label, Say, eOut, pop, ramp, step } from '../Walk/kit';
import type { Word } from '../Walk/kit';

export const SOLARIS_LOOK_FRAMES = 192;
const A = (p: string) => staticFile(`solaris/${p}`);

// preview word timings (seconds, global): the real ones come from 076's transcript
const W: Word[] = [
  { w: 'this', s: 1.5, e: 1.68 }, { w: 'app', s: 1.68, e: 1.86 }, { w: 'has', s: 1.86, e: 2.02 }, { w: 'no', s: 2.05, e: 2.3 }, { w: 'code', s: 2.3, e: 2.7 },
  { w: 'every', s: 3.75, e: 3.95 }, { w: 'screen', s: 3.95, e: 4.2 }, { w: 'decided', s: 4.25, e: 4.75 }, { w: 'in', s: 4.75, e: 4.85 }, { w: 'advance', s: 4.85, e: 5.2 },
  { w: 'nobody', s: 5.35, e: 5.65 }, { w: 'designed', s: 5.65, e: 6.05 }, { w: 'it', s: 6.05, e: 6.2 },
];

/** A cut-out card in the world: thick white die-cut edge, hard shadow, pops on 15 fps like a sticker. */
const Sticker: React.FC<{ x: number; y: number; w: number; h: number; at: number; tl: number; rot?: number; children: React.ReactNode }> = ({ x, y, w, h, at, tl, rot = 0, children }) => {
  const p = pop(tl, at, 0.3);
  return p <= 0 ? null : (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${p})`, borderRadius: 18,
      border: '8px solid #fff', boxShadow: '0 0 0 1.5px #E4E1DC, 0 18px 30px rgba(0,0,0,0.22)', overflow: 'hidden', background: '#fff',
    }}>{children}</div>
  );
};

/** A video window on the white ground: hairline frame, soft shadow, a source tag under it. */
const VideoWindow: React.FC<{ x: number; y: number; w: number; h?: number; src: string; tag: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, src, tag, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
    <div style={{ position: 'relative', width: w, height: h ?? (w * 9) / 16, borderRadius: 22, overflow: 'hidden', boxShadow: '0 0 0 1.5px #E4E1DC, 0 24px 50px rgba(0,0,0,0.16)', background: '#000' }}>
      <OffthreadVideo src={A(src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      {children}
    </div>
    <div style={{ marginTop: 16, fontFamily: FONT, fontSize: 26, fontWeight: 500, color: C.mid, letterSpacing: '-0.01em' }}>{tag}</div>
  </div>
);


/** Manvendra, 24 Nov: captions on speaker shots sit at chest level, not over the head. Centred in x 80 to 887 (the
 *  safe column below y 860), y 1180 to 1260, Type 9's caption style (Jakarta 500, 46 px, white, soft bloom). */
export const ChestCaption: React.FC<{ t: number; caps: { s: number; e: number; t: string }[] }> = ({ t, caps }) => {
  const c = caps.find((k) => t >= k.s && t < k.e);
  if (!c) return null;
  const a = ramp(t, c.s, 0.1);
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1180, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 8}px)` }}>
      <span style={{ fontFamily: FONT, fontWeight: 500, fontSize: 46, color: '#fff', letterSpacing: '-0.01em', textShadow: '0 0 24px rgba(0,0,0,0.55), 0 2px 10px rgba(0,0,0,0.5)' }}>{c.t}</span>
    </div>
  );
};

export const SolarisLook: React.FC = () => {
  useFonts();
  const t = useCurrentFrame() / 30;
  const CARD_FROM = 1.4;
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      {/* 1. speaker full frame (stand-in), Type 9 caption */}
      {t < CARD_FROM + 0.14 ? (
        <AbsoluteFill style={{ overflow: 'hidden' }}>
          <OffthreadVideo src={staticFile('rgpintro/speaker.mp4')} muted style={{ position: 'absolute', height: 1920, width: 3413, left: 540 - 1707, top: 0, transform: `scale(${1 + t * 0.03})`, transformOrigin: '540px 700px' }} />
          <ChestCaption t={t} caps={[{ s: 0.05, e: 0.7, t: 'This app' }, { s: 0.7, e: 1.45, t: 'has no code' }]} />
        </AbsoluteFill>
      ) : null}

      {/* 2. one white world, the camera drifts and whips between regions */}
      <Card t={t} from={CARD_FROM} to={6.4} cam={[{ at: 0, x: 0, y: 0 }, { at: 2.2, x: 1300, y: 0, d: 0.32 }, { at: 3.75, x: 2600, y: 0, d: 0.32 }]}>
        {(tl) => (
          <>
            {/* region A: the hook */}
            <Say t={t} words={W} x={80} y={300} lines={[{ i: [0, 2], size: 48 }, { i: [3, 4], size: 190, text: 'NO CODE' }]} />
            <VideoWindow x={80} y={600} w={807} h={760} src="train.mp4" tag="Runway, Introducing Solaris · 31 Aug 2026" o={eOut(ramp(tl, 0.15, 0.3))} />

            {/* region B: how software works today, as cut-out cards */}
            <Say t={t} words={W} x={1400} y={330} lines={[{ i: [5, 6], size: 48 }, { i: [7, 7], size: 170, tone: C.redText }, { i: [8, 9], size: 48 }]} />
            <Sticker x={1385} y={820} w={250} h={300} at={2.45} tl={tl} rot={-4}>
              <div style={{ position: 'absolute', inset: 0, background: '#1E1E1E' }}>
                <div style={{ position: 'absolute', left: 18, top: 16, fontFamily: FONT, fontWeight: 700, fontSize: 24, color: '#fff' }}>Figma</div>
                {[60, 110, 160].map((y, k) => <div key={k} style={{ position: 'absolute', left: 18, top: y, width: 200 - k * 40, height: 34, borderRadius: 6, background: ['#A259FF', '#1ABCFE', '#0ACF83'][k] }} />)}
              </div>
            </Sticker>
            <Sticker x={1660} y={800} w={250} h={300} at={2.7} tl={tl} rot={3}>
              <div style={{ position: 'absolute', inset: 0, background: '#0F1117', padding: 18, fontFamily: FONT, fontWeight: 600, fontSize: 20, lineHeight: 1.5, color: '#9CDCFE' }}>
                <div style={{ color: '#C586C0' }}>if</div><div>(tap) {'{'}</div><div style={{ paddingLeft: 18, color: '#DCDCAA' }}>goTo(cart)</div><div>{'}'}</div><div style={{ color: '#6A9955' }}>// every tap</div><div style={{ color: '#6A9955' }}>// written first</div>
              </div>
            </Sticker>
            <Sticker x={1940} y={810} w={210} h={330} at={2.95} tl={tl} rot={-2}>
              <div style={{ position: 'absolute', inset: 0, background: '#F4F4F2', padding: 16 }}>
                {[0, 1, 2].map((k) => <div key={k} style={{ height: 52, borderRadius: 10, background: k === 1 ? C.teal : '#DADAD6', marginTop: k ? 14 : 30 }} />)}
              </div>
            </Sticker>
            {[0, 1].map((k) => (
              <div key={k} style={{ position: 'absolute', left: 1640 + k * 282, top: 955, width: 30 * eOut(ramp(tl, 2.6 + k * 0.25, 0.15)), height: 6, background: C.ink, borderRadius: 3 }} />
            ))}
            <div style={{
              position: 'absolute', left: 1595, top: 1180, padding: '10px 22px', border: `6px solid ${C.redText}`, borderRadius: 10, color: C.redText,
              fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '0.02em', whiteSpace: 'nowrap', transform: `rotate(-8deg) scale(${pop(tl, 3.3, 0.25) ? 2 - pop(tl, 3.3, 0.25) : 0})`, opacity: tl >= 3.3 ? 1 : 0,
            }}>DECIDED IN ADVANCE</div>

            {/* region C: the room nobody designed; the sofa drops in */}
            <Say t={t} words={W} x={2680} y={300} lines={[{ i: [10, 10], size: 48 }, { i: [11, 11], size: 170 }, { i: [12, 12], size: 48, text: 'that screen' }]} />
            <VideoWindow x={2680} y={600} w={807} h={760} src="room.mp4" tag="Runway's demo · the app paints the room" o={eOut(ramp(tl, 3.9, 0.3))}>
              <Img src={A('sofa.png')} style={{
                position: 'absolute', left: 0.43 * 1351 - 272, width: 0.23 * 1351,
                top: 0.55 * 760 - (1 - Math.min(1, pop(tl, 4.15, 0.35))) * 700, transform: `rotate(${(1 - step(Math.min(1, ramp(tl, 4.15, 0.35)), 15)) * -12}deg)`,
                filter: 'drop-shadow(0 0 0 #fff) drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(0 12px 14px rgba(0,0,0,0.3))',
                opacity: tl > 4.1 ? 1 : 0,
              }} />
            </VideoWindow>
            <Label x={2680} y={1430} size={26} color={C.mid} o={ramp(tl, 4.6, 0.3)}>STAND-IN TIMING · PREVIEW ONLY</Label>
          </>
        )}
      </Card>
    </AbsoluteFill>
  );
};
