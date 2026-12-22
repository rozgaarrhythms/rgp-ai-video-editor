/**
 * PROMPT REVEAL, Type 3. "Here is the video, and here is the prompt that made it."
 *
 * CANONICAL COPY. The builder in ../../../app/ renders against this file, and
 * app/index.html mirrors the SPEC numbers below to draw its live preview. Change
 * a coordinate here and change it there too, or the preview starts lying.
 * A second copy lives in the RR repo at Reels/rr-reel-template/src/PromptReveal
 * for Remotion Studio work; this one wins.
 *
 * A static four-zone board. Nothing about the layout moves after the first
 * three-quarters of a second, because the format's whole job is to be legible
 * at a glance on a phone while one thing scrolls.
 *
 * The four zones and the reason each exists:
 *
 *   MAIN VIDEO       the proof. The thing people already commented on.
 *   COMMENT PROMPT   the instruction. The literal DM automation trigger word,
 *                    set louder than anything else on the board.
 *   REFERENCE ASSETS the credibility. Shows this was a real setup with named
 *                    elements, not a lucky one-shot generation.
 *   PROMPT           the payoff, scrolling. Nobody reads it and nobody is meant
 *                    to. Its job is to be visibly enormous, so that commenting
 *                    is obviously cheaper than reconstructing it.
 *
 * Every coordinate below is pinned to the Instagram Reels safe zones measured
 * off `Safeguarding Rules/04-Safe-zone-guide.png`: 250 top, 70 left, 55 right
 * above y=860, and 193 right below it, where the like/comment/share rail sits.
 * That rail is why the bottom half is narrower than the top half. Widening the
 * bottom row past x=887 puts the prompt underneath the share button.
 */
import React from 'react';
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { META, PROMPT } from './data';

export const FPS = 30;
export const TOTAL_FRAMES = Math.round(META.main.duration * FPS);

const C = {
  stage: '#0A0A0B',
  card: '#131318',
  line: '#26262E',
  label: '#6E6E76',
  faint: '#4A4A54',
  body: '#7E7E88',
  bright: '#C6C6D0',
  ink: BRAND.colors.ink,
  cream: BRAND.colors.cream,
  red: BRAND.colors.signal,
};

const MONO = '"Menlo", "SF Mono", ui-monospace, monospace';

/** The safe-zone grid. Everything on the board resolves to one of these. */
export const SPEC = {
  safe: { top: 250, left: 70, rightTop: 55, rightBottom: 193, bottom: 420 },

  head: { y: 258, size: 22, track: '0.22em' },
  video: { x: 70, y: 312, w: 955, h: 537, radius: 8 },

  bar: { x: 70, y: 876, w: 817, h: 124, size: 62, pulse: 0.012 },

  ref: {
    x: 70, w: 378, labelY: 1028,
    capH: 22,
    // One row per asset count the format supports. Two is the 003 layout,
    // unchanged to the pixel. One asset takes the whole column and reads as a
    // full-height plate; three splits the same column three ways. The column
    // always starts at 1070 so the reference and prompt headers sit on one line.
    layout: {
      1: { tops: [1070], h: 396 },
      2: { tops: [1070, 1290], h: 180 },
      3: { tops: [1070, 1214, 1358], h: 116 },
    } as Record<number, { tops: number[]; h: number }>,
  },

  prompt: {
    x: 472, w: 415, labelY: 1028,
    viewY: 1070, viewH: 412,
    pad: 14, size: 15, lineH: 23,
    // Menlo advances at exactly 0.6em, so the wrap column is arithmetic rather
    // than measured. The text renders with whiteSpace:'pre' and is wrapped in
    // JS below, which is what makes the scroll distance exact without a layout
    // pass: total height is lines * lineH, full stop.
    charW: 0.6,
    holdIn: 0.5, holdOut: 0.35,
  },

  buildIn: { stagger: [0, 4, 7, 10], rise: 18 },
};

/* ── prompt wrapping ─────────────────────────────────────────────────────── */

type Kind = 'head' | 'shot' | 'body' | 'blank';
type Line = { text: string; kind: Kind; key?: string };

const SECTION = /^(@[\w\s@_]+|[A-Z][A-Z /]+:)/;
const SHOT = /^\[\d+\]/;

/** Greedy word wrap at a fixed column. Long tokens are hard-broken. */
const wrap = (text: string, cols: number): string[] => {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    if (!line) {
      line = word;
    } else if (line.length + 1 + word.length <= cols) {
      line += ' ' + word;
    } else {
      out.push(line);
      line = word;
    }
    while (line.length > cols) {
      out.push(line.slice(0, cols));
      line = line.slice(cols);
    }
  }
  if (line) out.push(line);
  return out.length ? out : [''];
};

const buildLines = (src: string, cols: number): Line[] => {
  const out: Line[] = [];
  for (const raw of src.split('\n')) {
    if (!raw.trim()) {
      out.push({ text: '', kind: 'blank' });
      continue;
    }
    const kind: Kind = SHOT.test(raw) ? 'shot' : SECTION.test(raw) ? 'head' : 'body';
    const pieces = wrap(raw, cols);
    pieces.forEach((text, i) => {
      if (i === 0 && kind === 'head') {
        const m = raw.match(SECTION);
        out.push({ text, kind, key: m ? m[0] : undefined });
      } else {
        out.push({ text, kind: i === 0 ? kind : kind === 'head' ? 'head' : 'body' });
      }
    });
  }
  return out;
};

const COLS = Math.floor(
  (SPEC.prompt.w - SPEC.prompt.pad * 2) / (SPEC.prompt.size * SPEC.prompt.charW)
);
const LINES = buildLines(PROMPT, COLS);
const CONTENT_H = LINES.length * SPEC.prompt.lineH;

/* ── shared bits ─────────────────────────────────────────────────────────── */

/** Staggered rise. Index into SPEC.buildIn.stagger picks the zone's delay. */
const useEnter = (zone: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = spring({
    frame: frame - SPEC.buildIn.stagger[zone],
    fps,
    config: { damping: 200, mass: 0.6 },
    durationInFrames: 18,
  });
  return {
    opacity: t,
    transform: `translateY(${(1 - t) * SPEC.buildIn.rise}px)`,
  };
};

const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({
  children,
  color = C.label,
}) => (
  <div
    style={{
      font: `500 ${SPEC.head.size}px ${MONO}`,
      letterSpacing: SPEC.head.track,
      color,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </div>
);

/* ── zones ───────────────────────────────────────────────────────────────── */

/**
 * The video sits at full safe width because above y=860 the only chrome is the
 * 55px right inset. This is the one zone that gets the whole frame.
 */
const MainVideo: React.FC = () => {
  const enter = useEnter(0);
  const right = 1080 - SPEC.safe.rightTop;
  return (
    <div style={{ ...enter, position: 'absolute', inset: 0 }}>
      <div
        style={{
          position: 'absolute',
          left: SPEC.video.x,
          right: SPEC.safe.rightTop,
          top: SPEC.head.y,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <Label>Main Video</Label>
        <div
          style={{
            font: `500 19px ${MONO}`,
            letterSpacing: '0.14em',
            color: C.faint,
            textTransform: 'uppercase',
          }}
        >
          {META.model} · {Math.round(META.main.duration)}s · 16:9
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: SPEC.video.x,
          top: SPEC.video.y,
          width: right - SPEC.video.x,
          height: SPEC.video.h,
          borderRadius: SPEC.video.radius,
          overflow: 'hidden',
          border: `1px solid ${C.line}`,
          background: '#000',
        }}
      >
        <OffthreadVideo
          src={staticFile('prompt-reveal/main.mp4')}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    </div>
  );
};

/**
 * The trigger. Solid red, black type, and the trigger word itself boxed out in
 * reverse so it survives being screenshotted, muted, or watched at arm's length.
 * The word inside the box has to be the exact word the caption asks for, because
 * it is what the DM automation matches on.
 */
const CommentBar: React.FC = () => {
  const enter = useEnter(1);
  const frame = useCurrentFrame();
  const pulse = 1 + SPEC.bar.pulse * (0.5 - 0.5 * Math.cos((frame / FPS) * 2 * Math.PI * 0.8));
  const sheen = ((frame / FPS) % 2.6) / 2.6;

  return (
    <div
      style={{
        ...enter,
        position: 'absolute',
        left: SPEC.bar.x,
        top: SPEC.bar.y,
        width: SPEC.bar.w,
        height: SPEC.bar.h,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: C.red,
          borderRadius: 6,
          transform: `scale(${pulse})`,
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          paddingLeft: 34,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -40,
            bottom: -40,
            width: 120,
            left: `${sheen * 140 - 20}%`,
            background:
              'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.26) 50%, rgba(255,255,255,0) 100%)',
            transform: 'skewX(-14deg)',
          }}
        />
        <span
          style={{
            font: `900 ${SPEC.bar.size}px ${BRAND.fonts.sans}`,
            color: C.stage,
            letterSpacing: '-0.02em',
          }}
        >
          COMMENT
        </span>
        <span
          style={{
            font: `900 ${SPEC.bar.size}px ${BRAND.fonts.sans}`,
            color: C.cream,
            letterSpacing: '-0.02em',
            background: C.stage,
            borderRadius: 5,
            padding: '6px 20px 12px',
            lineHeight: 1,
          }}
        >
          {META.trigger}
        </span>
      </div>
    </div>
  );
};

const RefTile: React.FC<{
  ref_: (typeof META.references)[number];
  top: number;
  h: number;
}> = ({ ref_, top, h }) => (
  <>
    <div
      style={{
        position: 'absolute',
        left: SPEC.ref.x,
        top,
        width: SPEC.ref.w,
        height: h,
        background: C.card,
        border: `1px solid ${C.line}`,
        borderRadius: 6,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Img
        src={staticFile(`prompt-reveal/ref-${ref_.name}.png`)}
        style={{ width: '100%', height: '100%', objectFit: ref_.fit as 'cover' | 'contain' }}
      />
    </div>
    <div
      style={{
        position: 'absolute',
        left: SPEC.ref.x,
        top: top + h + 6,
        width: SPEC.ref.w,
        font: `500 17px ${MONO}`,
        color: C.faint,
        display: 'flex',
        gap: 8,
      }}
    >
      <span style={{ color: C.cream }}>@{ref_.element}</span>
      <span>{ref_.kind.toUpperCase()}</span>
    </div>
  </>
);

/**
 * The element names are shown verbatim (`@2_manny`, `@rs_200`) because they are
 * the same handles that appear inside the prompt text scrolling to the right.
 * Someone who runs the prompt has to create elements under those names for it to
 * resolve, so showing them is instruction, not decoration.
 */
const References: React.FC = () => {
  const enter = useEnter(2);
  const L = SPEC.ref.layout[META.references.length] ?? SPEC.ref.layout[2];
  return (
    <div style={{ ...enter, position: 'absolute', inset: 0 }}>
      <div style={{ position: 'absolute', left: SPEC.ref.x, top: SPEC.ref.labelY }}>
        <Label>Reference Assets</Label>
      </div>
      {META.references.map((r, i) => (
        <RefTile key={r.name} ref_={r} top={L.tops[i]} h={L.h} />
      ))}
    </div>
  );
};

/**
 * The credits scroll.
 *
 * Eased rather than linear, and deliberately so: the head of the prompt
 * (ENVIRONMENT, SUBJECT, OUTFIT) and its tail (NEGATIVE PROMPT) crawl slowly
 * enough to actually read, while the twenty numbered shots in the middle blur
 * past. That is the correct emphasis. The middle is what makes the prompt look
 * long; the ends are what make it look considered.
 */
const PromptScroll: React.FC = () => {
  const enter = useEnter(3);
  const frame = useCurrentFrame();
  const p = SPEC.prompt;

  const distance = Math.max(0, CONTENT_H - (p.viewH - p.pad * 2));
  const from = p.holdIn * FPS;
  const to = TOTAL_FRAMES - p.holdOut * FPS;
  const raw = interpolate(frame, [from, to], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = raw < 0.5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
  const offset = -eased * distance;

  return (
    <div style={{ ...enter, position: 'absolute', inset: 0 }}>
      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.labelY,
          width: p.w,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
        }}
      >
        <Label color={C.cream}>Prompt</Label>
        <div style={{ font: `500 17px ${MONO}`, color: C.faint, letterSpacing: '0.1em' }}>
          {META.prompt_chars.toLocaleString('en-US')} CH
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.viewY,
          width: p.w,
          height: p.viewH,
          background: C.card,
          border: `1px solid ${C.line}`,
          borderRadius: 6,
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: p.pad, transform: `translateY(${offset}px)` }}>
          {LINES.map((l, i) => (
            <div
              key={i}
              style={{
                height: p.lineH,
                font: `400 ${p.size}px ${MONO}`,
                whiteSpace: 'pre',
                color:
                  l.kind === 'shot' ? C.red : l.kind === 'head' ? C.bright : C.body,
                letterSpacing: 0,
              }}
            >
              {l.key ? (
                <>
                  <span style={{ color: C.red }}>{l.key}</span>
                  {l.text.slice(l.key.length)}
                </>
              ) : (
                l.text
              )}
            </div>
          ))}
        </div>

        {/* Soft ends, so lines dissolve at the edges instead of being guillotined. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background: `linear-gradient(to bottom, ${C.card} 0%, rgba(19,19,24,0) 9%, rgba(19,19,24,0) 91%, ${C.card} 100%)`,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: p.x,
          top: p.viewY + p.viewH + 8,
          width: p.w,
          height: 4,
          background: C.line,
          borderRadius: 2,
          overflow: 'hidden',
        }}
      >
        <div style={{ width: `${eased * 100}%`, height: '100%', background: C.red }} />
      </div>
    </div>
  );
};

/* ── board ───────────────────────────────────────────────────────────────── */

export const PromptReveal: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{ background: C.stage }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.line} 1px, transparent 1px)`,
          backgroundSize: '34px 34px',
          opacity: 0.35,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(120% 55% at 50% 22%, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0) 60%)',
        }}
      />
      <MainVideo />
      <CommentBar />
      <References />
      <PromptScroll />
    </AbsoluteFill>
  );
};
