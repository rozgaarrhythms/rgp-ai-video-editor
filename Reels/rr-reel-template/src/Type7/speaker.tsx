import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { C, CARD, EASE, FPS, H, SAFE, W } from './theme';

export type Spk = 'off' | 'wide' | 'square' | 'tall' | 'hero' | 'pip';
export type SpkBeat = { start: number; end: number; spk: Spk };

/**
 * Where the face is in the source, measured, never guessed. A source that is
 * already cut (punch-ins) adds `cuts` (shot start times, seconds) and a
 * `track` of [t, cx, eye] samples: the face follows within a shot and jumps
 * only on a cut, so no crop ever slides across a punch-in.
 */
export type Face = {
  srcW: number; srcH: number; cx: number; eye: number;
  cuts?: number[]; track?: [number, number, number][];
};

const faceAt = (face: Face, s: number): Face => {
  if (!face.track || !face.cuts) return face;
  const k = face.cuts.filter((c) => c <= s).length - 1;
  const a = face.cuts[k] ?? 0, b = face.cuts[k + 1] ?? Infinity;
  const pts = face.track.filter(([t]) => t >= a && t < b);
  if (!pts.length) return face;
  if (s <= pts[0][0]) return { ...face, cx: pts[0][1], eye: pts[0][2] };
  for (let i = 0; i < pts.length - 1; i++) {
    const [t0, x0, e0] = pts[i], [t1, x1, e1] = pts[i + 1];
    if (s < t1) {
      const u = (s - t0) / (t1 - t0);
      return { ...face, cx: x0 + (x1 - x0) * u, eye: e0 + (e1 - e0) * u };
    }
  }
  const l = pts[pts.length - 1];
  return { ...face, cx: l[1], eye: l[2] };
};

type Rect = { x: number; y: number; w: number; h: number; r: number };

/**
 * HYPERFRAMES. Carded shapes share Type 5's left edge, width and bottom edge
 * (1396); only the top moves. `hero` is a full-bleed entrance and `pip` is
 * furniture, so both break the edge on purpose.
 *
 * `zoom` is how much tighter than a plain cover crop the shape sits, and `ey`
 * is where the eyeline lands as a fraction of the rect height.
 */
const SHAPE: Record<Exclude<Spk, 'off'>, Rect & { zoom: number; ey: number }> = {
  wide:   { x: CARD.x, y: CARD.bottom - 568,  w: CARD.w, h: 568,  r: CARD.radius, zoom: 1.14, ey: 0.36 },
  square: { x: CARD.x, y: CARD.bottom - 1008, w: CARD.w, h: 1008, r: CARD.radius, zoom: 1.0,  ey: 0.32 },
  tall:   { x: CARD.x, y: CARD.bottom - 1260, w: CARD.w, h: 1260, r: CARD.radius, zoom: 1.0,  ey: 0.32 },
  hero:   { x: 0,      y: H - 1350,           w: W,      h: 1350, r: 0,           zoom: 1.0,  ey: 0.30 },
  // Sits ON the card bottom, not the safe-zone bottom, so it never covers the
  // caption line (Jev 2's pip did).
  pip:    { x: W - 340 - 44, y: CARD.bottom - 340, w: 340, h: 340, r: 18, zoom: 1.9, ey: 0.40 },
};

const MORPH = 0.4;   // seconds a shape change takes
const FADE = 0.2;    // seconds for off <-> on

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/**
 * Lay the source over a rect: cover it, zoom in, put the face at (0.5, ey),
 * then clamp so no edge of the source ever shows inside the card.
 */
const place = (r: Rect, face: Face, zoom: number, ey: number) => {
  const s = Math.max(r.w / face.srcW, r.h / face.srcH) * zoom;
  const vw = face.srcW * s, vh = face.srcH * s;
  let left = r.w / 2 - face.cx * s;
  let top = r.h * ey - face.eye * s;
  left = Math.min(0, Math.max(r.w - vw, left));
  top = Math.min(0, Math.max(r.h - vh, top));
  return { left, top, vw, vh };
};

/**
 * One video element for the whole film. Every beat names a shape; when the
 * shape changes between two on-screen beats the rectangle and the crop morph
 * together over MORPH seconds, which reads as a camera move. Only entering or
 * leaving `off` fades. Consecutive beats with the same shape do nothing at
 * all, which fixes Jev 2's blink between two `wide` beats.
 *
 * The video is never inside a Sequence, so its frame is the film's frame and
 * lip sync is exact by construction.
 */
/**
 * How the card is printed. Omitted, the card is the dark-stage default. A light
 * build (011 V2) passes ink borders, an offset print shadow, a video filter and
 * an `overlay` drawn over the footage with the same placement (its halftone).
 */
export type SpeakerSkin = {
  border?: string; shadow?: string; bg?: string; videoFilter?: string; radius?: number;
  overlay?: (v: { left: number; top: number; vw: number; vh: number; src: string }) => React.ReactNode;
};

export const Speaker: React.FC<{ beats: SpkBeat[]; src: string; face: Face; skin?: SpeakerSkin }> = ({ beats, src, face, skin }) => {
  const frame = useCurrentFrame();
  const s = frame / FPS;
  let i = beats.findIndex((b) => s >= b.start && s < b.end);
  if (i < 0) i = beats.length - 1;
  const b = beats[i];
  const prev = beats[i - 1];
  const next = beats[i + 1];
  const local = s - b.start;
  const dur = b.end - b.start;

  if (b.spk === 'off') return null;

  const cur = SHAPE[b.spk];
  let r: Rect = cur, zoom = cur.zoom, ey = cur.ey, op = 1;

  if (prev && prev.spk !== 'off' && prev.spk !== b.spk) {
    const k = EASE.inOut(Math.min(1, local / MORPH));
    const p = SHAPE[prev.spk];
    r = { x: lerp(p.x, cur.x, k), y: lerp(p.y, cur.y, k), w: lerp(p.w, cur.w, k), h: lerp(p.h, cur.h, k), r: lerp(p.r, cur.r, k) };
    zoom = lerp(p.zoom, cur.zoom, k);
    ey = lerp(p.ey, cur.ey, k);
  } else if (prev && prev.spk === 'off') {
    // frame 0 of the film is the hook and must show him: fade in only after an 'off' beat
    op = EASE.out(Math.min(1, local / FADE));
  }
  if (!next || next.spk === 'off') {
    op = Math.min(op, EASE.out(Math.min(1, (dur - local) / FADE)));
  }
  if (op <= 0.001) return null;

  const scale = op < 1 ? 0.97 + 0.03 * op : 1;
  const v = place(r, faceAt(face, s), zoom, ey);
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <div style={{
        position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, borderRadius: skin?.radius ?? r.r,
        overflow: 'hidden', transform: `scale(${scale})`, transformOrigin: 'bottom center',
        border: r.r > 1 ? (skin?.border ?? `1.5px solid rgba(255,255,255,0.14)`) : 'none',
        boxShadow: r.r > 1 ? (skin?.shadow ?? '0 24px 70px rgba(0,0,0,0.55)') : 'none', background: skin?.bg ?? C.stage,
      }}>
        <OffthreadVideo src={staticFile(src)} muted style={{
          position: 'absolute', left: v.left, top: v.top, width: v.vw, height: v.vh, maxWidth: 'none', filter: skin?.videoFilter,
        }} />
        {skin?.overlay ? skin.overlay({ ...v, src }) : null}
      </div>
    </AbsoluteFill>
  );
};

/** The band a scene may draw in without crossing the speaker. */
export const freeBand = (spk: Spk): { top: number; bottom: number } => {
  if (spk === 'off' || spk === 'pip') return { top: SAFE.top + 60, bottom: SAFE.bottom - 90 };
  return { top: SAFE.top + 60, bottom: SHAPE[spk].y - 30 };
};
