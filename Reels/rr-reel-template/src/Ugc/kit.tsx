import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { FONT, FPS, Head, W, Zoom, back, c01, ramp } from '../Walk/kit';

/*
 * UGC STICKER (Type 9 base layer, no motion design). His phone selfie stays on screen almost the whole
 * time; official images and short clips sit ON TOP of it as stickers: rounded, thin white border, soft
 * shadow, slight tilt, a quick pop in and out (one soft pop sound each, baked by tools/walk/build.py
 * audio from cues.json). Placement is planned by tools/ugc/plan.py, clear of his eyes and mouth.
 */

export type StickerT = {
  id: string; kind: 'img' | 'clip' | 'brand' | 'pill'; src: string; brand: string; text: [string, string];
  from: number; to: number; x: number; y: number; w: number; h: number; tilt: number;
};

const RED = '#F0313D';
const INK = '#111111';
// Simple Icons (CC0) glyphs, in YouTube red: brand.youtube offers no direct download
const YT_PATH = 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z';
const SHORTS_PATH = 'm18.931 9.99-1.441-.601 1.717-.913a4.48 4.48 0 0 0 1.874-6.078 4.506 4.506 0 0 0-6.09-1.874L4.792 5.929a4.504 4.504 0 0 0-2.402 4.193 4.521 4.521 0 0 0 2.666 3.904c.036.012 1.442.6 1.442.6l-1.706.901a4.51 4.51 0 0 0-2.369 3.967A4.528 4.528 0 0 0 6.93 24c.725 0 1.437-.174 2.08-.508l10.21-5.406a4.494 4.494 0 0 0 2.39-4.192 4.525 4.525 0 0 0-2.678-3.904ZM9.597 15.19V8.824l6.007 3.184z';

const BrandCard: React.FC<{ pub: string; brand: string; h: number }> = ({ pub, brand, h }) => {
  const label = { reels: 'Reels', shorts: 'Shorts', youtube: 'YouTube' }[brand] ?? '';
  const icon = h * 0.56;
  return (
    <AbsoluteFill style={{ background: '#fff', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: h * 0.14 }}>
      {brand === 'github' ? (
        <Img src={staticFile(pub + '/stk/github_lockup.png')} style={{ height: h * 0.44, width: 'auto' }} />
      ) : brand === 'reels' ? (
        <Img src={staticFile(pub + '/stk/ig_glyph.png')} style={{ width: icon, height: icon }} />
      ) : (
        <svg viewBox="0 0 24 24" width={icon} height={icon}><path d={brand === 'shorts' ? SHORTS_PATH : YT_PATH} fill="#FF0000" /></svg>
      )}
      {label ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: h * 0.34, color: INK, letterSpacing: '-0.03em' }}>{label}</div> : null}
    </AbsoluteFill>
  );
};

export const Sticker: React.FC<{ s: StickerT; t: number; pub: string }> = ({ s, t, pub }) => {
  if (t < s.from || t >= s.to) return null;
  const pin = back(c01((t - s.from) / 0.2));                  // ~6 frames, small overshoot
  const pout = 1 - c01((t - (s.to - 0.17)) / 0.17);            // ~5 frames out
  const scale = (0.55 + 0.45 * pin) * (0.6 + 0.4 * pout);
  const o = c01(pin * 3) * pout;
  const r = Math.min(s.w, s.h) * 0.11;
  const border = s.kind === 'pill' ? 0 : 8;
  return (
    <div style={{
      position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.h, opacity: o,
      transform: 'rotate(' + s.tilt + 'deg) scale(' + scale + ')', transformOrigin: '50% 50%',
      borderRadius: s.kind === 'pill' ? s.h / 2 : r, border: border + 'px solid #fff', overflow: 'hidden', background: '#fff',
      boxShadow: '0 22px 48px rgba(0,0,0,0.45), 0 4px 12px rgba(0,0,0,0.30)',
    }}>
      {s.kind === 'img' ? <Img src={staticFile(pub + '/' + s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
      {s.kind === 'clip' ? (
        <Sequence from={Math.round(s.from * FPS)} layout="none">
          <OffthreadVideo src={staticFile(pub + '/' + s.src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Sequence>
      ) : null}
      {s.kind === 'brand' ? <BrandCard pub={pub} brand={s.brand} h={s.h - 2 * border} /> : null}
      {s.kind === 'pill' ? (
        <AbsoluteFill style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: s.h * 0.16, fontFamily: FONT, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
          <span style={{ fontWeight: 600, fontSize: s.h * 0.4, color: INK }}>{s.text[0]}</span>
          <span style={{ fontWeight: 800, fontSize: s.h * 0.46, color: RED }}>{s.text[1]}</span>
        </AbsoluteFill>
      ) : null}
    </div>
  );
};

/** Manvendra's two-line headline, 0 to ~4 s, above his head inside the safe zone. Dark pill, then RR red pill. */
export const Headline: React.FC<{ t: number; lines: [string, string]; to: number }> = ({ t, lines, to }) => {
  if (t >= to) return null;
  const a = back(c01(t / 0.22));
  const b = back(c01((t - 0.08) / 0.22));
  const out = 1 - c01((t - (to - 0.25)) / 0.25);
  const pill = (bg: string, txt: string, p: number) => (
    <div style={{ alignSelf: 'center', transform: 'scale(' + (0.7 + 0.3 * p) + ')', opacity: c01(p * 2) * out, background: bg, borderRadius: 22,
      padding: '10px 26px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 68, lineHeight: 1.08, letterSpacing: '-0.035em', color: '#fff',
      boxShadow: '0 10px 30px rgba(0,0,0,0.35)' }}>{txt}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 80, width: 920, top: 268, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {pill('rgba(12,12,12,0.78)', lines[0], a)}
      {pill(RED, lines[1], b)}
    </div>
  );
};


/** Type 9 caption (same font, size and place), heavier for a bright sky: weight 600, pure white, a stronger dark bloom. */
export const UgcCaption: React.FC<{ t: number; caps: { s: number; e: number; t: string }[]; o?: number }> = ({ t, caps, o = 1 }) => {
  const c = caps.find((k) => t >= k.s && t < k.e);
  if (!c || o <= 0.01) return null;
  const a = ramp(t, c.s, 0.07);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 262, height: 120, opacity: a * o, filter: a < 1 ? 'blur(' + ((1 - a) * 5).toFixed(1) + 'px)' : undefined }}>
      <div style={{ position: 'absolute', left: 130, top: -58, width: 820, height: 236, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.66) 0, rgba(0,0,0,0.44) 36%, rgba(0,0,0,0.16) 58%, rgba(0,0,0,0) 74%)' }} />
      <div style={{
        position: 'absolute', left: 0, width: W, top: 28, textAlign: 'center', fontFamily: FONT, fontSize: 46, fontWeight: 600, letterSpacing: '-0.015em',
        color: '#FFFFFF', textShadow: '0 1px 2px rgba(0,0,0,0.85), 0 2px 10px rgba(0,0,0,0.7), 0 2px 28px rgba(0,0,0,0.6)',
      }}>{c.t}</div>
    </div>
  );
};

export const ugcFrames = (total: number) => Math.round(total * FPS) + END_FRAMES;

export const UgcFilm: React.FC<{
  pub: string; total: number; caps: { s: number; e: number; t: string }[]; zooms: Zoom[];
  headline: [string, string]; headlineTo: number; stickers: StickerT[];
}> = ({ pub, total, caps, zooms, headline, headlineTo, stickers }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const body = Math.round(total * FPS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {frame < body ? (
        <>
          <Head t={t} pub={pub} zooms={zooms} />
          <UgcCaption t={t} caps={caps} o={t < headlineTo ? 0 : 1} />
          {stickers.map((s) => <Sticker key={s.id} s={s} t={t} pub={pub} />)}
          <Headline t={t} lines={headline} to={headlineTo} />
        </>
      ) : null}
      <Sequence from={body} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
