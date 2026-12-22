// Order Diaries #001, Part 1 (first customer: custom Spider-Man + Gwen shadow lamp). Manvendra's VO, real footage.
// Timeline data: od002/build_timeline.py -> src/data/od002.json
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT_FACES, LAYERS, T } from './brand';
import { Grain, LayerWipe, SafeGuides } from './kit';
import { Logo } from './BatShadowLamp';
import D from './data/od002.json';

type Shot = (typeof D.shots)[number];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const OD002 = { total: D.total };

// music: Manvendra picks the track (2026-12-13). Set to a file in public/od002/ once he sends it; null = no music.
const MUSIC: string | null = 'od002/music/gal-mitthi-mitthi.mp3';
const MUSIC_IN = 0.3; // seconds into the song where the bed starts
const voActive = (g: number) => D.voSpans.some(([a, b]) => g >= a && g < b);
const DUCK = 0.4;
// the song steps back while a meme sound carries the moment
const MEME_SPANS: [number, number][] = [
  ...D.fx.filter((x) => x.arg === 'paytm' || x.arg === 'oh-no').map((x) => [x.at, x.at + 90] as [number, number]),
  ...D.fx.filter((x) => x.kind === 'dexter').map((x) => [x.at, D.voEnd] as [number, number]),
];
const memeOn = (g: number) => MEME_SPANS.some(([a, b]) => g >= a - 3 && g < b);

/** Customer order card (motion graphic; no real customer data shown). */
const OrderCard: React.FC<{ state: 'new' | 'paid' | 'wait' }> = ({ state }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inP = spring({ frame: f, fps, config: { damping: 15, stiffness: 170, mass: 0.7 } });
  const pill = spring({ frame: f - (state === 'new' ? 16 : 4), fps, config: { damping: 10, stiffness: 220, mass: 0.6 } });
  const coin = spring({ frame: f - 6, fps, config: { damping: 9, stiffness: 160, mass: 0.7 } });
  const dots = '.'.repeat(1 + (Math.floor(f / 8) % 3));
  const status = {
    new: { text: 'Order received', bg: C.indigo },
    paid: { text: 'Paid in advance ✓', bg: '#1FA463' },
    wait: { text: `Customer waiting${dots}`, bg: '#E0892B' },
  }[state];
  const row = (label: string, value: string, i: number) => {
    const p = spring({ frame: f - 6 - i * 4, fps, config: { damping: 200, stiffness: 150 } });
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px 0', borderTop: '1px solid rgba(199,206,255,0.14)', opacity: p, transform: `translateY(${(1 - p) * 16}px)` }}>
        <div style={{ ...T.body, fontSize: 30, color: C.lavender }}>{label}</div>
        <div style={{ ...T.title, fontSize: 30, color: C.white }}>{value}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 44%, rgba(84,104,255,0.42) 0%, rgba(52,67,201,0.18) 40%, rgba(11,13,23,0) 75%)' }} />
      <AbsoluteFill style={{ backgroundImage: 'repeating-linear-gradient(0deg, rgba(199,206,255,0.06) 0px, rgba(199,206,255,0.06) 2px, transparent 2px, transparent 14px)' }} />
      {state === 'new' && (
        <div style={{ position: 'absolute', top: 330, width: 1080, display: 'flex', justifyContent: 'center', opacity: inP, transform: `translateY(${(1 - inP) * -60}px)` }}>
          <div style={{ ...T.kicker, fontSize: 26, color: C.white, background: 'rgba(84,104,255,0.25)', border: `2px solid ${C.periwinkle}`, padding: '14px 28px', borderRadius: 999 }}>🔔 New order · Order #001</div>
        </div>
      )}
      <div
        style={{
          position: 'absolute', left: 110, top: 470, width: 860, padding: '40px 46px 30px', borderRadius: 40,
          background: 'linear-gradient(180deg, rgba(35,44,128,0.85), rgba(18,21,40,0.95))', border: '2px solid rgba(199,206,255,0.25)',
          boxShadow: '0 40px 90px rgba(0,0,0,0.55)', transform: `translateY(${(1 - inP) * 140}px) scale(${0.9 + inP * 0.1})`, opacity: Math.min(1, inP * 1.6),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginBottom: 22 }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: C.navy, border: `3px solid ${C.periwinkle}`, fontSize: 78, lineHeight: '120px', textAlign: 'center' }}>😊</div>
          <div>
            <div style={{ ...T.title, fontSize: 46, color: C.white }}>Pehla customer</div>
            <div style={{ ...T.body, fontSize: 28, color: C.lavender }}>Order #001 · via DM</div>
          </div>
        </div>
        {row('Lamp', 'Custom Spider-Man', 0)}
        {row('Design', 'Gwen, web se latki', 1)}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 22 }}>
          <div style={{ ...T.title, fontSize: 36, color: C.white, background: status.bg, padding: '16px 34px', borderRadius: 999, transform: `scale(${pill})`, boxShadow: '0 12px 36px rgba(0,0,0,0.4)' }}>{status.text}</div>
        </div>
      </div>
      {state === 'paid' && (
        <div style={{ position: 'absolute', left: 820, top: 400, width: 170, height: 170, borderRadius: 85, background: 'radial-gradient(circle at 35% 30%, #FFE58A, #E0A82B)', border: '6px solid #FFF2C2', ...T.display, fontSize: 92, lineHeight: '158px', textAlign: 'center', color: '#7A4B00', transform: `scale(${coin}) rotate(${(1 - coin) * -90}deg)`, boxShadow: '0 20px 50px rgba(0,0,0,0.45)' }}>₹</div>
      )}
      {state === 'wait' && (
        <div style={{ position: 'absolute', left: 840, top: 405, fontSize: 120, transform: `rotate(${Math.sin(f / 5) * 12}deg) scale(${coin})` }}>⏳</div>
      )}
    </AbsoluteFill>
  );
};

const shakeAt = D.fx.filter((x) => x.kind === 'shake').map((x) => x.at);

const Footage: React.FC<{ s: Shot }> = ({ s }) => {
  const f = useCurrentFrame();
  let z = 1.04;
  if (s.motion === 'in') z = interpolate(f, [0, s.dur], [1.03, 1.11], clamp);
  if (s.motion === 'out') z = interpolate(f, [0, s.dur], [1.13, 1.03], clamp);
  if (s.motion === 'punch') z = 1.18 + interpolate(f, [0, s.dur], [0, 0.06], clamp) - interpolate(f, [0, 4], [0.14, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const whip = s.enter === 'whip' ? interpolate(f, [0, 7], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const origin = `${s.fx * 100}% ${s.fy * 100}%`;
  const style: React.CSSProperties = {
    position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover',
  };
  return (
    <AbsoluteFill style={{ transform: `translateX(${whip * 260}px) scale(${z + whip * 0.08})`, transformOrigin: origin, filter: whip > 0.02 ? `blur(${whip * 18}px)` : undefined }}>
      {s.clip.startsWith('gfx-') ? (
        <OrderCard state={s.clip.slice(4) as 'new' | 'paid' | 'wait'} />
      ) : (
        <OffthreadVideo src={staticFile(`od002/IMG_${s.clip}.mp4`)} startFrom={s.clipIn} playbackRate={s.rate} muted style={style} />
      )}
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => (
  <AbsoluteFill
    style={{
      background: 'linear-gradient(180deg, rgba(11,13,23,0.55) 0%, rgba(11,13,23,0) 22%, rgba(11,13,23,0) 52%, rgba(11,13,23,0.62) 100%)',
    }}
  />
);

const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = D.captions.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  const p = spring({ frame: f - c.from, fps, config: { damping: 18, stiffness: 260, mass: 0.5 } });
  return (
    <div style={{ position: 'absolute', top: 1150, left: 80, width: 920, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 18px', transform: `translateY(${(1 - p) * 26}px) scale(${0.92 + p * 0.08})`, opacity: Math.min(1, p * 2) }}>
      {c.words.map((w, i) => {
        // karaoke: the indigo chip sits on the word being spoken and moves with the voice
        const on = f >= w.at && (i === c.words.length - 1 || f < c.words[i + 1].at);
        const pop = on ? spring({ frame: f - w.at, fps, config: { damping: 12, stiffness: 320, mass: 0.4 } }) : 0;
        return (
          <span
            key={i}
            style={{
              ...T.display, fontStretch: '112%', fontSize: 70, lineHeight: 1.12, color: C.white,
              padding: '0 14px 4px', margin: '0 -6px', borderRadius: 14,
              background: on ? C.indigo : 'transparent',
              transform: `scale(${1 + pop * 0.08 - (on ? (1 - pop) * 0.08 : 0)})`,
              textShadow: on ? 'none' : '0 4px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.9)',
              boxShadow: on ? '0 10px 30px rgba(84,104,255,0.5)' : 'none',
              opacity: f >= w.at ? 1 : 0.6,
            }}
          >
            {w.t}
          </span>
        );
      })}
    </div>
  );
};

/** series bug, top-left, the whole film */
const SeriesBug: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [4, 14, D.voEnd - 10, D.voEnd], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 262, left: 80, display: 'flex', alignItems: 'center', gap: 14, opacity: o }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {LAYERS.slice(0, 4).map((c) => <div key={c} style={{ height: 3, width: 40, background: c }} />)}
      </div>
      <div style={{ ...T.kicker, fontSize: 24, color: C.white, textShadow: '0 2px 10px rgba(0,0,0,0.7)' }}>Order Diaries #001 · Part 1</div>
    </div>
  );
};

const Chip: React.FC<{ text: string; y?: number; tone?: 'ok' | 'bad' }> = ({ text, y = 520, tone = 'ok' }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 11, stiffness: 220, mass: 0.6 } });
  return (
    <div style={{ position: 'absolute', top: y, width: 1080, display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          ...T.title, fontSize: 40, color: C.white, padding: '18px 38px', borderRadius: 999,
          background: tone === 'ok' ? C.indigo : '#D63A4A', transform: `scale(${1.6 - p * 0.6}) rotate(${(1 - p) * -8}deg)`, opacity: Math.min(1, p * 2),
          boxShadow: '0 14px 44px rgba(0,0,0,0.45)', border: `3px solid ${C.lavender}`,
        }}
      >
        {tone === 'ok' ? '✓ ' : '✕ '}
        {text}
      </div>
    </div>
  );
};

const Tries: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const marks = [0, 0, 21]; // print 1 and 2 land together on "phir wahi", print 3 on "teesri baar"
  return (
    <div style={{ position: 'absolute', top: 470, width: 1080, display: 'flex', justifyContent: 'center', gap: 18 }}>
      {marks.map((m, i) => {
        const p = spring({ frame: f - m - i * 3, fps, config: { damping: 12, stiffness: 240, mass: 0.6 } });
        return (
          <div key={i} style={{ ...T.title, fontSize: 32, color: C.white, background: 'rgba(214,58,74,0.92)', padding: '14px 24px', borderRadius: 16, transform: `scale(${p})`, opacity: Math.min(1, p * 2), border: `2px solid rgba(255,255,255,0.5)` }}>
            Print {i + 1} ✕
          </div>
        );
      })}
    </div>
  );
};

const NameTag: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o = interpolate(f, [60, 72], [1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 1000, left: 80, opacity: o }}>
      <div style={{ height: 4, width: 300 * w, background: C.indigo, marginBottom: 10 }} />
      <div style={{ ...T.title, fontSize: 44, color: C.white, textShadow: '0 3px 14px rgba(0,0,0,0.8)', clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}>{text}</div>
      <div style={{ ...T.body, fontSize: 26, color: C.lavender, textShadow: '0 2px 10px rgba(0,0,0,0.8)', clipPath: `inset(0 ${(1 - w) * 100}% 0 0)` }}>Lumos3D · maker</div>
    </div>
  );
};

const LogoMoment: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 5, 40, 48], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 30% at 50% 40%, rgba(11,13,23,0.92) 0%, rgba(11,13,23,0.55) 60%, rgba(11,13,23,0.35) 100%)' }} />
      <div style={{ position: 'absolute', top: 640, width: 1080, display: 'flex', justifyContent: 'center' }}>
        <Logo width={700} at={2} />
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cta = spring({ frame: f - 22, fps, config: { damping: 12, stiffness: 160 } });
  const len = D.total - D.voEnd;
  const fade = interpolate(f, [len - 24, len - 1], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: C.ink, opacity: fade }}>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 40% at 50% 46%, rgba(84,104,255,0.38) 0%, rgba(52,67,201,0.14) 45%, rgba(11,13,23,0) 75%)' }} />
      <div style={{ position: 'absolute', top: 730, width: 1080, display: 'flex', justifyContent: 'center' }}>
        <Logo width={720} at={4} />
      </div>
      <div style={{ position: 'absolute', top: 980, width: 1080, display: 'flex', justifyContent: 'center' }}>
        <div style={{ ...T.title, fontSize: 40, color: C.white, background: C.indigo, padding: '24px 60px', borderRadius: 999, transform: `scale(${0.6 + cta * 0.4})`, opacity: Math.min(1, cta * 1.5), boxShadow: '0 14px 44px rgba(84,104,255,0.5)' }}>
          Follow
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const OrderDiaries002: React.FC<{ guides?: boolean }> = ({ guides = false }) => {
  const f = useCurrentFrame();
  const shake = shakeAt.reduce((a, at) => {
    const k = f - at;
    if (k < 0 || k > 9) return a;
    const amp = (1 - k / 9) * 16;
    return [a[0] + Math.sin(k * 2.7) * amp, a[1] + Math.cos(k * 3.3) * amp];
  }, [0, 0]);
  const flash = shakeAt.reduce((a, at) => a + interpolate(f - at, [0, 1, 6], [0, 0.35, 0], clamp), 0);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <style>{FONT_FACES}</style>
      <AbsoluteFill style={{ transform: `translate(${shake[0]}px, ${shake[1]}px)` }}>
        {D.shots.map((s, i) => (
          <Sequence key={i} from={s.from} durationInFrames={s.dur}>
            <Footage s={s} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
      <Grade />
      <SeriesBug />
      {D.fx.filter((x) => x.kind === 'logo').map((x, i) => <Sequence key={`l${i}`} from={x.at} durationInFrames={48}><LogoMoment /></Sequence>)}
      {D.fx.filter((x) => x.kind === 'chip').map((x, i) => <Sequence key={`c${i}`} from={x.at} durationInFrames={70}><Chip text={x.arg as string} /></Sequence>)}
      {D.fx.filter((x) => x.kind === 'tries').map((x, i) => <Sequence key={`t${i}`} from={x.at} durationInFrames={70}><Tries /></Sequence>)}
      {D.fx.filter((x) => x.kind === 'name').map((x, i) => <Sequence key={`n${i}`} from={x.at} durationInFrames={74}><NameTag text={x.arg as string} /></Sequence>)}
      <Captions />
      <Sequence from={D.voEnd}><EndCard /></Sequence>
      <LayerWipe at={D.voEnd} />
      {D.vo.map((v) => (
        <Sequence key={`vo${v.i}`} from={v.from} durationInFrames={v.dur}>
          <Audio src={staticFile(`od002/vo/${v.i}.wav`)} startFrom={v.startFrom} volume={1.15} />
        </Sequence>
      ))}
      {MUSIC && (
        <Audio
          src={staticFile(MUSIC)}
          startFrom={Math.round(MUSIC_IN * 30)}
          // bed sits well under the VO (~-20 dB), lifts a little in gaps, hands over to the HP theme at the CTA
          volume={(fr) => interpolate(fr, [0, 8, D.voEnd - 8, D.voEnd + 6], [0, 1, 1, 0], clamp) * (voActive(fr) ? 0.065 : 0.15) * (memeOn(fr) ? 0.15 : 1)}
        />
      )}
      {D.fx.filter((x) => x.kind === 'sfx').map((x, i) => (
        <Sequence key={`s${i}`} from={Math.max(0, x.at)}>
          <Audio src={staticFile(`od002/sfx/${x.arg}.mp3`)} volume={(fr) => (x.vol ?? 0.6) * 0.55 * (voActive(x.at + fr) ? DUCK : 1)} />
        </Sequence>
      ))}
      {D.fx.filter((x) => x.kind === 'dexter').map((x, i) => (
        <Sequence key={`d${i}`} from={x.at} durationInFrames={D.voEnd - x.at + 20}>
          <Audio src={staticFile('od002/sfx/dexter-meme.mp3')} volume={(fr) => interpolate(fr, [0, 8, D.voEnd - x.at - 4, D.voEnd - x.at + 18], [0, 1, 1, 0], clamp) * (voActive(x.at + fr) ? 0.22 : 0.5)} />
        </Sequence>
      ))}
      <Sequence from={D.voEnd - 2}><Audio src={staticFile('od002/sfx/shutter.mp3')} volume={0.4} /></Sequence>
      {/* CTA: Harry Potter theme (Manvendra) under the logo + Follow, fading out with the picture */}
      <Sequence from={D.voEnd}>
        <Audio src={staticFile('od002/sfx/harry-potter.mp3')} volume={(fr) => interpolate(fr, [0, 4, D.total - D.voEnd - 26, D.total - D.voEnd - 1], [0, 0.24, 0.24, 0], clamp)} />
      </Sequence>
      <Grain />
      {guides && <SafeGuides />}
    </AbsoluteFill>
  );
};
