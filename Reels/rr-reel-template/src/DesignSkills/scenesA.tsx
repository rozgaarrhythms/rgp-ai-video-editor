import React from 'react';
import { AbsoluteFill, interpolate, staticFile } from 'remotion';
import { Card, Connector, Enter, Label, Plate, ramp } from './primitives';
import { BAND, C, EASE, FONT, FPS, MOTION_H, MOTION_W } from './theme';

export type SceneProps = { frame: number; dur: number };

export const Zone: React.FC<{ children?: React.ReactNode; style?: React.CSSProperties }> = ({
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

const SKILLS = [
  { n: '01', name: 'Impeccable', note: '23 commands' },
  { n: '02', name: 'Taste', note: 'anti-slop' },
  { n: '03', name: 'Emil', note: 'the polish' },
];

/* ── 00 · HOOK ─────────────────────────────────────────────────────────── */

export const Hook: React.FC<SceneProps> = ({ frame }) => {
  const strike = ramp(frame, 3.1, 0.5, EASE.inOut);
  const dim = 1 - strike * 0.55;

  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 244, left: 0, right: 0, textAlign: 'center' }}>
        <Enter frame={frame} delay={0} dur={0.6} y={26}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 20 }}>
            <span
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 96,
                color: C.ink,
                background: C.red,
                padding: '2px 18px 10px',
                letterSpacing: '-0.03em',
                lineHeight: 1,
              }}
            >
              3 DESIGN
            </span>
            <span
              style={{
                fontFamily: FONT.serif,
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 108,
                color: C.ink,
                lineHeight: 1,
              }}
            >
              Skills
            </span>
          </div>
        </Enter>
        <Enter frame={frame} delay={0.26} dur={0.6} y={18}>
          <div style={{ marginTop: 22 }}>
            <Label size={38} weight={700} color={C.ink} spacing={0.04}>
              Your AI agent is missing
            </Label>
          </div>
        </Enter>
      </div>

      <Enter frame={frame} delay={0.5} dur={0.9} y={40} scaleFrom={1.06}>
        <div
          style={{
            position: 'absolute',
            left: BAND.motionLeft,
            top: 458,
            width: MOTION_W,
            height: 286,
            overflow: 'hidden',
            borderRadius: 16,
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)',
          }}
        >
          <img
            src={staticFile('design-assets/hook_object.png')}
            style={{
              width: '100%',
              transform: 'translateY(-22%)',
              opacity: 0.72,
              filter: 'contrast(1.15)',
            }}
          />
        </div>
      </Enter>

      <div
        style={{
          position: 'absolute',
          left: BAND.motionLeft,
          top: 766,
          width: MOTION_W,
          display: 'flex',
          gap: 22,
          filter: `grayscale(${strike})`,
          opacity: dim,
        }}
      >
        {SKILLS.map((s, i) => (
          <Enter key={s.n} frame={frame} delay={0.9 + i * 0.16} dur={0.6} y={44}>
            <Card style={{ width: 297, height: 196, padding: '24px 24px' }} accent={C.border}>
              <Label size={22} color={C.red} weight={700}>
                {s.n}
              </Label>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontWeight: 900,
                  fontSize: 46,
                  color: C.ink,
                  marginTop: 34,
                  letterSpacing: '-0.02em',
                }}
              >
                {s.name}
              </div>
              <Label size={21} color={C.muted} style={{ marginTop: 12, textTransform: 'none' }}>
                {s.note}
              </Label>
            </Card>
          </Enter>
        ))}
      </div>

      <div
        style={{
          position: 'absolute',
          left: BAND.motionLeft,
          top: 878,
          width: MOTION_W * strike,
          height: 7,
          background: C.red,
          borderRadius: 4,
          boxShadow: `0 0 26px ${C.red}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 994,
          textAlign: 'center',
          opacity: ramp(frame, 3.5, 0.4),
        }}
      >
        <Label size={26} color={C.red} weight={700} spacing={0.16}>
          Not installed
        </Label>
      </div>
    </AbsoluteFill>
  );
};

/* ── 01 · 23 COMMANDS ──────────────────────────────────────────────────── */

export const CommandGrid: React.FC<SceneProps> = ({ frame }) => {
  const COLS = 6;
  const TILE_W = 136;
  const TILE_H = 92;
  const GAP = 20;
  const reveal = ramp(frame, 0.5, 1.9, EASE.inOut);
  const shown = Math.round(reveal * 23);

  return (
    <Zone>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Enter frame={frame} delay={0} dur={0.45}>
          <Label size={28} color={C.muted} spacing={0.14}>
            Design commands
          </Label>
        </Enter>
        <Enter frame={frame} delay={0.3} dur={0.45}>
          <div
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 100,
              color: C.ink,
              lineHeight: 0.9,
              letterSpacing: '-0.05em',
            }}
          >
            {String(shown).padStart(2, '0')}
          </div>
        </Enter>
      </div>

      <div
        style={{
          marginTop: 34,
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, ${TILE_W}px)`,
          gap: GAP,
        }}
      >
        {Array.from({ length: 23 }).map((_, i) => {
          const on = i < shown ? 1 : 0;
          const pop = ramp(frame, 0.5 + i * 0.082, 0.34, EASE.snap);
          return (
            <div
              key={i}
              style={{
                width: TILE_W,
                height: TILE_H,
                borderRadius: 12,
                background: on ? C.cardHi : C.off,
                border: `1.5px solid ${on ? C.borderHi : C.border}`,
                opacity: 0.25 + pop * 0.75,
                transform: `scale(${0.86 + pop * 0.14})`,
                boxShadow: on ? C.shadowSm : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 4,
                  borderRadius: 2,
                  background: on ? C.red : C.dim,
                  opacity: on ? 0.9 : 0.5,
                }}
              />
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 30, opacity: ramp(frame, 2.5, 0.5) }}>
        <Label size={26} color={C.ink} weight={700} spacing={0.1}>
          One skill · <span style={{ color: C.red }}>Impeccable</span>
        </Label>
      </div>
    </Zone>
  );
};

/* ── 02 · THE NAMED COMMANDS ───────────────────────────────────────────── */

const PILLS = [
  { cmd: '/audit', at: 0.44 },
  { cmd: '/polish', at: 1.04 },
  { cmd: '/bolder', at: 1.8 },
  { cmd: '/quieter', at: 2.34 },
  { cmd: '/animate', at: 2.94 },
];

export const CommandPills: React.FC<SceneProps> = ({ frame }) => {
  const brace = ramp(frame, 3.5, 0.6);

  return (
    <Zone>
      <div style={{ display: 'flex', gap: 40, alignItems: 'center', height: '100%' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, width: 520 }}>
          {PILLS.map((p, i) => {
            const t = ramp(frame, p.at, 0.4, EASE.snap);
            return (
              <div
                key={p.cmd}
                style={{
                  height: 82,
                  borderRadius: 14,
                  background: C.cardHi,
                  border: `1.5px solid ${i === 4 ? C.red : C.border}`,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 30,
                  opacity: t,
                  transform: `translateX(${(1 - t) * -60}px)`,
                  boxShadow: C.shadowMd,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT.black,
                    fontWeight: 700,
                    fontSize: 42,
                    color: C.ink,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {p.cmd}
                </span>
              </div>
            );
          })}
        </div>

        <svg width={70} height={470} style={{ overflow: 'visible' }}>
          <Connector
            d="M 6 12 L 40 12 L 40 235 L 64 235 L 40 235 L 40 458 L 6 458"
            progress={brace}
            color={C.red}
            width={3}
            length={560}
          />
        </svg>

        <div style={{ opacity: brace, transform: `scale(${0.9 + brace * 0.1})` }}>
          <Card style={{ width: 268, padding: '30px 26px' }} accent={C.red} glow={brace}>
            <Label size={20} color={C.red} weight={700} spacing={0.14}>
              Everything
            </Label>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 66,
                color: C.ink,
                marginTop: 10,
                lineHeight: 0.95,
                letterSpacing: '-0.03em',
              }}
            >
              in one
            </div>
          </Card>
        </div>
      </div>
    </Zone>
  );
};

/* ── 03 · POINT IT AT A PAGE ───────────────────────────────────────────── */

export const PointAtPage: React.FC<SceneProps> = ({ frame }) => {
  const cursor = ramp(frame, 0.35, 0.85, EASE.inOut);
  const palette = ramp(frame, 1.25, 0.5, EASE.snap);
  const typed = ramp(frame, 1.65, 0.55);
  const cmd = '/polish'.slice(0, Math.round(typed * 7));

  return (
    <Zone>
      <Enter frame={frame} delay={0} dur={0.5} y={30}>
        <Plate
          src={staticFile('design-assets/wireframe_band.png')}
          style={{ width: MOTION_W, height: 356 }}
        />
      </Enter>

      <div
        style={{
          position: 'absolute',
          left: interpolate(cursor, [0, 1], [820, 452]),
          top: interpolate(cursor, [0, 1], [316, 196]),
          opacity: ramp(frame, 0.3, 0.2),
        }}
      >
        <svg width={34} height={44} viewBox="0 0 24 32">
          <path d="M2 2 L2 26 L8.5 20 L12.5 29 L16.5 27 L12.5 18.5 L21 18 Z" fill={C.ink} stroke={C.stage} strokeWidth="1.6" />
        </svg>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 396,
          left: 118,
          width: 700,
          opacity: palette,
          transform: `translateY(${(1 - palette) * 40}px)`,
        }}
      >
        <Card style={{ padding: 0, overflow: 'hidden' }} accent={C.borderHi} glow={0.5}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: '22px 28px',
              borderBottom: `1px solid ${C.border}`,
            }}
          >
            <span style={{ fontFamily: FONT.black, fontSize: 38, color: C.red, fontWeight: 700 }}>
              ›
            </span>
            <span
              style={{ fontFamily: FONT.black, fontSize: 38, fontWeight: 500, color: C.ink }}
            >
              {cmd}
              <span style={{ opacity: Math.round(frame / 8) % 2 ? 1 : 0.15 }}>▍</span>
            </span>
          </div>
          {['Audit this page', 'Polish spacing + type'].map((row, i) => (
            <div
              key={row}
              style={{
                padding: '18px 28px',
                fontFamily: FONT.black,
                fontSize: 29,
                fontWeight: 500,
                color: i === 1 ? C.ink : C.muted,
                background: i === 1 ? C.cardHi : 'transparent',
                opacity: ramp(frame, 1.9 + i * 0.12, 0.3),
              }}
            >
              {row}
            </div>
          ))}
        </Card>
      </div>
    </Zone>
  );
};

/* ── 04 · SHIPS PRODUCTION, NOT PROTOTYPE ──────────────────────────────── */

export const ShipsProduction: React.FC<SceneProps> = ({ frame }) => {
  const kill = ramp(frame, 0.9, 0.45, EASE.inOut);
  const win = ramp(frame, 1.15, 0.6, EASE.snap);

  return (
    <Zone>
      <div style={{ display: 'flex', gap: 30, alignItems: 'center', height: '100%' }}>
        <Enter frame={frame} delay={0} dur={0.45}>
          <div style={{ width: 400, filter: `grayscale(${kill}) brightness(${1 - kill * 0.45})` }}>
            <Plate
              src={staticFile('design-assets/wireframe_band.png')}
              style={{ width: 400, height: 236 }}
            />
            <div style={{ marginTop: 20, position: 'relative' }}>
              <Label size={30} color={C.muted} weight={700} spacing={0.1}>
                Prototype
              </Label>
              <div
                style={{
                  position: 'absolute',
                  top: 18,
                  left: 0,
                  width: 214 * kill,
                  height: 5,
                  background: C.red,
                  borderRadius: 3,
                }}
              />
            </div>
          </div>
        </Enter>

        <div
          style={{
            opacity: win,
            transform: `scale(${0.9 + win * 0.1})`,
            flex: 1,
          }}
        >
          <Plate
            src={staticFile('design-assets/refined_site.png')}
            style={{ width: 470, height: 278 }}
          />
          <div style={{ marginTop: 20 }}>
            <Label size={30} color={C.ink} weight={700} spacing={0.1}>
              Production <span style={{ color: C.red }}>code</span>
            </Label>
          </div>
        </div>
      </div>
    </Zone>
  );
};

/* ── 05 · ANTI-SLOP ────────────────────────────────────────────────────── */

export const AntiSlop: React.FC<SceneProps> = ({ frame }) => {
  const strike = ramp(frame, 3.32, 0.42, EASE.inOut);
  const stamp = ramp(frame, 3.5, 0.45, EASE.snap);

  return (
    <Zone>
      <Enter frame={frame} delay={0} dur={0.6} y={34}>
        <div
          style={{
            position: 'relative',
            filter: `grayscale(${strike}) brightness(${1 - strike * 0.3})`,
          }}
        >
          <Plate
            src={staticFile('design-assets/slop_wall.png')}
            style={{ width: MOTION_W, height: 560 }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 280,
              width: MOTION_W * strike,
              height: 8,
              background: C.red,
              transformOrigin: 'left center',
              transform: 'rotate(-9deg)',
              boxShadow: `0 0 34px ${C.red}`,
            }}
          />
        </div>
      </Enter>

      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 232,
          transform: `translate(-50%, -50%) rotate(-5deg) scale(${0.7 + stamp * 0.3})`,
          opacity: stamp,
        }}
      >
        <div
          style={{
            border: `5px solid ${C.red}`,
            borderRadius: 10,
            padding: '14px 34px',
            background: 'rgba(7,7,7,0.82)',
          }}
        >
          <span
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 76,
              color: C.red,
              letterSpacing: '-0.02em',
            }}
          >
            ANTI-SLOP
          </span>
        </div>
      </div>

      <div style={{ position: 'absolute', bottom: 26, left: 0, right: 0, textAlign: 'center' }}>
        <Label size={26} color={C.muted} spacing={0.14}>
          Every AI page looks like this
        </Label>
      </div>
    </Zone>
  );
};

/* ── 06 · RUNS IN ANY AGENT ────────────────────────────────────────────── */

const ClaudeMark: React.FC = () => (
  <svg width={54} height={54} viewBox="0 0 24 24" fill="#D97757">
    <path d="M12 1.6l1.9 6.1 5.4-3.2-3.2 5.4 6.1 1.9-6.1 1.9 3.2 5.4-5.4-3.2L12 22l-1.9-6.1-5.4 3.2 3.2-5.4L1.8 11.8l6.1-1.9-3.2-5.4 5.4 3.2z" />
  </svg>
);

const AGENTS = [
  { key: 'codex', name: 'Codex', at: 1.24, mark: <span style={{ fontFamily: FONT.black, fontSize: 40, color: C.ink, fontWeight: 700 }}>{'>_'}</span> },
  { key: 'claude', name: 'Claude Code', at: 2.0, mark: <ClaudeMark /> },
  { key: 'glm', name: 'GLM 5.2', at: 2.78, mark: <span style={{ fontFamily: FONT.black, fontSize: 30, color: '#5B8DEF', fontWeight: 900 }}>GLM</span> },
  { key: 'any', name: 'Any LLM', at: 3.9, mark: <span style={{ fontFamily: FONT.black, fontSize: 34, color: C.muted, fontWeight: 700 }}>∗</span> },
];

export const LlmRow: React.FC<SceneProps> = ({ frame }) => {
  const gather = ramp(frame, 4.3, 0.6, EASE.inOut);

  return (
    <Zone>
      <div style={{ marginBottom: 44 }}>
        <Enter frame={frame} delay={0} dur={0.45}>
          <Label size={28} color={C.muted} spacing={0.14}>
            Installs into
          </Label>
        </Enter>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 24 - gather * 12,
          justifyContent: 'center',
          transform: `scale(${1 - gather * 0.06})`,
        }}
      >
        {AGENTS.map((a) => {
          const t = ramp(frame, a.at, 0.42, EASE.snap);
          return (
            <div
              key={a.key}
              style={{
                width: 210,
                opacity: t,
                transform: `translateY(${(1 - t) * 40}px) scale(${0.86 + t * 0.14})`,
              }}
            >
              <Card
                style={{
                  height: 210,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 22,
                }}
                accent={gather > 0.5 ? C.borderHi : C.border}
              >
                {a.mark}
              </Card>
              <div style={{ textAlign: 'center', marginTop: 18 }}>
                <Label size={23} color={C.ink} weight={700} spacing={0.03} style={{ textTransform: 'none' }}>
                  {a.name}
                </Label>
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 58,
          textAlign: 'center',
          opacity: gather,
          transform: `translateY(${(1 - gather) * 22}px)`,
        }}
      >
        <span
          style={{
            fontFamily: FONT.black,
            fontWeight: 900,
            fontSize: 56,
            color: C.ink,
            letterSpacing: '-0.02em',
          }}
        >
          One skill. <span style={{ color: C.red }}>Every agent.</span>
        </span>
      </div>
    </Zone>
  );
};

/* ── 07 · IT READS THE WHOLE BRIEF ─────────────────────────────────────── */

const BRIEF_ROWS = [
  { w: 0.94, hit: false },
  { w: 0.72, hit: true },
  { w: 0.88, hit: false },
  { w: 0.6, hit: false },
  { w: 0.91, hit: true },
  { w: 0.79, hit: false },
  { w: 0.85, hit: false },
  { w: 0.55, hit: true },
  { w: 0.9, hit: false },
  { w: 0.68, hit: false },
];

export const BriefScan: React.FC<SceneProps> = ({ frame }) => {
  const scan = ramp(frame, 0.7, 3.2, EASE.inOut);
  const pct = Math.round(scan * 100);
  const DOC_H = 512;

  return (
    <Zone>
      <div style={{ display: 'flex', gap: 34 }}>
        <Enter frame={frame} delay={0} dur={0.5} y={30}>
          <Card style={{ width: 620, height: DOC_H, padding: 40, position: 'relative', overflow: 'hidden' }}>
            <Label size={20} color={C.muted} spacing={0.16}>
              brief.md
            </Label>
            <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 20 }}>
              {BRIEF_ROWS.map((r, i) => {
                const rowY = (i + 0.5) / BRIEF_ROWS.length;
                const lit = r.hit && scan > rowY ? 1 : 0;
                return (
                  <div
                    key={i}
                    style={{
                      height: 15,
                      width: `${r.w * 100}%`,
                      borderRadius: 8,
                      background: lit ? C.red : C.borderHi,
                      opacity: lit ? 0.95 : 0.55,
                      boxShadow: lit ? `0 0 18px color-mix(in srgb, ${C.red} 40%, transparent)` : 'none',
                    }}
                  />
                );
              })}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                width: '100%',
                top: 84 + scan * (DOC_H - 120),
                height: 3,
                background: C.ink,
                boxShadow: `0 0 26px color-mix(in srgb, ${C.ink} 80%, transparent)`,
                opacity: scan > 0.99 ? 0 : 0.9,
              }}
            />
          </Card>
        </Enter>

        <div style={{ flex: 1, paddingTop: 26 }}>
          <Enter frame={frame} delay={0.5} dur={0.5}>
            <Label size={24} color={C.muted} spacing={0.14}>
              Reading brief
            </Label>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 96,
                color: C.ink,
                letterSpacing: '-0.05em',
                lineHeight: 1,
                marginTop: 10,
              }}
            >
              {pct}
              <span style={{ fontSize: 48, color: C.muted }}>%</span>
            </div>
            <div
              style={{
                marginTop: 26,
                width: '100%',
                height: 8,
                borderRadius: 4,
                background: C.border,
                overflow: 'hidden',
              }}
            >
              <div style={{ width: `${scan * 100}%`, height: '100%', background: C.red }} />
            </div>
            <div style={{ marginTop: 46, opacity: ramp(frame, 3.4, 0.5) }}>
              <Label size={26} color={C.ink} weight={700} spacing={0.04} style={{ textTransform: 'none' }}>
                Before a single
                <br />
                line of code.
              </Label>
            </div>
          </Enter>
        </div>
      </div>
    </Zone>
  );
};

/* ── 08 · IT EXTRACTS A DESIGN LANGUAGE ────────────────────────────────── */

const NODES = [
  { k: 'Tone', v: 'editorial', at: 1.1 },
  { k: 'Spacing', v: 'generous', at: 1.5 },
  { k: 'Colour', v: 'restrained', at: 1.9 },
];

export const DesignLanguage: React.FC<SceneProps> = ({ frame }) => {
  const line = ramp(frame, 0.85, 0.8, EASE.inOut);

  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', height: '100%', gap: 0 }}>
        <Enter frame={frame} delay={0} dur={0.5}>
          <Card style={{ width: 250, padding: '34px 28px' }} accent={C.borderHi}>
            <Label size={20} color={C.muted} spacing={0.16}>
              Input
            </Label>
            <div
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 52,
                color: C.ink,
                marginTop: 14,
                letterSpacing: '-0.03em',
              }}
            >
              Brief
            </div>
          </Card>
        </Enter>

        <svg width={140} height={420} style={{ overflow: 'visible' }}>
          <Connector d="M 0 210 L 70 210 L 70 62 L 140 62" progress={line} length={420} />
          <Connector d="M 0 210 L 70 210 L 140 210" progress={line} length={420} />
          <Connector d="M 0 210 L 70 210 L 70 358 L 140 358" progress={line} length={420} />
        </svg>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, flex: 1 }}>
          {NODES.map((n) => {
            const t = ramp(frame, n.at, 0.45, EASE.snap);
            return (
              <div
                key={n.k}
                style={{
                  opacity: t,
                  transform: `translateX(${(1 - t) * 34}px)`,
                }}
              >
                <Card style={{ padding: '24px 30px', display: 'flex', alignItems: 'baseline', gap: 18 }}>
                  <Label size={22} color={C.red} weight={700} spacing={0.1}>
                    {n.k}
                  </Label>
                  <span
                    style={{
                      fontFamily: FONT.serif,
                      fontStyle: 'italic',
                      fontWeight: 700,
                      fontSize: 46,
                      color: C.ink,
                    }}
                  >
                    {n.v}
                  </span>
                </Card>
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          bottom: -6,
          left: 0,
          right: 0,
          textAlign: 'center',
          opacity: ramp(frame, 2.6, 0.5),
        }}
      >
        <Label size={26} color={C.muted} spacing={0.12}>
          It works out what you meant
        </Label>
      </div>
    </Zone>
  );
};

/* ── 09 · HALLUCINATED → UNDERSTOOD ────────────────────────────────────── */

const CHAOS = [
  { x: 40, y: 30, w: 210, h: 96, r: -9 },
  { x: 330, y: 8, w: 150, h: 150, r: 13 },
  { x: 560, y: 56, w: 250, h: 84, r: -5 },
  { x: 90, y: 210, w: 170, h: 130, r: 7 },
  { x: 350, y: 250, w: 260, h: 100, r: -12 },
  { x: 660, y: 235, w: 160, h: 140, r: 9 },
];

const ORDER = [
  { x: 0, y: 0, w: 288, h: 168, r: 0 },
  { x: 312, y: 0, w: 288, h: 168, r: 0 },
  { x: 624, y: 0, w: 288, h: 168, r: 0 },
  { x: 0, y: 192, w: 288, h: 168, r: 0 },
  { x: 312, y: 192, w: 288, h: 168, r: 0 },
  { x: 624, y: 192, w: 288, h: 168, r: 0 },
];

export const Hallucinated: React.FC<SceneProps> = ({ frame }) => {
  const snap = ramp(frame, 2.35, 0.7, EASE.snap);
  const jitter = (i: number): number =>
    (1 - snap) * Math.sin((frame / 3 + i * 2.1)) * 4;

  return (
    <Zone>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 34 }}>
        <Label size={28} color={snap > 0.5 ? C.dim : C.red} weight={700} spacing={0.13}>
          Hallucinated
        </Label>
        <Label size={28} color={snap > 0.5 ? C.ink : C.dim} weight={700} spacing={0.13}>
          Understood
        </Label>
      </div>

      <div style={{ position: 'relative', height: 380 }}>
        {CHAOS.map((c, i) => {
          const o = ORDER[i];
          const x = c.x + (o.x - c.x) * snap + jitter(i);
          const y = c.y + (o.y - c.y) * snap + jitter(i + 7);
          const w = c.w + (o.w - c.w) * snap;
          const h = c.h + (o.h - c.h) * snap;
          const r = c.r * (1 - snap);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: w,
                height: h,
                transform: `rotate(${r}deg)`,
                borderRadius: 12,
                background: snap > 0.5 ? C.cardHi : C.warmOff,
                border: `1.5px solid ${snap > 0.5 ? C.borderHi : C.warmOffEdge}`,
                opacity: ramp(frame, 0.15 + i * 0.07, 0.35),
                boxShadow: snap > 0.5 ? C.shadowMd : 'none',
                padding: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              {[0.8, 0.55, 0.66].map((rw, j) => (
                <div
                  key={j}
                  style={{
                    height: 8,
                    width: `${rw * 100}%`,
                    borderRadius: 4,
                    background: snap > 0.5 ? C.borderHi : C.warmOffEdge,
                    opacity: snap > 0.5 ? 0.9 : 0.75,
                  }}
                />
              ))}
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 42,
          textAlign: 'center',
          opacity: ramp(frame, 3.0, 0.5),
        }}
      >
        <span
          style={{
            fontFamily: FONT.black,
            fontWeight: 900,
            fontSize: 52,
            color: C.ink,
            letterSpacing: '-0.02em',
          }}
        >
          It gets <span style={{ color: C.red }}>what you meant</span>
        </span>
      </div>
    </Zone>
  );
};

/* ── 10 · FIGMA + THE INTERNET ─────────────────────────────────────────── */

export const FigmaIngest: React.FC<SceneProps> = ({ frame }) => {
  const flow = ramp(frame, 1.9, 0.9, EASE.inOut);

  return (
    <Zone>
      <div style={{ display: 'flex', gap: 26, alignItems: 'flex-start' }}>
        <div style={{ width: 300, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Enter frame={frame} delay={0.15} dur={0.45}>
            <Card style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
              <svg width={30} height={44} viewBox="0 0 16 24">
                <circle cx="11.5" cy="12" r="4.5" fill="#1ABCFE" />
                <path d="M4.5 24a3.5 3.5 0 003.5-3.5V17H4.5a3.5 3.5 0 000 7z" fill="#0ACF83" />
                <path d="M1 13.5A3.5 3.5 0 014.5 10H8v7H4.5A3.5 3.5 0 011 13.5z" fill="#A259FF" />
                <path d="M1 6.5A3.5 3.5 0 014.5 3H8v7H4.5A3.5 3.5 0 011 6.5z" fill="#F24E1E" />
                <path d="M8 0h3.5a3.5 3.5 0 010 7H8V0z" fill="#FF7262" />
              </svg>
              <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 700, color: C.ink }}>
                Figma link
              </span>
            </Card>
          </Enter>
          <Enter frame={frame} delay={0.5} dur={0.45}>
            <Card style={{ padding: '22px 24px' }}>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontSize: 25,
                  fontWeight: 500,
                  color: C.muted,
                  whiteSpace: 'nowrap',
                }}
              >
                https://<span style={{ color: C.ink }}>anysite.com</span>
              </div>
            </Card>
          </Enter>
          <Enter frame={frame} delay={0.85} dur={0.45}>
            <Card style={{ padding: '22px 24px' }}>
              <span style={{ fontFamily: FONT.black, fontSize: 30, fontWeight: 700, color: C.ink }}>
                Any screenshot
              </span>
            </Card>
          </Enter>
        </div>

        <svg width={104} height={330} style={{ overflow: 'visible', marginTop: 30 }}>
          <Connector d="M 0 26 L 52 26 L 52 150 L 104 150" progress={flow} color={C.red} length={300} />
          <Connector d="M 0 140 L 52 140 L 52 150 L 104 150" progress={flow} color={C.red} length={300} />
          <Connector d="M 0 254 L 52 254 L 52 150 L 104 150" progress={flow} color={C.red} length={300} />
        </svg>

        <div style={{ flex: 1, opacity: ramp(frame, 2.5, 0.6) }}>
          <Plate
            src={staticFile('design-assets/moodboard.png')}
            style={{ width: 470, height: 358 }}
          />
        </div>
      </div>

      <div style={{ marginTop: 52, textAlign: 'center', opacity: ramp(frame, 3.4, 0.5) }}>
        <span
          style={{
            fontFamily: FONT.black,
            fontWeight: 900,
            fontSize: 50,
            color: C.ink,
            letterSpacing: '-0.02em',
          }}
        >
          Feed it taste. <span style={{ color: C.red }}>It learns.</span>
        </span>
      </div>
    </Zone>
  );
};
