/**
 * TYPE 4 scenes. The seven things a long-form beat can be.
 *
 *   TALK     Manvendra on camera. Until he records, a black card carrying the
 *            direction, the line and the exact length he has to fill.
 *   PLATE    the cream explainer ground. Twelve layouts, one grammar.
 *   DOC      a real document, floated and tilted, with one line highlighted.
 *   SOURCE   somebody else's footage, chipped and credited.
 *   MONTAGE  the escalation stack. Several sources, one per phrase.
 *   CARD     a full-frame type statement. Used twice in a film, at most.
 *   ENDCARD  the question and the comment trigger.
 */
import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { T4 } from './theme';
import {
  Plate, Stage, Slot, ClipSlot, Chip, Label, Ring, PresenterVideo,
  LowerThird, Highlight, Editorial, rise, window_,
} from './primitives';
import { ASSETS, Beat } from './beats';

type P = Record<string, any>;
const A = (id: string) => ASSETS[id] ?? { file: `MISSING-${id}.png`, note: '', have: false };
const has = (id: string) => Boolean((ASSETS[id] as any)?.have);

/* ══ TALK ═══════════════════════════════════════════════════════════ */

export const TalkScene: React.FC<{ beat: Beat; fps: number }> = ({ beat, fps }) => {
  const f = useCurrentFrame();
  const source = beat.props as P;
  if (typeof source.talk_start === 'number' && typeof source.talk_file === 'string') {
    return (
      <Stage>
        <PresenterVideo file={source.talk_file} start={source.talk_start}
          speed={source.talk_speed ?? 1} />
        <AbsoluteFill style={{
          background: 'linear-gradient(90deg, rgba(0,0,0,0.08), transparent 28%, transparent 72%, rgba(0,0,0,0.08))',
          pointerEvents: 'none',
        }} />
      </Stage>
    );
  }
  const p = rise(f, 0, 8);
  const left = Math.max(0, (beat.dur - f) / fps);
  return (
    <Stage>
      <AbsoluteFill style={{
        border: `3px solid ${T4.stage.accent}33`, margin: 26, borderRadius: 4,
      }} />
      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 26, padding: '0 200px', opacity: p,
      }}>
        <div style={{
          font: `900 15px/1 ${T4.fonts.sans}`, letterSpacing: '.34em',
          color: T4.stage.accent, textTransform: 'uppercase',
        }}>Talking head</div>

        <div style={{
          font: `900 92px/0.98 ${T4.fonts.sans}`, letterSpacing: '-.035em',
          color: T4.stage.ink, textAlign: 'center',
        }}>{beat.id.split('-').slice(-1)[0]} <span style={{ color: T4.stage.faint }}>/</span>{' '}
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{left.toFixed(1)}s</span>
        </div>

        <div style={{
          font: `italic 700 34px/1.25 ${T4.fonts.serif}`, color: T4.stage.accent,
          textAlign: 'center', maxWidth: 900,
        }}>{String((beat.props as P).note ?? '')}</div>

        <div style={{
          font: `500 27px/1.5 ${T4.fonts.sans}`, color: T4.stage.muted,
          textAlign: 'center', maxWidth: 1180, textWrap: 'balance',
        }}>{beat.vo}</div>

        <div style={{
          font: `700 14px/1 ui-monospace, Menlo, monospace`, letterSpacing: '.1em',
          color: T4.stage.faint, marginTop: 6,
        }}>Raw Talking head/{beat.id}.mp4</div>
      </AbsoluteFill>
    </Stage>
  );
};

/** Optional editorial cutaway: begin on camera, then reveal the designed scene. */
export const PresenterCutaway: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const f = useCurrentFrame();
  if (typeof p.presenter_until !== 'number' || typeof p.talk_start !== 'number'
      || typeof p.talk_file !== 'string') return null;
  const out = Math.max(12, Math.round(beat.dur * p.presenter_until));
  const opacity = interpolate(f, [0, 6, Math.max(7, out - 8), out], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: 'none' }}>
      <PresenterVideo file={p.talk_file} start={p.talk_start} speed={p.talk_speed ?? 1} />
    </AbsoluteFill>
  );
};

/* ══ SOURCE ═════════════════════════════════════════════════════════ */

type SourceFit = 'cover' | 'contain';

const sourceIds = (many: unknown, one: unknown): string[] => {
  const list = Array.isArray(many)
    ? many.filter((id): id is string => typeof id === 'string' && id.length > 0)
    : typeof many === 'string' && many.length > 0 ? [many] : [];
  if (list.length > 0) return list;
  return typeof one === 'string' && one.length > 0 ? [one] : [];
};

const SourceClip: React.FC<{
  id: string; frames: number; fit: SourceFit;
}> = ({ id, frames, fit }) => {
  const f = useCurrentFrame();
  const a = A(id);
  const zoom = interpolate(f, [0, Math.max(1, frames - 1)],
    [1, fit === 'contain' ? 1.018 : 1.045], {
      extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
      <ClipSlot file={a.file} have={has(id)} label={a.note} fit={fit} loop />
    </AbsoluteFill>
  );
};

const SourceStill: React.FC<{
  id: string; frames: number; fit: SourceFit;
  highlight?: { x?: number; y?: number; w?: number; h?: number; delay?: number };
}> = ({ id, frames, fit, highlight }) => {
  const f = useCurrentFrame();
  const a = A(id);
  const end = Math.max(1, frames - 1);
  const drift = interpolate(f, [0, end], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const enter = rise(f, 0, Math.min(18, Math.max(1, frames)));
  const showHighlight = highlight
    && Number.isFinite(highlight.x) && Number.isFinite(highlight.y)
    && Number.isFinite(highlight.w);
  return (
    <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
      <div style={{
        position: 'relative', width: '100%', height: '100%',
        opacity: enter,
        transform: `perspective(1900px) rotateY(${-2.4 + drift * 4.2}deg) `
          + `rotateX(${1.2 - drift * 1.8}deg) translate3d(${drift * 10 - 5}px, ${drift * -12}px, 0) `
          + `scale(${fit === 'contain' ? 0.975 + enter * 0.025 : 1.025})`,
        transformOrigin: '50% 48%',
        boxShadow: fit === 'contain' ? '0 42px 90px rgba(0,0,0,0.55)' : undefined,
      }}>
        <Slot file={a.file} have={has(id)} label={a.note}
          width="100%" height="100%" strokeR={0} dark
          style={{ objectFit: fit, filter: 'none' }} />
        {showHighlight ? (
          <Highlight
            x={highlight.x as number} y={highlight.y as number}
            w={highlight.w as number} h={highlight.h ?? 34}
            delay={highlight.delay ?? 18}
          />
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

export const SourceScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const f = useCurrentFrame();
  const clips = sourceIds(p.clips, p.clip);
  const images = sourceIds(p.images, p.image);
  const kind: 'clip' | 'image' = clips.length > 0 ? 'clip' : 'image';
  const rawIds = kind === 'clip' ? clips : images;
  const ids = (rawIds.length > 0 ? rawIds : ['source-media']).slice(0, Math.max(1, beat.dur));
  const fit: SourceFit = p.fit === 'contain' || (kind === 'image' && p.fit !== 'cover')
    ? 'contain' : 'cover';
  const framed = fit === 'contain';
  const callout = typeof p.callout === 'string'
    ? p.callout : typeof p.highlight === 'string' ? p.highlight : undefined;
  const highlight = p.highlight && typeof p.highlight === 'object'
    ? p.highlight as { x?: number; y?: number; w?: number; h?: number; delay?: number }
    : undefined;
  return (
    <Stage>
      {framed ? (
        <AbsoluteFill style={{
          background: 'radial-gradient(85% 78% at 50% 45%, #242426 0%, #090909 76%)',
        }} />
      ) : null}
      <AbsoluteFill style={framed ? {
        left: 48, right: 48, top: 48, bottom: 48,
        width: 'auto', height: 'auto', borderRadius: 7, overflow: 'hidden',
        background: '#111113', border: '1px solid rgba(245,240,232,0.13)',
        boxShadow: '0 38px 100px rgba(0,0,0,0.58)',
      } : undefined}>
        {ids.map((id, i) => {
          const from = Math.floor((i * beat.dur) / ids.length);
          const to = Math.floor(((i + 1) * beat.dur) / ids.length);
          const frames = Math.max(1, to - from);
          return (
            <Sequence key={`${id}-${i}`} from={from} durationInFrames={frames}
              premountFor={Math.min(30, frames)}>
              {kind === 'clip' ? (
                <SourceClip id={id} frames={frames} fit={fit} />
              ) : (
                <SourceStill id={id} frames={frames} fit={fit} highlight={highlight} />
              )}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {p.chip ? (
        <div style={{ position: 'absolute', left: 64, top: 60 }}>
          <Chip text={p.chip} delay={Math.round((p.chip_delay ?? 0.6) * 30)} accent />
        </div>
      ) : null}
      {callout ? (
        <div style={{
          position: 'absolute', right: 64, top: 60, maxWidth: 580,
          opacity: rise(f, Math.round((p.callout_delay ?? 0.9) * 30), 14),
          transform: `translateY(${(1 - rise(f, Math.round((p.callout_delay ?? 0.9) * 30), 14)) * 14}px)`,
          padding: '17px 22px 18px', borderRadius: 3,
          background: T4.highlight, color: T4.plate.ink,
          font: `italic 800 27px/1.18 ${T4.fonts.serif}`,
          boxShadow: '0 18px 46px rgba(0,0,0,0.3)',
        }}>{callout}</div>
      ) : null}
      {p.caveat ? (
        <div style={{ position: 'absolute', left: 64, bottom: 62, maxWidth: 1100 }}>
          <Chip text={p.caveat} delay={Math.round((p.chip_delay ?? 0.6) * 30) + 12}
            style={{ font: `700 22px/1.3 ${T4.fonts.sans}`, letterSpacing: '.04em', textTransform: 'none' }} />
        </div>
      ) : null}
      {p.credit ? (
        <div style={{
          position: 'absolute', right: 42,
          top: p.credit_top ? 42 : undefined, bottom: p.credit_top ? undefined : 42,
          font: `600 16px/1 ${T4.fonts.sans}`, letterSpacing: '.12em',
          color: 'rgba(245,240,232,0.76)', textTransform: 'uppercase',
          padding: '10px 13px', borderRadius: 4, background: 'rgba(8,8,8,0.68)',
        }}>{p.credit}</div>
      ) : null}
    </Stage>
  );
};

export const MontageScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const clips: string[] = p.clips ?? [];
  const chips: string[] = p.chips ?? [];
  const each = Math.floor(beat.dur / Math.max(1, clips.length));
  const f = useCurrentFrame();
  const i = Math.min(clips.length - 1, Math.floor(f / each));
  const local = f - i * each;
  const a = A(clips[i]);
  const fits: SourceFit[] = Array.isArray(p.fits) ? p.fits : [];
  const fit: SourceFit = fits[i] === 'contain' || p.fit === 'contain' ? 'contain' : 'cover';
  return (
    <Stage>
      <AbsoluteFill style={{ opacity: window_(local, each, 4, 4) }}>
        <ClipSlot file={a.file} have={has(clips[i])} label={a.note} fit={fit} loop />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 64, top: 60 }}>
        <Chip key={i} text={chips[i] ?? ''} delay={3} accent />
      </div>
      <div style={{
        position: 'absolute', right: 64, top: 66, display: 'flex', gap: 8,
      }}>
        {clips.map((_, k) => (
          <span key={k} style={{
            width: 34, height: 5, borderRadius: 3,
            background: k <= i ? T4.stage.accent : 'rgba(245,240,232,0.2)',
          }} />
        ))}
      </div>
      {p.caveat ? (
        <div style={{ position: 'absolute', left: 64, bottom: 62, maxWidth: 1100 }}>
          <Chip text={p.caveat} delay={15}
            style={{ font: `700 22px/1.3 ${T4.fonts.sans}`, letterSpacing: '.04em', textTransform: 'none' }} />
        </div>
      ) : null}
      {p.credit ? (
        <div style={{
          position: 'absolute', right: 64, bottom: 62,
          font: `700 17px/1 ${T4.fonts.sans}`, letterSpacing: '.16em',
          color: T4.stage.muted, textTransform: 'uppercase',
        }}>{p.credit}</div>
      ) : null}
    </Stage>
  );
};

/* ══ DOC ════════════════════════════════════════════════════════════ */

export const DocScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const a = A(p.doc);
  const f = useCurrentFrame();
  const e = rise(f, 2, 22);
  const drift = interpolate(f, [0, beat.dur], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const scrolling = p.scroll === true;
  const contentHeight = scrolling ? 1656 : 1035;
  const scrollY = scrolling ? interpolate(f, [0, beat.dur], [0, -(contentHeight - 1035)], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  }) : 0;
  const mark = p.scribble ?? { x: 64, y: 316, w: 790, h: 170 };
  const draw = rise(f, p.scribble_delay ?? 22, 24);
  const path = `M ${mark.x + 10} ${mark.y + mark.h * 0.48} `
    + `C ${mark.x - 8} ${mark.y + 8}, ${mark.x + mark.w * 0.32} ${mark.y - 12}, ${mark.x + mark.w * 0.60} ${mark.y + 2} `
    + `C ${mark.x + mark.w * 0.92} ${mark.y + 5}, ${mark.x + mark.w + 18} ${mark.y + mark.h * 0.34}, ${mark.x + mark.w - 5} ${mark.y + mark.h * 0.65} `
    + `C ${mark.x + mark.w * 0.82} ${mark.y + mark.h + 8}, ${mark.x + mark.w * 0.28} ${mark.y + mark.h + 14}, ${mark.x + 8} ${mark.y + mark.h * 0.72}`;
  return (
    <Stage>
      <AbsoluteFill style={{
        background: 'radial-gradient(80% 70% at 62% 46%, #1D1D1F 0%, #0D0D0D 78%)',
      }} />
      <AbsoluteFill style={{ display: 'grid', placeItems: 'center', padding: 28 }}>
        <div style={{
          position: 'relative',
          width: 1840, height: 1035,
          transform: `perspective(3000px) rotateY(${-2.2 + drift * 3.4}deg) rotateX(${1.1 - drift * 1.5}deg) `
            + `translate3d(${(1 - e) * 36 + drift * 10 - 5}px, ${drift * -8}px, 0) scale(${0.985 + e * 0.015})`,
          opacity: e,
          boxShadow: '0 42px 110px rgba(0,0,0,0.62)',
          background: '#FFFFFF', borderRadius: 5, overflow: 'hidden',
        }}>
          <Slot file={a.file} have={has(p.doc)} label={a.note}
            width="100%" height={contentHeight} strokeR={0} dark
            style={{
              position: 'absolute', left: 0, top: 0, objectFit: 'cover',
              objectPosition: 'top center', filter: 'none', transform: `translateY(${scrollY}px)`,
            }} />
          {has(p.doc) ? (
            <svg viewBox={`0 0 1840 ${contentHeight}`} style={{
              position: 'absolute', left: 0, top: 0, width: '100%', height: contentHeight,
              pointerEvents: 'none', transform: `translateY(${scrollY}px)`,
            }}>
              <path d={path} fill="none" stroke={T4.highlight} strokeWidth={15}
                strokeLinecap="round" strokeLinejoin="round" pathLength={1}
                strokeDasharray={`${draw} ${1 - draw}`} opacity={0.9}
                style={{ filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.12))' }} />
              <path d={`M ${mark.x + 22} ${mark.y + mark.h + 4} Q ${mark.x + mark.w * 0.46} ${mark.y + mark.h + 20} ${mark.x + mark.w - 18} ${mark.y + mark.h - 2}`}
                fill="none" stroke={T4.highlight} strokeWidth={8} strokeLinecap="round"
                pathLength={1} strokeDasharray={`${Math.max(0, draw - 0.18)} ${1 - Math.max(0, draw - 0.18)}`}
                opacity={0.82} />
            </svg>
          ) : null}
        </div>
      </AbsoluteFill>
    </Stage>
  );
};

/* ══ CARD / ENDCARD ═════════════════════════════════════════════════ */

export const CardScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const lines: string[] = p.lines ?? [];
  const f = useCurrentFrame();
  return (
    <Stage>
      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: 18,
      }}>
        {lines.map((l, i) => (
          <React.Fragment key={l}>
            {i > 0 ? (
              <span style={{
                font: `300 74px/1 ${T4.fonts.sans}`, color: T4.stage.accent,
                opacity: rise(f, 6 + i * 12 - 6, 10),
              }}>{p.sep ?? '≠'}</span>
            ) : null}
            <span style={{
              font: `900 92px/1 ${T4.fonts.sans}`, letterSpacing: '-.04em',
              color: T4.stage.ink, opacity: rise(f, i * 12, 12),
              transform: `translateY(${(1 - rise(f, i * 12, 12)) * 18}px)`,
              display: 'inline-block',
            }}>{l}</span>
          </React.Fragment>
        ))}
      </AbsoluteFill>
      <div style={{
        position: 'absolute', left: 0, right: 0, bottom: 190, textAlign: 'center',
        opacity: rise(f, 44, 14),
      }}>
        <Editorial size={40} color={T4.stage.muted}>{p.foot}</Editorial>
      </div>
    </Stage>
  );
};

export const EndCardScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const f = useCurrentFrame();
  return (
    <Stage>
      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 48, padding: '0 180px',
      }}>
        <div style={{
          font: `900 62px/1.22 ${T4.fonts.sans}`, letterSpacing: '-.028em',
          color: T4.stage.ink, textAlign: 'center', whiteSpace: 'pre-line',
          opacity: rise(f, 4, 20),
        }}>{p.question}</div>
        {p.show_cta === false ? (
          <div style={{ opacity: rise(f, 34, 16), width: 86, height: 5, background: T4.stage.accent }} />
        ) : (
          <div style={{ opacity: rise(f, 34, 16), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 86, height: 5, background: T4.stage.accent }} />
            <span style={{
              font: `900 31px/1 ${T4.fonts.sans}`, letterSpacing: '.08em',
              color: T4.stage.ink, textTransform: 'uppercase',
            }}>{p.cta ?? 'Subscribe + follow'}</span>
            <span style={{
              font: `600 18px/1 ${T4.fonts.sans}`, letterSpacing: '.16em',
              color: T4.stage.muted, textTransform: 'uppercase',
            }}>{p.cta_sub ?? 'for more research-led AI stories'}</span>
          </div>
        )}
      </AbsoluteFill>
    </Stage>
  );
};

/**
 * OUTRO. The last beat of the film: Manvendra signing off to camera, resolving into
 * the call to action.
 *
 * He leaves before his own clip does. The sign-off is the last four seconds of
 * a 104s recording, and the beat runs 2.5s past it so the card has room to
 * land, which is longer than the footage has left. Fading him out during the
 * first second of that hold means the end card is never waiting on a frozen or
 * missing frame, and it reads as a deliberate resolve rather than a run-out.
 */
export const OutroScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const f = useCurrentFrame();
  const hold = Math.round((typeof p.hold_s === 'number' ? p.hold_s : 2.5) * 30);
  const out = Math.max(12, beat.dur - hold);

  const presenter = interpolate(f, [0, 8, out, out + 26], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const veil = interpolate(f, [out - 18, out + 20], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const card = interpolate(f, [out + 6, out + 30], [0, 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  return (
    <Stage>
      {typeof p.talk_start === 'number' && typeof p.talk_file === 'string' ? (
        <AbsoluteFill style={{ opacity: presenter }}>
          <PresenterVideo file={p.talk_file} start={p.talk_start}
            speed={p.talk_speed ?? 1} />
        </AbsoluteFill>
      ) : null}

      <AbsoluteFill style={{ background: T4.stage.ground, opacity: veil }} />

      <AbsoluteFill style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', gap: 16, opacity: card,
      }}>
        <div style={{
          width: 86, height: 5, background: T4.stage.accent,
          transform: `scaleX(${0.3 + card * 0.7})`,
        }} />
        <span style={{
          font: `900 46px/1 ${T4.fonts.sans}`, letterSpacing: '.06em',
          color: T4.stage.ink, textTransform: 'uppercase', marginTop: 10,
        }}>{p.cta ?? 'Subscribe + follow'}</span>
        <span style={{
          font: `600 20px/1 ${T4.fonts.sans}`, letterSpacing: '.18em',
          color: T4.stage.muted, textTransform: 'uppercase',
        }}>{p.cta_sub ?? 'for more research-led AI stories'}</span>
      </AbsoluteFill>
    </Stage>
  );
};

/* ══ PLATE ══════════════════════════════════════════════════════════ */

const Cut: React.FC<{ id: string; size?: number; delay?: number; style?: React.CSSProperties }> =
  ({ id, size = 380, delay = 0, style }) => {
    const f = useCurrentFrame();
    const p = rise(f, delay, 16);
    const a = A(id);
    return (
      <div style={{
        opacity: p, transform: `translateY(${(1 - p) * 22}px) scale(${0.94 + p * 0.06})`, ...style,
      }}>
        <Slot file={a.file} have={has(id)} label={a.note} width={size} height={size} />
      </div>
    );
  };

/**
 * Horizontal group, centred in frame.
 *
 * `flexDirection: 'row'` is not redundant. Remotion's AbsoluteFill sets
 * `flex-direction: column` in its own base style, so omitting it silently
 * stacks every node vertically.
 */
const Row: React.FC<{ children: React.ReactNode; gap?: number; style?: React.CSSProperties }> =
  ({ children, gap = 96, style }) => (
    <AbsoluteFill style={{
      display: 'flex', flexDirection: 'row',
      alignItems: 'center', justifyContent: 'center', gap, ...style,
    }}>{children}</AbsoluteFill>
  );

/**
 * The connector between two nodes in a Row.
 *
 * Inline rather than absolutely positioned: flex decides where the nodes are,
 * and a percentage-pinned overlay cannot know that. It draws itself on, dash by
 * dash, then puts the head on.
 */
const Arrow: React.FC<{ delay?: number; w?: number }> = ({ delay = 0, w = 120 }) => {
  const f = useCurrentFrame();
  const p = rise(f, delay, 18);
  return (
    <svg width={w} height={26} viewBox={`0 0 ${w} 26`} style={{ flex: 'none', overflow: 'visible' }}>
      <defs>
        <marker id={`ah${w}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 z" fill={T4.plate.accent} />
        </marker>
      </defs>
      <line
        x1={4} y1={13} x2={4 + (w - 16) * p} y2={13}
        stroke={T4.plate.accent} strokeWidth={3.5}
        strokeDasharray="9 8" strokeLinecap="round"
        markerEnd={p > 0.94 ? `url(#ah${w})` : undefined}
      />
    </svg>
  );
};

const Stack: React.FC<{ children: React.ReactNode; gap?: number }> = ({ children, gap = 18 }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap }}>{children}</div>
);

export const PlateScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const f = useCurrentFrame();

  switch (p.layout) {
    case 'counters': {
      const cs: [string, string][] = p.counters ?? [];
      return (
        <Plate>
          <Row gap={120}>
            <Cut id={p.hero} size={470} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 46 }}>
              {cs.map(([n, l], i) => {
                const a = rise(f, 12 + i * 10, 20);
                return (
                  <div key={l} style={{ opacity: a, transform: `translateX(${(1 - a) * 26}px)` }}>
                    <div style={{
                      font: `900 104px/0.92 ${T4.fonts.sans}`, letterSpacing: '-.045em',
                      color: T4.plate.accent, fontVariantNumeric: 'tabular-nums',
                    }}>{n}</div>
                    <div style={{
                      font: `900 24px/1 ${T4.fonts.sans}`, letterSpacing: '.2em',
                      color: T4.plate.muted, textTransform: 'uppercase', marginTop: 8,
                    }}>{l}</div>
                  </div>
                );
              })}
            </div>
          </Row>
        </Plate>
      );
    }

    case 'pipeline': {
      const nodes: [string, string][] = p.nodes ?? [];
      return (
        <Plate>
          <Row gap={40}>
            {nodes.map(([id, lab], i) => (
              <React.Fragment key={lab}>
                {i > 0 ? <Arrow delay={i * 12} w={120} /> : null}
                <Stack>
                  <Cut id={id} size={300} delay={i * 12} />
                  <Label text={lab} delay={i * 12 + 8} size={21} accent={i === nodes.length - 1} />
                </Stack>
              </React.Fragment>
            ))}
          </Row>
        </Plate>
      );
    }

    case 'row': {
      const nodes: [string, string][] = p.nodes ?? [];
      return (
        <Plate>
          <Row gap={54}>
            {nodes.map(([id, lab], i) => (
              <React.Fragment key={lab}>
                {i > 0 ? <Arrow delay={i * 12 + 6} w={150} /> : null}
                <Stack>
                  <Cut id={id} size={360} delay={i * 12} />
                  <Label text={lab} delay={i * 12 + 8} />
                </Stack>
              </React.Fragment>
            ))}
          </Row>
        </Plate>
      );
    }

    case 'definition':
      return (
        <Plate>
          <Row gap={110}>
            <Cut id={p.hero} size={430} />
            <div style={{ maxWidth: 720 }}>
              <div style={{
                font: `900 78px/1 ${T4.fonts.sans}`, letterSpacing: '-.035em',
                color: T4.plate.ink, opacity: rise(f, 8, 16),
              }}>{p.term}</div>
              <div style={{
                width: 108, height: 6, background: T4.plate.accent, margin: '22px 0',
                transform: `scaleX(${rise(f, 18, 16)})`, transformOrigin: 'left',
              }} />
              <div style={{ opacity: rise(f, 24, 16) }}>
                <Editorial size={44} color={T4.plate.muted}>{p.gloss}</Editorial>
              </div>
            </div>
          </Row>
        </Plate>
      );

    case 'bignum':
      return (
        <Plate>
          <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
            <Cut id={p.hero} size={620} style={{ position: 'absolute', opacity: 0.3 }} />
            <Stack gap={6}>
              <div style={{
                font: `900 190px/0.9 ${T4.fonts.sans}`, letterSpacing: '-.05em',
                color: T4.plate.accent, opacity: rise(f, 6, 18),
                transform: `scale(${0.9 + rise(f, 6, 18) * 0.1})`,
              }}>{p.big}</div>
              <Label text={p.sub} delay={22} size={28} />
            </Stack>
          </AbsoluteFill>
        </Plate>
      );

    case 'split': {
      const [lt, lb] = p.left as [string, string];
      const [rt, rb] = p.right as [string, string];
      const col = (t: string, b: string, d: number, accent: boolean) => (
        <div style={{ width: 620, textAlign: 'center', opacity: rise(f, d, 16) }}>
          <div style={{
            font: `900 62px/1 ${T4.fonts.sans}`, letterSpacing: '-.03em',
            color: accent ? T4.plate.accent : T4.plate.ink,
          }}>{t}</div>
          <div style={{ marginTop: 20 }}>
            <Editorial size={36} color={T4.plate.muted}>{b}</Editorial>
          </div>
        </div>
      );
      return (
        <Plate>
          <Row gap={0}>
            {col(lt, lb, 6, false)}
            <div style={{
              width: 2, height: 320, background: T4.plate.grid,
              transform: `scaleY(${rise(f, 14, 18)})`,
            }} />
            {col(rt, rb, 18, true)}
          </Row>
        </Plate>
      );
    }

    case 'compare': {
      const [lid, llab] = p.left as [string, string];
      const [rid, rlab] = p.right as [string, string];
      return (
        <Plate>
          <Row gap={130}>
            <Stack><Cut id={lid} size={420} /><Label text={llab} delay={10} size={20} /></Stack>
            <Stack><Cut id={rid} size={420} delay={14} /><Label text={rlab} delay={24} size={20} accent /></Stack>
          </Row>
        </Plate>
      );
    }

    case 'three-up': {
      const cols: [string, string][] = p.columns ?? [];
      return (
        <Plate>
          <Row gap={72}>
            {cols.map(([t, b], i) => (
              <div key={t} style={{
                width: 480, opacity: rise(f, i * 11, 16),
                transform: `translateY(${(1 - rise(f, i * 11, 16)) * 20}px)`,
                textAlign: 'center', padding: '38px 26px',
                border: `2px solid ${T4.plate.grid}`, borderRadius: 5,
                background: 'rgba(255,255,255,0.55)',
              }}>
                <div style={{
                  font: `900 40px/1.05 ${T4.fonts.sans}`, letterSpacing: '-.02em',
                  color: T4.plate.accent,
                }}>{t}</div>
                <div style={{
                  marginTop: 14, font: `500 27px/1.3 ${T4.fonts.sans}`, color: T4.plate.muted,
                }}>{b}</div>
              </div>
            ))}
          </Row>
        </Plate>
      );
    }

    case 'radial': {
      const spokes: string[] = p.spokes ?? [];
      const R = 330;
      return (
        <Plate>
          <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
            <Cut id={p.hero} size={460} />
          </AbsoluteFill>
          {spokes.map((s, i) => {
            const ang = (-90 + (360 / spokes.length) * i) * (Math.PI / 180);
            const x = 960 + Math.cos(ang) * R * 1.42;
            const y = 540 + Math.sin(ang) * R;
            const a = rise(f, 14 + i * 5, 14);
            return (
              <div key={s} style={{
                position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)',
                opacity: a,
              }}>
                <Label text={s} size={22} accent={i > 3} />
              </div>
            );
          })}
        </Plate>
      );
    }

    case 'strikelist': {
      const items: string[] = p.items ?? [];
      return (
        <Plate>
          <Row gap={110}>
            <Cut id={p.hero} size={400} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {items.map((it, i) => {
                const a = rise(f, 10 + i * 8, 12);
                const s = rise(f, 18 + i * 8, 12);
                return (
                  <div key={it} style={{ position: 'relative', opacity: a }}>
                    <span style={{
                      font: `900 46px/1.15 ${T4.fonts.sans}`, letterSpacing: '-.02em',
                      color: T4.plate.ink,
                    }}>{it}</span>
                    <span style={{
                      position: 'absolute', left: -6, right: -6, top: '52%', height: 5,
                      background: T4.plate.accent, transform: `scaleX(${s})`, transformOrigin: 'left',
                    }} />
                  </div>
                );
              })}
            </div>
          </Row>
        </Plate>
      );
    }

    case 'bucket': {
      const fill = rise(f, 10, 40);
      const fired = fill > 0.86;
      return (
        <Plate>
          <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <Cut id={p.hero} size={430} />
              <div style={{
                position: 'absolute', left: '50%', top: -66, transform: 'translateX(-50%)',
                font: `900 34px/1 ${T4.fonts.sans}`, letterSpacing: '.14em',
                color: fired ? T4.plate.accent : T4.plate.faint, textTransform: 'uppercase',
              }}>{fired ? 'fires' : 'filling'}</div>
            </div>
          </AbsoluteFill>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center' }}>
            <Label text={p.caption} delay={20} size={24} />
          </div>
          <Ring x={960} y={540} r={330} delay={10} to={fill * 0.95}
            color={fired ? T4.plate.accent : '#3FD44E'} track="rgba(90,80,66,0.22)" />
        </Plate>
      );
    }

    case 'escalate': {
      const steps: [string, string][] = p.steps ?? [];
      return (
        <Plate>
          <Row gap={36}>
            {steps.map(([id, lab], i) => (
              <React.Fragment key={lab}>
                {i > 0 ? <Arrow delay={i * 14 + 8} w={110} /> : null}
                <Stack>
                  <Cut id={id} size={240 + i * 80} delay={i * 14} />
                  <Label text={lab} delay={i * 14 + 10} size={24} accent={i === steps.length - 1} />
                </Stack>
              </React.Fragment>
            ))}
          </Row>
        </Plate>
      );
    }

    default:
      return (
        <Plate>
          <AbsoluteFill style={{ display: 'grid', placeItems: 'center' }}>
            <Label text={`layout "${String(p.layout)}" not implemented`} size={30} accent />
          </AbsoluteFill>
        </Plate>
      );
  }
};

export const ExpertScene: React.FC<{ beat: Beat }> = ({ beat }) => {
  const p = beat.props as P;
  const a = A(p.clip);
  return (
    <Stage>
      <ClipSlot file={a.file} have={has(p.clip)} label={a.note} />
      <LowerThird lines={p.lines ?? []} delay={Math.round((p.delay ?? 0.7) * 30)} />
    </Stage>
  );
};
