import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { Card, Connector, Enter, Label, Plate, ramp } from '../DesignSkills/primitives';
import { BAND, C, EASE, FONT, MOTION_H, MOTION_W } from '../DesignSkills/theme';

export type SceneProps = { frame: number; dur: number };

const Zone: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: BAND.motionLeft,
      top: BAND.motionTop,
      width: MOTION_W,
      height: MOTION_H,
      ...style,
    }}
  >
    {children}
  </div>
);

const asset = (n: string): string => staticFile(`videouse/${n}`);

/** Shared waveform. `smooth` flattens the transient that the script calls a pop. */
const Wave: React.FC<{
  width: number;
  height: number;
  seed?: number;
  spikeAt?: number;
  smooth?: number;
  color?: string;
}> = ({ width, height, seed = 1, spikeAt, smooth = 0, color = C.borderHi }) => {
  const bars = Math.floor(width / 7);
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      {Array.from({ length: bars }).map((_, i) => {
        const n = Math.abs(Math.sin((i + 1) * 12.9898 * seed) * 43758.5453) % 1;
        let h = (0.24 + n * 0.62) * height;
        if (spikeAt !== undefined) {
          const d = Math.abs(i / bars - spikeAt);
          if (d < 0.012) h = height * (1 - smooth * 0.72);
        }
        return (
          <rect
            key={i}
            x={i * 7}
            y={(height - h) / 2}
            width={4}
            height={h}
            rx={2}
            fill={color}
          />
        );
      })}
    </svg>
  );
};

const Headline: React.FC<{ children: React.ReactNode; size?: number }> = ({
  children,
  size = 50,
}) => (
  <span
    style={{
      fontFamily: FONT.black,
      fontWeight: 900,
      fontSize: size,
      color: C.ink,
      letterSpacing: '-0.02em',
    }}
  >
    {children}
  </span>
);

/* ── 00 · HOOK ─────────────────────────────────────────────────────────── */

export const Hook: React.FC<SceneProps> = ({ frame }) => {
  const killTimeline = ramp(frame, 3.48, 0.42, EASE.inOut);
  const killPresets = ramp(frame, 4.36, 0.4, EASE.inOut);

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 244, left: 0, right: 0, textAlign: 'center' }}>
        <Enter frame={frame} delay={0} dur={0.6} y={26}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 18 }}>
            <span
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 92,
                color: C.ink,
                background: C.red,
                padding: '2px 18px 10px',
                letterSpacing: '-0.03em',
                lineHeight: 1,
              }}
            >
              EDIT A VIDEO
            </span>
            <span
              style={{
                fontFamily: FONT.serif,
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 104,
                color: C.ink,
                lineHeight: 1,
              }}
            >
              by talking
            </span>
          </div>
        </Enter>
        <Enter frame={frame} delay={0.26} dur={0.6} y={18}>
          <div style={{ marginTop: 20 }}>
            <Label size={36} weight={700} color={C.ink} spacing={0.05}>
              Just tell Claude what you want
            </Label>
          </div>
        </Enter>
      </div>

      <Enter frame={frame} delay={0.5} dur={0.9} y={40} scaleFrom={1.06}>
        <div
          style={{
            position: 'absolute',
            left: BAND.motionLeft,
            top: 452,
            width: MOTION_W,
            height: 250,
            overflow: 'hidden',
            borderRadius: 16,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)',
          }}
        >
          <img
            src={asset('hook_object.png')}
            style={{ width: '100%', transform: 'translateY(-30%)', opacity: 0.78, filter: 'contrast(1.14)' }}
          />
        </div>
      </Enter>

      {/* The two things the format removes, shown then struck. */}
      <div style={{ position: 'absolute', left: BAND.motionLeft, top: 732, width: MOTION_W }}>
        <Enter frame={frame} delay={1.1} dur={0.5} y={22}>
          <div style={{ position: 'relative', filter: `grayscale(${killTimeline})`, opacity: 1 - killTimeline * 0.5 }}>
            <div style={{ display: 'flex', gap: 6, height: 74 }}>
              {[0.16, 0.1, 0.24, 0.08, 0.19, 0.13, 0.1].map((w, i) => (
                <div
                  key={i}
                  style={{
                    width: `${w * 100}%`,
                    background: i % 2 ? C.cardHi : C.card,
                    border: `1.5px solid ${C.border}`,
                    borderRadius: 6,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 37,
                width: MOTION_W * killTimeline,
                height: 6,
                background: C.red,
                borderRadius: 3,
                boxShadow: `0 0 24px ${C.red}`,
              }}
            />
          </div>
        </Enter>

        <Enter frame={frame} delay={1.35} dur={0.5} y={22}>
          <div
            style={{
              position: 'relative',
              marginTop: 26,
              display: 'flex',
              gap: 14,
              filter: `grayscale(${killPresets})`,
              opacity: 1 - killPresets * 0.5,
            }}
          >
            {['Preset 01', 'Preset 02', 'LUT pack', 'Template'].map((p) => (
              <div
                key={p}
                style={{
                  flex: 1,
                  height: 62,
                  borderRadius: 10,
                  background: C.card,
                  border: `1.5px solid ${C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONT.black,
                  fontSize: 24,
                  fontWeight: 500,
                  color: C.muted,
                }}
              >
                {p}
              </div>
            ))}
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 30,
                width: MOTION_W * killPresets,
                height: 6,
                background: C.red,
                borderRadius: 3,
                boxShadow: `0 0 24px ${C.red}`,
              }}
            />
          </div>
        </Enter>
      </div>
    </AbsoluteFill>
  );
};

/* ── 01 · THE SKILL ────────────────────────────────────────────────────── */

export const SkillCard: React.FC<SceneProps> = ({ frame }) => {
  const typed = ramp(frame, 0.4, 0.7);
  const cmd = '/video-use'.slice(0, Math.round(typed * 10));
  const land = ramp(frame, 1.14, 0.5, EASE.snap);

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', gap: 34 }}>
        <Enter frame={frame} delay={0} dur={0.5} y={26}>
          <Card style={{ padding: '30px 34px' }} accent={C.borderHi}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontFamily: FONT.black, fontSize: 40, color: C.red, fontWeight: 700 }}>›</span>
              <span style={{ fontFamily: FONT.black, fontSize: 44, fontWeight: 500, color: C.ink }}>
                {cmd}
                <span style={{ opacity: Math.round(frame / 8) % 2 ? 1 : 0.15 }}>▍</span>
              </span>
            </div>
          </Card>
        </Enter>

        <div style={{ opacity: land, transform: `scale(${0.93 + land * 0.07})` }}>
          <Card style={{ padding: '38px 34px' }} accent={C.red} glow={land}>
            <Label size={20} color={C.red} weight={700} spacing={0.18}>
              One skill
            </Label>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 92,
                color: C.ink,
                marginTop: 12,
                lineHeight: 0.95,
                letterSpacing: '-0.04em',
              }}
            >
              Video Use
            </div>
            <Label size={24} color={C.muted} spacing={0.02} style={{ marginTop: 16, textTransform: 'none' }}>
              Drop footage in. Talk. Get the cut.
            </Label>
          </Card>
        </div>
      </div>
    </Zone>
  );
};

/* ── 02 · DROP IN, IT TRANSCRIBES ──────────────────────────────────────── */

const TRANSCRIPT_ROWS = [
  { w: 0.9, at: 1.28 },
  { w: 0.72, at: 1.46 },
  { w: 0.84, at: 1.64 },
  { w: 0.62, at: 1.82 },
  { w: 0.88, at: 2.0 },
];

export const DropIn: React.FC<SceneProps> = ({ frame }) => {
  const flow = ramp(frame, 0.95, 0.6, EASE.inOut);
  const words = ramp(frame, 2.28, 0.7);

  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, width: 342 }}>
          {[1, 2, 3, 4].map((n, i) => (
            <Enter key={n} frame={frame} delay={i * 0.13} dur={0.45} y={-40}>
              <div
                style={{
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: `1.5px solid ${C.border}`,
                  aspectRatio: '9/16',
                  maxHeight: 258,
                }}
              >
                <img src={asset(`clip_${n}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </Enter>
          ))}
        </div>

        <svg width={118} height={80} style={{ overflow: 'visible' }}>
          <Connector d="M 6 40 L 92 40" progress={flow} color={C.red} width={3} length={120} />
          <path d="M 92 30 L 114 40 L 92 50 Z" fill={C.red} opacity={flow > 0.9 ? 1 : 0} />
        </svg>

        <Card style={{ flex: 1, padding: '38px 34px' }}>
          <Label size={20} color={C.muted} spacing={0.16}>
            Transcript
          </Label>
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 22 }}>
            {TRANSCRIPT_ROWS.map((r, i) => (
              <div key={i} style={{ display: 'flex', gap: 7, opacity: ramp(frame, r.at, 0.3) }}>
                {Array.from({ length: Math.round(r.w * 7) }).map((_, j) => (
                  <div
                    key={j}
                    style={{
                      height: 17,
                      flex: (j % 3) + 1,
                      borderRadius: 7,
                      background: words > 0.2 && (i + j) % 4 === 0 ? C.red : C.borderHi,
                      opacity: words > 0.2 && (i + j) % 4 === 0 ? 0.95 : 0.6,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
          <div style={{ marginTop: 26, opacity: words }}>
            <Label size={22} color={C.ink} weight={700} spacing={0.04} style={{ textTransform: 'none' }}>
              Every word, timed.
            </Label>
          </div>
        </Card>
      </div>
    </Zone>
  );
};

/* ── 03 · IT TELLS YOU THE PLAN, IN PLAIN ENGLISH ──────────────────────── */

const PLAN = [
  { t: 'Cut 14 filler words', at: 0.6 },
  { t: 'Tighten 3 long pauses', at: 1.05 },
  { t: 'Drop take 2, keep take 3', at: 1.5 },
];

export const PlainEnglish: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
      <Enter frame={frame} delay={0} dur={0.5} y={26}>
        <Label size={26} color={C.muted} spacing={0.16}>
          It writes the plan first
        </Label>
      </Enter>

      <div style={{ marginTop: 26 }}>
        <Card style={{ padding: '44px 38px' }} accent={C.borderHi}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
            {PLAN.map((p) => {
              const t = ramp(frame, p.at, 0.42, EASE.snap);
              return (
                <div
                  key={p.t}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    opacity: t,
                    transform: `translateX(${(1 - t) * -28}px)`,
                  }}
                >
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: C.red, flex: 'none' }} />
                  <span style={{ fontFamily: FONT.black, fontSize: 48, fontWeight: 500, color: C.ink }}>
                    {p.t}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div style={{ marginTop: 30, textAlign: 'center', opacity: ramp(frame, 2.1, 0.5) }}>
        <Headline size={46}>
          No jargon. <span style={{ color: C.red }}>Plain English.</span>
        </Headline>
      </div>
    </div>
  </Zone>
);

/* ── 04 · YOU APPROVE, IT BUILDS ───────────────────────────────────────── */

export const Approve: React.FC<SceneProps> = ({ frame }) => {
  const press = ramp(frame, 0.1, 0.3, EASE.snap);
  const build = ramp(frame, 0.96, 1.0, EASE.inOut);

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%', gap: 44 }}>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
          <div
            style={{
              padding: '26px 54px',
              borderRadius: 14,
              background: press > 0.5 ? C.red : C.card,
              border: `1.5px solid ${press > 0.5 ? C.red : C.border}`,
              transform: `scale(${1 - press * 0.04})`,
              boxShadow: press > 0.5 ? `0 0 46px ${C.red}55` : 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <span style={{ fontFamily: FONT.black, fontSize: 40, fontWeight: 900, color: C.ink }}>
              Approve
            </span>
            <svg width={34} height={34} viewBox="0 0 24 24" style={{ opacity: press }}>
              <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div
            style={{
              padding: '26px 40px',
              borderRadius: 14,
              background: C.card,
              border: `1.5px solid ${C.border}`,
              opacity: 1 - press * 0.6,
            }}
          >
            <span style={{ fontFamily: FONT.black, fontSize: 40, fontWeight: 500, color: C.muted }}>
              Change it
            </span>
          </div>
        </div>

        <div style={{ opacity: build > 0 ? 1 : 0 }}>
          <Label size={22} color={C.muted} spacing={0.16}>
            Building the edit
          </Label>
          <div style={{ marginTop: 22, display: 'flex', gap: 8, height: 158 }}>
            {[0.13, 0.09, 0.2, 0.07, 0.16, 0.11, 0.14, 0.1].map((w, i) => {
              const t = ramp(frame, 0.96 + i * 0.11, 0.3, EASE.snap);
              return (
                <div
                  key={i}
                  style={{
                    width: `${w * 100}%`,
                    borderRadius: 8,
                    background: i % 2 ? C.cardHi : C.card,
                    border: `1.5px solid ${t > 0.5 ? C.red : C.border}`,
                    opacity: 0.25 + t * 0.75,
                    transform: `scaleY(${0.6 + t * 0.4})`,
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>
    </Zone>
  );
};

/* ── 05 · FILLER WORDS AND RETAKES, GONE ───────────────────────────────── */

const LINE_1 = ['So', 'um', 'the', 'thing', 'is', 'uh', 'you', 'just'];
const LINE_2 = ['talk', 'to', 'it', 'like', 'and', 'it', 'cuts', 'itself'];
const FILLERS = new Set(['um', 'uh', 'like']);

export const FillerWords: React.FC<SceneProps> = ({ frame }) => {
  const pull = ramp(frame, 0.76, 0.55, EASE.inOut);
  const retake = ramp(frame, 1.82, 0.5, EASE.inOut);
  const removed = Math.round(pull * 11 + retake * 3);

  const row = (words: string[], key: string) => (
    <div key={key} style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
      {words.map((w, i) => {
        const isFiller = FILLERS.has(w);
        const gone = isFiller ? pull : 0;
        return (
          <span
            key={`${w}-${i}`}
            style={{
              fontFamily: FONT.black,
              fontSize: 38,
              fontWeight: isFiller ? 700 : 500,
              color: isFiller ? C.red : C.ink,
              padding: '6px 12px',
              borderRadius: 8,
              background: isFiller ? 'rgba(240,49,61,0.14)' : 'transparent',
              opacity: 1 - gone,
              transform: `translateY(${-gone * 46}px) scale(${1 - gone * 0.25})`,
              maxWidth: gone > 0.9 ? 0 : 400,
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );

  return (
    <Zone>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Enter frame={frame} delay={0} dur={0.4}>
          <Label size={26} color={C.muted} spacing={0.14}>
            Straight out of the transcript
          </Label>
        </Enter>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 78,
              color: C.red,
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
            }}
          >
            {removed}
          </div>
          <Label size={18} color={C.muted} spacing={0.14} style={{ marginTop: 6 }}>
            Removed
          </Label>
        </div>
      </div>

      <Card style={{ marginTop: 30, padding: '30px 30px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {row(LINE_1, 'a')}
          {row(LINE_2, 'b')}
        </div>
      </Card>

      <div
        style={{
          marginTop: 22,
          opacity: retake,
          transform: `translateY(${(1 - retake) * 16}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '20px 26px',
            borderRadius: 12,
            border: `1.5px dashed ${C.red}`,
            background: 'rgba(240,49,61,0.07)',
          }}
        >
          <Label size={20} color={C.red} weight={700} spacing={0.14}>
            Retake 2
          </Label>
          <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 500, color: C.muted }}>
            duplicate — dropped
          </span>
        </div>
      </div>
    </Zone>
  );
};

/* ── 06 · IT NEVER CUTS INSIDE A WORD ──────────────────────────────────── */

export const WordBoundary: React.FC<SceneProps> = ({ frame }) => {
  const push = ramp(frame, 0.4, 1.1, EASE.inOut);
  const snap = ramp(frame, 1.74, 0.4, EASE.snap);
  // Slides toward the middle of the word, is refused, then jumps to the edge.
  const x = 250 + push * 150 - snap * 118;

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
        <Label size={26} color={C.muted} spacing={0.14}>
          The cut point
        </Label>

        <div style={{ position: 'relative', marginTop: 34, height: 190 }}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            {['you', 'transcribes', 'it'].map((w, i) => (
              <div
                key={w}
                style={{
                  padding: '26px 26px',
                  borderRadius: 12,
                  background: i === 1 ? C.cardHi : C.card,
                  border: `1.5px solid ${i === 1 ? (snap > 0.5 ? C.green : C.red) : C.border}`,
                  fontFamily: FONT.black,
                  fontSize: 44,
                  fontWeight: 700,
                  color: C.ink,
                }}
              >
                {w}
              </div>
            ))}
          </div>

          <div
            style={{
              position: 'absolute',
              left: x,
              top: -14,
              width: 4,
              height: 132,
              background: snap > 0.5 ? C.green : C.red,
              borderRadius: 2,
              boxShadow: `0 0 22px ${snap > 0.5 ? C.green : C.red}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: x - 62,
              top: 128,
              width: 128,
              textAlign: 'center',
              fontFamily: FONT.black,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: snap > 0.5 ? C.green : C.red,
            }}
          >
            {snap > 0.5 ? 'Boundary' : 'Mid-word'}
          </div>
        </div>

        <div style={{ marginTop: 34, opacity: ramp(frame, 2.0, 0.5) }}>
          <Headline size={48}>
            It never cuts <span style={{ color: C.red }}>inside a word.</span>
          </Headline>
        </div>
      </div>
    </Zone>
  );
};

/* ── 07 · A 30ms FADE ON EVERY CUT ─────────────────────────────────────── */

export const Fade30: React.FC<SceneProps> = ({ frame }) => {
  const wedge = ramp(frame, 1.16, 0.75, EASE.inOut);
  const ms = Math.round(wedge * 30);

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
        <Label size={26} color={C.muted} spacing={0.14}>
          Every single cut
        </Label>

        <div style={{ marginTop: 34, position: 'relative' }}>
          <Card style={{ padding: '30px 28px', display: 'flex', alignItems: 'center', gap: 0 }}>
            <div style={{ opacity: 0.85 }}>
              <Wave width={368} height={172} seed={1.7} />
            </div>
            <div style={{ position: 'relative', width: 138, height: 172 }}>
              {/* Crossfade wedge: two ramps meeting where the cut lands. */}
              <svg width={138} height={172} style={{ position: 'absolute', inset: 0 }}>
                <polygon points={`0,172 69,${172 - wedge * 172} 69,172`} fill={C.red} opacity={0.32} />
                <polygon points={`138,172 69,${172 - wedge * 172} 69,172`} fill={C.red} opacity={0.32} />
                <line x1="69" y1="0" x2="69" y2="172" stroke={C.red} strokeWidth="2.5" />
              </svg>
            </div>
            <div style={{ opacity: 0.85 }}>
              <Wave width={368} height={172} seed={3.1} />
            </div>
          </Card>
        </div>

        <div style={{ marginTop: 38, display: 'flex', alignItems: 'baseline', gap: 18, justifyContent: 'center' }}>
          <span
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 96,
              color: C.ink,
              letterSpacing: '-0.05em',
              lineHeight: 1,
            }}
          >
            {ms}
            <span style={{ fontSize: 48, color: C.red }}>ms</span>
          </span>
          <Label size={26} color={C.muted} spacing={0.12}>
            fade, always
          </Label>
        </div>
      </div>
    </Zone>
  );
};

/* ── 08 · SO YOU NEVER HEAR A POP ──────────────────────────────────────── */

export const NoPop: React.FC<SceneProps> = ({ frame }) => {
  const fix = ramp(frame, 2.08, 0.55, EASE.inOut);

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Label size={26} color={C.muted} spacing={0.14}>
            At the splice
          </Label>
          <Label size={26} weight={700} spacing={0.14} color={fix > 0.5 ? C.green : C.red}>
            {fix > 0.5 ? 'Clean' : 'Pop'}
          </Label>
        </div>

        <Card style={{ marginTop: 28, padding: '34px 30px' }}>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            <Wave
              width={860}
              height={228}
              seed={2.4}
              spikeAt={0.5}
              smooth={fix}
              color={fix > 0.5 ? C.borderHi : C.borderHi}
            />
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: -20,
                width: 3,
                height: 268,
                marginLeft: -1.5,
                background: fix > 0.5 ? C.green : C.red,
                opacity: 0.9,
                boxShadow: `0 0 22px ${fix > 0.5 ? C.green : C.red}`,
              }}
            />
          </div>
        </Card>

        <div style={{ marginTop: 36, textAlign: 'center', opacity: ramp(frame, 2.4, 0.5) }}>
          <Headline size={48}>
            You never <span style={{ color: C.red }}>hear the cut.</span>
          </Headline>
        </div>
      </div>
    </Zone>
  );
};

/* ── 09 · GRADE, CAPTIONS, ANIMATION ───────────────────────────────────── */

const STAGES = [
  { k: 'Colour grade', at: 0.16, img: 'frame_graded.jpg' },
  { k: 'Captions burned', at: 1.72, img: 'frame_graded.jpg' },
  { k: 'Animation', at: 4.02, img: 'frame_graded.jpg' },
];

export const Finish: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <Enter frame={frame} delay={0} dur={0.4}>
      <Label size={26} color={C.muted} spacing={0.14}>
        Then it finishes the thing
      </Label>
    </Enter>

    <div style={{ marginTop: 30, display: 'flex', gap: 20 }}>
      {STAGES.map((s, i) => {
        const t = ramp(frame, s.at, 0.5, EASE.snap);
        const live = t > 0.5;
        return (
          <div key={s.k} style={{ flex: 1, opacity: 0.3 + t * 0.7, transform: `translateY(${(1 - t) * 26}px)` }}>
            <div
              style={{
                borderRadius: 14,
                overflow: 'hidden',
                border: `1.5px solid ${live ? C.red : C.border}`,
                position: 'relative',
                aspectRatio: '9/13',
                boxShadow: live ? `0 0 40px ${C.red}22` : 'none',
              }}
            >
              <img
                src={asset(s.img)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  filter: i === 0 ? `saturate(${0.35 + t * 0.75}) contrast(${0.9 + t * 0.3})` : 'none',
                }}
              />
              {i === 1 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 26,
                    textAlign: 'center',
                    opacity: t,
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONT.black,
                      fontWeight: 700,
                      fontSize: 22,
                      color: C.ink,
                      textShadow: '0 2px 12px rgba(0,0,0,0.95)',
                    }}
                  >
                    every word
                  </span>
                </div>
              )}
              {i === 2 && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      left: 20,
                      top: 20,
                      width: 60 * t,
                      height: 6,
                      background: C.red,
                      borderRadius: 3,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      right: 20,
                      top: 40,
                      width: 40 * t,
                      height: 40 * t,
                      border: `3px solid ${C.ink}`,
                      borderRadius: 8,
                      opacity: 0.85,
                    }}
                  />
                </>
              )}
            </div>
            <div style={{ marginTop: 16, textAlign: 'center' }}>
              <Label size={21} weight={700} spacing={0.08} color={live ? C.ink : C.dim} style={{ textTransform: 'none' }}>
                {s.k}
              </Label>
            </div>
          </div>
        );
      })}
    </div>
  </Zone>
);

/* ── 11 · IT GOES BACK THROUGH ITS OWN RENDER ──────────────────────────── */

export const SelfReview: React.FC<SceneProps> = ({ frame }) => {
  const render = ramp(frame, 0.2, 1.0, EASE.inOut);
  const loop = ramp(frame, 1.38, 0.75, EASE.inOut);
  const scrub = ramp(frame, 2.14, 0.8, EASE.inOut);

  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', height: '100%' }}>
        <Label size={26} color={C.muted} spacing={0.14}>
          Before it shows you anything
        </Label>

        <div style={{ marginTop: 28 }}>
          <Card style={{ padding: '28px 30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Label size={20} color={C.ink} weight={700} spacing={0.12}>
                Render
              </Label>
              <Label size={20} color={render > 0.98 ? C.green : C.muted} weight={700} spacing={0.12}>
                {render > 0.98 ? 'Done' : `${Math.round(render * 100)}%`}
              </Label>
            </div>
            <div style={{ marginTop: 16, height: 12, borderRadius: 6, background: C.border, overflow: 'hidden' }}>
              <div style={{ width: `${render * 100}%`, height: '100%', background: C.red }} />
            </div>

            <div style={{ position: 'relative', marginTop: 30, height: 76 }}>
              <div style={{ display: 'flex', gap: 6, height: '100%' }}>
                {[0.12, 0.18, 0.09, 0.21, 0.13, 0.16, 0.11].map((w, i) => (
                  <div
                    key={i}
                    style={{
                      width: `${w * 100}%`,
                      borderRadius: 6,
                      background: i % 2 ? C.cardHi : C.card,
                      border: `1.5px solid ${C.border}`,
                    }}
                  />
                ))}
              </div>
              {/* Playhead runs backwards — it is re-reading what it just made. */}
              <div
                style={{
                  position: 'absolute',
                  left: `${(1 - scrub) * 96}%`,
                  top: -12,
                  width: 3,
                  height: 100,
                  background: C.ink,
                  opacity: scrub > 0 && scrub < 1 ? 0.95 : 0.35,
                  boxShadow: '0 0 20px rgba(255,255,255,0.7)',
                }}
              />
            </div>
          </Card>
        </div>

        <div style={{ marginTop: 30, display: 'flex', alignItems: 'center', gap: 22, justifyContent: 'center' }}>
          <svg width={72} height={54} style={{ overflow: 'visible' }}>
            <Connector d="M 62 40 C 62 6, 10 6, 10 34" progress={loop} color={C.red} width={3} length={140} />
            <path d="M 2 28 L 10 42 L 18 28 Z" fill={C.red} opacity={loop > 0.85 ? 1 : 0} />
          </svg>
          <Headline size={46}>
            It reviews <span style={{ color: C.red }}>its own work.</span>
          </Headline>
        </div>
      </div>
    </Zone>
  );
};

/* ── 12 · WHAT IT CHECKS FOR ───────────────────────────────────────────── */

const CHECKS = [
  { k: 'Jump cuts', at: 0.18 },
  { k: 'Audio pops', at: 0.9 },
  { k: 'Captions behind overlays', at: 1.62 },
];

export const Checklist: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <Enter frame={frame} delay={0} dur={0.35}>
      <Label size={26} color={C.muted} spacing={0.14}>
        It checks every cut for
      </Label>
    </Enter>

    <div style={{ marginTop: 36, display: 'flex', flexDirection: 'column', gap: 24 }}>
      {CHECKS.map((c) => {
        const show = ramp(frame, c.at, 0.4, EASE.snap);
        const fixed = ramp(frame, c.at + 1.5, 0.4, EASE.snap);
        return (
          <div
            key={c.k}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 26,
              height: 138,
              paddingInline: 30,
              borderRadius: 14,
              background: C.card,
              border: `1.5px solid ${fixed > 0.5 ? C.green : C.red}`,
              opacity: show,
              transform: `translateX(${(1 - show) * -30}px)`,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: fixed > 0.5 ? C.green : C.red,
              }}
            >
              {fixed > 0.5 ? (
                <svg width={24} height={24} viewBox="0 0 24 24">
                  <path d="M4 12.5 L9.5 18 L20 6.5" fill="none" stroke="#0A0A0A" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 900, color: C.ink }}>!</span>
              )}
            </div>
            <span style={{ fontFamily: FONT.black, fontSize: 40, fontWeight: 700, color: C.ink, flex: 1 }}>
              {c.k}
            </span>
            <Label size={20} weight={700} spacing={0.12} color={fixed > 0.5 ? C.green : C.red}>
              {fixed > 0.5 ? 'Fixed' : 'Found'}
            </Label>
          </div>
        );
      })}
    </div>
  </Zone>
);

/* ── 13 · UP TO THREE PASSES ───────────────────────────────────────────── */

const PASSES = [
  { n: 1, issues: 7, at: 0.15 },
  { n: 2, issues: 3, at: 1.25 },
  { n: 3, issues: 0, at: 2.74 },
];

export const ThreePasses: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <Enter frame={frame} delay={0} dur={0.35}>
      <Label size={26} color={C.muted} spacing={0.14}>
        And it fixes them itself
      </Label>
    </Enter>

    <div style={{ marginTop: 40, display: 'flex', gap: 20 }}>
      {PASSES.map((p) => {
        const t = ramp(frame, p.at, 0.45, EASE.snap);
        const clear = p.issues === 0 && t > 0.5;
        return (
          <div key={p.n} style={{ flex: 1, opacity: 0.25 + t * 0.75, transform: `scale(${0.9 + t * 0.1})` }}>
            <Card
              style={{ padding: '30px 24px', textAlign: 'center' }}
              accent={clear ? C.green : t > 0.5 ? C.red : C.border}
              glow={clear ? 1 : 0}
            >
              <Label size={19} color={C.muted} spacing={0.16}>
                Pass {p.n}
              </Label>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontWeight: 900,
                  fontSize: 92,
                  lineHeight: 1,
                  letterSpacing: '-0.05em',
                  marginTop: 12,
                  color: clear ? C.green : C.ink,
                }}
              >
                {p.issues}
              </div>
              <Label size={19} color={C.muted} spacing={0.1} style={{ marginTop: 10 }}>
                {p.issues === 0 ? 'Clean' : 'Issues'}
              </Label>
            </Card>
          </div>
        );
      })}
    </div>

    <div style={{ marginTop: 34, textAlign: 'center', opacity: ramp(frame, 2.9, 0.45) }}>
      <Headline size={48}>
        Up to <span style={{ color: C.red }}>three times</span>, on its own.
      </Headline>
    </div>
  </Zone>
);

/* ── 14 · CTA ──────────────────────────────────────────────────────────── */

export const Cta: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <div style={{ textAlign: 'center', marginTop: 40 }}>
      <Enter frame={frame} delay={1.5} dur={0.5} y={22}>
        <Label size={32} color={C.muted} spacing={0.14}>
          Comment
        </Label>
      </Enter>
      <Enter frame={frame} delay={1.7} dur={0.55} y={26} scaleFrom={0.88}>
        <div
          style={{
            fontFamily: FONT.serif,
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: 186,
            color: C.ink,
            lineHeight: 1,
            marginTop: 6,
          }}
        >
          &ldquo;edit&rdquo;
        </div>
      </Enter>
      <Enter frame={frame} delay={2.05} dur={0.5} y={18}>
        <Label size={30} color={C.ink} weight={700} spacing={0.04} style={{ marginTop: 18, textTransform: 'none' }}>
          and I&rsquo;ll send the skill over
        </Label>
      </Enter>
    </div>

    <div style={{ display: 'flex', gap: 18, marginTop: 54, justifyContent: 'center' }}>
      <Enter frame={frame} delay={2.4} dur={0.45} y={26}>
        <Card style={{ padding: '20px 34px', borderRadius: 999 }} accent={C.borderHi}>
          <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 700, color: C.ink }}>
            video-use
          </span>
        </Card>
      </Enter>
    </div>
  </Zone>
);
