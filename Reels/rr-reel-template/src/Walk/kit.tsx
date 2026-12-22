import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, random, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';

/*
 * TYPE 9, WALK AND TALK. The kit for the "Come walk with me to the office while we discuss AI" series.
 *
 * He is real footage, full bleed, with a thin caption above his head. Everything he explains leaves the
 * street for a WHITE card: one continuous drawn world that a camera drifts across and whips between,
 * built from red and teal pixel-gradient shapes and two-weight type that darkens word by word as he says
 * it. Claims get the real page with the line selected. Jokes get a greyscale meme on black, with grain.
 * Every motion has a sound (plan.ts holds the cue sheet; tools/walk/build.py bakes it).
 *
 * Carried over from the house rules, and nothing else: the Instagram safe zone, Plus Jakarta Sans,
 * bg-music.mp3, the RR end screen.
 */

export const FPS = 30;
export const W = 1080;
export const H = 1920;
/** Instagram safe zone. Type, hero objects and his face stay inside; decoration may bleed. */
export const SAFE = { l: 80, r: 1000, t: 250, b: 1500, rLow: 887, lowY: 860 };
export const FONT = BRAND.fonts.house;

export const C = {
  white: '#FFFFFF',
  ink: '#151515',
  mid: '#6F6F6F',
  soft: '#C4C4C4',
  red: '#D5323E', redDeep: '#5B0E1A', redText: '#CF2029',
  teal: '#43B88E', tealDeep: '#0E4A3B', tealText: '#16795C',
  gold: '#E6CB6C', goldDeep: '#B08E2A',
  select: '#2F6BF6',
};
export type Tone = 'red' | 'teal' | 'gold' | 'ink';
const GRAD: Record<Tone, [string, string]> = {
  red: [C.red, C.redDeep], teal: [C.teal, C.tealDeep], gold: [C.gold, C.goldDeep], ink: ['#3A3A3A', '#0B0B0B'],
};
export const grad = (tone: Tone, deg = 180) => `linear-gradient(${deg}deg, ${GRAD[tone][0]}, ${GRAD[tone][1]})`;

/* ---------------------------------------------------------------- time */
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const ramp = (t: number, at: number, d = 0.3) => c01((t - at) / d);
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const eInOut = (x: number) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2);
export const back = (x: number) => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
/** The judder: hold a value on twos or threes, the way her pixel objects move. */
export const step = (t: number, fps = 12) => Math.floor(t * fps) / fps;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Pop: 0 before `at`, overshoot to 1. Stepped, so it lands like a sticker and not like a slider. */
export const pop = (t: number, at: number, d = 0.32) => (t < at ? 0 : back(ramp(step(t, 15), at, d)));

export type Word = { w: string; s: number; e: number };

/* ---------------------------------------------------------------- type */
export type Line = {
  /** inclusive word index range this line speaks */
  i: [number, number];
  size: number;
  weight?: number;
  tone?: string;
  /** replace the transcript's spelling for display, same number of tokens as the range when possible */
  text?: string;
  lh?: number;
};
/**
 * Two-weight type that arrives as it is said. A word shows up pale the instant he starts it and
 * darkens to its colour as he finishes: small light connectives around one large word.
 */
export const Say: React.FC<{
  t: number; words: Word[]; lines: Line[]; x: number; y: number; align?: 'left' | 'right' | 'center'; style?: React.CSSProperties;
}> = ({ t, words, lines, x, y, align = 'left', style }) => (
  <div style={{
    position: 'absolute', top: y, ...(align === 'left' ? { left: x } : align === 'right' ? { right: W - x } : { left: x, transform: 'translateX(-50%)' }),
    display: 'flex', flexDirection: 'column', alignItems: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
    fontFamily: FONT, whiteSpace: 'nowrap', ...style,
  }}>
    {lines.map((ln, k) => {
      const src = words.slice(ln.i[0], ln.i[1] + 1);
      const shown = ln.text ? ln.text.split(' ') : src.map((w) => w.w.replace(/[.,?!]+$/, ''));
      const t0 = src[0].s, t1 = src[src.length - 1].e;
      const big = ln.size >= 80;
      return (
        <div key={k} style={{
          fontSize: ln.size, fontWeight: ln.weight ?? (big ? 600 : 300), lineHeight: ln.lh ?? (big ? 0.98 : 1.18),
          letterSpacing: big ? '-0.045em' : '-0.02em', display: 'flex', gap: '0.24em',
        }}>
          {shown.map((txt, j) => {
            const w = shown.length === src.length ? src[j] : { s: lerp(t0, t1, j / shown.length), e: lerp(t0, t1, (j + 1) / shown.length) };
            const a = ramp(t, w.s - 0.05, 0.1);
            const d = eOut(ramp(t, w.s, Math.max(0.22, w.e - w.s)));
            return (
              <span key={j} style={{
                opacity: a, color: `color-mix(in srgb, ${ln.tone ?? (big ? C.ink : C.mid)} ${Math.round(d * 100)}%, ${C.soft})`,
                transform: `translateY(${(1 - eOut(a)) * 0.12}em)`, display: 'inline-block',
              }}>{txt}</span>
            );
          })}
        </div>
      );
    })}
  </div>
);

/** Static label in the same face, for names that are drawn and not spoken. Never below 24 px. */
export const Label: React.FC<{ x: number; y: number; size?: number; weight?: number; color?: string; o?: number; align?: 'left' | 'right' | 'center'; children: React.ReactNode; style?: React.CSSProperties }> =
  ({ x, y, size = 26, weight = 500, color = C.mid, o = 1, align = 'left', children, style }) => (
    <div style={{
      position: 'absolute', top: y, ...(align === 'left' ? { left: x } : align === 'right' ? { right: W - x } : { left: x, transform: 'translateX(-50%)' }),
      fontFamily: FONT, fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', letterSpacing: size >= 60 ? '-0.04em' : '-0.01em', lineHeight: 1.05, ...style,
    }}>{children}</div>
  );

/* ---------------------------------------------------------------- shapes */
/**
 * The house shape: a vertical gradient block with a scatter of paler squares in it, so a flat bar reads
 * as pixels. `grow` raises it from its own bottom edge.
 */
export const Pix: React.FC<{
  x: number; y: number; w: number; h: number; tone?: Tone; cell?: number; seed?: string; grow?: number; r?: number; o?: number; style?: React.CSSProperties; children?: React.ReactNode;
}> = ({ x, y, w, h, tone = 'teal', cell = 34, seed = 'p', grow = 1, r = 0, o = 1, style, children }) => {
  const cols = Math.max(1, Math.floor(w / cell)), rows = Math.max(1, Math.floor(h / cell));
  const n = Math.round(cols * rows * 0.22);
  const sq = [] as React.ReactNode[];
  for (let k = 0; k < n; k++) {
    const cx = Math.floor(random(`${seed}x${k}`) * cols), cy = Math.floor(random(`${seed}y${k}`) * rows);
    sq.push(<div key={k} style={{ position: 'absolute', left: cx * (w / cols), top: cy * (h / rows), width: w / cols, height: h / rows, background: '#fff', opacity: 0.05 + random(`${seed}o${k}`) * 0.1 }} />);
  }
  const hh = h * c01(grow);
  return (
    <div style={{ position: 'absolute', left: x, top: y + h - hh, width: w, height: hh, overflow: 'hidden', borderRadius: r, opacity: o, ...style }}>
      <div style={{ position: 'absolute', left: 0, bottom: 0, width: w, height: h, background: grad(tone) }}>{sq}{children}</div>
    </div>
  );
};

/** A sprite from a character bitmap. One character per pixel; `map` gives each character its colour. */
export const Sprite: React.FC<{ rows: string[]; map: Record<string, string>; x: number; y: number; px?: number; o?: number; style?: React.CSSProperties }> =
  ({ rows, map, x, y, px = 16, o = 1, style }) => (
    <svg width={rows[0].length * px} height={rows.length * px} style={{ position: 'absolute', left: x, top: y, opacity: o, overflow: 'visible', ...style }} shapeRendering="crispEdges">
      {rows.flatMap((row, r) => row.split('').map((ch, c) => (map[ch] ? <rect key={`${r}-${c}`} x={c * px} y={r * px} width={px + 0.5} height={px + 0.5} fill={map[ch]} /> : null)))}
    </svg>
  );

/** The dot-grid ornament that sits beside her type. */
export const Dots: React.FC<{ x: number; y: number; cols?: number; rows?: number; gap?: number; o?: number; color?: string }> =
  ({ x, y, cols = 6, rows = 3, gap = 22, o = 1, color = '#9A9A9A' }) => (
    <svg width={cols * gap} height={rows * gap} style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {Array.from({ length: cols * rows }, (_, k) => <circle key={k} cx={(k % cols) * gap + 4} cy={Math.floor(k / cols) * gap + 4} r={2.2} fill={color} />)}
    </svg>
  );

/** A soft teal or red plate behind a line of type, the way she underlays "buy a piece of it". */
export const Plate: React.FC<{ x: number; y: number; w: number; h: number; tone?: Tone; p?: number }> = ({ x, y, w, h, tone = 'teal', p = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w * eOut(c01(p)), height: h, background: `linear-gradient(90deg, color-mix(in srgb, ${GRAD[tone][0]} 55%, #fff), color-mix(in srgb, ${GRAD[tone][0]} 18%, #fff))` }} />
);

/* ---------------------------------------------------------------- the card and its camera */
export type Cam = { at: number; x: number; y: number; s?: number; d?: number };
const camAt = (cam: Cam[], tl: number) => {
  let x = cam[0].x, y = cam[0].y, s = cam[0].s ?? 1;
  for (let k = 1; k < cam.length; k++) {
    const p = eInOut(ramp(tl, cam[k].at, cam[k].d ?? 0.5));
    x = lerp(x, cam[k].x, p); y = lerp(y, cam[k].y, p); s = lerp(s, cam[k].s ?? 1, p);
  }
  return { x, y, s };
};

/** Opacity of an insert at global time t: a 0.14 s rack in, a 0.14 s rack out. */
export const vis = (t: number, from: number, to: number) => Math.min(ramp(t, from, 0.14), 1 - ramp(t, to - 0.14, 0.14));

/**
 * A white card. Children are placed in WORLD pixels; the camera starts at cam[0] and eases to each
 * later key (a whip is a key with a short `d`), drifting slowly the whole time so nothing is ever still.
 */
export const Card: React.FC<{
  t: number; from: number; to: number; cam?: Cam[]; drift?: [number, number]; bg?: string; children: (tl: number) => React.ReactNode;
}> = ({ t, from, to, cam = [{ at: 0, x: 0, y: 0 }], drift = [10, -6], bg = C.white, children }) => {
  if (t < from || t >= to) return null;
  const tl = t - from;
  const a = camAt(cam, tl), b = camAt(cam, tl - 1 / FPS);
  const speed = Math.hypot(a.x - b.x, a.y - b.y);
  const o = vis(t, from, to);
  const rack = (1 - o) * 16 + Math.min(12, speed * 0.1);
  const dur = to - from;
  const s = a.s * Math.max(0.965, 1 - 0.005 * (dur - tl)) * (1 + (1 - ramp(t, from, 0.22)) * 0.05);
  const dr = (tl - dur / 2) * 0.6;
  return (
    <AbsoluteFill style={{ background: bg, opacity: o, overflow: 'hidden', filter: rack > 0.3 ? `blur(${rack.toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${s})`, transformOrigin: '540px 900px' }}>
        <div style={{ position: 'absolute', inset: 0, transform: `translate(${-(a.x + drift[0] * dr)}px, ${-(a.y + drift[1] * dr)}px)` }}>
          {children(tl)}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- proof */
export type ProofData = { w: number; h: number; rects: number[][] };
/**
 * The real page, with the quoted line selected the way a browser selects it: the sweep inverts the
 * text to white and floods the line blue. `rects` come from tools/walk/proof.py, measured, not placed.
 */
export const Proof: React.FC<{
  t: number; from: number; to: number; src: string; data: ProofData; hi: number; k?: number; focus?: [number, number]; tag?: string;
}> = ({ t, from, to, src, data, hi, k = 0.68, focus, tag }) => {
  if (t < from || t >= to) return null;
  const tl = t - from;
  const o = vis(t, from, to);
  const r0 = data.rects[0] ?? [data.w / 2, data.h / 3, 0, 0];
  const rl = data.rects[data.rects.length - 1] ?? r0;
  // the page sits x 70 to 940: its text column then clears both phone crops and the like/comment rail
  const fx = (focus?.[0] ?? data.w / 2) + 35 / k;
  const fy = focus?.[1] ?? (r0[1] + rl[1] + rl[3]) / 2 + 250;
  const kk = k * (1 + 0.012 * tl);
  const left = 540 - fx * kk, top = 900 - fy * kk - 8 * tl;
  return (
    <AbsoluteFill style={{ background: '#fff', opacity: o, overflow: 'hidden', filter: o < 0.99 ? `blur(${((1 - o) * 16).toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', left, top, width: data.w * kk, height: data.h * kk, isolation: 'isolate' }}>
        <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        {data.rects.map((r, n) => {
          const p = eOut(ramp(t, hi + n * 0.34, 0.4));
          const box: React.CSSProperties = { position: 'absolute', left: (r[0] - 6) * kk, top: (r[1] - 3) * kk, width: (r[2] + 12) * kk * p, height: (r[3] + 6) * kk };
          return (
            <React.Fragment key={n}>
              <div style={{ ...box, background: '#fff', mixBlendMode: 'difference' }} />
              <div style={{ ...box, background: C.select, mixBlendMode: 'screen' }} />
            </React.Fragment>
          );
        })}
      </div>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #fff 0, rgba(255,255,255,0) 14%, rgba(255,255,255,0) 45%, rgba(255,255,255,0.94) 58%, #fff 64%)' }} />
      {tag ? (
        <div style={{
          position: 'absolute', left: SAFE.l + 20, top: 1180, padding: '14px 22px', background: C.ink, color: '#fff', fontFamily: FONT, fontSize: 26, fontWeight: 500,
          letterSpacing: '-0.01em', opacity: ramp(t, from + 0.25, 0.2), transform: `translateY(${(1 - eOut(ramp(t, from + 0.25, 0.3))) * 18}px)`,
        }}>{tag}</div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- meme */
/**
 * A meme, her way: greyscale, the clip across the middle, its own blown-up pixels filling the rest
 * (baked by ffmpeg into walk-memes/<name>.mp4), scanlines and moving grain on top, the line in white.
 */
export const Meme: React.FC<{ t: number; from: number; to: number; name: string; small?: string; big: string }> = ({ t, from, to, name, small, big }) => {
  const frame = useCurrentFrame();
  if (t < from || t >= to) return null;
  const o = Math.min(ramp(t, from, 0.07), 1 - ramp(t, to - 0.07, 0.07));
  const z = 1.04 + 0.03 * (t - from) + (1 - eOut(ramp(t, from, 0.25))) * 0.1;
  return (
    <AbsoluteFill style={{ background: '#000', opacity: o, overflow: 'hidden' }}>
      <Sequence from={Math.round(from * FPS)} layout="none">
        <OffthreadVideo src={staticFile(`walk-memes/${name}.mp4`)} muted style={{ position: 'absolute', width: W, height: H, transform: `scale(${z})` }} />
      </Sequence>
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(180deg, rgba(0,0,0,0.16) 0 2px, rgba(0,0,0,0) 2px 5px)' }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 0.2, mixBlendMode: 'overlay' }}>
        <filter id={`g${name}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 24} /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width={W} height={H} filter={`url(#g${name})`} />
      </svg>
      <div style={{ position: 'absolute', left: SAFE.l + 8, top: 452, fontFamily: FONT, color: '#fff', textTransform: 'uppercase', textShadow: '0 2px 18px rgba(0,0,0,0.6)' }}>
        {small ? <div style={{ fontSize: 34, fontWeight: 300, letterSpacing: '0.01em', marginBottom: 4 }}>{small}</div> : null}
        <div style={{ fontSize: 62, fontWeight: 800, lineHeight: 0.98, letterSpacing: '-0.02em', whiteSpace: 'pre-line' }}>{big}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- him */
export type Zoom = { at: number; s: number; d?: number; x?: number; y?: number };
/** The base layer. A zoom key with no `d` is a punch (a cut); with `d` it is a push. Always creeping in. */
export const Head: React.FC<{ t: number; pub: string; zooms: Zoom[]; blur?: number }> = ({ t, pub, zooms, blur = 0 }) => {
  let s = zooms[0].s, x = zooms[0].x ?? 0, y = zooms[0].y ?? 0, since = 0;
  for (const z of zooms) {
    if (t < z.at) break;
    const p = z.d ? eInOut(ramp(t, z.at, z.d)) : 1;
    s = lerp(s, z.s, p); x = lerp(x, z.x ?? 0, p); y = lerp(y, z.y ?? 0, p); since = t - z.at;
  }
  s += Math.min(0.035, since * 0.006);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <OffthreadVideo src={staticFile(`${pub}/base.mp4`)} muted style={{
        position: 'absolute', width: W, height: H, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '50% 30%',
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
      }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0, rgba(0,0,0,0.22) 16%, rgba(0,0,0,0) 32%)' }} />
    </AbsoluteFill>
  );
};

/** The caption: thin, white, two or three words, above his head, only while he is on screen. */
export const Caption: React.FC<{ t: number; caps: { s: number; e: number; t: string }[]; o?: number }> = ({ t, caps, o = 1 }) => {
  const c = caps.find((k) => t >= k.s && t < k.e);
  if (!c || o <= 0.01) return null;
  const a = ramp(t, c.s, 0.07);
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: 262, height: 120, opacity: a * o, filter: a < 1 ? `blur(${((1 - a) * 5).toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 190, top: -40, width: 700, height: 200, background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.5) 0, rgba(0,0,0,0.28) 38%, rgba(0,0,0,0) 70%)' }} />
      <div style={{
        position: 'absolute', left: 0, width: W, top: 28, textAlign: 'center', fontFamily: FONT, fontSize: 46, fontWeight: 500, letterSpacing: '-0.015em',
        color: '#fff', textShadow: '0 1px 3px rgba(0,0,0,0.5), 0 2px 20px rgba(0,0,0,0.6)',
      }}>{c.t}</div>
    </div>
  );
};

/** A note pinned on him while he talks: the one overlay the format allows on the footage. */
export const Pin: React.FC<{ t: number; from: number; to: number; y?: number; kicker: string; children: React.ReactNode }> = ({ t, from, to, y = 1250, kicker, children }) => {
  if (t < from || t >= to) return null;
  const p = pop(t, from, 0.3) * (1 - ramp(t, to - 0.15, 0.15));
  return (
    <div style={{ position: 'absolute', left: SAFE.l, top: y, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: '0 100%', opacity: c01(p * 1.6), fontFamily: FONT }}>
      <div style={{ display: 'inline-block', padding: '8px 16px', background: C.teal, color: '#04231A', fontSize: 26, fontWeight: 700, letterSpacing: '0.02em' }}>{kicker}</div>
      <div style={{ padding: '18px 24px 22px', background: 'rgba(14,74,59,0.86)', color: '#fff', fontSize: 40, fontWeight: 500, letterSpacing: '-0.02em', lineHeight: 1.12, maxWidth: 700 }}>{children}</div>
    </div>
  );
};

/* ---------------------------------------------------------------- series ident */
const Spark: React.FC<{ x: number; y: number; s?: number; color: string; rot?: number }> = ({ x, y, s = 1, color, rot = 0 }) => (
  <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s}) rotate(${rot}deg)`, overflow: 'visible' }}>
    {[0, 1, 2, 3].map((k) => <path key={k} d="M 9 -9 Q 30 -34 36 -12" transform={`rotate(${k * 90})`} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" />)}
  </svg>
);
/**
 * "Come walk with me to the office while we discuss AI." His cutout in black and white, popping up
 * behind a board that carries the series name and the episode number. Same card every episode.
 */
export const Ident: React.FC<{ t: number; from: number; to: number; pub: string; episode: string; at: { come: number; office: number; discuss: number } }> = ({ t, from, to, pub, episode, at }) => {
  if (t < from || t >= to) return null;
  const o = vis(t, from, to);
  const up = pop(t, from + 0.02, 0.4);
  const board = pop(t, from + 0.16, 0.36);
  const wob = Math.sin(step(t, 8) * 5) * 1.4;
  return (
    <AbsoluteFill style={{ background: '#fff', opacity: o, overflow: 'hidden', filter: o < 0.99 ? `blur(${((1 - o) * 16).toFixed(1)}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, top: 1500, width: W, height: 420, background: 'linear-gradient(180deg, #2A2A2A, #0D0D0D)' }} />
      <Label x={540} y={300} align="center" size={30} weight={600} color={C.tealText} o={ramp(t, from + 0.1, 0.2)} style={{ letterSpacing: '0.18em' }}>EPISODE {episode}</Label>
      <div style={{ position: 'absolute', left: 90, top: 400 + (1 - up) * 700, width: 900, height: 1100, overflow: 'hidden', transform: `rotate(${wob * 0.5}deg)`, transformOrigin: '50% 100%' }}>
        <Img src={staticFile(`${pub}/ident-head.png`)} style={{ position: 'absolute', left: -38, top: -330, width: 800 }} />
      </div>
      <Spark x={130} y={520} color={C.red} s={pop(t, from + 0.42) * 1.1} rot={wob * 6} />
      <Spark x={850} y={470} color={C.teal} s={pop(t, from + 0.52) * 0.9} rot={-wob * 6 + 20} />
      <Spark x={880} y={720} color={C.red} s={pop(t, from + 0.62) * 0.6} rot={wob * 8} />
      <div style={{ position: 'absolute', left: 110, top: 1090, width: 770, transform: `scale(${0.6 + 0.4 * board}) rotate(${-2 + wob * 0.4}deg)`, opacity: c01(board * 2), transformOrigin: '50% 60%' }}>
        <div style={{ background: `linear-gradient(180deg, #F4E7B0, ${C.gold})`, border: `5px solid ${C.ink}`, padding: '26px 34px 34px', boxShadow: `12px 12px 0 ${C.ink}` }}>
          <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 400, color: C.ink, letterSpacing: '-0.03em', opacity: ramp(t, at.come - 0.05, 0.15) }}>Come walk with me to the</div>
          <div style={{
            fontFamily: FONT, fontSize: 178, fontWeight: 800, letterSpacing: '-0.06em', lineHeight: 0.9, marginTop: 2,
            background: grad('teal'), WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0.02em 0.05em 0.06em 0', marginLeft: -4,
            opacity: ramp(t, at.office - 0.05, 0.12), transform: `scale(${0.9 + 0.1 * pop(t, at.office - 0.05, 0.3)})`, transformOrigin: '0 60%',
          }}>OFFICE</div>
        </div>
        <div style={{
          position: 'absolute', right: -6, bottom: -50, padding: '12px 22px', background: C.redText, color: '#fff', fontFamily: FONT, fontSize: 40, fontWeight: 600, letterSpacing: '-0.02em',
          transform: `rotate(3deg) scale(${pop(t, at.discuss - 0.05, 0.3)})`, transformOrigin: '100% 50%',
        }}>while we discuss AI</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the film */
export const walkFrames = (totalSeconds: number) => Math.round(totalSeconds * FPS) + END_FRAMES;

/**
 * `inserts(t)` returns every card, proof, meme and ident; `covered` lists their windows so the head is
 * racked out of focus under a card's edges and its caption is hidden while a card is up.
 */
export const WalkFilm: React.FC<{
  pub: string; total: number; caps: { s: number; e: number; t: string }[]; zooms: Zoom[]; covered: [number, number][];
  inserts: (t: number) => React.ReactNode; pins?: (t: number) => React.ReactNode;
}> = ({ pub, total, caps, zooms, covered, inserts, pins }) => {
  useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const body = Math.round(total * FPS);
  const cov = covered.reduce((m, [a, b]) => Math.max(m, t >= a && t < b ? vis(t, a, b) : 0), 0);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {frame < body ? (
        <>
          {cov < 0.999 ? <Head t={t} pub={pub} zooms={zooms} blur={cov * 14} /> : null}
          <Caption t={t} caps={caps} o={1 - cov * 3} />
          {pins && cov < 0.5 ? pins(t) : null}
          {inserts(t)}
        </>
      ) : null}
      <Sequence from={body} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
