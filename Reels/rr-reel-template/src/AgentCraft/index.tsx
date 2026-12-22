import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { elbow } from '../Type7/geometry';
import { Chip, Eyebrow, Node, Packets, Pill, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';

/*
 * 025 AgentCraft. Type 7 dark, his pink room never matted. Every proof image
 * is the repo README's own screenshot of a real agent run. Times are WORD
 * time minus beat start (data/cut16k.json, the silence-trimmed read).
 */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const AGENTCRAFT_FRAMES = MAIN_FRAMES + END_FRAMES;

const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `agentcraft/${p}`;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const tint = (pct: number) => `color-mix(in srgb, ${C.red} ${pct}%, transparent)`;
const big = (size = 112): React.CSSProperties => ({ fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.045em', color: C.ink });
const rise = (t: number, px = 24): React.CSSProperties => ({ opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * px}px)` });

const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 110, height: CARD.bottom - LOW.top + 110,
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.84) 40%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, ...rise(t, 18) }}>{children}</div>
    </>
  );
};

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>{children}</Chip>
  </div>
);

const Slam: React.FC<{ f: number; at: number; x: number; y: number; size?: number; rot?: number; children: React.ReactNode }> = ({
  f, at, x, y, size = 56, rot = -6, children,
}) => {
  const t = ramp(f, at, 0.28, EASE.back);
  return t > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 6, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`, opacity: Math.min(1, t * 2), boxShadow: `0 0 40px ${tint(45)}` }}>
      <Chip size={size} pad="10px 28px" style={{ fontWeight: 800 }}>{children}</Chip>
    </div>
  ) : null;
};

const Ring: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; r?: number }> = ({ f, at, x, y, w, h, r = 10 }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h, border: `4px solid ${C.red}`, borderRadius: r, zIndex: 4,
      opacity: t, transform: `scale(${1.3 - 0.3 * t})`, boxShadow: `0 0 26px ${tint(60)}`,
    }} />
  );
};

/** A README screenshot (16:9) in the wide band. */
const BandShot: React.FC<{ f: number; src: string; label: string; at?: number }> = ({ f, src, label, at = -0.1 }) => (
  <Window f={f} x={130} y={BAND.top} w={820} h={509} label={label} at={at}>
    <Img src={staticFile(M(src))} style={{ position: 'absolute', left: 0, top: 0, width: 820 }} />
  </Window>
);

/* ═══════════════════════════ HOOK 0.00-3.85 (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const words = 1 - ramp(f, 1.8, 0.2);
  return (
    <S>
      <Eyebrow f={f} text="IMAGINE" />
      {words > 0 ? (
        <div style={{ position: 'absolute', left: 60, top: BAND.top + 80, opacity: words }}>
          <div style={{ ...big(104), ...rise(ramp(f, 0.66, 0.3, EASE.back)) }}>YOUR AI</div>
          <div style={{ ...big(104), ...rise(ramp(f, 0.94, 0.3, EASE.back)) }}>CODING TEAM</div>
        </div>
      ) : null}
      {f / FPS >= 1.85 ? <BandShot f={f} src="hero.jpg" label="the AgentCraft HQ · from the README" at={1.85} /> : null}
      <Slam f={f} at={2.98} x={560} y={BAND.top + 400} size={36} rot={-5}>WALK AROUND IN IT</Slam>
    </S>
  );
};

/* ═══════════════════════════ REPO 3.85-8.00 (off) */
const Repo: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="github.com/blendi-remade/agentcraft" />
    <Window f={f} x={60} y={262} w={960} h={497} label="github.com/blendi-remade/agentcraft" at={-0.12}>
      <Img src={staticFile(M('repo.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
    </Window>
    <Ring f={f} at={0.33} x={60 + 858} y={262 + 48 + 2} w={104} h={34} r={8} />
    <Slam f={f} at={0.7} x={640} y={430} size={44} rot={-6}>571 STARS</Slam>
    {f / FPS >= 2.4 ? (
      <Window f={f} x={60} y={800} w={960} h={488} label="the team · Marlow leads, five build" at={2.4}>
        <Img src={staticFile(M('cast.jpg'))} style={{ position: 'absolute', left: 0, top: -20, width: 960 }} />
      </Window>
    ) : null}
    <div style={{ position: 'absolute', left: 90, top: 1230, zIndex: 5 }}>
      <Chip t={ramp(f, 3.57, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>INSIDE A MINECRAFT STUDIO</Chip>
    </div>
  </S>
);

/* ═══════════════════════════ REAL 8.00-9.55 (square) */
const Real: React.FC<SceneProps> = ({ f }) => (
  <S>
    <TopChip f={f}>CLAUDE AGENTS</TopChip>
    <Lower f={f}>
      <div style={{ ...big(100), ...rise(ramp(f, 0.86, 0.3, EASE.back)) }}>YOUR <span style={{ color: C.red }}>REAL</span> CODE</div>
      <div style={{ marginTop: 22, display: 'flex', gap: 14 }}>
        <Pill t={ramp(f, 1.0, 0.3)} size={26} color={C.ink}>NOT A MOCKUP</Pill>
        <Pill t={ramp(f, 1.15, 0.3)} size={26}>MIT · open source</Pill>
      </div>
    </Lower>
  </S>
);

/* ═══════════════════════════ GOAL 9.55-12.30 (off) */
const Goal: React.FC<SceneProps> = ({ f }) => {
  const nodes = [{ n: 'YOUR GOAL', at: 0.41 }, { n: 'MARLOW · LEAD', at: 1.27 }, { n: 'YOUR REPO', at: 1.71 }];
  return (
    <S>
      <Eyebrow f={f} text="1 · YOU GIVE IT ONE GOAL" />
      <Window f={f} x={60} y={262} w={960} h={588} label="the console · press ` and type a goal" at={-0.12}>
        <Img src={staticFile(M('console.jpg'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
      </Window>
      {nodes.map((n, i) => {
        const b = { x: 60 + i * 340, y: 960, w: 280, h: 120 };
        const t = ramp(f, n.at, 0.3, EASE.back);
        const p = elbow({ x: b.x + b.w, y: b.y + b.h / 2 }, { x: b.x + 340, y: b.y + b.h / 2 }, 'hv');
        return (
          <React.Fragment key={n.n}>
            {i < 2 ? <><Wire path={p} t={ramp(f, nodes[i + 1].at - 0.1, 0.3)} color={C.hair} arrow /><Packets path={p} f={f} t={ramp(f, nodes[i + 1].at, 0.3)} n={2} /></> : null}
            <Node x={b.x} y={b.y} w={b.w} h={b.h} label={n.n} t={t} strong accent={i === 1 ? C.red : C.hair} size={26} sub={i === 2 ? 'reads it first' : undefined} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═══════════════════════════ PLAN 12.30-15.10 (wide) */
const Plan: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="2 · A PLAN, PINNED TO THE WALL" />
    <BandShot f={f} src="task-wall.jpg" label="the Task Wall · todo · doing · review · done" />
    <Slam f={f} at={1.16} x={600} y={BAND.top + 410} size={38} rot={-5}>EVERY TASK PINNED</Slam>
  </S>
);

/* ═══════════════════════════ SPLIT 15.10-17.40 (off) */
const TEAM = ['JUNIPER', 'KIT', 'WREN', 'ROWAN', 'TOVE'];
const Split: React.FC<SceneProps> = ({ f }) => {
  const lead = { x: 390, y: 330, w: 300, h: 130 };
  return (
    <S>
      <Eyebrow f={f} text="3 · THE TEAM SPLITS UP" />
      <Node x={lead.x} y={lead.y} w={lead.w} h={lead.h} label="MARLOW" sub="lead · plans + reviews" strong accent={C.red} t={ramp(f, 0, 0.3)} size={34} />
      {TEAM.map((n, i) => {
        const b = { x: 30 + i * 206, y: 660, w: 190, h: 110 };
        const tree = { x: b.x, y: 940, w: 190, h: 190 };
        const p = elbow({ x: lead.x + lead.w / 2, y: lead.y + lead.h }, { x: b.x + b.w / 2, y: b.y }, 'vhv');
        const q = elbow({ x: b.x + b.w / 2, y: b.y + b.h }, { x: tree.x + tree.w / 2, y: tree.y }, 'vh');
        const t = ramp(f, 0.58 + i * 0.08, 0.35);
        const work = ramp(f, 1.8, 0.3);
        return (
          <React.Fragment key={n}>
            <Wire path={p} t={t} color={C.hair} />
            <Packets path={p} f={f} t={t} n={2} speed={0.9} />
            <Node x={b.x} y={b.y} w={b.w} h={b.h} label={n} t={t} strong size={24} />
            <Wire path={q} t={ramp(f, 1.0 + i * 0.06, 0.3)} color={work > 0 ? C.red : C.hair} />
            <Packets path={q} f={f} t={work} n={2} speed={1.2} />
            <div style={{
              position: 'absolute', left: tree.x, top: tree.y, width: tree.w, height: tree.h, borderRadius: 8, boxSizing: 'border-box',
              border: `1.5px dashed ${work > 0.5 ? C.red : C.hair}`, padding: '16px 12px', opacity: ramp(f, 1.0 + i * 0.06, 0.3),
            }}>
              <div style={{ ...mono(22, C.muted, '0.06em'), fontWeight: 800, lineHeight: 1.1 }}>OWN<br />WORKTREE</div>
              <div style={{ ...mono(22, C.ink, '0'), marginTop: 12, lineHeight: 1.25, wordBreak: 'break-all' }}>agentcraft/ {n.toLowerCase()}/…</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 1200 }}>
        <Chip t={ramp(f, 1.8, 0.3, EASE.back)} size={30} pad="10px 22px" style={{ fontWeight: 800 }}>YOUR CHECKOUT IS NEVER TOUCHED</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ DECIDE 17.40-22.50 (wide) */
const Decide: React.FC<SceneProps> = ({ f }) => {
  const swap = f / FPS >= 3.6;
  return (
    <S>
      <Eyebrow f={f} text="4 · WHEN THE CALL IS YOURS" />
      {swap
        ? <BandShot key="p" f={f} src="podium.jpg" label="Marlow waits at the decision podium" at={3.5} />
        : <BandShot key="d" f={f} src="real-decision.jpg" label="a real question from the lead agent" />}
      <Slam f={f} at={2.76} x={90} y={BAND.top + 380} size={40} rot={-6}>NO SPAM</Slam>
      <div style={{ position: 'absolute', left: 520, top: BAND.top + 430, zIndex: 6 }}>
        <Chip t={ramp(f, 3.6, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>IT WALKS OVER AND ASKS</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ REVIEW 22.50-25.90 (off) */
const Review: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="5 · YOU REVIEW THE REAL DIFF" />
    <Window f={f} x={60} y={262} w={960} h={588} label="the merge review screen" at={-0.12}>
      <Img src={staticFile(M('diff.jpg'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
    </Window>
    <Ring f={f} at={2.86} x={60 + 22} y={262 + 48 + 480} w={112} h={38} r={6} />
    <div style={{ position: 'absolute', left: 60, top: 940 }}>
      <div style={{ ...big(88), ...rise(ramp(f, 1.72, 0.3, EASE.back)) }}>THE REAL DIFF.</div>
      <div style={{ ...big(88), color: C.red, ...rise(ramp(f, 2.86, 0.3, EASE.back)) }}>YOU HIT MERGE.</div>
    </div>
  </S>
);

/* ═══════════════════════════ SAFE 25.90-30.45 (wide) */
const Safe: React.FC<SceneProps> = ({ f }) => {
  const a = { x: 60, y: 340, w: 280, h: 120 }, b = { x: 400, y: 340, w: 280, h: 120 }, g = { x: 740, y: 340, w: 280, h: 120 };
  const click = ramp(f, 1.74, 0.3);
  const cut = ramp(f, 3.02, 0.3, EASE.back);
  const p1 = elbow({ x: a.x + a.w, y: a.y + a.h / 2 }, { x: b.x, y: b.y + b.h / 2 }, 'hv');
  const p2 = elbow({ x: b.x + b.w, y: b.y + b.h / 2 }, { x: g.x, y: g.y + g.h / 2 }, 'hv');
  return (
    <S>
      <Eyebrow f={f} text="SAFE ON REAL REPOS" />
      <Node x={a.x} y={a.y} w={a.w} h={a.h} label="AGENT WORK" sub="own worktrees" t={ramp(f, 0, 0.3)} strong size={28} />
      <Node x={b.x} y={b.y} w={b.w} h={b.h} label="YOUR BRANCH" sub={click > 0.5 ? 'merged by you' : 'locked'} t={ramp(f, 0.1, 0.3)} strong accent={click > 0.5 ? C.red : C.hair} size={28} />
      <Node x={g.x} y={g.y} w={g.w} h={g.h} label="GITHUB" t={ramp(f, 2.9, 0.3)} strong size={28} />
      <Wire path={p1} t={ramp(f, 0.2, 0.4)} color={click > 0.5 ? C.red : C.hair} dashed={click < 0.5} />
      <Packets path={p1} f={f} t={click} n={2} />
      <div style={{ position: 'absolute', left: a.x + a.w - 10, top: a.y - 54, zIndex: 5 }}>
        <Chip t={ramp(f, 1.74, 0.3, EASE.back)} size={22} pad="6px 14px" style={{ fontWeight: 800 }}>YOUR CLICK</Chip>
      </div>
      <Wire path={p2} t={ramp(f, 2.9, 0.3)} color={C.dim} dashed />
      <div style={{
        position: 'absolute', left: b.x + b.w + 14, top: b.y + b.h / 2 - 30, width: 32, height: 60, opacity: cut,
        transform: `scale(${1.6 - 0.6 * cut})`, ...mono(54, C.red, '0'), fontWeight: 800, lineHeight: '60px', textAlign: 'center',
      }}>×</div>
      <div style={{ position: 'absolute', left: 60, top: 540, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <Chip t={cut} size={34} pad="10px 22px" style={{ fontWeight: 800 }}>AGENTS CAN NEVER PUSH</Chip>
        <Pill t={ramp(f, 3.3, 0.3)} size={24} color={C.ink}>no git network access · enforced inside git itself</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ GAME 30.45-32.70 (hero) */
const Game: React.FC<SceneProps> = ({ f }) => (
  <S>
    <div style={{ position: 'absolute', left: 60, top: 206 }}>
      <div style={{ ...big(92), ...rise(ramp(f, 0.11, 0.35)) }}>MANAGING AGENTS</div>
      <div style={{ ...big(92), color: C.red, ...rise(ramp(f, 1.57, 0.35, EASE.back)) }}>FEELS LIKE A GAME</div>
    </div>
  </S>
);

/* ═══════════════════════════ CTA 32.70-35.08 (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.14, 0.25, EASE.back);
  const typing = f / FPS >= 0.08;
  return (
    <S>
      <Lower f={f}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.04em' : 0 }}>
            {typing ? <Typed text="CRAFT" t={ramp(f, 0.08, 0.35)} /> : 'Add a comment...'}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.3, 0.3) }}>THE REPO LINK COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, repo: Repo, real: Real, goal: Goal, plan: Plan, split: Split, decide: Decide, review: Review, safe: Safe, game: Game, cta: Cta,
};

/** Type 5's locked caption, white on the dark stage. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{cap.text}</span>
    </div>
  );
};

const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

/** 025 AGENTCRAFT: Type 7 dark, pink room kept, README screenshots as proof. */
export const AgentCraft: React.FC = () => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile(M('mix.wav'))} />
      {main ? (
        <>
          <Speaker beats={BEATS} src={M('speaker.mp4')} face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
