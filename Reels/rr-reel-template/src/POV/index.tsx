import React from 'react';
import { AbsoluteFill, CalculateMetadataFunction, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { PLATE as MONITOR } from './plates/pov11-monitor';

/*
 * POV 1.1: his hook clip, then a phone held up to a real monitor playing what we
 * made. One green screen photo per plate (tools/pov/make_stage.py), the video is
 * warped onto the measured screen corners, and the whole photo drifts like a
 * hand is holding the phone. The headline is laid on afterwards, so it holds still.
 */

const FPS = 30;
const PLATES = { 'pov11-monitor': MONITOR } as const;
const SAFE = { left: 80, right: 1000, top: 250 };
const HEAD = { top: 372, size: 84, maxChars: 18 };
const INK = '#0D0D0D';
const RED = '#CF2029'; // #F0313D fails on the grey wall, same trap as the light Types

export type PovProps = {
  pub: string;
  plate: keyof typeof PLATES;
  screenSeconds: number;
  hookSeconds: number;
  headline: string[];
  headlineOnHook: boolean;
};

export const POV_DEFAULTS: PovProps = {
  pub: 'pov/043',
  plate: 'pov11-monitor',
  screenSeconds: 40,
  hookSeconds: 0,
  headline: ['No Premiere Pro.', 'Just *Opus 5.5* 😱'],
  headlineOnHook: true,
};

const mainFrames = (p: PovProps) => Math.round((p.hookSeconds + p.screenSeconds) * FPS);
export const povMetadata: CalculateMetadataFunction<PovProps> = ({ props }) => ({
  durationInFrames: mainFrames(props) + END_FRAMES,
});

export const checkHeadline = (lines: string[]) => {
  const plain = (l: string) => [...l.replace(/\*/g, '').replace(/\p{Extended_Pictographic}/gu, 'MM')].length;
  const wide = lines.filter((l) => plain(l) > HEAD.maxChars);
  if (wide.length) throw new Error(`POV headline lines over ${HEAD.maxChars} chars, rewrite them: ${wide.join(' | ')}`);
  if (lines.length > 3) throw new Error('POV headline is 3 lines at most');
  const bottom = HEAD.top + lines.length * HEAD.size * 1.12;
  const ceiling = MONITOR.photoTop + 40; // must clear the lamp bar
  if (bottom > ceiling) throw new Error(`POV headline ends at y ${Math.round(bottom)}, past the wall band (${ceiling})`);
};

/* ---------- perspective: rectangle -> measured quad, as one CSS matrix3d ---------- */
type M = number[];
const adj = (m: M): M => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mul = (a: M, b: M): M => {
  const c = new Array(9).fill(0);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j];
  return c;
};
const basis = (p: [number, number][]): M => {
  const m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
  const a = adj(m);
  const v = [0, 1, 2].map((r) => a[3 * r] * p[3][0] + a[3 * r + 1] * p[3][1] + a[3 * r + 2]);
  return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
};
const quadMatrix = (w: number, h: number, q: [number, number][]) => {
  // corners in the order TL, TR, BL, BR for the basis maths
  const src: [number, number][] = [[0, 0], [w, 0], [0, h], [w, h]];
  const dst: [number, number][] = [q[0], q[1], q[3], q[2]];
  const t = mul(basis(dst), adj(basis(src))).map((x, _, arr) => x / arr[8]);
  return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;
};
const grow = (q: [number, number][], px: number): [number, number][] => {
  const cx = q.reduce((s, p) => s + p[0], 0) / 4;
  const cy = q.reduce((s, p) => s + p[1], 0) / 4;
  return q.map(([x, y]) => [x + Math.sign(x - cx) * px, y + Math.sign(y - cy) * px]);
};

/* ---------- handheld: slow, layered, never repeats inside a minute ---------- */
// V2 (Manvendra, 26 Oct): V1's x 5 / y 4 px / 0.22 deg read too subtle, so about 1.8x. Overscan
// 1.036 leaves ~20 px of photo past every edge at the worst combined offset.
const handheld = (f: number) => {
  const t = f / FPS;
  const w = (hz: number, ph: number) => Math.sin(2 * Math.PI * hz * t + ph);
  return {
    x: 5.6 * w(0.13, 0.7) + 2.6 * w(0.37, 2.1) + 0.9 * w(1.1, 4.0),
    y: 4.6 * w(0.11, 1.9) + 2.2 * w(0.41, 0.3) + 0.8 * w(1.3, 5.2),
    r: 0.28 * w(0.09, 3.3) + 0.11 * w(0.29, 1.1),
    s: 1.036 + 0.005 * w(0.07, 0.5),
  };
};

const Screen: React.FC<{ pub: string; quad: [number, number][] }> = ({ pub, quad }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: quadMatrix(1920, 1080, grow(quad, 2)) }}>
    <OffthreadVideo src={staticFile(`${pub}/screen.mp4`)} muted style={{ width: 1920, height: 1080, filter: 'brightness(0.96) contrast(0.97) saturate(0.96)' }} />
    {/* a lit panel in a room: faint glare from the lamp, a touch of falloff at the bezel */}
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(168deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 34%, rgba(255,255,255,0) 60%)' }} />
    <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 26px rgba(0,0,0,0.22)' }} />
  </div>
);

const Headline: React.FC<{ lines: string[] }> = ({ lines }) => (
  <div style={{ position: 'absolute', left: SAFE.left, width: SAFE.right - SAFE.left, top: HEAD.top, textAlign: 'center' }}>
    {lines.map((line, i) => (
      <div key={i} style={{ fontFamily: BRAND.fonts.house, fontWeight: 800, fontSize: HEAD.size, lineHeight: 1.12, letterSpacing: '-0.035em', color: INK, whiteSpace: 'nowrap' }}>
        {line.split(/(\*[^*]+\*|\p{Extended_Pictographic}️?)/u).filter(Boolean).map((part, j) =>
          part.startsWith('*')
            ? <span key={j} style={{ background: RED, color: '#FFFFFF', padding: '0 0.2em 0.04em', borderRadius: 14, margin: '0 0.04em' }}>{part.slice(1, -1)}</span>
            : /\p{Extended_Pictographic}/u.test(part)
              ? <span key={j} style={{ fontFamily: '"Apple Color Emoji", "Noto Color Emoji", sans-serif', fontWeight: 400, marginLeft: '0.12em' }}>{part}</span>
              : <span key={j}>{part}</span>)}
      </div>
    ))}
  </div>
);

export const POV: React.FC<PovProps> = (p) => {
  useFonts();
  checkHeadline(p.headline);
  const frame = useCurrentFrame();
  const plate = PLATES[p.plate];
  const hook = Math.round(p.hookSeconds * FPS);
  const main = mainFrames(p);
  const h = handheld(frame - hook);
  const [cx, cy] = [540, (plate.quad[0][1] + plate.quad[2][1]) / 2];
  return (
    <AbsoluteFill style={{ background: '#0D0D0D', overflow: 'hidden' }}>
      {hook > 0 ? (
        <Sequence durationInFrames={hook}>
          <OffthreadVideo src={staticFile(`${p.pub}/hook.mp4`)} muted style={{ width: 1080, height: 1920, objectFit: 'cover' }} />
        </Sequence>
      ) : null}
      <Sequence from={hook} durationInFrames={main - hook}>
        <AbsoluteFill style={{ transformOrigin: `${cx}px ${cy}px`, transform: `translate(${h.x}px, ${h.y}px) rotate(${h.r}deg) scale(${h.s})` }}>
          <Screen pub={p.pub} quad={plate.quad} />
          <Img src={staticFile(plate.stage)} style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920 }} />
        </AbsoluteFill>
      </Sequence>
      {frame < main && (frame >= hook || p.headlineOnHook) ? <Headline lines={p.headline} /> : null}
      <Sequence from={main} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </AbsoluteFill>
  );
};
