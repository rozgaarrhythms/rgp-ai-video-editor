import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, FPS, TL, lerp } from './theme';

/**
 * One video under one moving rectangle, so every layout change reads as a camera
 * decision (the Type 7 rule, on a 16:9 stage). The street stays: no cutout on a
 * real location. The crop follows a measured, median-smoothed face track because
 * the source changes angle every few seconds.
 */
export type Spk = 'off' | 'full' | 'card' | 'left' | 'right' | 'pip';
type Rect = { x: number; y: number; w: number; h: number; r: number; zoom: number };

export const SHAPE: Record<Exclude<Spk, 'off'>, Rect> = {
  full: { x: 0, y: 0, w: 1920, h: 1080, r: 0, zoom: 1.0 },
  card: { x: 260, y: 150, w: 1400, h: 788, r: 34, zoom: 1.0 },
  left: { x: 96, y: 96, w: 720, h: 888, r: 34, zoom: 1.02 },
  right: { x: 1104, y: 96, w: 720, h: 888, r: 34, zoom: 1.02 },
  pip: { x: 1452, y: 700, w: 400, h: 300, r: 24, zoom: 1.12 },
};
const MORPH = 0.62;
const SRC_W = 1920, SRC_H = 1080;

type Beat = { start: number; end: number; spk: Spk };
type Cfg = { beats: Beat[]; face: [number, number, number][]; file: string; start: number; cuts?: number[] };
const COLD: Cfg = { beats: TL.speaker as Beat[], face: TL.face as [number, number, number][], file: 'coldopen/speaker_talk.mp4', start: TL.talk.start };

const faceAt = (f: [number, number, number][], s: number): [number, number] => {
  if (s <= f[0][0]) return [f[0][1], f[0][2]];
  for (let i = 1; i < f.length; i++) {
    if (s < f[i][0]) {
      const k = (s - f[i - 1][0]) / (f[i][0] - f[i - 1][0]);
      return [lerp(f[i - 1][1], f[i][1], k), lerp(f[i - 1][2], f[i][2], k)];
    }
  }
  const l = f[f.length - 1];
  return [l[1], l[2]];
};

export const speakerAt = (s: number): { spk: Spk; local: number; dur: number } => {
  const b = TL.speaker as { start: number; end: number; spk: Spk }[];
  const cur = b.find((x) => s >= x.start && s < x.end) ?? b[b.length - 1];
  return { spk: cur.spk, local: s - cur.start, dur: cur.end - cur.start };
};

export const Speaker: React.FC<{ cfg?: Cfg }> = ({ cfg = COLD }) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  const beats = cfg.beats;
  if (s < cfg.start || s >= beats[beats.length - 1].end) return null;
  const i = Math.max(0, beats.findIndex((b) => s >= b.start && s < b.end));
  const b = beats[i];
  const prev = beats[i - 1];
  const local = s - b.start;

  let r: Rect;
  let op = 1, blur = 0, sc = 1;
  if (b.spk === 'off') {
    // the last card leaves by shrinking into the title
    const p = SHAPE[(prev?.spk as Exclude<Spk, 'off'>) ?? 'card'];
    const k = EASE.in(Math.min(1, local / 0.5));
    r = p; op = 1 - k; sc = 1 - 0.12 * k; blur = 14 * k;
    if (op <= 0.001) return null;
  } else {
    const cur = SHAPE[b.spk];
    r = cur;
    if (prev && prev.spk !== 'off' && prev.spk !== b.spk) {
      const k = EASE.inOut(Math.min(1, local / MORPH));
      const p = SHAPE[prev.spk];
      r = { x: lerp(p.x, cur.x, k), y: lerp(p.y, cur.y, k), w: lerp(p.w, cur.w, k), h: lerp(p.h, cur.h, k), r: lerp(p.r, cur.r, k), zoom: lerp(p.zoom, cur.zoom, k) };
    }
    if (!prev) {
      // first appearance, out of the CRT black
      const k = EASE.out(Math.min(1, local / 0.9));
      op = k; sc = 0.94 + 0.06 * k; blur = 12 * (1 - k);
    }
    // crafted push on every full-frame beat
    if (b.spk === 'full') r = { ...r, zoom: r.zoom * (1 + 0.07 * EASE.inOut(Math.min(1, local / 6))) };
  }

  // jump cuts alternate a small punch-in, so a tightened pause reads as a decision
  if (cfg.cuts && b.spk !== 'pip' && b.spk !== 'off') {
    const n = cfg.cuts.filter((c) => s >= c).length;
    r = { ...r, zoom: r.zoom * (n % 2 ? 1.06 : 1) };
  }
  const [fcx, fey] = faceAt(cfg.face, s);
  const scale = Math.max(r.w / SRC_W, r.h / SRC_H) * r.zoom;
  const vw = SRC_W * scale, vh = SRC_H * scale;
  const left = Math.min(0, Math.max(r.w - vw, r.w / 2 - fcx * scale));
  const top = Math.min(0, Math.max(r.h - vh, r.h * 0.4 - fey * scale));

  return (
    <AbsoluteFill style={{ opacity: op, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
      <div style={{
        position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: r.r, overflow: 'hidden',
        transform: `scale(${sc})`, background: C.ground,
        boxShadow: r.r > 1 ? '0 40px 120px rgba(0,0,0,0.6), 0 0 0 1.5px rgba(255,255,255,0.14)' : 'none',
      }}>
        <Sequence from={Math.round(cfg.start * FPS)} layout="none">
          <OffthreadVideo src={staticFile(cfg.file)} muted
            style={{ position: 'absolute', left, top, width: vw, height: vh, maxWidth: 'none' }} />
        </Sequence>
        {r.r > 1 && <div style={{ position: 'absolute', inset: 0, borderRadius: r.r, boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)' }} />}
      </div>
    </AbsoluteFill>
  );
};

/** Where graphics may draw for the current layout. */
export const freeArea = (spk: Spk) =>
  spk === 'left' ? { x: 880, w: 960 } : spk === 'right' ? { x: 80, w: 960 } : { x: 80, w: 1760 };
