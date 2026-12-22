/**
 * 004 GPT 6 ASTRA, V2. Type 1.2 ground with three content layers.
 *
 * LAYOUT, changed from V1 on Manvendra's note. V1 keyed him out and floated the
 * cutout on beige. He wants his own room kept, so the recording's picture
 * region is used whole, as a block filling the bottom of the frame, and the
 * beige is only what sits above it. That is also how the reference reel is cut.
 *
 *   y 200   kicker
 *   y 248   content band, 1 of 3 layers, ends 880
 *   y 880   the gap. THE CAPTION LIVES HERE, never over his face.
 *   y 1046  the plate. His recording, uncut, full width to the bottom edge.
 *
 * When a beat has no content the plate grows to fill the frame instead of
 * leaving the top empty, which is what made V1 feel so sparse.
 *
 * Nothing in the content band is allowed to be still. Every card drifts, every
 * number counts, every rule sweeps. V1's cards animated in and then froze.
 */
import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence,
  interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { C, EASE, FONT, themeVars } from '../DesignSkills/theme';
import { BEATS, Beat, HERO_WINDOWS, TOTAL_SECONDS } from './beats';
import { CAPTIONS } from './captions';
import { CUES } from './sfx';

export const FPS = 30;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const BAND = { top: 248, bottom: 880, left: 70, right: 1010 };
const BAND_W = BAND.right - BAND.left;
const BAND_H = BAND.bottom - BAND.top;
/** The plate, in its two states. Interpolated by `hero`. */
const PLATE = { rest: { top: 1046, h: 874 }, full: { top: 0, h: 1920 } };
/**
 * The Lifebuoy ad he cut in sits at plate y=167..656, letterboxed inside his
 * vertical frame. Filling 1920 with it would scale 3.9x and crop it to pieces,
 * so it plays at natural size as a clip on the page, centred.
 */
const MEME = { adTop: 167, adH: 489 };
const CAP = { rest: 916, full: 1640 };

const sec = () => useCurrentFrame() / FPS;
const ramp = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
/** A slow figure-of-eight, so nothing on the board is ever perfectly still. */
const drift = (s: number, amp = 5, period = 7) => Math.sin((s / period) * Math.PI * 2) * amp;

const heroAmount = (s: number): number => {
  for (const [a, b] of HERO_WINDOWS) {
    if (s >= a - 0.45 && s <= b + 0.45) {
      return Math.min(ramp(s, a - 0.45, a + 0.25), 1 - ramp(s, b - 0.25, b + 0.45));
    }
  }
  return 0;
};

/* ── the plate ────────────────────────────────────────────────────────── */

const memeWindow = BEATS.find((b) => b.mode === 'meme')!;

const Plate: React.FC = () => {
  const s = sec();

  // The ad is a hard cut in and a hard cut out, so it gets its own frame
  // rather than being interpolated out of the speaker's.
  if (s >= memeWindow.start && s < memeWindow.end) {
    const t = ramp(s - memeWindow.start, 0, 0.18);
    return (
      <div
        style={{
          position: 'absolute', left: 0, top: (1920 - MEME.adH) / 2,
          width: 1080, height: MEME.adH, overflow: 'hidden',
          opacity: t, transform: `scale(${0.97 + t * 0.03})`,
          boxShadow: '0 30px 80px rgba(74,60,38,0.28)',
        }}
      >
        <OffthreadVideo
          src={staticFile('speaker/004-plate.mp4')}
          muted
          style={{ position: 'absolute', top: -MEME.adTop, width: 1080, height: 1190 }}
        />
      </div>
    );
  }

  const hero = heroAmount(s);
  const top = PLATE.rest.top + (PLATE.full.top - PLATE.rest.top) * hero;
  const h = PLATE.rest.h + (PLATE.full.h - PLATE.rest.h) * hero;
  return (
    <div
      style={{
        position: 'absolute', left: 0, top, width: 1080, height: h,
        overflow: 'hidden',
        borderTopLeftRadius: 26 * (1 - hero),
        borderTopRightRadius: 26 * (1 - hero),
        boxShadow: hero > 0.98 ? 'none' : '0 -26px 70px rgba(74,60,38,0.20)',
      }}
    >
      <OffthreadVideo
        src={staticFile('speaker/004-plate.mp4')}
        muted
        style={{
          width: '100%', height: '100%',
          objectFit: 'cover',
          // biased up, or a 1190 to 874 cover crop takes the top of his head off
          // At rest a 1190 to 874 cover crop is vertical, so bias up or it takes
          // the top of his head off. Full frame the crop is horizontal instead,
          // and he sits slightly left of centre in the plate.
          objectPosition: `${50 - hero * 3}% ${12 + hero * 38}%`,
        }}
      />
    </div>
  );
};

/* ── captions, in the gap ─────────────────────────────────────────────── */

const Caption: React.FC = () => {
  const s = sec();
  const cap = CAPTIONS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const hero = heroAmount(s);
  const inMeme = s >= memeWindow.start && s < memeWindow.end;
  // clear of the ad, which occupies 715..1204 while it plays
  const y = inMeme ? 1268 : CAP.rest + (CAP.full - CAP.rest) * hero;
  const t = ramp(s - cap.start, 0, 0.12);
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center' }}>
      <span
        style={{
          font: `900 60px ${FONT.black}`, color: C.ink, letterSpacing: '-0.025em',
          lineHeight: 1.1, display: 'inline-block',
          transform: `translateY(${(1 - t) * 10}px) scale(${0.965 + t * 0.035})`,
          textShadow: hero > 0.5 || inMeme ? C.capShadow : 'none',
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

/* ── furniture ────────────────────────────────────────────────────────── */

const Kicker: React.FC<{ children: React.ReactNode; t: number }> = ({ children, t }) => {
  const s = sec();
  return (
    <div
      style={{
        position: 'absolute', left: BAND.left, top: 196, opacity: t,
        transform: `translateX(${(1 - t) * -20}px)`,
        font: `700 27px ${FONT.black}`, letterSpacing: '0.16em',
        textTransform: 'uppercase', color: C.red, display: 'flex', alignItems: 'center', gap: 14,
      }}
    >
      <span style={{ width: 9, height: 9, borderRadius: 9, background: C.red, opacity: 0.5 + 0.5 * Math.sin(s * 4) }} />
      {children}
    </div>
  );
};

const Card: React.FC<{ t: number; children: React.ReactNode; pad?: number; fill?: boolean }> = ({ t, children, pad = 0, fill }) => {
  const s = sec();
  return (
    <div
      style={{
        position: 'absolute', left: BAND.left, top: BAND.top, width: BAND_W,
        height: fill ? BAND_H : undefined,
        opacity: t,
        transform: `translateY(${(1 - t) * 26 + drift(s, 4)}px)`,
        background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
        boxShadow: C.shadowLg, overflow: 'hidden', padding: pad,
      }}
    >
      {children}
    </div>
  );
};

/** A number that counts up to its value, then keeps breathing. */
const Counter: React.FC<{ to: number; dp: number; t: number; dim?: boolean; size?: number }> = ({ to, dp, t, dim, size = 176 }) => {
  const s = sec();
  const v = to * (t < 1 ? t : 1);
  return (
    <span
      style={{
        font: `900 ${size}px ${FONT.black}`, letterSpacing: '-0.05em', lineHeight: 0.86,
        color: dim ? C.muted : C.red, display: 'inline-block',
        transform: `scale(${1 + 0.006 * Math.sin(s * 2.2)})`,
      }}
    >
      {v.toFixed(dp)}
    </span>
  );
};

const Stat: React.FC<{ to: number; dp: number; label: string; t: number; dim?: boolean; x: number }> = ({ to, dp, label, t, dim, x }) => (
  <div style={{ position: 'absolute', left: x, top: 430, opacity: Math.min(1, t * 2) }}>
    <Counter to={to} dp={dp} t={t} dim={dim} />
    <div style={{ font: `700 24px ${FONT.black}`, letterSpacing: '0.13em', textTransform: 'uppercase', color: C.muted, marginTop: 18 }}>
      {label}
    </div>
  </div>
);

/* ── hook: assets at speed ────────────────────────────────────────────── */

const HOOK_ASSETS = ['ref-news.png', 'ref-hook.png', 'ref-compare.png', 'ref-access.png'];

const Hook: React.FC<{ local: number }> = ({ local }) => {
  const i = Math.floor(local / 0.62) % HOOK_ASSETS.length;
  const f = (local / 0.62) % 1;
  const pop = ramp(f, 0, 0.16);
  const tilt = (i % 2 === 0 ? 1 : -1) * 1.6;
  const flash = f < 0.09 ? (0.09 - f) / 0.09 : 0;
  return (
    <>
      <Kicker t={1}>Every account, the same number</Kicker>
      <div
        style={{
          position: 'absolute', left: BAND.left, top: BAND.top, width: BAND_W, height: BAND_H,
          borderRadius: 20, overflow: 'hidden', background: C.ink,
          border: `1px solid ${C.border}`, boxShadow: C.shadowLg,
          transform: `rotate(${tilt * (1 - pop)}deg) scale(${0.94 + pop * 0.06})`,
        }}
      >
        <Img
          src={staticFile(`gpt6/${HOOK_ASSETS[i]}`)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%', display: 'block' }}
        />
        {/* a scrim, or red type on a white screenshot is unreadable */}
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(22,20,15,0.42)' }} />
        <div style={{ position: 'absolute', inset: 0, background: C.ink, opacity: flash * 0.55 }} />
        {/* the number hammers on every switch */}
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: 178, textAlign: 'center',
            font: `900 250px ${FONT.black}`, color: '#FFFFFF', letterSpacing: '-0.06em',
            transform: `scale(${1 + (1 - pop) * 0.10})`,
          }}
        >
          99.9
        </div>
        <div
          style={{
            position: 'absolute', left: 0, right: 0, top: 452, textAlign: 'center',
            font: `700 30px ${FONT.black}`, letterSpacing: '0.2em', color: C.red,
            opacity: 0.65 + 0.35 * Math.sin(local * 9),
          }}
        >
          EVERY SINGLE POST
        </div>
      </div>
    </>
  );
};

/* ── reference layer ──────────────────────────────────────────────────── */

const SOURCE: Record<string, string> = {
  access: 'Plus is not in the chat picker',
  altman: 'Sam Altman, 4 September',
  compute: "OpenAI's own Computer Use demo",
  bench: 'Astra vs Fable 5.1',
};

const Reference: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const s = sec();
  const t = ramp(local, 0, 0.5);
  const dur = beat.end - beat.start;
  const kicker = SOURCE[beat.id] ? <Kicker t={t}>{SOURCE[beat.id]}</Kicker> : null;

  if (beat.behave === 'scroll') {
    const raw = interpolate(local, [0.4, dur - 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const e = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
    const scaled = 2400 * (BAND_W / 1440);
    return (
      <>{kicker}
        <Card t={t} fill>
          <div style={{ height: '100%', overflow: 'hidden', position: 'relative' }}>
            <Img src={staticFile(`gpt6/${beat.asset}`)} style={{ width: BAND_W, position: 'absolute', top: -e * (scaled - BAND_H) }} />
          </div>
          <div style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${e * 100}%`, background: C.red }} />
        </Card>
      </>
    );
  }

  const isVideo = beat.asset!.endsWith('.mp4');
  // a slow push, so a held screenshot is never a frozen frame
  const push = 1 + 0.035 * ramp(local, 0, dur);
  return (
    <>{kicker}
      <Card t={t}>
        <div style={{ maxHeight: BAND_H, overflow: 'hidden', display: 'flex' }}>
          {isVideo ? (
            <OffthreadVideo src={staticFile(`gpt6/${beat.asset}`)} muted style={{ width: '100%', display: 'block', transform: `scale(${push})` }} />
          ) : (
            <Img src={staticFile(`gpt6/${beat.asset}`)} style={{ width: '100%', display: 'block', transform: `scale(${push})` }} />
          )}
        </div>
      </Card>
    </>
  );
};

/* ── motion layer ─────────────────────────────────────────────────────── */

const Row: React.FC<{ t: number; i: number; label: string; value: string; hot?: boolean }> = ({ t, i, label, value, hot }) => {
  const a = ramp(t, 0.15 + i * 0.13, 0.72 + i * 0.13);
  const s = sec();
  return (
    <div
      style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '30px 34px', borderTop: i === 0 ? 'none' : `1px solid ${C.border}`,
        opacity: a, transform: `translateX(${(1 - a) * -22}px)`,
        background: hot ? `rgba(207,32,41,${0.05 + 0.03 * Math.sin(s * 3)})` : 'transparent',
      }}
    >
      <span style={{ font: `700 38px ${FONT.black}`, color: hot ? C.red : C.ink }}>{label}</span>
      <span style={{ font: `500 34px ${FONT.black}`, color: hot ? C.red : C.muted, textAlign: 'right' }}>{value}</span>
    </div>
  );
};

const Say: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <Card t={t} pad={40} fill>
    <div style={{ display: 'flex', height: '100%', alignItems: 'center' }}>
      <div style={{ font: `700 54px ${FONT.black}`, color: C.ink, lineHeight: 1.24 }}>{children}</div>
    </div>
  </Card>
);

const Motion: React.FC<{ beat: Beat; local: number }> = ({ beat, local }) => {
  const t = ramp(local, 0, 0.5);
  const dur = beat.end - beat.start;
  const s = sec();
  switch (beat.id) {
    case 'launch':
      return (<><Kicker t={t}>OpenAI, this week</Kicker>
        <Stat to={99.9} dp={1} label="ARC-AGI-3, as published" t={ramp(local, 0.1, 1.3)} x={BAND.left} />
        <div style={{ position: 'absolute', left: BAND.left, top: 700, width: BAND_W * ramp(local, 0.3, 1.6), height: 6, background: C.red, borderRadius: 3 }} /></>);
    case 'harness':
      return (<><Kicker t={t}>The asterisk</Kicker>
        <Say t={t}>Scored on OpenAI's <span style={{ color: C.red }}>own harness</span>, the one that keeps the model's private reasoning between turns.</Say></>);
    case 'arc':
      return (<><Kicker t={t}>ARC Prize, standard harness</Kicker>
        <Stat to={99.9} dp={1} label="OpenAI harness" t={1} dim x={BAND.left} />
        <Stat to={62.7} dp={1} label="Standard harness" t={ramp(local, 0.2, 1.5)} x={BAND.left + 490} />
        <div style={{ position: 'absolute', left: BAND.left, top: 700, width: BAND_W, height: 6, background: C.border, borderRadius: 3 }} />
        <div style={{ position: 'absolute', left: BAND.left, top: 700, width: BAND_W * 0.627 * ramp(local, 0.4, 1.8), height: 6, background: C.red, borderRadius: 3 }} /></>);
    case 'gap': {
      const k = ramp(local, 0, 0.7);
      return (<><Kicker t={t}>Same model, same test</Kicker>
        <div style={{ position: 'absolute', left: BAND.left, top: 400, width: BAND_W }}>
          <div style={{ font: `900 230px ${FONT.black}`, color: C.red, letterSpacing: '-0.05em', lineHeight: 0.86, transform: `scale(${0.8 + k * 0.2})`, transformOrigin: 'left center' }}>37</div>
          <div style={{ font: `900 66px ${FONT.black}`, color: C.ink, letterSpacing: '-0.02em', marginTop: 16, opacity: ramp(local, 0.25, 0.8) }}>POINTS APART</div>
        </div></>);
    }
    case 'pro':
      return (<><Kicker t={t}>What it is called, and where</Kicker>
        <Card t={t}>
          <Row t={local} i={0} label="Free / Go" value="No" />
          <Row t={local} i={1} label="Plus, $20" value="Not in the picker" hot />
          <Row t={local} i={2} label="Pro, $100" value={'As "GPT-6 Pro"'} />
          <Row t={local} i={3} label="Pro, $200" value="200 msgs a week" />
        </Card></>);
    case 'cost':
      return (<><Kicker t={t}>Meanwhile</Kicker>
        <Say t={t}>Anthropic has been <span style={{ color: C.red }}>cutting price</span>, not raising it.</Say></>);
    case 'design':
      return (<><Kicker t={t}>In my own work</Kicker>
        <Card t={t}>
          <Row t={local} i={0} label="Design work" value="Opus, still" hot />
          <Row t={local} i={1} label="Visual assets" value="Fable 5.1" />
          <Row t={local} i={2} label="Motion and edit" value="GPT 5.6 Sol" />
        </Card></>);
    case 'assets':
      return (<><Kicker t={t}>The one it wins</Kicker>
        <Say t={t}>Fable 5.1 reads <span style={{ color: C.red }}>visual assets</span> better than anything else I have used.</Say></>);
    case 'sol':
      return (<><Kicker t={t}>For motion and edit</Kicker>
        <Card t={t} pad={44} fill>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
            <div style={{ font: `900 92px ${FONT.black}`, color: C.red, letterSpacing: '-0.035em', transform: `translateX(${drift(s, 6, 5)}px)` }}>GPT 5.6 Sol</div>
            <div style={{ font: `500 42px ${FONT.black}`, color: C.muted, marginTop: 20, lineHeight: 1.3 }}>
              on high. The one I actually reach for when I am building motion design and cutting video.
            </div>
          </div>
        </Card></>);
    case 'close':
      return (<><Kicker t={t}>Next</Kicker>
        <Card t={t} pad={46} fill>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
            <div style={{ font: `900 78px ${FONT.black}`, color: C.ink, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              Both models, <span style={{ color: C.red }}>same brief</span>, same clock.
            </div>
            <div style={{ font: `500 40px ${FONT.black}`, color: C.muted, marginTop: 26 }}>
              Long form on YouTube. Follow so you catch it.
            </div>
            <div style={{ height: 6, marginTop: 34, width: BAND_W * 0.7 * ramp(local, 0.4, dur * 0.8), background: C.red, borderRadius: 3 }} />
          </div>
        </Card></>);
    default:
      return null;
  }
};

/* ── board ────────────────────────────────────────────────────────────── */

const BeatContent: React.FC<{ beat: Beat }> = ({ beat }) => {
  const local = useCurrentFrame() / FPS;
  if (beat.mode === 'hook') return <Hook local={local} />;
  if (beat.mode === 'ref') return <Reference beat={beat} local={local} />;
  if (beat.mode === 'motion') return <Motion beat={beat} local={local} />;
  return null; // head and meme are carried by the plate alone
};

export const GPT6: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ ...themeVars('light'), background: C.stage }}>
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(${C.dim} 1px, transparent 1px)`, backgroundSize: '34px 34px', opacity: 0.22 }} />
      <Audio src={staticFile('speaker/004-audio.wav')} />
      {CUES.map((c, i) => (
        <Sequence
          key={`${c.sfx}-${i}`}
          from={Math.max(0, Math.round(c.at * FPS))}
          durationInFrames={Math.round(3.2 * FPS)}
          layout="none"
        >
          <Audio src={staticFile(`sfx004/${c.sfx}.mp3`)} volume={c.vol ?? 1} />
        </Sequence>
      ))}
      <Plate />
      {BEATS.map((b) => {
        const from = Math.round(b.start * FPS);
        const dur = Math.max(1, Math.round((b.end - b.start) * FPS));
        if (b.mode === 'head' || b.mode === 'meme') return null;
        return (
          <Sequence key={b.id} from={from} durationInFrames={dur} layout="none">
            <BeatContent beat={b} />
          </Sequence>
        );
      })}
      <Caption />
      <AbsoluteFill style={{ pointerEvents: 'none', background: `linear-gradient(to bottom, ${C.vigTop} 0%, transparent 12%, transparent 88%, ${C.vigBot} 100%)` }} />
    </AbsoluteFill>
  );
};
