import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';

/**
 * 006 FRUIT FLY BRAIN, INTRO.
 *
 * A 32.8 second cold open in front of the Type 4 master. Two references, fused:
 *
 *   - the documentary evidence board (Pinterest ref 3): real stills treated as
 *     physical objects, taped to a dark board at slight angles, given depth by
 *     layering and a camera move rather than by animating each one;
 *   - the title-sequence aggression (ref 2, the Warrior main titles): huge
 *     condensed type that overflows the frame, hard diagonal slashes, black and
 *     red, and every cut landing on a drum hit.
 *
 * The board carries the subject, the titles carry the energy. Neither reference
 * alone would have worked: a pure evidence board is too slow to open a video,
 * and pure title cards would have wasted the fact that we already hold real
 * microscopy of the thing being described.
 *
 * THE CUTS ARE NOT CHOSEN BY EYE. The music was analysed for onsets: 136 BPM,
 * a 0.44s pulse, a drop at 7.0s of the original. Every hard cut below sits on
 * that grid, which is why the edit feels locked to the track rather than laid
 * beside it.
 */

const FPS = 30;
export const TOTAL_FRAMES = 985;          // 32.84s, the length of the built mix
const W = 1920;
const H = 1080;

const C = {
  stage: '#070707',
  red: BRAND.colors.signal,
  cream: BRAND.colors.cream,
  ink: '#FFFFFF',
  tape: '#D8C089',
};
const F = { sans: BRAND.fonts.sans, serif: BRAND.fonts.serif };
const A = (f: string) => staticFile(`type4/006/${f}`);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const at = (s: number) => Math.round(s * FPS);
const ramp = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { ...clamp });
/** Ease-out, for anything that should arrive and settle rather than drift in. */
const ease = (f: number, a: number, b: number) => {
  const t = ramp(f, a, b);
  return 1 - Math.pow(1 - t, 3);
};

/* ── shared furniture ──────────────────────────────────────────────── */

/** Paper grain plus a slow scanline drift. Sells "broadcast", cheaply. */
const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.16 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity, mixBlendMode: 'overlay' }}>
      <AbsoluteFill style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 1px, transparent 1px, transparent 3px)',
        transform: `translateY(${(f * 1.7) % 3}px)`,
      }} />
      <AbsoluteFill style={{
        backgroundImage:
          `radial-gradient(rgba(255,255,255,${0.05 + (f % 3) * 0.01}) 1px, transparent 1px)`,
        backgroundSize: '3px 3px',
      }} />
    </AbsoluteFill>
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill style={{
    pointerEvents: 'none',
    background: 'radial-gradient(72% 62% at 50% 46%, transparent 38%, rgba(0,0,0,0.78) 100%)',
  }} />
);

/**
 * A still treated as a physical print: white border, drop shadow, a strip of
 * masking tape holding it down, and a few degrees of rotation. This is the one
 * component the evidence-board look actually rests on.
 */
const Taped: React.FC<{
  src: string; x: number; y: number; w: number; rot: number;
  t: number; tapeSide?: 'tl' | 'tr'; caption?: string;
}> = ({ src, x, y, w, rot, t, tapeSide = 'tl', caption }) => {
  const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w,
      transform: `rotate(${rot}deg) translateY(${(1 - e) * 46}px) scale(${0.94 + e * 0.06})`,
      opacity: e,
      filter: 'drop-shadow(0 26px 44px rgba(0,0,0,0.72))',
    }}>
      <div style={{ background: '#EDE7DA', padding: '12px 12px 42px' }}>
        <Img src={src} style={{ width: '100%', display: 'block', filter: 'sepia(0.22) contrast(1.06)' }} />
        {caption ? (
          <div style={{
            marginTop: 10, font: `700 15px/1.2 ${F.sans}`, letterSpacing: '.16em',
            textTransform: 'uppercase', color: '#3A332A', textAlign: 'center',
          }}>{caption}</div>
        ) : null}
      </div>
      <div style={{
        position: 'absolute', width: 118, height: 34,
        background: C.tape, opacity: 0.88,
        left: tapeSide === 'tl' ? -26 : undefined,
        right: tapeSide === 'tr' ? -26 : undefined,
        top: -14,
        transform: `rotate(${tapeSide === 'tl' ? -24 : 22}deg)`,
        boxShadow: '0 4px 10px rgba(0,0,0,0.4)',
      }} />
    </div>
  );
};

/** A red slash that wipes across the frame. The ref-2 move, on a drum hit. */
const Slash: React.FC<{ t: number; y: number; h: number; color?: string; dir?: 1 | -1 }> = ({
  t, y, h, color = C.red, dir = 1,
}) => {
  const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 4);
  return (
    <div style={{
      position: 'absolute', top: y, left: dir === 1 ? 0 : undefined, right: dir === -1 ? 0 : undefined,
      width: `${e * 118}%`, height: h, background: color,
      transform: 'skewX(-14deg)', transformOrigin: dir === 1 ? 'left center' : 'right center',
      opacity: 0.92,
    }} />
  );
};

/** Big condensed type that is allowed to run off the edges. */
const Mono: React.FC<{
  children: React.ReactNode; size: number; t: number; color?: string;
  x?: number; y?: number; track?: number;
}> = ({ children, size, t, color = C.ink, x = 0, y = 0, track = -0.04 }) => {
  const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
      font: `900 ${size}px/0.88 ${F.sans}`, letterSpacing: `${track}em`,
      textTransform: 'uppercase', color,
      opacity: e, transform: `translateX(${(1 - e) * -40}px)`,
    }}>{children}</div>
  );
};

/* ── 1. the bulletin slate, 0.45 to 2.5 ────────────────────────────── */

const Bulletin: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(0.45);
  if (t < 0 || f > at(2.55)) return null;
  const flash = t < 3 ? 1 : 0;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: flash ? '#FFFFFF' : C.stage }} />
      <Slash t={ramp(t, 2, 12)} y={402} h={120} />
      <div style={{ position: 'absolute', left: 150, top: 416, opacity: ease(t, 6, 16) }}>
        <div style={{
          font: `900 74px/1 ${F.sans}`, letterSpacing: '.02em',
          color: C.ink, textTransform: 'uppercase',
        }}>We interrupt this broadcast</div>
      </div>
      <div style={{
        position: 'absolute', left: 152, top: 560, opacity: ease(t, 16, 30),
        font: `700 24px/1 ${F.sans}`, letterSpacing: '.42em', color: C.red,
        textTransform: 'uppercase',
      }}>Rozgaar Rhythms &middot; AI News</div>
      <Grain opacity={0.3} />
    </AbsoluteFill>
  );
};

/* ── 2. the date stamp, 2.55 to 5.5 ────────────────────────────────── */

const DateStamp: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(2.55);
  if (t < 0 || f > at(5.55)) return null;
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center',
        opacity: ease(t, 2, 14),
      }}>
        <div style={{
          font: `700 22px/1 ${F.sans}`, letterSpacing: '.5em', color: C.cream,
          textTransform: 'uppercase', opacity: 0.7,
        }}>Dispatch</div>
        <div style={{
          marginTop: 26,
          font: `900 168px/0.9 ${F.sans}`, letterSpacing: '-.04em', color: C.cream,
          transform: `scale(${0.96 + ease(t, 2, 20) * 0.04})`,
        }}>03 . 09 . 2026</div>
        <div style={{
          marginTop: 22, font: `italic 700 38px/1 ${F.serif}`, color: C.red,
          opacity: ease(t, 20, 38),
        }}>the day the wiring diagram was finished</div>
      </div>
      <Grain opacity={0.22} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 3. the evidence board, 5.55 to 11.95 ──────────────────────────── */

const BOARD: Array<[string, number, number, number, number, string, 'tl' | 'tr']> = [
  // file, x, y, width, rotation, caption, tape side
  ['d01-google-blog.png',         76, 128, 610, -3.2, 'the announcement', 'tl'],
  ['a05-electron-microscope.png', 742,  96, 400,  2.6, 'the instrument',  'tr'],
  ['a06-tissue-slice.png',       1210, 168, 470, -2.4, 'the slices',      'tl'],
  ['d05-cell-em-connectome.jpg',  148, 604, 470,  2.2, 'the connectome',  'tr'],
  ['a02-fly-side.png',            686, 636, 340, -3.6, 'the subject',     'tl'],
  ['d06-cell-sensory-motor.jpg', 1156, 628, 470,  1.8, 'the pathways',    'tr'],
];

const Board: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(5.55);
  if (t < 0 || f > at(11.95)) return null;
  // One slow push across the whole board is what gives flat prints depth.
  const push = ramp(t, 0, at(6.4));
  return (
    <AbsoluteFill style={{ background: '#0A0908' }}>
      <AbsoluteFill style={{
        background: 'radial-gradient(60% 50% at 46% 42%, #171513 0%, #060605 82%)',
      }} />
      <AbsoluteFill style={{
        transform: `scale(${1.04 + push * 0.10}) translate(${push * -26}px, ${push * -14}px)`,
      }}>
        {/* a strip of film crossing the board, the ref-3 diagonal. Drawn first,
            so the prints sit on top of it the way they would on a real board. */}
        <div style={{
          position: 'absolute', left: -120, top: 902, width: 2200, height: 122,
          background: 'repeating-linear-gradient(90deg, #1C1C1C 0 52px, #0E0E0E 52px 60px)',
          borderTop: '10px solid #151515', borderBottom: '10px solid #151515',
          transform: 'rotate(-4deg)', opacity: 0.9 * ramp(t, 40, 62),
        }} />
        {BOARD.map(([file, x, y, w, rot, cap, side], i) => (
          <Taped key={file} src={A(file)} x={x} y={y} w={w} rot={rot}
            tapeSide={side} caption={cap}
            t={ramp(t, 8 + i * 13, 8 + i * 13 + 14)} />
        ))}
      </AbsoluteFill>
      <Grain opacity={0.2} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 4 + 5. the two numbers, 11.95 to 19.7 ─────────────────────────── */

const BigNumber: React.FC<{
  f: number; from: number; to: number; still: string; big: string; unit: string; note: string;
  zoom?: number; shift?: [number, number];
}> = ({ f, from, to, still, big, unit, note, zoom = 1.06, shift = [0, 0] }) => {
  const t = f - at(from);
  if (t < 0 || f > at(to)) return null;
  const k = ramp(t, 0, at(to - from));
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <AbsoluteFill style={{
        opacity: 0.55,
        transform: `scale(${zoom + k * 0.10}) translate(${shift[0]}px, ${shift[1]}px)`,
      }}>
        <Img src={A(still)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'rgba(5,5,5,0.34)' }} />
      <AbsoluteFill style={{
        background: 'linear-gradient(100deg, rgba(4,4,4,0.92) 0%, rgba(4,4,4,0.72) 34%, transparent 62%)',
      }} />
      <Slash t={ramp(t, 1, 9)} y={300} h={16} color={C.red} />
      <Mono t={ramp(t, 3, 14)} size={252} x={92} y={336}>{big}</Mono>
      <div style={{
        position: 'absolute', left: 100, top: 626,
        font: `700 34px/1 ${F.sans}`, letterSpacing: '.36em', color: C.red,
        textTransform: 'uppercase', opacity: ease(t, 12, 26),
      }}>{unit}</div>
      <div style={{
        position: 'absolute', left: 100, top: 700,
        font: `italic 700 40px/1 ${F.serif}`, color: C.cream,
        opacity: ease(t, 20, 36),
      }}>{note}</div>
      <Grain opacity={0.24} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 6. the triptych, 19.7 to 23.3 ─────────────────────────────────── */

const TRIP = ['d05-cell-em-connectome.jpg', 'd06-cell-sensory-motor.jpg', 'd07-cell-sex-dimorphism.jpg'];
const TRIP_LABEL = ['every connection', 'every wire', 'mapped'];

const Triptych: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(19.7);
  if (t < 0 || f > at(23.3)) return null;
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      {TRIP.map((file, i) => {
        // One panel per 0.44s beat: 13 frames apart, exactly on the pulse.
        const t0 = i * 13;
        const e = ease(t, t0, t0 + 10);
        return (
          <div key={file} style={{
            position: 'absolute', left: 74 + i * 600, top: 214, width: 560, height: 560,
            overflow: 'hidden', opacity: e,
            transform: `translateY(${(1 - e) * 40}px)`,
            border: '10px solid #EDE7DA',
            filter: 'drop-shadow(0 22px 40px rgba(0,0,0,0.7))',
          }}>
            <Img src={A(file)} style={{
              width: '100%', height: '100%', objectFit: 'cover',
              filter: 'sepia(0.18) contrast(1.08)',
              transform: `scale(${1.02 + ramp(t, t0, t0 + 60) * 0.08})`,
            }} />
          </div>
        );
      })}
      {TRIP_LABEL.map((l, i) => (
        <div key={l} style={{
          position: 'absolute', left: 74 + i * 600, top: 800, width: 560, textAlign: 'center',
          font: `900 34px/1 ${F.sans}`, letterSpacing: '.14em', textTransform: 'uppercase',
          color: i === 2 ? C.red : C.cream, opacity: ease(t, i * 13 + 6, i * 13 + 16),
        }}>{l}</div>
      ))}
      <Grain opacity={0.2} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 7. the viral cuts, 23.3 to 27.3 ───────────────────────────────── */

const VIRAL = ['c01-doomfly.mp4', 'c02-minecraft-flywire.mp4', 'c03-beatsaber.mp4',
               'c07-fly-driving.mp4', 'c04-eon-embodied-fly.mp4'];
const VIRAL_TAG = ['DOOM', 'MINECRAFT', 'BEAT SABER', 'DRIVING', 'EMBODIED'];

const Viral: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(23.3);
  if (t < 0 || f > at(27.3)) return null;
  // 0.44s per clip, hard cut, no dissolve. This is the section the drum grid
  // was measured for.
  const per = 13;
  const i = Math.min(VIRAL.length - 1, Math.floor(t / per));
  const local = t - i * per;
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <AbsoluteFill style={{ transform: `scale(${1.02 + (local / per) * 0.05})` }}>
        <OffthreadVideo src={A(VIRAL[i])} muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'rgba(6,6,6,0.30)' }} />
      {local < 3 ? <AbsoluteFill style={{ background: C.red, opacity: 0.5 - local * 0.16 }} /> : null}
      <div style={{
        position: 'absolute', left: 92, bottom: 128,
        font: `900 96px/1 ${F.sans}`, letterSpacing: '-.03em',
        textTransform: 'uppercase', color: C.ink,
        opacity: ease(local, 1, 7),
      }}>{VIRAL_TAG[i]}</div>
      <div style={{
        position: 'absolute', left: 96, bottom: 92, width: 220, height: 7, background: C.red,
        transform: `scaleX(${ramp(local, 0, per)})`, transformOrigin: 'left center',
      }} />
      <Grain opacity={0.26} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 8. the claim, 27.3 to 30.3 ────────────────────────────────────── */

const Claim: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(27.3);
  if (t < 0 || f > at(30.3)) return null;
  const k = ramp(t, 0, at(3.0));
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <AbsoluteFill style={{
        opacity: 0.5,
        transform: `scale(${1.34 - k * 0.09}) translate(150px, 0px)`,
      }}>
        <Img src={A('a03-connectome-brain.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: 'rgba(5,5,5,0.40)' }} />
      <AbsoluteFill style={{
        background: 'linear-gradient(to bottom, transparent 22%, rgba(4,4,4,0.82) 44%, rgba(4,4,4,0.82) 74%, transparent 94%)',
      }} />
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 402, textAlign: 'center',
      }}>
        <div style={{
          font: `900 92px/1.06 ${F.sans}`, letterSpacing: '-.03em',
          textTransform: 'uppercase', color: C.ink, opacity: ease(t, 2, 16),
        }}>This is not science fiction</div>
        <div style={{
          marginTop: 22, font: `italic 700 64px/1 ${F.serif}`, color: C.red,
          opacity: ease(t, 26, 44),
        }}>this is this week</div>
      </div>
      <Grain opacity={0.24} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── 9. the lockup, 30.3 to end ────────────────────────────────────── */

const Lockup: React.FC<{ f: number }> = ({ f }) => {
  const t = f - at(30.3);
  if (t < 0) return null;
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <Slash t={ramp(t, 0, 10)} y={452} h={10} color={C.red} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 486, textAlign: 'center' }}>
        <div style={{
          font: `900 104px/1.02 ${F.sans}`, letterSpacing: '-.035em',
          textTransform: 'uppercase', color: C.ink, opacity: ease(t, 4, 18),
        }}>Scientists mapped a fly brain</div>
        <div style={{
          marginTop: 16, font: `900 104px/1.02 ${F.sans}`, letterSpacing: '-.035em',
          textTransform: 'uppercase', color: C.red, opacity: ease(t, 14, 30),
        }}>The internet gave it Doom</div>
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center',
        font: `700 22px/1 ${F.sans}`, letterSpacing: '.46em', color: C.cream,
        textTransform: 'uppercase', opacity: ease(t, 30, 46),
      }}>Rozgaar Rhythms</div>
      <Grain opacity={0.2} />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ── the film ──────────────────────────────────────────────────────── */

export const FlyIntro: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <Audio src={staticFile('type4/006/intro-mix.wav')} />
      <Bulletin f={f} />
      <DateStamp f={f} />
      <Board f={f} />
      <BigNumber f={f} from={11.95} to={15.95} still="a03-connectome-brain.png"
        big="166,700" unit="neurons" note="every one of them, located"
        zoom={1.10} shift={[120, 0]} />
      <BigNumber f={f} from={15.95} to={19.7} still="a03-connectome-brain.png"
        big="124M+" unit="synapses" note="every connection between them"
        zoom={1.9} shift={[-140, -30]} />
      <Triptych f={f} />
      <Viral f={f} />
      <Claim f={f} />
      <Lockup f={f} />
    </AbsoluteFill>
  );
};
