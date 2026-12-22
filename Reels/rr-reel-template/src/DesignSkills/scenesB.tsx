import React from 'react';
import { staticFile } from 'remotion';
import { Card, Connector, Enter, Label, Plate, ramp } from './primitives';
import { C, EASE, FONT, MOTION_W } from './theme';
import { SceneProps, Zone } from './scenesA';

/* ── 11 · EMIL KOWALSKI ────────────────────────────────────────────────── */

export const EmilCard: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <div style={{ textAlign: 'center' }}>
      <Enter frame={frame} delay={2.0} dur={0.6} y={30}>
        <Label size={26} color={C.red} weight={700} spacing={0.18}>
          The most important one
        </Label>
        <div
          style={{
            fontFamily: FONT.serif,
            fontStyle: 'italic',
            fontWeight: 700,
            fontSize: 106,
            color: C.ink,
            lineHeight: 1.02,
            marginTop: 16,
            letterSpacing: '-0.01em',
          }}
        >
          Emil Kowalski
        </div>
      </Enter>

      <Enter frame={frame} delay={2.45} dur={0.5} y={20}>
        <div style={{ display: 'inline-block', marginTop: 22 }}>
          <Card style={{ padding: '14px 28px', borderRadius: 999 }}>
            <span style={{ fontFamily: FONT.black, fontSize: 28, fontWeight: 500, color: C.muted }}>
              emilkowal.ski
            </span>
          </Card>
        </div>
      </Enter>
    </div>

    <Enter frame={frame} delay={3.0} dur={0.7} y={44} scaleFrom={0.93}>
      <div style={{ marginTop: 40, display: 'flex', justifyContent: 'center' }}>
        <Plate
          src={staticFile('design-assets/expensive_ui.png')}
          style={{ width: 780, height: 262 }}
        />
      </div>
    </Enter>

    <div style={{ marginTop: 26, textAlign: 'center', opacity: ramp(frame, 4.0, 0.5) }}>
      <Label size={26} color={C.muted} spacing={0.12}>
        Years of craft, packaged as a skill
      </Label>
    </div>
  </Zone>
);

/* ── 12 · YEARS OF CRAFT → YOUR LLM ────────────────────────────────────── */

export const YearsOfCraft: React.FC<SceneProps> = ({ frame }) => {
  const fill = ramp(frame, 0.9, 1.9, EASE.inOut);
  const line = ramp(frame, 2.5, 0.7, EASE.inOut);
  const light = ramp(frame, 3.1, 0.6, EASE.snap);

  return (
    <Zone>
      <div style={{ marginTop: 40 }}>
        <Label size={26} color={C.muted} spacing={0.14}>
          Years of shipped interfaces
        </Label>
        <div
          style={{
            marginTop: 24,
            height: 74,
            borderRadius: 12,
            background: C.card,
            border: `1.5px solid ${C.border}`,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: `${fill * 100}%`,
              height: '100%',
              background: `linear-gradient(90deg, ${C.redFade}, ${C.red})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              paddingLeft: 26,
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 36,
              color: C.ink,
              letterSpacing: '-0.01em',
            }}
          >
            Taste, compressed
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', marginTop: 62, gap: 0 }}>
        <Card style={{ width: 320, padding: '30px 28px' }}>
          <Label size={20} color={C.muted} spacing={0.16}>
            Skill
          </Label>
          <div
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 48,
              color: C.ink,
              marginTop: 10,
              letterSpacing: '-0.03em',
            }}
          >
            emil-design
          </div>
        </Card>

        <svg width={200} height={60} style={{ overflow: 'visible' }}>
          <Connector d="M 0 30 L 168 30" progress={line} color={C.red} width={3} length={200} />
          <path
            d="M 168 20 L 190 30 L 168 40 Z"
            fill={C.red}
            opacity={line > 0.9 ? 1 : 0}
          />
        </svg>

        <div style={{ opacity: 0.35 + light * 0.65, transform: `scale(${0.94 + light * 0.06})` }}>
          <Card style={{ width: 320, padding: '30px 28px' }} accent={light > 0.5 ? C.red : C.border} glow={light}>
            <Label size={20} color={C.red} weight={700} spacing={0.16}>
              Trained
            </Label>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 48,
                color: C.ink,
                marginTop: 10,
                letterSpacing: '-0.03em',
              }}
            >
              Your LLM
            </div>
          </Card>
        </div>
      </div>
    </Zone>
  );
};

/* ── 13 · SHOULD THE BANNER ANIMATE? ───────────────────────────────────── */

export const AnimateBanner: React.FC<SceneProps> = ({ frame }) => {
  const focus = ramp(frame, 0.8, 0.5, EASE.inOut);
  const ask = ramp(frame, 1.5, 0.5, EASE.snap);
  const yes = ramp(frame, 4.04, 0.4, EASE.snap);
  const wobble = yes * Math.sin(Math.max(0, frame - 4.04 * 30) / 3.4) * 9;

  return (
    <Zone>
      <div style={{ position: 'relative' }}>
        <Enter frame={frame} delay={0} dur={0.5} y={26}>
          <Plate src={staticFile('design-assets/wireframe_band.png')} style={{ width: MOTION_W, height: 400 }} />
        </Enter>
        {/* Highlight ring around the top banner region of the page mock. */}
        <div
          style={{
            position: 'absolute',
            left: 62,
            top: 62 + wobble,
            width: 646,
            height: 160,
            border: `3px solid ${C.red}`,
            borderRadius: 10,
            opacity: focus,
            boxShadow: `0 0 34px color-mix(in srgb, ${C.red} 33%, transparent), inset 0 0 34px color-mix(in srgb, ${C.red} 13%, transparent)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 62,
            top: 22,
            opacity: focus,
          }}
        >
          <Label size={19} color={C.red} weight={700} spacing={0.14}>
            Top banner
          </Label>
        </div>
      </div>

      <div
        style={{
          marginTop: 54,
          display: 'flex',
          alignItems: 'center',
          gap: 26,
          opacity: ask,
          transform: `translateY(${(1 - ask) * 26}px)`,
        }}
      >
        <Card style={{ flex: 1, padding: '26px 30px' }} accent={C.borderHi}>
          <span style={{ fontFamily: FONT.black, fontSize: 40, fontWeight: 700, color: C.ink }}>
            Should this banner animate?
          </span>
        </Card>
        {[
          { k: 'Yes', on: yes },
          { k: 'No', on: 0 },
        ].map((b) => (
          <div
            key={b.k}
            style={{
              width: 128,
              height: 92,
              borderRadius: 14,
              background: b.on > 0.5 ? C.red : C.card,
              border: `1.5px solid ${b.on > 0.5 ? C.red : C.border}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${1 + b.on * 0.06})`,
              boxShadow: b.on > 0.5 ? `0 0 40px color-mix(in srgb, ${C.red} 40%, transparent)` : 'none',
            }}
          >
            <span style={{ fontFamily: FONT.black, fontSize: 36, fontWeight: 900, color: C.ink }}>
              {b.k}
            </span>
          </div>
        ))}
      </div>
    </Zone>
  );
};

/* ── 14 · IS THAT ELEMENT IN THE RIGHT PLACE? ──────────────────────────── */

export const ElementPosition: React.FC<SceneProps> = ({ frame }) => {
  const drag = ramp(frame, 0.5, 1.4, EASE.inOut);
  const snap = ramp(frame, 2.05, 0.35, EASE.snap);
  const guide = ramp(frame, 1.75, 0.3);
  const x = 92 + drag * 236 + snap * 14;
  const y = 168 - drag * 96 - snap * 8;

  return (
    <Zone>
      <div
        style={{
          position: 'relative',
          height: 448,
          marginTop: 20,
          borderRadius: 18,
          border: `1.5px solid ${C.border}`,
          background: C.off,
          overflow: 'hidden',
        }}
      >
        {/* Static page furniture so the moving element has something to align to. */}
        <div style={{ position: 'absolute', left: 92, top: 56, width: 420, height: 16, borderRadius: 8, background: C.borderHi }} />
        <div style={{ position: 'absolute', left: 92, top: 96, width: 300, height: 12, borderRadius: 6, background: C.border }} />
        <div style={{ position: 'absolute', left: 92, top: 330, width: 640, height: 12, borderRadius: 6, background: C.border }} />

        {[92, 512, 752].map((gx) => (
          <div
            key={gx}
            style={{
              position: 'absolute',
              left: gx,
              top: 0,
              width: 1.5,
              height: '100%',
              background: '#FF2FD0',
              opacity: guide * 0.85,
            }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 168,
            width: '100%',
            height: 1.5,
            background: '#FF2FD0',
            opacity: guide * 0.85,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            width: 240,
            height: 148,
            borderRadius: 12,
            background: C.cardHi,
            border: `2px solid ${snap > 0.5 ? '#FF2FD0' : C.borderHi}`,
            boxShadow: C.shadowLg,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: x + 250,
            top: y + 60,
            opacity: guide,
            fontFamily: FONT.black,
            fontSize: 22,
            fontWeight: 700,
            color: '#FF2FD0',
          }}
        >
          {snap > 0.5 ? 'aligned' : 'off-grid'}
        </div>
      </div>

      <div style={{ marginTop: 40, textAlign: 'center', opacity: ramp(frame, 2.4, 0.5) }}>
        <span style={{ fontFamily: FONT.black, fontWeight: 900, fontSize: 48, color: C.ink, letterSpacing: '-0.02em' }}>
          Is it in the <span style={{ color: C.red }}>right position?</span>
        </span>
      </div>
    </Zone>
  );
};

/* ── 15 · DOES THE SPACING EARN ITS PIXELS? ────────────────────────────── */

export const TextSpacing: React.FC<SceneProps> = ({ frame }) => {
  const t = ramp(frame, 1.0, 2.1, EASE.inOut);
  const gap = Math.round(64 - t * 40);
  const settle = ramp(frame, 3.3, 0.5, EASE.snap);

  return (
    <Zone>
      <div
        style={{
          marginTop: 46,
          position: 'relative',
          padding: '52px 60px',
          borderRadius: 18,
          border: `1.5px solid ${C.border}`,
          background: C.off,
        }}
      >
        <div
          style={{
            fontFamily: FONT.black,
            fontWeight: 900,
            fontSize: 72,
            color: C.ink,
            letterSpacing: '-0.03em',
            lineHeight: 1,
          }}
        >
          Design that lands
        </div>

        <div style={{ height: gap, position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '100%',
              height: '100%',
              background: `repeating-linear-gradient(45deg, color-mix(in srgb, ${C.red} 13%, transparent) 0 6px, transparent 6px 12px)`,
              border: `1px dashed ${C.red}`,
              opacity: 0.85,
            }}
          />
          <div
            style={{
              position: 'absolute',
              right: -96,
              top: '50%',
              transform: 'translateY(-50%)',
              fontFamily: FONT.black,
              fontWeight: 700,
              fontSize: 30,
              color: settle > 0.5 ? C.red : C.muted,
            }}
          >
            {gap}px
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT.black,
            fontWeight: 400,
            fontSize: 38,
            color: C.muted,
            lineHeight: 1.3,
          }}
        >
          And a subtext that is allowed to breathe.
        </div>
      </div>

      <div style={{ marginTop: 46, textAlign: 'center', opacity: ramp(frame, 3.5, 0.5) }}>
        <span style={{ fontFamily: FONT.black, fontWeight: 900, fontSize: 48, color: C.ink, letterSpacing: '-0.02em' }}>
          Every gap, <span style={{ color: C.red }}>questioned.</span>
        </span>
      </div>
    </Zone>
  );
};

/* ── 16 · SUMMARY ──────────────────────────────────────────────────────── */

const SUMMARY = [
  { name: 'Impeccable', verb: 'Builds it', at: 0.98 },
  { name: 'Taste', verb: 'Kills generic', at: 3.24 },
  { name: 'Emil', verb: 'Feels expensive', at: 5.48 },
];

export const Summary: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <div style={{ marginBottom: 40 }}>
      <Enter frame={frame} delay={0} dur={0.4}>
        <Label size={28} color={C.muted} spacing={0.16}>
          In short
        </Label>
      </Enter>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {SUMMARY.map((s, i) => {
        const t = ramp(frame, s.at, 0.45, EASE.snap);
        const live = t > 0.5;
        return (
          <div
            key={s.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              height: 156,
              borderRadius: 18,
              background: live ? C.cardHi : C.card,
              border: `1.5px solid ${live ? C.red : C.border}`,
              paddingLeft: 34,
              paddingRight: 34,
              opacity: 0.4 + t * 0.6,
              transform: `scale(${0.97 + t * 0.03})`,
              boxShadow: live ? `0 0 46px color-mix(in srgb, ${C.red} 13%, transparent), ${C.shadowLg}` : 'none',
            }}
          >
            <Label size={22} color={C.red} weight={700} spacing={0.12} style={{ width: 54 }}>
              0{i + 1}
            </Label>
            <span
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 54,
                color: C.ink,
                letterSpacing: '-0.03em',
                width: 330,
              }}
            >
              {s.name}
            </span>
            <span
              style={{
                fontFamily: FONT.serif,
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 58,
                color: live ? C.ink : C.dim,
                marginLeft: 'auto',
                opacity: t,
              }}
            >
              {s.verb}
            </span>
          </div>
        );
      })}
    </div>
  </Zone>
);

/* ── 17 · CTA — COMMENT ────────────────────────────────────────────────── */

export const CtaComment: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <div style={{ textAlign: 'center', marginTop: 30 }}>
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
            fontSize: 176,
            color: C.ink,
            lineHeight: 1,
            marginTop: 6,
          }}
        >
          &ldquo;design&rdquo;
        </div>
      </Enter>
      <Enter frame={frame} delay={2.05} dur={0.5} y={18}>
        <Label size={30} color={C.ink} weight={700} spacing={0.04} style={{ marginTop: 18, textTransform: 'none' }}>
          and all three links land in your DMs
        </Label>
      </Enter>
    </div>

    <div style={{ display: 'flex', gap: 18, marginTop: 62, justifyContent: 'center' }}>
      {['Impeccable', 'Taste', 'Emil'].map((n, i) => (
        <Enter key={n} frame={frame} delay={2.4 + i * 0.14} dur={0.45} y={26}>
          <Card style={{ padding: '20px 30px', borderRadius: 999 }} accent={C.borderHi}>
            <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 700, color: C.ink }}>
              {n}
            </span>
          </Card>
        </Enter>
      ))}
    </div>
  </Zone>
);

/* ── 18 · CTA — LONG FORM ──────────────────────────────────────────────── */

export const CtaYouTube: React.FC<SceneProps> = ({ frame }) => (
  <Zone>
    <Enter frame={frame} delay={0.2} dur={0.6} y={34}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, justifyContent: 'center', marginTop: 40 }}>
        <svg width={104} height={74} viewBox="0 0 28 20">
          <rect width="28" height="20" rx="5.5" fill="#FF0033" />
          <path d="M11.2 5.6 L19 10 L11.2 14.4 Z" fill="#fff" />
        </svg>
        <div>
          <Label size={22} color={C.muted} spacing={0.16}>
            Full breakdown
          </Label>
          <div
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 58,
              color: C.ink,
              letterSpacing: '-0.03em',
              marginTop: 6,
            }}
          >
            On YouTube
          </div>
        </div>
      </div>
    </Enter>

    <Enter frame={frame} delay={0.75} dur={0.6} y={30}>
      <div style={{ marginTop: 46, display: 'flex', justifyContent: 'center' }}>
        <Plate src={staticFile('design-assets/refined_site.png')} style={{ width: 700, height: 300 }} />
      </div>
    </Enter>

    <div style={{ marginTop: 34, textAlign: 'center', opacity: ramp(frame, 1.4, 0.5) }}>
      <Label size={28} color={C.red} weight={700} spacing={0.12}>
        Built with all three
      </Label>
    </div>
  </Zone>
);
