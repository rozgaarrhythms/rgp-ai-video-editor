import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { FPS, W, H, SAFE, FONT, ramp, eOut, eInOut, lerp, c01, type Word, type Zoom } from '../Walk/kit';

/*
 * TYPE 10, WHITE STUDIO. Born on 033 "Who Gets Blamed" (AI Governance), 16 Nov 2026.
 *
 * He sits far back in a huge seamless white room, the camera locked off. Huge red words land on his
 * spoken anchor word BEHIND him: the room plate, then the words, then him again cut out of his own
 * frame by an Apple Vision matte. Claims cut to a white proof card holding the real source with its
 * line selected and its chip. Captions sit on a white pill so they read on the room and on his hoodie.
 * Very little motion: the camera breathes 1.0 to 1.1, words settle in, cards rise.
 *
 * Built from the Type 9 kit (time helpers, safe zone, Proof selection) and nothing else from it.
 * Layers back to front:  plate.mp4 | BigWord | speaker.webm (VP9 + alpha) | Caption | ProofCard
 */

export { FPS, W, H, SAFE, FONT };
export const C = {
  room: '#F5F5F6',
  card: '#FFFFFF',
  ink: '#16140F',
  mid: '#5E5B55',
  soft: '#BDB9B2',
  red: '#CF2029',      // RR red on a light ground. #F0313D fails contrast here
  redDeep: '#8E1219',
  select: '#2F6BF6',
};

/* ---------------------------------------------------------------- fonts are measured, so wait for them */
const useFontsReady = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender('White Studio: fonts for measuring'));
  useEffect(() => {
    document.fonts.ready.then(() => document.fonts.load(`800 100px PlusJakartaSans`)).then(() => { setReady(true); continueRender(h); });
  }, [h]);
  return ready;
};
let ctx: CanvasRenderingContext2D | null = null;
/** Width in px of `text` at 100 px, weight `wt`, with `ls` em of tracking. */
export const measure = (text: string, wt = 800, ls = -0.05) => {
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * 70;
  ctx.font = `${wt} 100px PlusJakartaSans`;
  return ctx.measureText(text).width + ls * 100 * Math.max(0, text.length - 1);
};
/** The size that makes `text` exactly `width` wide, capped at `max`. */
// 4% margin: heavy caps ink past their advance box (Y, W, ?), measured 16 px over on a 920 fit
export const fit = (text: string, width: number, max = 420, wt = 800, ls = -0.05) => Math.min(max, (0.96 * 100 * width) / measure(text, wt, ls));

/* ---------------------------------------------------------------- the camera */
/** Zoom keys: a key with no `d` is a cut (lands on a clip join), with `d` a push. Scales about his face. */
export const zoomAt = (zooms: Zoom[], t: number) => {
  let s = zooms[0].s, x = zooms[0].x ?? 0, y = zooms[0].y ?? 0;
  for (const z of zooms) {
    if (t < z.at) break;
    const p = z.d ? eInOut(ramp(t, z.at, z.d)) : 1;
    s = lerp(s, z.s, p); x = lerp(x, z.x ?? 0, p); y = lerp(y, z.y ?? 0, p);
  }
  return { s, x, y };
};

/* ---------------------------------------------------------------- big red words */
export type Big = {
  /** word indices (inclusive) this beat SHOWS. The caption skips them, so the two never say the same thing */
  i: [number, number];
  /** the red lines, top to bottom. Each line is fitted to `width` */
  lines: string[];
  /** small ink words above the red, the Type 9 connective. They show from i[0]; the red lands on `land` */
  over?: string;
  /** word index the red lands on (default i[0]) */
  land?: number;
  /** seconds after the last shown word ends before it leaves; or an absolute out time */
  hold?: number; out?: number;
  /** bottom y of the red block, world px: where it meets his head. The red overlaps his head and
   *  shoulders, never his face */
  bottom?: number;
  width?: number; max?: number;
};

/**
 * One beat of huge red type. It lands on its anchor word (the first shown word): opacity in 0.1 s,
 * settling from 106% to 100% over 0.5 s, the connective first by 0.08 s. Leaves with a 0.2 s fade.
 * Lives inside the camera, so it reads as type standing in the room behind him.
 */
export const BigWord: React.FC<{ t: number; b: Big; words: Word[] }> = ({ t, b, words }) => {
  const t0 = words[b.i[0]].s - 0.04;
  const land = b.land ?? b.i[0];
  const at = words[land].s - 0.04;
  const out = b.out ?? words[b.i[1]].e + (b.hold ?? 0.55);
  if (t < t0 - 0.1 || t >= out) return null;
  const leave = 1 - ramp(t, out - 0.2, 0.2);
  const o = Math.min(ramp(t, at, 0.1), leave);
  const settle = eOut(ramp(t, at, 0.5));
  const lh = 0.86;
  // Laid out bottom up. Safe zone: full width (x 80 to 1000) above y 860; a line that reaches below
  // 860 is fitted to x 193 to 887 instead, clear of the like / comment / share rail
  const bottom = b.bottom ?? 900;
  const sizes: number[] = new Array(b.lines.length);
  let yy = bottom;
  for (let k = b.lines.length - 1; k >= 0; k--) {
    const wide = fit(b.lines[k], b.width ?? SAFE.r - SAFE.l, b.max ?? 420);
    sizes[k] = yy > SAFE.lowY ? fit(b.lines[k], Math.min(b.width ?? 1e9, 2 * (SAFE.rLow - 540)), b.max ?? 420) : wide;
    yy -= sizes[k] * lh;
  }
  const top = yy;
  const block = bottom - top;
  const overSize = 52;
  return (
    <div style={{ position: 'absolute', left: 0, top, width: W, transform: `scale(${1.06 - 0.06 * settle})`, transformOrigin: `540px ${block / 2}px` }}>
      {b.over ? (
        <div style={{
          position: 'absolute', left: 0, width: W, top: -overSize * 1.35, textAlign: 'center', fontFamily: FONT, fontSize: overSize, fontWeight: 600,
          color: C.ink, letterSpacing: '-0.025em', opacity: Math.min(ramp(t, t0, 0.12), leave),
        }}>{b.over}</div>
      ) : null}
      {b.lines.map((ln, k) => (
        <div key={k} style={{
          textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: sizes[k], lineHeight: lh, letterSpacing: '-0.05em',
          color: C.red, whiteSpace: 'nowrap', textTransform: 'uppercase', position: 'relative', left: '-0.05em', // trailing tracking pushes centred caps right by 0.05em, measured
          // later lines arrive a beat after the first, on their own word when the beat spans several
          opacity: k === 0 ? o : Math.min(o, ramp(t, words[Math.min(b.i[1], land + k * Math.ceil((b.i[1] - land + 1) / b.lines.length))].s - 0.04, 0.1)),
        }}>{ln}</div>
      ))}
    </div>
  );
};

/* ---------------------------------------------------------------- captions */
type Cap = { s: number; e: number; w: { t: string; s: number }[] };
/**
 * Caption cards: at most 4 words or 2.1 s, ending on punctuation first. Words a BigWord shows are
 * left out, so the pill and the red never repeat each other.
 */
export const buildCaps = (words: Word[], bigs: Big[]): Cap[] => {
  const skip = new Set<number>();
  bigs.forEach((b) => { for (let k = b.i[0]; k <= b.i[1]; k++) skip.add(k); });
  const caps: Cap[] = [];
  let cur: Cap | null = null;
  const flush = () => { if (cur && cur.w.length) caps.push(cur); cur = null; };
  words.forEach((w, k) => {
    if (skip.has(k)) { flush(); return; }
    if (!cur) cur = { s: w.s, e: w.e, w: [] };
    cur.w.push({ t: w.w, s: w.s }); cur.e = w.e;
    if (/[.,?!]$/.test(w.w) || cur.w.length >= 4 || cur.e - cur.s > 2.1) flush();
  });
  flush();
  // hold each card until the next starts (gaps under 0.5 s), so the pill does not blink between cards
  for (let k = 0; k < caps.length; k++) {
    const nx = caps[k + 1];
    caps[k].e = nx && nx.s - caps[k].e < 0.5 ? nx.s : caps[k].e + 0.25;
  }
  return caps;
};

/** A white pill, ink type, each word rising in as it is said. Sits on his chest, y 1414 to about 1494. */
export const Caption: React.FC<{ t: number; caps: Cap[]; o?: number; y?: number }> = ({ t, caps, o = 1, y = 1414 }) => {
  const c = caps.find((k) => t >= k.s && t < k.e);
  if (!c || o <= 0.01) return null;
  const a = ramp(t, c.s, 0.08) * (1 - ramp(t, c.e - 0.06, 0.06));
  return (
    <div style={{ position: 'absolute', left: 0, width: W, top: y, display: 'flex', justifyContent: 'center', opacity: a * o }}>
      <div style={{
        display: 'flex', gap: '0.26em', padding: '14px 28px 16px', borderRadius: 999, background: 'rgba(255,255,255,0.94)',
        boxShadow: '0 10px 34px rgba(22,20,15,0.10), 0 1px 2px rgba(22,20,15,0.08)', fontFamily: FONT, fontSize: 50, fontWeight: 700,
        letterSpacing: '-0.025em', color: C.ink, lineHeight: 1.1, maxWidth: SAFE.r - SAFE.l, transform: `translateY(${(1 - eOut(ramp(t, c.s, 0.18))) * 10}px)`,
      }}>
        {c.w.map((w, k) => {
          const p = eOut(ramp(t, w.s - 0.04, 0.14));
          return <span key={k} style={{ opacity: 0.18 + 0.82 * p, transform: `translateY(${(1 - p) * 0.12}em)`, display: 'inline-block' }}>{w.t}</span>;
        })}
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------- the top line */
/** The script's on-screen headline, small and ink, above the red. Hidden under proof cards. */
export const Headline: React.FC<{ a: string; b: string; o?: number }> = ({ a, b, o = 1 }) => (
  <div style={{ position: 'absolute', left: 0, width: W, top: 272, textAlign: 'center', fontFamily: FONT, color: C.ink, opacity: o }}>
    <div style={{ fontSize: 40, fontWeight: 500, letterSpacing: '-0.02em', color: C.mid }}>{a}</div>
    <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: '-0.03em', marginTop: 2 }}>{b}</div>
  </div>
);

/* ---------------------------------------------------------------- proof cards */
export type ProofData = { w: number; h: number; rects: number[][] };
export type Proof = {
  from: number; to: number;
  /** public path. A web page plate from proof_clean.py / proof.py, or an image (an X screenshot) */
  src: string;
  /** web plate: its rects, measured. Omit for an image, which is shown whole */
  data?: ProofData;
  /** when the selection sweeps, seconds */
  hi?: number;
  chip: string;
  /** image only: its pixel size */
  img?: [number, number];
};
const CARD = { x: 80, y: 292, w: 807, h: 1009 };    // 4:5, x 80 to 887 so it clears the like / comment rail; bottom 1301
const rise = (t: number, from: number, to: number) => {
  const o = Math.min(ramp(t, from, 0.16), 1 - ramp(t, to - 0.16, 0.16));
  return { o, y: (1 - eOut(ramp(t, from, 0.45))) * 46, s: 0.975 + 0.025 * eOut(ramp(t, from, 0.45)) };
};

/**
 * The room gives way to white with a soft gradient (a faint red bloom high, cool grey low), and a 4:5
 * card rises into it holding the source. A web page is framed on its quoted line, which a browser
 * selection sweeps across; an X screenshot is shown whole. The chip names the source and the date.
 */
export const ProofCard: React.FC<{ t: number; p: Proof }> = ({ t, p }) => {
  if (t < p.from || t >= p.to) return null;
  const { o, y, s } = rise(t, p.from, p.to);
  const tl = t - p.from;
  let inner: React.ReactNode;
  if (p.data) {
    const d = p.data;
    const r0 = d.rects[0], rl = d.rects[d.rects.length - 1];
    const k = (CARD.w / d.w) * 0.97;                     // the whole page width, a hair of white each side (Fortune's text runs to 32 px of its edge)
    const fy = (r0[1] + rl[1] + rl[3]) / 2;
    const kk = k * (1 + 0.01 * tl);
    const left = CARD.w / 2 - (d.w / 2) * kk, top = CARD.h * 0.42 - fy * kk - 6 * tl;
    const hi = p.hi ?? p.from + 0.5;
    inner = (
      <div style={{ position: 'absolute', left, top, width: d.w * kk, height: d.h * kk, isolation: 'isolate' }}>
        <Img src={staticFile(p.src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
        {d.rects.map((r, n) => {
          const q = eOut(ramp(t, hi + n * 0.3, 0.38));
          const box: React.CSSProperties = { position: 'absolute', left: (r[0] - 6) * kk, top: (r[1] - 3) * kk, width: (r[2] + 12) * kk * q, height: (r[3] + 6) * kk };
          return (
            <React.Fragment key={n}>
              <div style={{ ...box, background: '#fff', mixBlendMode: 'difference' }} />
              <div style={{ ...box, background: C.select, mixBlendMode: 'screen' }} />
            </React.Fragment>
          );
        })}
      </div>
    );
  } else {
    inner = <Img src={staticFile(p.src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transform: `scale(${1 + 0.008 * tl})` }} />;
  }
  // an image card is the image: full card width, its own height, centred in the 4:5 zone
  const [iw, ih] = p.img ?? [4, 5];
  const ch = p.data ? CARD.h : Math.min(CARD.h, (CARD.w * ih) / iw);
  const cw = p.data ? CARD.w : (ch * iw) / ih;
  const cx = CARD.x + (CARD.w - cw) / 2, cyy = CARD.y + (CARD.h - ch) / 2;
  return (
    <AbsoluteFill style={{ opacity: o, filter: o < 0.99 ? `blur(${((1 - o) * 10).toFixed(1)}px)` : undefined }}>
      <AbsoluteFill style={{
        background: `radial-gradient(120% 70% at 50% 0%, color-mix(in srgb, ${C.red} 9%, #FFFFFF) 0%, #FFFFFF 46%, #F1F1F3 100%)`,
      }} />
      <div style={{
        position: 'absolute', left: cx, top: cyy + y, width: cw, height: ch, borderRadius: p.data ? 30 : 24, overflow: 'hidden', transform: `scale(${s})`,
        background: '#FFFFFF', boxShadow: '0 30px 80px rgba(22,20,15,0.13), 0 2px 6px rgba(22,20,15,0.06)',
      }}>
        {inner}
        {p.data ? <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(255,255,255,0.9) 0, rgba(255,255,255,0) 9%, rgba(255,255,255,0) 82%, rgba(255,255,255,0.95) 100%)' }} /> : null}
      </div>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: cyy + ch + 26 + y * 0.6, display: 'flex', justifyContent: 'center',
        opacity: ramp(t, p.from + 0.2, 0.2),
      }}>
        <div style={{ padding: '12px 22px', borderRadius: 999, background: C.ink, color: '#fff', fontFamily: FONT, fontSize: 28, fontWeight: 600, letterSpacing: '-0.01em' }}>{p.chip}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the film */
export const studioFrames = (bodySeconds: number) => Math.round(bodySeconds * FPS) + END_FRAMES;

export const StudioFilm: React.FC<{
  pub: string; body: number; words: Word[]; bigs: Big[]; proofs: Proof[]; zooms: Zoom[];
  headline?: [string, string]; focus?: [number, number];
}> = ({ pub, body, words, bigs, proofs, zooms, headline, focus = [540, 1060] }) => {
  useFonts();
  const ready = useFontsReady();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const bodyF = Math.round(body * FPS);
  const caps = React.useMemo(() => buildCaps(words, bigs), [words, bigs]);
  const cov = proofs.reduce((m, p) => Math.max(m, t >= p.from && t < p.to ? Math.min(ramp(t, p.from, 0.16), 1 - ramp(t, p.to - 0.16, 0.16)) : 0), 0);
  const z = zoomAt(zooms, t);
  return (
    <AbsoluteFill style={{ background: C.room }}>
      {frame < bodyF ? (
        <>
          {cov < 0.999 ? (
            <AbsoluteFill style={{ transform: `translate(${z.x}px, ${z.y}px) scale(${z.s})`, transformOrigin: `${focus[0]}px ${focus[1]}px` }}>
              <OffthreadVideo src={staticFile(`${pub}/plate.mp4`)} muted style={{ position: 'absolute', width: W, height: H }} />
              {ready ? bigs.map((b, k) => <BigWord key={k} t={t} b={b} words={words} />) : null}
              <OffthreadVideo src={staticFile(`${pub}/speaker.webm`)} transparent muted style={{ position: 'absolute', width: W, height: H }} />
            </AbsoluteFill>
          ) : null}
          {headline ? <Headline a={headline[0]} b={headline[1]} o={1 - cov} /> : null}
          <Caption t={t} caps={caps} o={1 - c01(cov * 3)} />
          {proofs.map((p, k) => <ProofCard key={k} t={t} p={p} />)}
        </>
      ) : null}
      <Sequence from={bodyF} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
