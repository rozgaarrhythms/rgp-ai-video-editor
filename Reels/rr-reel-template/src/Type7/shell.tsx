import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, FONT, FPS, H, SAFE, TYPE } from './theme';
import { Grid, ramp } from './primitives';

export type SceneProps = { f: number; dur: number };
export type Sliced = { id: string; start: number; end: number };
export type Cap = { start: number; end: number; text: string };

/** Ground plus one drifting grid for the whole film, so it never restarts at a cut. */
export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.stage, overflow: 'hidden' }}>
      <Grid f={frame} />
      {children}
    </AbsoluteFill>
  );
};

/**
 * NOT a <Sequence>, and this is load-bearing (the Type 5 trap). A Sequence
 * rebases useCurrentFrame(), and packets, the speaker and every Clip hang off
 * the film's absolute time. Slicing by frame comparison keeps time global and
 * still hands each scene its local frame as a prop.
 */
export const GraphicsLayer: React.FC<{
  beats: Sliced[]; scenes: Record<string, React.FC<SceneProps>>;
}> = ({ beats, scenes }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {beats.map((b) => {
        const from = Math.round(b.start * FPS);
        const to = Math.round(b.end * FPS);
        if (frame < from || frame >= to) return null;
        const Scene = scenes[b.id];
        return Scene ? <Scene key={b.id} f={frame - from} dur={to - from} /> : null;
      })}
    </AbsoluteFill>
  );
};

/**
 * Subordinate by design: the motion carries the idea, the caption is for
 * silent playback. One fixed line under the card bottom, above the progress
 * ticks. Raised from Jev 2's 25px to TYPE.caption, which reads on a phone.
 */
export const Captions: React.FC<{ caps: Cap[]; show?: boolean }> = ({ caps, show = true }) => {
  const frame = useCurrentFrame();
  if (!show) return null;
  const s = frame / FPS;
  const cap = caps.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const lf = (s - cap.start) * FPS;
  const t = Math.min(ramp(lf, 0, 0.12), 1 - ramp(lf, cap.end - cap.start - 0.08, 0.08));
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: SAFE.bottom - 72, textAlign: 'center', opacity: t }}>
      <span style={{
        fontFamily: FONT.mono, fontSize: TYPE.caption, lineHeight: 1.3, color: 'rgba(255,255,255,0.92)',
        textShadow: '0 2px 12px rgba(0,0,0,0.9)',
      }}>{cap.text}</span>
    </div>
  );
};

/** Chapter ticks on the bottom edge. One per beat, current one lit. */
export const Progress: React.FC<{ beats: Sliced[] }> = ({ beats }) => {
  const s = useCurrentFrame() / FPS;
  return (
    <div style={{
      position: 'absolute', left: 60, right: 60, top: SAFE.bottom + 34,
      display: 'flex', gap: 4, alignItems: 'center',
    }}>
      {beats.map((b) => {
        const on = s >= b.start && s < b.end;
        return (
          <div key={b.id} style={{
            flex: b.end - b.start, height: on ? 4 : 2,
            background: on ? C.red : s >= b.end ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.11)',
          }} />
        );
      })}
    </div>
  );
};

/**
 * Countdown rail, top right, for list-shaped films. Six cells; the live rank
 * is red, done ranks dim, the rest hairline. Appears once the list starts.
 */
export const RankRail: React.FC<{ ranks: { n: number; start: number; end: number }[] }> = ({ ranks }) => {
  const s = useCurrentFrame() / FPS;
  const first = ranks[0].start;
  const last = ranks[ranks.length - 1].end;
  const t = Math.min(ramp((s - first) * FPS, 0, 0.4), 1 - ramp((s - last) * FPS, 0, 0.4));
  if (t <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 60, top: SAFE.top - 4, display: 'flex', gap: 8, opacity: t }}>
      {ranks.map((r) => {
        const on = s >= r.start && s < r.end;
        const done = s >= r.end;
        return (
          <div key={r.n} style={{
            width: 46, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1.5px solid ${on ? C.red : C.faint}`, background: on ? C.red : 'transparent',
            fontFamily: FONT.mono, fontSize: 20, color: on ? '#0A0A0A' : done ? C.dim : C.muted, borderRadius: 3,
          }}>{String(r.n).padStart(2, '0')}</div>
        );
      })}
    </div>
  );
};

export const Handle: React.FC = () => (
  <div style={{
    position: 'absolute', left: 0, right: 0, top: H - 86, textAlign: 'center',
    fontFamily: FONT.mono, fontSize: 20, letterSpacing: '0.22em', color: 'rgba(255,255,255,0.33)',
  }}>@ROZGAARRHYTHMS</div>
);

/** Falloff top and bottom so nothing fights the IG chrome. */
export const Falloff: React.FC = () => (
  <AbsoluteFill style={{
    pointerEvents: 'none',
    background: `linear-gradient(to bottom, ${C.stage} 0%, transparent 9%, transparent 90%, ${C.stage} 100%)`,
  }} />
);
