import { Easing } from "remotion";

export const ease = {
  expoOut: Easing.bezier(0.16, 1, 0.3, 1),
  quintOut: Easing.bezier(0.22, 1, 0.36, 1),
  quintInOut: Easing.bezier(0.83, 0, 0.17, 1),
  cubicInOut: Easing.bezier(0.65, 0, 0.35, 1),
  expoIn: Easing.bezier(0.7, 0, 0.84, 0),
  cubicIn: Easing.bezier(0.32, 0, 0.67, 0),
  backOut: Easing.bezier(0.34, 1.56, 0.64, 1),
  softOut: Easing.bezier(0.25, 1, 0.5, 1),
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// Normalized, eased progress of `frame` through [start, start + dur].
export const prog = (frame: number, start: number, dur: number, fn: (t: number) => number = ease.expoOut) =>
  fn(clamp01((frame - start) / dur));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

// Additive keyframe track: every keyframe eases in the delta from the previous value,
// so neighbouring moves overlap instead of queueing — the "overlapped graph" look.
export type Key = { at: number; dur: number; v: number; fn?: (t: number) => number };
export const track = (frame: number, initial: number, keys: Key[]) => {
  let value = initial;
  let prev = initial;
  for (const k of keys) {
    value += (k.v - prev) * prog(frame, k.at, k.dur, k.fn ?? ease.quintInOut);
    prev = k.v;
  }
  return value;
};

// Zoom lives in log space so a 1→2 push feels identical to a 4→8 push.
export const zoomTrack = (frame: number, initial: number, keys: Key[]) =>
  Math.exp(track(frame, Math.log(initial), keys.map((k) => ({ ...k, v: Math.log(k.v) }))));
