import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  Avatar,
  Card,
  Check,
  Counter,
  Cross,
  Enter,
  Head,
  InGlyph,
  Label,
  Typed,
  pulse,
  ramp,
} from './primitives';
import { useCardRect } from './shell';
import { BAND, BAND_H, BAND_W, C, CARD, EASE, FONT, LOWER, SHADOW } from './theme';

export type SceneProps = { frame: number; dur: number };

/* ------------------------------------------------------------------ *
 * TWO HOMES FOR A GRAPHIC.
 *
 * When the card is small (`wide`), the graphic owns the band above it and can
 * be a full composition. When the card is large (`square`, `tall`) there is no
 * band left, so the graphic becomes a lower third over his chest, below the
 * chin at every ratio, above the caption, on a scrim that rises out of the
 * card's own bottom edge.
 *
 * One rule, stated once: graphic size follows the inverse of footage size.
 * ------------------------------------------------------------------ */

const Band: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: 'absolute',
      left: BAND.left,
      top: BAND.top,
      width: BAND_W,
      height: BAND_H,
    }}
  >
    {children}
  </div>
);

const Lower: React.FC<{ children: React.ReactNode; t?: number }> = ({ children, t = 1 }) => {
  const rect = useCardRect();
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: rect.x,
          top: CARD.bottom - 400,
          width: rect.w,
          height: 400 - 1,
          borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`,
          background:
            'linear-gradient(to bottom, transparent 0%, rgba(6,6,6,0.62) 42%, rgba(6,6,6,0.92) 100%)',
          opacity: t,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: LOWER.x,
          top: CARD.bottom - LOWER.h - LOWER.gap,
          width: LOWER.w,
          height: LOWER.h,
        }}
      >
        {children}
      </div>
    </>
  );
};

/**
 * One chip, riding the card's top edge. It straddles the boundary so it reads
 * as pinned to the footage rather than floating on the black above it, and it
 * moves with the card through a reframe.
 */
const TopChip: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const rect = useCardRect();
  return (
    <div style={{ position: 'absolute', left: LOWER.x, top: rect.y - 34, width: LOWER.w }}>
      {children}
    </div>
  );
};

const Row: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({
  children,
  style,
}) => (
  <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', ...style }}>
    {children}
  </div>
);

/* ================================================================== *
 * 1. REPO: 0.00 to 3.54. "So I found this free GitHub repo."
 * The thing itself, on screen, before the claim about it.
 * ================================================================== */
export const Repo: React.FC<SceneProps> = ({ frame }) => {
  const path = ramp(frame, 0.5, 0.85, EASE.inOut);
  const stars = ramp(frame, 1.5, 0.9);
  const free = ramp(frame, 0.9, 0.42, EASE.snap);

  return (
    <Band>
      <Enter frame={frame} delay={0.28} dur={0.6}>
        <Card style={{ width: BAND_W, padding: '34px 38px 36px' }} accent={C.borderHi}>
          <Row style={{ gap: 18 }}>
            <svg width={46} height={46} viewBox="0 0 16 16" fill={C.cream}>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 012-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 700,
                fontSize: 40,
                color: C.ink,
                letterSpacing: '-0.02em',
              }}
            >
              <span style={{ color: C.muted }}>github.com/</span>
              <Typed text="linkedin-growth-agent" t={path} />
            </div>
          </Row>

          <div style={{ height: 1, background: C.border, margin: '28px 0 26px' }} />

          <Row style={{ gap: 44 }}>
            <Row style={{ gap: 11 }}>
              <svg width={28} height={28} viewBox="0 0 24 24" fill={C.cream}>
                <path d="M12 2l2.9 6.2 6.6.9-4.8 4.7 1.2 6.7L12 17.3 6.1 20.5l1.2-6.7L2.5 9.1l6.6-.9z" />
              </svg>
              <Counter t={stars} to={2418} size={34} color={C.cream} />
            </Row>
            <Row style={{ gap: 11 }}>
              <Label size={26} color={C.muted} spacing={0.1}>
                forks
              </Label>
              <Counter t={stars} to={306} size={34} color={C.cream} />
            </Row>
            <Row style={{ gap: 11 }}>
              <div style={{ width: 14, height: 14, borderRadius: 14, background: C.linkedin }} />
              <Label size={26} color={C.muted} spacing={0.1}>
                public
              </Label>
            </Row>
          </Row>
        </Card>
      </Enter>

      <div
        style={{
          position: 'absolute',
          right: 8,
          top: 268,
          transform: `scale(${0.6 + 0.4 * free}) rotate(${-7 + 7 * free}deg)`,
          opacity: free,
        }}
      >
        <div
          style={{
            background: C.red,
            borderRadius: 16,
            padding: '20px 40px',
            boxShadow: SHADOW.chip,
          }}
        >
          <Head size={74} color={C.ink} style={{ letterSpacing: '-0.04em' }}>
            Free
          </Head>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 4, top: 300 }}>
        <Enter frame={frame} delay={1.1} dur={0.5}>
          <Label size={28} color={C.muted} spacing={0.16}>
            open source
          </Label>
          <Label size={28} color={C.muted} spacing={0.16} style={{ marginTop: 10 }}>
            no login
          </Label>
        </Enter>
      </div>
    </Band>
  );
};

/* ================================================================== *
 * 2. GROWTH: 3.54 to 5.14. "a growth manager for your LinkedIn profile"
 * ================================================================== */
export const Growth: React.FC<SceneProps> = ({ frame }) => {
  const draw = ramp(frame, 0.2, 1.0, EASE.inOut);
  const pop = ramp(frame, 0.95, 0.4, EASE.snap);

  const w = BAND_W;
  const h = 300;
  const pts = [0, 0.1, 0.07, 0.26, 0.22, 0.44, 0.58, 0.55, 0.78, 1];
  const d = pts
    .map((v, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - v * (h - 24) - 12;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <Band>
      <Enter frame={frame} delay={0} dur={0.45}>
        <Row style={{ gap: 18, marginBottom: 26 }}>
          <InGlyph size={40} />
          <Label size={30} color={C.cream} spacing={0.14}>
            growth manager
          </Label>
        </Row>
      </Enter>

      <div style={{ position: 'relative', width: w, height: h }}>
        {[0, 0.33, 0.66, 1].map((g) => (
          <div
            key={g}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: g * (h - 12) + 6,
              height: 1,
              background: C.border,
              opacity: ramp(frame, 0.1 + g * 0.08, 0.4),
            }}
          />
        ))}
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
          <path
            d={d}
            fill="none"
            stroke={C.red}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={1700}
            strokeDashoffset={1700 * (1 - draw)}
          />
          <circle cx={w} cy={12} r={11 * pop} fill={C.red} />
        </svg>
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: -4,
            transform: `translate(-30px, ${-56 + 10 * (1 - pop)}px) scale(${0.7 + 0.3 * pop})`,
            opacity: pop,
          }}
        >
          <Head size={64} color={C.red}>
            +312%
          </Head>
        </div>
      </div>

      <Enter frame={frame} delay={0.5} dur={0.5} style={{ marginTop: 22 }}>
        <Label size={26} color={C.muted} spacing={0.12}>
          it runs your profile, you just show up
        </Label>
      </Enter>
    </Band>
  );
};

/* ================================================================== *
 * 3. FREE: 5.14 to 6.88. "and it's completely free."
 * Lower third, because the punch-in owns the frame here.
 * ================================================================== */
export const Free: React.FC<SceneProps> = ({ frame }) => {
  const strike = ramp(frame, 0.5, 0.42, EASE.inOut);
  const stamp = ramp(frame, 0.9, 0.4, EASE.snap);

  return (
    <Lower t={ramp(frame, 0, 0.35)}>
      <Enter frame={frame} delay={0.05} dur={0.45}>
        <Row style={{ gap: 30, alignItems: 'flex-end' }}>
          <div style={{ position: 'relative' }}>
            <Head size={64} color={C.muted}>
              $49/mo
            </Head>
            <div
              style={{
                position: 'absolute',
                left: -8,
                right: -8,
                top: '52%',
                height: 8,
                background: C.red,
                borderRadius: 4,
                transformOrigin: 'left center',
                transform: `scaleX(${strike}) rotate(-3deg)`,
              }}
            />
          </div>
          <Label size={28} color={C.muted} spacing={0.14} style={{ paddingBottom: 16 }}>
            every other tool
          </Label>
        </Row>
      </Enter>

      <div
        style={{
          marginTop: 22,
          opacity: stamp,
          transform: `translateY(${(1 - stamp) * 18}px) scale(${0.86 + 0.14 * stamp})`,
          transformOrigin: 'left center',
        }}
      >
        <Head size={92} color={C.red}>
          Completely free
        </Head>
      </div>
    </Lower>
  );
};

/* ================================================================== *
 * 4. ELEVEN: 6.88 to 8.84. "This tool bundles 11 LinkedIn skills."
 * ================================================================== */
/**
 * Eight named, three left as a count. Eleven chips need three rows and the
 * third row lands on the caption, and the point of the beat is the number,
 * which the counter is already making.
 */
const SKILL_NAMES = [
  'post writer',
  'hook gen',
  'carousel',
  'captions',
  'image gen',
  'comment bot',
  'dm outreach',
  'tracker',
];

export const Eleven: React.FC<SceneProps> = ({ frame }) => {
  const count = ramp(frame, 0.35, 0.75);

  return (
    <>
      <TopChip>
        <Enter frame={frame} delay={0.1} dur={0.45}>
          <Row
            style={{
              gap: 16,
              background: 'rgba(8,8,8,0.82)',
              border: `1px solid ${C.borderHi}`,
              borderRadius: 14,
              padding: '14px 22px',
              alignSelf: 'flex-start',
              width: 'fit-content',
              boxShadow: SHADOW.chip,
            }}
          >
            <InGlyph size={32} />
            <Label size={26} color={C.cream} spacing={0.14}>
              one install
            </Label>
          </Row>
        </Enter>
      </TopChip>

      <Lower t={ramp(frame, 0, 0.35)}>
        <Row style={{ gap: 26, alignItems: 'baseline' }}>
          <Counter t={count} to={11} size={118} color={C.red} pad={2} />
          <Head size={52} color={C.ink}>
            LinkedIn
            <br />
            skills
          </Head>
        </Row>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 9,
            marginTop: 20,
            width: 888,
          }}
        >
          {[...SKILL_NAMES, '+3 more'].map((n, i) => {
            const t = ramp(frame, 0.5 + i * 0.055, 0.3);
            const rest = n.startsWith('+');
            return (
              <div
                key={n}
                style={{
                  opacity: t,
                  transform: `translateY(${(1 - t) * 12}px)`,
                  background: rest ? 'transparent' : 'rgba(20,20,20,0.9)',
                  border: `1px solid ${rest ? C.red : C.borderHi}`,
                  borderRadius: 9,
                  padding: '8px 14px',
                  fontFamily: FONT.black,
                  fontWeight: rest ? 700 : 500,
                  fontSize: 23,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: rest ? C.red : C.cream,
                  whiteSpace: 'nowrap',
                }}
              >
                {n}
              </div>
            );
          })}
        </div>
      </Lower>
    </>
  );
};

/* ================================================================== *
 * 5. HANDLES: 8.84 to 12.98. Each capability checks in on its word.
 * posts 10.14 · captions 11.28 · images 12.18 (local: 1.30 / 2.44 / 3.34)
 * ================================================================== */
const CAPS: Array<[string, number, string]> = [
  ['writes your posts', 1.3, 'M4 17.5V20h2.5L17 9.5 14.5 7 4 17.5zM19.2 6.3a1 1 0 000-1.4l-1.6-1.6a1 1 0 00-1.4 0l-1.3 1.3L17.9 7.6l1.3-1.3z'],
  ['creates the captions', 2.44, 'M4 4h16v11H8l-4 4V4z'],
  ['generates the images', 3.34, 'M4 5h16v14H4V5zm2 10l3.2-3.8 2.3 2.7 3-3.7L18 15H6z'],
];

export const Handles: React.FC<SceneProps> = ({ frame }) => (
  <Band>
    <Enter frame={frame} delay={0} dur={0.4}>
      <Label size={28} color={C.muted} spacing={0.16}>
        it handles everything
      </Label>
    </Enter>

    <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14 }}>
      {CAPS.map(([name, at, icon], i) => {
        const enter = ramp(frame, at - 0.18, 0.42);
        const check = ramp(frame, at + 0.12, 0.45);
        return (
          <div
            key={name}
            style={{
              opacity: enter,
              transform: `translateX(${(1 - enter) * -30}px)`,
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 24,
              height: 116,
              padding: '0 26px',
              background: C.card,
              border: `1.5px solid ${check > 0.5 ? C.borderHi : C.border}`,
              borderRadius: 18,
              boxShadow: SHADOW.panel,
            }}
          >
            <div
              style={{
                width: 66,
                height: 66,
                borderRadius: 14,
                background: C.cardHi,
                border: `1px solid ${C.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width={34} height={34} viewBox="0 0 24 24" fill={C.cream}>
                <path d={icon} />
              </svg>
            </div>
            <div
              style={{
                flex: 1,
                fontFamily: FONT.black,
                fontWeight: 700,
                fontSize: 40,
                color: C.ink,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
              }}
            >
              {name}
            </div>
            <Check t={check} size={46} />
            <div style={{ width: 34 }}>
              <Label size={22} color={C.dim} spacing={0.1}>
                0{i + 1}
              </Label>
            </div>
          </div>
        );
      })}
    </div>
  </Band>
);

/* ================================================================== *
 * 6. ENGAGE: 12.98 to 16.64. "commenting on other people's posts"
 * commenting 13.94 (local 0.96) · engagement 15.64 (local 2.66)
 * ================================================================== */
export const Engage: React.FC<SceneProps> = ({ frame }) => {
  const type = ramp(frame, 1.0, 1.1, EASE.inOut);
  const sent = ramp(frame, 2.25, 0.35, EASE.snap);
  const tag = ramp(frame, 2.66, 0.4, EASE.snap);

  return (
    <Band>
      <Enter frame={frame} delay={0} dur={0.45}>
        <Card style={{ width: BAND_W, padding: '26px 30px' }}>
          <Row style={{ gap: 16 }}>
            <Avatar initials="AK" hue={198} size={56} />
            <div>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontWeight: 700,
                  fontSize: 30,
                  color: C.ink,
                }}
              >
                Someone in your industry
              </div>
              <Label size={21} color={C.muted} spacing={0.08} style={{ marginTop: 5 }}>
                2h · 412 reactions
              </Label>
            </div>
          </Row>
          <div
            style={{
              marginTop: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 11,
            }}
          >
            {[1, 0.94, 0.62].map((w, i) => (
              <div
                key={i}
                style={{
                  height: 15,
                  width: `${w * 100}%`,
                  borderRadius: 8,
                  background: C.cardHi,
                  opacity: ramp(frame, 0.25 + i * 0.06, 0.35),
                }}
              />
            ))}
          </div>
        </Card>
      </Enter>

      <div
        style={{
          marginTop: 22,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 18,
          height: 92,
          padding: '0 24px',
          background: C.card,
          border: `1.5px solid ${sent > 0.4 ? C.red : C.borderHi}`,
          borderRadius: 46,
          opacity: ramp(frame, 0.8, 0.4),
          boxShadow: SHADOW.panel,
        }}
      >
        <Avatar initials="RR" hue={355} size={52} ring={C.red} />
        <div
          style={{
            flex: 1,
            fontFamily: FONT.black,
            fontWeight: 500,
            fontSize: 32,
            color: C.cream,
            letterSpacing: '-0.01em',
          }}
        >
          <Typed text="Great breakdown, the second point especially." t={type} />
        </div>
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: 54,
            background: sent > 0.4 ? C.red : C.cardHi,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${0.85 + 0.15 * sent})`,
          }}
        >
          <svg width={26} height={26} viewBox="0 0 24 24" fill={C.ink}>
            <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
          </svg>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          opacity: tag,
          transform: `translateY(${(1 - tag) * 16}px)`,
        }}
      >
        <Row style={{ gap: 14 }}>
          <div
            style={{
              background: C.red,
              borderRadius: 10,
              padding: '11px 20px',
            }}
          >
            <Label size={26} color={C.ink} spacing={0.14} weight={700}>
              for engagement
            </Label>
          </div>
          <Label size={26} color={C.muted} spacing={0.1}>
            not for the sake of it
          </Label>
        </Row>
      </div>
    </Band>
  );
};

/* ================================================================== *
 * 7. KILLER: 16.64 to 18.54. The graphics take the whole frame.
 * The only beat with no footage on screen. It lasts 1.9 seconds because a
 * face is the strongest thing you can cut back to.
 * ================================================================== */
export const Killer: React.FC<SceneProps> = ({ frame }) => {
  const bar = ramp(frame, 0.06, 0.5, EASE.inOut);
  const l1 = ramp(frame, 0.26, 0.5);
  const l2 = ramp(frame, 0.42, 0.5);
  const rule = ramp(frame, 0.8, 0.5, EASE.inOut);

  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 520,
          height: 470,
          width: `${bar * 100}%`,
          background: `linear-gradient(to right, color-mix(in srgb, ${C.red} 22%, transparent), transparent)`,
        }}
      />
      <div style={{ position: 'absolute', left: BAND.left, top: 470 }}>
        <div style={{ opacity: l1, transform: `translateY(${(1 - l1) * 30}px)` }}>
          <Label size={30} color={C.red} spacing={0.24} weight={700}>
            and that is the
          </Label>
        </div>
        <div
          style={{
            marginTop: 26,
            opacity: l1,
            transform: `translateY(${(1 - l1) * 48}px)`,
          }}
        >
          <Head size={172} color={C.ink}>
            Killer
          </Head>
        </div>
        <div
          style={{
            opacity: l2,
            transform: `translateY(${(1 - l2) * 48}px)`,
          }}
        >
          <Head size={172} color={C.red}>
            Feature
          </Head>
        </div>
        <div
          style={{
            marginTop: 40,
            height: 3,
            width: rule * BAND_W,
            background: C.borderHi,
          }}
        />
        <div style={{ marginTop: 26, opacity: rule }}>
          <Label size={28} color={C.muted} spacing={0.14}>
            everything above this is table stakes
          </Label>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ================================================================== *
 * 8. TRACKER: 18.54 to 19.78. He names it, it gets a nameplate.
 * ================================================================== */
export const Tracker: React.FC<SceneProps> = ({ frame }) => {
  const t = ramp(frame, 0.05, 0.45, EASE.snap);
  const sweep = ramp(frame, 0.3, 0.9, EASE.inOut);

  return (
    <Lower t={ramp(frame, 0, 0.3)}>
      <div style={{ opacity: t, transform: `translateY(${(1 - t) * 22}px)` }}>
        <Row style={{ gap: 18, marginBottom: 18 }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: C.red }} />
          <Label size={26} color={C.red} spacing={0.2} weight={700}>
            live
          </Label>
        </Row>
        <Head size={88} color={C.ink}>
          Engagement
        </Head>
        <Head size={88} color={C.red}>
          Tracker
        </Head>
        <div
          style={{
            marginTop: 22,
            height: 4,
            width: sweep * 888,
            background: `linear-gradient(to right, ${C.red}, transparent)`,
          }}
        />
      </div>
    </Lower>
  );
};

/* ================================================================== *
 * 9. PULL: 19.78 to 24.08. "it pulls every person who interacted"
 * pulls 21.84 (local 2.06) · interacted 23.10 (local 3.32)
 * ================================================================== */
/**
 * Six, not the 412 the counter claims. A list long enough to read as a stream
 * and short enough to finish inside the band. The number on screen is doing
 * the work of scale, the rows are only showing what a row is.
 */
const PULLED: Array<[string, number]> = [
  ['NS', 208], ['DM', 12], ['AK', 148], ['PR', 34], ['SV', 268], ['RT', 96],
];

export const Pull: React.FC<SceneProps> = ({ frame }) => {
  const head = ramp(frame, 1.9, 0.35);
  const count = ramp(frame, 2.1, 1.3);

  return (
    <Band>
      <Row style={{ gap: 26, alignItems: 'flex-start' }}>
        <Enter frame={frame} delay={0} dur={0.45} style={{ flexShrink: 0 }}>
          <Card style={{ width: 330, padding: '26px 26px 28px' }} accent={C.borderHi}>
            <Label size={22} color={C.muted} spacing={0.14}>
              any post
            </Label>
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 9 }}>
              {[1, 0.86, 0.94, 0.5].map((w, i) => (
                <div
                  key={i}
                  style={{
                    height: 13,
                    width: `${w * 100}%`,
                    borderRadius: 7,
                    background: C.cardHi,
                  }}
                />
              ))}
            </div>
            <div style={{ height: 1, background: C.border, margin: '18px 0 14px' }} />
            <Row style={{ gap: 10 }}>
              <div style={{ width: 10, height: 10, borderRadius: 10, background: C.red }} />
              <Label size={21} color={C.cream} spacing={0.08}>
                412 reactions
              </Label>
            </Row>
          </Card>
        </Enter>

        <div style={{ flex: 1 }}>
          {/* Held back until "pulls". For the first two seconds he is still saying
              "give it any post", so the post card is the only thing that should be
              on screen, and a counter parked on zero is just dead furniture. */}
          <Row
            style={{
              justifyContent: 'space-between',
              alignItems: 'baseline',
              marginBottom: 16,
              opacity: head,
              transform: `translateY(${(1 - head) * -14}px)`,
            }}
          >
            <Label size={24} color={C.muted} spacing={0.14}>
              pulled
            </Label>
            <Row style={{ gap: 12, alignItems: 'baseline' }}>
              <Counter t={count} to={412} size={62} color={C.red} />
              <Label size={24} color={C.muted} spacing={0.12}>
                people
              </Label>
            </Row>
          </Row>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {PULLED.map(([ini, hue], i) => {
              const t = ramp(frame, 2.06 + i * 0.13, 0.34);
              return (
                <div
                  key={ini}
                  style={{
                    opacity: t,
                    transform: `translateX(${(1 - t) * 44}px)`,
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 18,
                    height: 62,
                    padding: '0 18px',
                    background: C.card,
                    border: `1px solid ${C.border}`,
                    borderRadius: 13,
                  }}
                >
                  <Avatar initials={ini} hue={hue} size={40} />
                  <div
                    style={{
                      flex: 1,
                      height: 11,
                      borderRadius: 6,
                      background: C.cardHi,
                      maxWidth: 150 + (hue % 5) * 34,
                    }}
                  />
                  <Label size={20} color={C.dim} spacing={0.1}>
                    interacted
                  </Label>
                </div>
              );
            })}
          </div>
        </div>
      </Row>

      {/* The line that makes it a pull rather than a list. */}
      <svg
        width={BAND_W}
        height={BAND_H}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <path
          d={`M330 210 C 372 210, 372 120, 420 120`}
          fill="none"
          stroke={C.red}
          strokeWidth={3}
          strokeDasharray={180}
          strokeDashoffset={180 * (1 - ramp(frame, 1.85, 0.4))}
          opacity={0.8}
        />
      </svg>
    </Band>
  );
};

/* ================================================================== *
 * 10. SEGMENT: 24.08 to 30.14. The reason the tool is not a scraper.
 * peers 25.52 (1.44) · above 26.68 (2.60) · buyers 28.04 (3.96)
 * ================================================================== */
type Col = {
  title: string;
  at: number;
  count: number;
  people: Array<[string, number]>;
  hot?: boolean;
};

/** The three counts add to the 412 the previous beat pulled. */
const COLS: Col[] = [
  { title: 'your peers', at: 1.44, count: 186, people: [['NS', 208], ['DM', 12], ['AK', 148], ['LV', 176]] },
  { title: 'above you', at: 2.6, count: 138, people: [['PR', 34], ['SV', 268], ['RT', 96], ['GH', 52]] },
  { title: 'can buy from you', at: 3.96, count: 88, people: [['JB', 320], ['KM', 180], ['TS', 262], ['AR', 8]], hot: true },
];

export const Segment: React.FC<SceneProps> = ({ frame }) => (
  <Band>
    <Enter frame={frame} delay={0} dur={0.4}>
      <Label size={28} color={C.muted} spacing={0.16}>
        then it segments them
      </Label>
    </Enter>

    <Row style={{ gap: 24, marginTop: 26, alignItems: 'stretch' }}>
      {COLS.map((col) => {
        const t = ramp(frame, col.at - 0.2, 0.45);
        const hot = col.hot ? ramp(frame, col.at + 0.25, 0.45) : 0;
        return (
          <div
            key={col.title}
            style={{
              flex: 1,
              opacity: t,
              transform: `translateY(${(1 - t) * 34}px)`,
              background: C.card,
              border: `1.5px solid ${col.hot && hot > 0.4 ? C.red : C.border}`,
              borderRadius: 18,
              padding: '24px 20px 26px',
              boxShadow: col.hot && hot > 0.4
                ? `0 0 ${40 * hot}px color-mix(in srgb, ${C.red} 26%, transparent), ${SHADOW.panel}`
                : SHADOW.panel,
            }}
          >
            <div
              style={{
                height: 5,
                width: 46,
                borderRadius: 3,
                background: col.hot ? C.red : C.borderHi,
                marginBottom: 16,
              }}
            />
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 700,
                fontSize: 28,
                lineHeight: 1.1,
                letterSpacing: '0.02em',
                textTransform: 'uppercase',
                color: col.hot && hot > 0.4 ? C.ink : C.cream,
                minHeight: 66,
              }}
            >
              {col.title}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 13, marginTop: 10 }}>
              {col.people.map(([ini, hue], i) => {
                const p = ramp(frame, col.at + 0.1 + i * 0.1, 0.32);
                return (
                  <Row
                    key={ini}
                    style={{
                      gap: 12,
                      opacity: p,
                      transform: `translateX(${(1 - p) * 18}px)`,
                    }}
                  >
                    <Avatar
                      initials={ini}
                      hue={hue}
                      size={44}
                      ring={col.hot ? C.red : undefined}
                    />
                    <div
                      style={{
                        flex: 1,
                        height: 9,
                        borderRadius: 5,
                        background: C.cardHi,
                      }}
                    />
                  </Row>
                );
              })}
            </div>
            <div
              style={{
                marginTop: 18,
                paddingTop: 16,
                borderTop: `1px solid ${C.border}`,
                opacity: ramp(frame, col.at + 0.45, 0.4),
              }}
            >
              <Row style={{ gap: 10, alignItems: 'baseline' }}>
                <div
                  style={{
                    fontFamily: FONT.black,
                    fontWeight: 900,
                    fontSize: 42,
                    letterSpacing: '-0.04em',
                    color: col.hot ? C.red : C.cream,
                  }}
                >
                  {col.count}
                </div>
                <Label size={20} color={C.muted} spacing={0.1}>
                  people
                </Label>
              </Row>
            </div>
          </div>
        );
      })}
    </Row>
  </Band>
);

/* ================================================================== *
 * 11. STOP: 30.14 to 33.22. "stop commenting on every random post"
 * ================================================================== */
export const Stop: React.FC<SceneProps> = ({ frame }) => (
  <Lower t={ramp(frame, 0, 0.3)}>
    <Row style={{ gap: 12, marginBottom: 24 }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const keep = i === 4;
        const t = ramp(frame, 0.3 + i * 0.07, 0.3);
        const x = keep ? 0 : ramp(frame, 0.85 + i * 0.05, 0.3);
        return (
          <div
            key={i}
            style={{
              width: 88,
              height: 62,
              borderRadius: 10,
              background: C.card,
              border: `1.5px solid ${keep && t > 0.5 ? C.red : C.border}`,
              opacity: t * (keep ? 1 : 1 - x * 0.22),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${keep ? 1 + 0.06 * ramp(frame, 1.5, 0.4) : 1 - x * 0.08})`,
            }}
          >
            {keep ? (
              <Check t={ramp(frame, 1.5, 0.4)} size={32} color={C.red} />
            ) : (
              <Cross t={x} size={30} color={C.red} />
            )}
          </div>
        );
      })}
    </Row>
    <div
      style={{
        opacity: ramp(frame, 0.1, 0.4),
        transform: `translateY(${(1 - ramp(frame, 0.1, 0.4)) * 20}px)`,
      }}
    >
      <Head size={84} color={C.ink}>
        Stop commenting
      </Head>
      <Head size={84} color={C.red}>
        on everything
      </Head>
    </div>
  </Lower>
);

/* ================================================================== *
 * 12. GAME: 33.22 to 34.54. "That's the whole game."
 * No graphic. The line lands better with nothing on top of it.
 * ================================================================== */
export const Game: React.FC<SceneProps> = () => null;

/* ================================================================== *
 * 13. CTA: 34.54 to 39.94. He asks for a comment, then a follow.
 *
 * He says "just comment anything", an open ask, not a trigger word. The
 * graphic says exactly that and invents nothing, because a word on screen
 * that the video never says is a DM automation that fires on nothing.
 * follow 38.24 (local 3.70)
 * ================================================================== */
export const Cta: React.FC<SceneProps> = ({ frame }) => {
  const box = ramp(frame, 0.35, 0.5);
  const type = ramp(frame, 1.5, 0.8, EASE.inOut);
  const press = ramp(frame, 3.7, 0.35, EASE.snap);
  const glow = pulse(frame, 3.9, 5.2, 0.3);

  return (
    <>
      <TopChip>
        <Enter frame={frame} delay={0.1} dur={0.45}>
          <Row
            style={{
              gap: 14,
              background: 'rgba(8,8,8,0.82)',
              border: `1px solid ${C.borderHi}`,
              borderRadius: 14,
              padding: '13px 20px',
              width: 'fit-content',
              boxShadow: SHADOW.chip,
            }}
          >
            <svg width={30} height={30} viewBox="0 0 16 16" fill={C.cream}>
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.4 7.4 0 012-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
            <Label size={25} color={C.cream} spacing={0.1}>
              repo in your dms
            </Label>
          </Row>
        </Enter>
      </TopChip>

      <Lower t={ramp(frame, 0, 0.3)}>
        <div
          style={{
            opacity: box,
            transform: `translateY(${(1 - box) * 24}px)`,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 20,
            height: 104,
            padding: '0 26px',
            background: C.card,
            border: `2px solid ${C.red}`,
            borderRadius: 52,
            boxShadow: `0 0 ${34 + 26 * glow}px color-mix(in srgb, ${C.red} ${22 + 16 * glow}%, transparent)`,
          }}
        >
          <svg width={40} height={40} viewBox="0 0 24 24" fill={C.red}>
            <path d="M4 4h16v11H8l-4 4V4z" />
          </svg>
          <div
            style={{
              flex: 1,
              fontFamily: FONT.black,
              fontWeight: 700,
              fontSize: 42,
              color: C.ink,
              letterSpacing: '-0.02em',
              textTransform: 'uppercase',
            }}
          >
            <Typed text="comment anything" t={type} />
          </div>
        </div>

        <Row style={{ gap: 20, marginTop: 30 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 14,
              padding: '16px 32px',
              borderRadius: 44,
              background: press > 0.4 ? C.red : 'transparent',
              border: `2px solid ${press > 0.4 ? C.red : C.borderHi}`,
              transform: `scale(${1 - 0.05 * Math.sin(press * Math.PI)})`,
            }}
          >
            <svg width={30} height={30} viewBox="0 0 24 24" fill={press > 0.4 ? C.ink : C.muted}>
              <path d="M12 4v16M4 12h16" stroke={press > 0.4 ? C.ink : C.muted} strokeWidth="3" strokeLinecap="round" />
            </svg>
            <Label size={32} color={press > 0.4 ? C.ink : C.muted} spacing={0.08} weight={700}>
              {press > 0.4 ? 'following' : 'follow'}
            </Label>
          </div>
          <Label size={26} color={C.muted} spacing={0.1} style={{ alignSelf: 'center' }}>
            for more like this
          </Label>
        </Row>
      </Lower>
    </>
  );
};
