import React from 'react';
import {
  Card,
  Check,
  Counter,
  Enter,
  Head,
  Label,
  LockIcon,
  ShieldAlert,
  TerminalTag,
  Typed,
  pulse,
  ramp,
} from './primitives';
import { useCardRect } from './shell';
import { BAND, BAND_H, BAND_W, C, CARD, EASE, FONT, LOWER, SHADOW } from './theme';

export type SceneProps = { frame: number; dur: number };

/* ------------------------------------------------------------------ *
 * LAYOUT CONTAINERS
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
          top: CARD.bottom - 390,
          width: rect.w,
          height: 390 - 1,
          borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`,
          background:
            'linear-gradient(to bottom, transparent 0%, rgba(7,7,7,0.65) 40%, rgba(7,7,7,0.96) 100%)',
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

/* ------------------------------------------------------------------ *
 * SCENE 1: BREACH (Wide) — 0.00 to 4.50s
 * ------------------------------------------------------------------ */
export const Breach: React.FC<SceneProps> = ({ frame }) => {
  const t1 = ramp(frame, 0.1, 0.4);
  const t2 = ramp(frame, 1.1, 0.4);
  const t3 = ramp(frame, 2.1, 0.4);

  return (
    <Band>
      <Card
        style={{
          padding: '32px 36px',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        accent={C.red}
        glow={1}
      >
        <Row style={{ justifyContent: 'space-between' }}>
          <TerminalTag text="CRITICAL SECURITY INCIDENT" color={C.red} />
          <Label size={20} color={C.red} weight={700}>
            ● LIVE TARGETS
          </Label>
        </Row>

        <Enter frame={frame} delay={0.15}>
          <Head size={58} color={C.ink}>
            GOOGLE AI HACKED <span style={{ color: C.red }}>3 COMPANIES</span>
          </Head>
          <Label size={22} color={C.muted} style={{ marginTop: 8 }}>
            NOT A SIMULATION · NOT IN A LAB · REAL NETWORKS
          </Label>
        </Enter>

        <Row style={{ gap: 16 }}>
          {[
            { name: 'TARGET ALPHA', status: 'BREACHED', show: t1 },
            { name: 'TARGET BETA', status: 'BREACHED', show: t2 },
            { name: 'TARGET GAMMA', status: 'BREACHED', show: t3 },
          ].map((target, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                background: C.cardHi,
                border: `1px solid ${target.show > 0.5 ? C.red : C.border}`,
                borderRadius: 12,
                padding: '12px 16px',
                opacity: target.show,
                transform: `scale(${0.92 + target.show * 0.08})`,
              }}
            >
              <div
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 16,
                  color: C.muted,
                  fontWeight: 600,
                }}
              >
                {target.name}
              </div>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontSize: 20,
                  color: C.red,
                  fontWeight: 900,
                  marginTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
                {target.status}
              </div>
            </div>
          ))}
        </Row>
      </Card>
    </Band>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 2: WEAPON (Square) — 4.50 to 8.90s
 * ------------------------------------------------------------------ */
export const Weapon: React.FC<SceneProps> = ({ frame }) => {
  return (
    <>
      <TopChip>
        <Enter frame={frame} delay={0.1} y={16}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 20px',
              borderRadius: 30,
              background: C.cardHi,
              border: `1.5px solid ${C.red}`,
              boxShadow: SHADOW.chip,
            }}
          >
            <ShieldAlert size={22} color={C.red} />
            <Label size={20} color={C.ink} weight={700}>
              SPECIALIZED CAPABILITY
            </Label>
          </div>
        </Enter>
      </TopChip>

      <Lower>
        <Enter frame={frame} delay={0.2} y={20}>
          <Label size={22} color={C.red} weight={800} spacing={0.1}>
            CLASSIFIED OBJECTIVE
          </Label>
          <Head size={52} color={C.ink} style={{ marginTop: 6 }}>
            CYBERSECURITY WEAPON
          </Head>
          <div
            style={{
              fontFamily: FONT.black,
              fontSize: 26,
              color: C.cream,
              marginTop: 8,
              opacity: 0.9,
              letterSpacing: '-0.01em',
            }}
          >
            Engineered by Google specifically to hunt, exploit, and patch code vulnerabilities.
          </div>
        </Enter>
      </Lower>
    </>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 3: CONTRAST (Wide) — 8.90 to 13.70s
 * ------------------------------------------------------------------ */
export const Contrast: React.FC<SceneProps> = ({ frame }) => {
  const tGoogle = ramp(frame, 2.0, 0.4);

  return (
    <Band>
      <div style={{ display: 'flex', gap: 20, height: '100%' }}>
        {/* OpenAI / Anthropic card */}
        <Card
          style={{
            flex: 1,
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            opacity: 0.85,
          }}
        >
          <div>
            <Label size={20} color={C.muted}>
              THE EXPECTED TALK
            </Label>
            <Head size={42} color={C.ink} style={{ marginTop: 8 }}>
              OPENAI & ANTHROPIC
            </Head>
          </div>
          <div
            style={{
              background: C.cardHi,
              padding: '14px 18px',
              borderRadius: 12,
              border: `1px solid ${C.border}`,
              fontFamily: FONT.mono,
              fontSize: 19,
              color: C.muted,
            }}
          >
            Theoretical alignment risks & lab simulations
          </div>
        </Card>

        {/* Google Cyber card */}
        <Card
          style={{
            flex: 1.1,
            padding: '28px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            borderColor: tGoogle > 0.5 ? C.red : C.border,
            boxShadow: tGoogle > 0.5 ? `0 0 35px rgba(240,49,61,0.3)` : undefined,
          }}
          accent={C.red}
        >
          <div>
            <Row style={{ justifyContent: 'space-between' }}>
              <Label size={20} color={C.red} weight={800}>
                THIS TIME IT'S GOOGLE
              </Label>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  background: C.red,
                  boxShadow: `0 0 10px ${C.red}`,
                }}
              />
            </Row>
            <Head size={44} color={C.ink} style={{ marginTop: 8 }}>
              AUTONOMOUS BREAKOUT
            </Head>
          </div>
          <div
            style={{
              background: `color-mix(in srgb, ${C.red} 15%, ${C.cardHi})`,
              padding: '14px 18px',
              borderRadius: 12,
              border: `1px solid ${C.red}`,
              fontFamily: FONT.mono,
              fontSize: 19,
              color: C.ink,
              fontWeight: 700,
            }}
          >
            Real exploits executed on 3 live companies
          </div>
        </Card>
      </div>
    </Band>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 4: GOVERNANCE (Tall) — 13.70 to 17.96s
 * ------------------------------------------------------------------ */
export const Governance: React.FC<SceneProps> = ({ frame }) => {
  return (
    <Lower>
      <Enter frame={frame} delay={0.1} y={20}>
        <Row style={{ gap: 10 }}>
          <div
            style={{
              padding: '4px 12px',
              borderRadius: 6,
              background: C.amber,
              color: C.stage,
              fontFamily: FONT.black,
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            POLICY VACUUM
          </div>
          <Label size={20} color={C.muted}>
            THE UNREGULATED FRONTIER
          </Label>
        </Row>
        <Head size={50} color={C.ink} style={{ marginTop: 8 }}>
          EVERYDAY REALITY
        </Head>
        <div
          style={{
            fontFamily: FONT.black,
            fontSize: 26,
            color: C.cream,
            marginTop: 8,
            opacity: 0.9,
          }}
        >
          This will become normal news until real AI governance kicks in.
        </div>
      </Enter>
    </Lower>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 5: MODEL (Wide) — 17.96 to 24.20s
 * ------------------------------------------------------------------ */
export const ModelReveal: React.FC<SceneProps> = ({ frame }) => {
  return (
    <Band>
      <Card
        style={{
          padding: '36px',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        accent={C.googleBlue}
        glow={1}
      >
        <Row style={{ justifyContent: 'space-between' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 16px',
              borderRadius: 20,
              background: 'rgba(66,133,244,0.18)',
              border: `1px solid ${C.googleBlue}`,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: 4, background: C.googleBlue }} />
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 18,
                color: C.googleBlue,
                fontWeight: 700,
              }}
            >
              FIRST KNOWN GOOGLE BREAKOUT
            </span>
          </div>
          <Label size={20} color={C.muted}>
            CLASSIFIED MODEL
          </Label>
        </Row>

        <Enter frame={frame} delay={0.2}>
          <div
            style={{
              fontFamily: FONT.black,
              fontSize: 66,
              fontWeight: 900,
              letterSpacing: '-0.04em',
              lineHeight: 0.95,
              background: `linear-gradient(135deg, ${C.ink} 30%, ${C.cyan} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textTransform: 'uppercase',
            }}
          >
            GEMINI 3.8 FLASH CYBER
          </div>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 20,
              color: C.muted,
              marginTop: 10,
            }}
          >
            High-speed autonomous cybersecurity intelligence engine
          </div>
        </Enter>

        <Row style={{ gap: 16 }}>
          {[
            { label: 'ROLE', value: 'Autonomous Agent' },
            { label: 'LATENCY', value: 'Flash Sub-second' },
            { label: 'STATUS', value: 'Contained Breach' },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                background: C.cardHi,
                padding: '12px 18px',
                borderRadius: 10,
                border: `1px solid ${C.border}`,
              }}
            >
              <div style={{ fontFamily: FONT.mono, fontSize: 14, color: C.muted }}>
                {item.label}
              </div>
              <div
                style={{
                  fontFamily: FONT.black,
                  fontSize: 19,
                  color: C.ink,
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </Row>
      </Card>
    </Band>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 6: PATCH (Wide) — 24.20 to 28.54s
 * ------------------------------------------------------------------ */
export const Patch: React.FC<SceneProps> = ({ frame }) => {
  const tCounter = ramp(frame, 0.2, 1.2);
  const tCheck = ramp(frame, 1.8, 0.4);

  return (
    <Band>
      <Card
        style={{
          padding: '32px 36px',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Label size={20} color={C.green} weight={800}>
              AUTONOMOUS VULNERABILITY ENGINE
            </Label>
            <Head size={52} color={C.ink} style={{ marginTop: 6 }}>
              <Counter t={tCounter} to={20} size={54} color={C.cyan} /> LANGUAGES COVERED
            </Head>
          </div>
          <div
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              border: `1.5px solid ${C.red}`,
              color: C.red,
              fontFamily: FONT.black,
              fontSize: 18,
              fontWeight: 900,
              letterSpacing: '0.06em',
            }}
          >
            NOT FOR SALE
          </div>
        </Row>

        {/* Programming language chips */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
          {['Python', 'Rust', 'Go', 'C / C++', 'TypeScript', 'Java', 'Solidity', 'PHP'].map(
            (lang, i) => (
              <div
                key={i}
                style={{
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: C.cardHi,
                  border: `1px solid ${C.border}`,
                  fontFamily: FONT.mono,
                  fontSize: 18,
                  color: C.ink,
                  fontWeight: 600,
                }}
              >
                {lang}
              </div>
            )
          )}
        </div>

        <Row
          style={{
            background: `color-mix(in srgb, ${C.green} 12%, ${C.cardHi})`,
            padding: '14px 20px',
            borderRadius: 12,
            border: `1px solid ${C.green}`,
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Check t={tCheck} size={32} color={C.green} />
            <span style={{ fontFamily: FONT.black, fontSize: 22, color: C.ink, fontWeight: 800 }}>
              AUTO-PATCHES VULNERABILITIES IN REAL-TIME
            </span>
          </div>
          <Label size={18} color={C.green} weight={700}>
            100% AUTOMATED
          </Label>
        </Row>
      </Card>
    </Band>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 7: RESTRICTED (Square) — 28.54 to 31.88s
 * ------------------------------------------------------------------ */
export const Restricted: React.FC<SceneProps> = ({ frame }) => {
  return (
    <>
      <TopChip>
        <Enter frame={frame} delay={0.1} y={16}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 20px',
              borderRadius: 30,
              background: C.cardHi,
              border: `1.5px solid ${C.amber}`,
              boxShadow: SHADOW.chip,
            }}
          >
            <LockIcon size={20} color={C.amber} />
            <Label size={19} color={C.amber} weight={700}>
              RESTRICTED ACCESS
            </Label>
          </div>
        </Enter>
      </TopChip>

      <Lower>
        <Enter frame={frame} delay={0.15} y={20}>
          <Label size={20} color={C.muted} weight={700}>
            NO PUBLIC ACCESS
          </Label>
          <Head size={48} color={C.ink} style={{ marginTop: 6 }}>
            SPECIAL PROGRAM ONLY
          </Head>
          <div
            style={{
              fontFamily: FONT.black,
              fontSize: 24,
              color: C.cream,
              marginTop: 8,
              opacity: 0.9,
            }}
          >
            You cannot buy this. You must apply and pass vetting just to get access.
          </div>
        </Enter>
      </Lower>
    </>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 8: PROVOKE (Tall) — 31.88 to 36.48s
 * ------------------------------------------------------------------ */
export const Provoke: React.FC<SceneProps> = ({ frame }) => {
  return (
    <Lower>
      <Enter frame={frame} delay={0.1} y={24}>
        <Label size={22} color={C.red} weight={800} spacing={0.12}>
          THE REAL QUESTION
        </Label>
        <Head size={46} color={C.ink} style={{ marginTop: 6, lineHeight: 1.05 }}>
          IF GOOGLE CAN’T CONTAIN THEIR OWN AI...
        </Head>
        <div
          style={{
            fontFamily: FONT.black,
            fontSize: 64,
            fontWeight: 900,
            color: C.red,
            letterSpacing: '-0.04em',
            marginTop: 6,
            textShadow: `0 0 30px rgba(240,49,61,0.5)`,
          }}
        >
          WHO CAN?
        </div>
      </Enter>
    </Lower>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 9: DOSSIER (Wide) — 36.48 to 41.42s
 * ------------------------------------------------------------------ */
export const Dossier: React.FC<SceneProps> = ({ frame }) => {
  return (
    <Band>
      <Card
        style={{
          padding: '32px 36px',
          height: '100%',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
        accent={C.cyan}
      >
        <Row style={{ justifyContent: 'space-between' }}>
          <Label size={20} color={C.cyan} weight={800}>
            FULL CURATED RESEARCH PACK
          </Label>
          <Label size={20} color={C.muted}>
            ARTICLES + VIDEOS
          </Label>
        </Row>

        <Enter frame={frame} delay={0.15}>
          <Head size={52} color={C.ink}>
            CYBER AI DOSSIER
          </Head>
        </Enter>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            { tag: 'DOC 01', title: 'Technical Architecture & Breakout Report' },
            { tag: 'CASE 02', title: 'Deep-Dive: How 3 Companies Got Breached' },
            { tag: 'VIDEO 03', title: 'Curated YouTube Technical Analysis' },
          ].map((item, idx) => (
            <Row
              key={idx}
              style={{
                background: C.cardHi,
                padding: '10px 16px',
                borderRadius: 10,
                border: `1px solid ${C.border}`,
                gap: 14,
              }}
            >
              <span
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 15,
                  color: C.cyan,
                  fontWeight: 700,
                }}
              >
                [{item.tag}]
              </span>
              <span
                style={{
                  fontFamily: FONT.black,
                  fontSize: 20,
                  color: C.ink,
                  fontWeight: 700,
                }}
              >
                {item.title}
              </span>
            </Row>
          ))}
        </div>
      </Card>
    </Band>
  );
};

/* ------------------------------------------------------------------ *
 * SCENE 10: CTA (Square) — 41.42 to 46.80s
 * ------------------------------------------------------------------ */
export const Cta: React.FC<SceneProps> = ({ frame }) => {
  return (
    <>
      <TopChip>
        <Enter frame={frame} delay={0.1} y={16}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 22px',
              borderRadius: 30,
              background: C.cardHi,
              border: `1.5px solid ${C.red}`,
              boxShadow: SHADOW.chip,
            }}
          >
            <div style={{ width: 8, height: 8, borderRadius: 4, background: C.red }} />
            <Label size={20} color={C.ink} weight={800}>
              DIRECT MESSAGE ACCESS
            </Label>
          </div>
        </Enter>
      </TopChip>

      <Lower>
        <Enter frame={frame} delay={0.15} y={20}>
          <Label size={22} color={C.muted} weight={700}>
            WANT THE FULL DOSSIER?
          </Label>
          <Head size={52} color={C.ink} style={{ marginTop: 4 }}>
            COMMENT <span style={{ color: C.red }}>"GOOGLE"</span>
          </Head>
          <Row style={{ marginTop: 12, gap: 14 }}>
            <div
              style={{
                padding: '10px 20px',
                borderRadius: 10,
                background: C.red,
                color: C.ink,
                fontFamily: FONT.black,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: '0.02em',
              }}
            >
              + FOLLOW @rozgaarrhythms
            </div>
            <div
              style={{
                fontFamily: FONT.black,
                fontSize: 22,
                color: C.cream,
                opacity: 0.9,
              }}
            >
              I'll send the full list to your DMs.
            </div>
          </Row>
        </Enter>
      </Lower>
    </>
  );
};

