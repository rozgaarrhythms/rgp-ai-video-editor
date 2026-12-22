import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS, W } from '../Type7/theme';
import { elbow, poly, rnd } from '../Type7/geometry';
import {
  Chip, Clip, Counter, CropMarks, DimLine, DrawRect, Eyebrow, Hatch, Leader, Logo,
  Node, PageScroll, Packets, Phone, Pill, Port, RankSlam, RepoStamp, Reticle, Strike,
  Typed, Window, Wire, mono, portAt, ramp,
} from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';

/*
 * Timings inside a scene are seconds from the beat's start. The ones that
 * matter are WORD times from data/top6-audio.json minus that start, so a mark
 * lands on the syllable that names it (e.g. MCP at 27.06 - 24.52 = 2.54).
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (p: string) => `top6/logos/${p}`;

/* Shared layout for the six "No. N" beats: rank, stamp, page window on the
   left, a narrow column on the right that stops above the pip. */
const RANK_Y = 226;
const STAMP_Y = 396;
const WIN = { x: 60, y: 484, w: 600, h: 900 };
const COL = { x: 700, w: 320 };

/* ═════════════════════════════════════════════ HOOK 0.00-2.24  (off) */
/* A loud open: someone else's launch page punched in at speed, a flash on
   the first frame, the origin stamped on it. Proof before any face. */
export const HookChina: React.FC<SceneProps> = ({ f }) => {
  const punch = ramp(f, 0, 0.32, EASE.out);
  const flash = 1 - ramp(f, 0, 0.22);
  return (
    <S>
      <Eyebrow f={f} text="THIS WEEK IN AI" />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1.14 - 0.14 * punch})`, transformOrigin: '50% 40%' }}>
        <Window f={f} x={60} y={290} w={960} h={960} label="z.ai/blog/glm-5.3-flash" at={0}>
          <PageScroll src="top6/zai-blog.jpg" f={f} w={960} from={0} to={420} a={0.4} b={2.2} />
        </Window>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1290, display: 'flex', gap: 14, alignItems: 'center' }}>
        <Chip t={ramp(f, 0.08, 0.3, EASE.back)} size={34} pad="10px 20px">CHINA</Chip>
        <Pill t={ramp(f, 0.9, 0.3)} size={24}>OPEN SOURCE</Pill>
        <Pill t={ramp(f, 1.2, 0.3)} size={24}>GLM-5.3-FLASH</Pill>
      </div>
      <AbsoluteFill style={{ background: '#fff', opacity: flash * 0.85, pointerEvents: 'none' }} />
    </S>
  );
};

/* ═════════════════════════════════════════════ HOOK 2.24-4.62  (off) */
/* "download and run for free" as a transfer: weights leave the hub, travel
   the wire, fill a progress bar on your machine; the price runs to zero. */
export const HookFree: React.FC<SceneProps> = ({ f }) => {
  const hub = { x: 290, y: 330, w: 500, h: 200 };
  const pc = { x: 240, y: 780, w: 600, h: 280 };
  const wire = elbow(portAt(hub, 'b'), portAt(pc, 't'), 'vhv');
  const tHub = ramp(f, 0, 0.35, EASE.back);
  const tW = ramp(f, 0.25, 0.4);
  const tPc = ramp(f, 0.45, 0.35, EASE.back);
  const dl = ramp(f, 0.7, 1.3, EASE.inOut);
  const price = ramp(f, 0.6, 1.1, EASE.inOut);
  return (
    <S>
      <Eyebrow f={f} text="OPEN WEIGHTS" />
      <Node {...hub} t={tHub} label="HUGGING FACE" sub="open weights" size={30} />
      <Logo src={L('hf.svg')} x={hub.x + 70} y={hub.y + hub.h / 2} size={84} t={tHub} />
      <Port p={portAt(hub, 'b')} side="b" t={tW} color={C.red} live />
      <Wire path={wire} t={tW} color={C.red} arrow />
      <Packets path={wire} f={f} n={6} speed={1.1} t={tW > 0.9 ? 1 - ramp(f, 2.0, 0.3) : 0} />
      <Node {...pc} t={tPc} label="YOUR MACHINE" size={34} strong />
      <div style={{ position: 'absolute', left: pc.x + 40, top: pc.y + pc.h - 58, width: pc.w - 80, height: 14, border: `1.5px solid ${C.faint}`, opacity: tPc }}>
        <div style={{ width: `${dl * 100}%`, height: '100%', background: C.red }} />
      </div>
      <div style={{ position: 'absolute', left: pc.x + 40, top: pc.y + pc.h - 96, ...mono(20, C.dim), opacity: tPc }}>
        {`DOWNLOADING  ${Math.round(dl * 100)}%`}
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1130, textAlign: 'center', opacity: ramp(f, 0.5, 0.3) }}>
        <Counter t={1 - price} to={20} decimals={2} prefix="$" size={150} color={price > 0.99 ? C.red : C.ink} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 1300, textAlign: 'center' }}>
        <Chip t={ramp(f, 1.68, 0.3, EASE.back)} size={30}>FREE</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ HOOK 4.62-7.20  (off) */
/* One prompt, one wire, and the phone starts doing things by itself: tiles
   are tapped in sequence, each tap a red ripple. */
export const HookPhone: React.FC<SceneProps> = ({ f }) => {
  const box = { x: 60, y: 300, w: 960, h: 120 };
  const ph = { x: 320, y: 560, w: 440, h: 840 };
  const wire = elbow(portAt(box, 'b'), { x: ph.x + ph.w / 2, y: ph.y }, 'vhv');
  const tPh = ramp(f, 0.3, 0.45, EASE.out);
  const tiles = Array.from({ length: 12 }, (_, i) => ({
    x: ph.x + 50 + (i % 3) * 124, y: ph.y + 120 + Math.floor(i / 3) * 150,
  }));
  const order = [4, 1, 7, 10];
  return (
    <S>
      <Eyebrow f={f} text="ONE PROMPT" y={250} />
      <div style={{
        position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, boxSizing: 'border-box',
        border: `1.5px solid ${C.hair}`, borderRadius: 10, display: 'flex', alignItems: 'center', padding: '0 28px',
        background: C.panel, opacity: ramp(f, 0, 0.25),
      }}>
        <span style={{ ...mono(34, C.red), marginRight: 16 }}>&gt;</span>
        <Typed text="find the fastest route home" t={ramp(f, 0.1, 0.9)} style={mono(34, C.ink, '0.02em')} />
      </div>
      <Wire path={wire} t={ramp(f, 0.9, 0.3)} color={C.red} arrow />
      <Packets path={wire} f={f} n={3} t={ramp(f, 1.1, 0.1)} />
      <Phone {...ph} t={tPh}>
        {tiles.map((p, i) => {
          const k = order.indexOf(i);
          const hit = k >= 0 ? ramp(f, 1.25 + k * 0.32, 0.18) : 0;
          return (
            <div key={i} style={{
              position: 'absolute', left: p.x - ph.x, top: p.y - ph.y, width: 92, height: 92, borderRadius: 22,
              border: `1.5px solid ${hit > 0.5 ? C.red : C.faint}`,
              background: hit > 0.5 ? 'rgba(240,49,61,0.22)' : 'rgba(255,255,255,0.05)',
            }} />
          );
        })}
      </Phone>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {order.map((i, k) => {
          const r = ramp(f, 1.25 + k * 0.32, 0.45);
          if (r <= 0 || r >= 1) return null;
          const p = tiles[i];
          return <circle key={k} cx={p.x + 46} cy={p.y + 46} r={14 + 60 * r} fill="none" stroke={C.red} strokeWidth={3} opacity={1 - r} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: ph.x + ph.w + 30, top: ph.y + 120, ...mono(24, C.muted) }}>
        {['TAP', 'SWIPE', 'TYPE', 'DONE'].map((s, k) => (
          <div key={s} style={{ marginBottom: 18, opacity: ramp(f, 1.25 + k * 0.32, 0.2), color: k === 3 ? C.red : C.muted }}>
            {`0${k + 1}  ${s}`}
          </div>
        ))}
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ HOOK 7.20-9.18  (pip) */
export const HookDemo: React.FC<SceneProps> = ({ f }) => {
  const win = { x: 36, y: 290, w: 1008, h: 534 };
  return (
    <S>
      <Eyebrow f={f} text="REAL PHONE / OFFICIAL DEMO" y={226} />
      <Window f={f} {...win} label="github.com/google/artemis">
        <Clip src="top6/artemis-demo.mp4" f={f} srcIn={2.4} />
      </Window>
      <Leader from={{ x: 150, y: 930 }} to={{ x: 130, y: 760 }} t={ramp(f, 0.5, 0.35)} color={C.red} />
      <div style={{ position: 'absolute', left: 60, top: 916, ...mono(24, C.red) }}>
        <Typed text="THE PHONE" t={ramp(f, 0.4, 0.3)} caret={false} />
      </div>
      <Leader from={{ x: 600, y: 930 }} to={{ x: 620, y: 700 }} t={ramp(f, 0.8, 0.35)} />
      <div style={{ position: 'absolute', left: 420, top: 916, ...mono(24, C.muted) }}>
        <Typed text="THE AGENT" t={ramp(f, 0.7, 0.3)} caret={false} />
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 9.18-10.20  (hero) */
/* "And that's not all": one packet races off the right edge. Momentum. */
export const NotAll: React.FC<SceneProps> = ({ f }) => {
  const p = poly([{ x: 60, y: 420 }, { x: 1120, y: 420 }]);
  return (
    <S>
      <Wire path={p} t={ramp(f, 0, 0.5)} color={C.faint} />
      <Packets path={p} f={f} n={4} speed={1.4} />
      <div style={{ position: 'absolute', left: 60, top: 350, ...mono(26, C.red, '0.2em'), opacity: ramp(f, 0.1, 0.3) }}>+ MORE</div>
    </S>
  );
};

/* ═════════════════════════════════════════════ TITLE 10.20-13.62  (wide) */
/* Six empty slots, a mark drops into each, a dimension line says 60s. */
const MARKS = [
  { src: L('volcengine.png'), n: 6 }, { src: L('google.svg'), n: 5 }, { src: L('prism.png'), n: 4 },
  { src: L('aws.svg'), n: 3 }, { src: L('zai.png'), n: 2 }, { src: L('unsloth.png'), n: 1 },
];
export const Title: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="TOP 6 REPOS / THIS WEEK" />
    {MARKS.map((m, i) => {
      const x = 60 + i * 162;
      const tb = ramp(f, 0.05 + i * 0.06, 0.3);
      const tl = ramp(f, 0.45 + i * 0.16, 0.35, EASE.back);
      return (
        <React.Fragment key={m.n}>
          <div style={{ position: 'absolute', left: x, top: 300, width: 150, ...mono(22, C.dim), textAlign: 'center', opacity: tb }}>
            {String(m.n).padStart(2, '0')}
          </div>
          <DrawRect x={x} y={340} w={150} h={170} t={tb} r={8} />
          <div style={{ position: 'absolute', left: x, top: 340 - (1 - tl) * 80, opacity: tl }}>
            <Logo src={m.src} x={75} y={85} size={96} t={1} round />
          </div>
        </React.Fragment>
      );
    })}
    <DimLine x1={60} x2={1020} y={640} t={ramp(f, 2.1, 0.7, EASE.inOut)} label="60 SECONDS" />
  </S>
);

/* ═════════════════════════════════════════════ 06  13.62-17.06  (pip) */
/* The repo as proof on the left; on the right the claim as a mechanism: an
   agent wired to a memory that is dead until the word "memory" lands. */
export const OvRepo: React.FC<SceneProps> = ({ f }) => {
  const agent = { x: COL.x, y: 520, w: COL.w, h: 110 };
  const mem = { x: COL.x, y: 830, w: COL.w, h: 110 };
  const wire = elbow(portAt(agent, 'b'), portAt(mem, 't'), 'vh');
  const on = ramp(f, 1.62, 0.25);
  return (
    <S>
      <RankSlam f={f} n={6} y={RANK_Y} size={170} />
      <RepoStamp f={f} x={60} y={STAMP_Y} owner="volcengine" repo="OpenViking" stars={38.6} logo={L('volcengine.png')} at={0.25} />
      <Window f={f} {...WIN} label="github.com/volcengine/OpenViking" at={0.35}>
        <PageScroll src="top6/ov-github.jpg" f={f} w={WIN.w} from={0} to={1500} a={0.9} b={3.3} />
      </Window>
      <Node {...agent} t={ramp(f, 0.6, 0.3)} label="AI AGENT" size={24} strong />
      <Wire path={wire} t={ramp(f, 0.8, 0.3)} color={on > 0.5 ? C.red : C.dead} dashed={on < 0.5} />
      <Packets path={wire} f={f} n={2} t={on} />
      <Node {...mem} t={ramp(f, 1.0, 0.3)} label="MEMORY" size={28} accent={on > 0.5 ? C.red : C.hair} strong={on > 0.5} />
      <div style={{ position: 'absolute', left: COL.x, top: 960, width: COL.w, textAlign: 'center', ...mono(22, on > 0.5 ? C.red : C.dim) }}>
        {on > 0.5 ? 'SOLVED' : 'FORGETS'}
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 17.06-20.12  (off) */
/* Three agents each shed context into one tree. "One place" is the shape. */
export const OvDb: React.FC<SceneProps> = ({ f }) => {
  const tree = { x: 470, y: 330, w: 550, h: 900 };
  const agents = [
    { src: L('claudecode.png'), y: 380, tag: 'MEMORY' },
    { src: L('cursor.png'), y: 680, tag: 'RESOURCE' },
    { src: L('openai.svg'), y: 980, tag: 'SKILL' },
  ];
  const rows = ['viking://', '  user/', '    memories/', '    resources/', '    skills/', '  agent/', '    sessions/'];
  const tT = ramp(f, 0.1, 0.4, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="CONTEXT DATABASE" />
      {agents.map((a, i) => {
        const box = { x: 60, y: a.y, w: 170, h: 170 };
        const ta = ramp(f, 0.15 + i * 0.12, 0.35, EASE.back);
        const p = elbow(portAt(box, 'r'), { x: tree.x, y: tree.y + 200 + i * 220 }, 'hvh');
        const tw = ramp(f, 0.5 + i * 0.15, 0.4);
        const chip = p.at(ramp(f, 0.9 + i * 0.25, 0.8, EASE.inOut));
        return (
          <React.Fragment key={i}>
            <DrawRect {...box} t={ta} r={14} />
            <Logo src={a.src} x={box.x + 85} y={box.y + 85} size={96} t={ta} round />
            <Wire path={p} t={tw} arrow />
            <Packets path={p} f={f} n={2} t={tw > 0.95 ? 1 : 0} color={C.ink} r={4} />
            <div style={{
              position: 'absolute', left: chip.x - 70, top: chip.y - 20, opacity: ramp(f, 0.9 + i * 0.25, 0.15) * (1 - ramp(f, 1.7 + i * 0.25, 0.1)),
            }}><Chip size={18} pad="5px 10px">{a.tag}</Chip></div>
          </React.Fragment>
        );
      })}
      <DrawRect {...tree} t={tT} r={10} color={C.red} sw={2} />
      <CropMarks {...tree} t={tT} color={C.red} />
      <Logo src="top6/ov-logo.png" x={tree.x + 70} y={tree.y + 70} size={80} t={tT} />
      <div style={{ position: 'absolute', left: tree.x + 130, top: tree.y + 50, ...mono(28, C.ink, '0.04em'), opacity: tT }}>OpenViking</div>
      <div style={{ position: 'absolute', left: tree.x + 50, top: tree.y + 160 }}>
        {rows.map((r, i) => (
          <div key={i} style={{
            ...mono(30, i === 0 ? C.red : i === 2 || i === 3 || i === 4 ? C.ink : C.muted, '0.02em'),
            whiteSpace: 'pre', marginBottom: 20, opacity: ramp(f, 0.5 + i * 0.2, 0.2),
          }}>{r}</div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: tree.x, top: tree.y + tree.h + 30, width: tree.w, textAlign: 'center' }}>
        <Chip t={ramp(f, 2.2, 0.3, EASE.back)} size={28}>ONE PLACE</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 05  20.12-22.26  (wide) */
export const ArRepo: React.FC<SceneProps> = ({ f }) => {
  const reveal = ramp(f, 0.3, 0.6, EASE.inOut);
  const b = { x: 60, y: 420, w: 960, h: 203 };
  return (
    <S>
      <RankSlam f={f} n={5} y={RANK_Y - 10} size={150} />
      <div style={{
        position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, overflow: 'hidden', borderRadius: 8,
        clipPath: `inset(0 ${(1 - reveal) * 100}% 0 0)`, transform: `scale(${1.04 - 0.04 * reveal})`,
      }}>
        <Img src={staticFile('top6/artemis-banner.png')} style={{ width: b.w, height: b.h }} />
      </div>
      <CropMarks {...b} t={reveal} />
      <RepoStamp f={f} x={60} y={680} owner="google" repo="artemis" stars={9.7} logo={L('google.svg')} at={0.7} />
    </S>
  );
};

/* ═════════════════════════════════════════════ 22.26-24.52  (pip) */
/* The real demo, and under it the path a prompt takes to become taps. */
export const ArPhone: React.FC<SceneProps> = ({ f }) => {
  const win = { x: 36, y: 250, w: 1008, h: 534 };
  const steps = ['PROMPT', 'PLAN', 'TAP / SWIPE', 'DONE'];
  const boxes = steps.map((s, i) => ({ x: 60 + i * 245, y: 860, w: 205, h: 110, s }));
  return (
    <S>
      <Window f={f} {...win} label="google/artemis  /  prompt -> phone">
        <Clip src="top6/artemis-demo.mp4" f={f} srcIn={9} />
      </Window>
      {boxes.map((b, i) => {
        const t = ramp(f, 0.3 + i * 0.35, 0.3, EASE.back);
        const next = boxes[i + 1];
        const p = next ? poly([portAt(b, 'r'), portAt(next, 'l')]) : null;
        return (
          <React.Fragment key={b.s}>
            <Node {...b} t={t} label={b.s} size={22} accent={i === 3 ? C.red : C.hair} strong={i === 3} />
            {p ? <><Wire path={p} t={ramp(f, 0.5 + i * 0.35, 0.2)} color={C.red} arrow />
              <Packets path={p} f={f} n={1} speed={1.2} t={ramp(f, 0.7 + i * 0.35, 0.1)} r={4} /></> : null}
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 1000, ...mono(24, C.dim), opacity: ramp(f, 1.3, 0.3) }}>
        REAL ANDROID AUTOMATION
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 24.52-27.48  (off) */
/* Three agents, one port. Each tool appears on its own word; MCP lights last. */
export const ArMcp: React.FC<SceneProps> = ({ f }) => {
  const mod = { x: 640, y: 560, w: 380, h: 520 };
  const port = { x: mod.x, y: mod.y + mod.h / 2 };
  const tools = [
    { src: L('codex.svg'), label: 'CODEX', y: 400, at: 1.0 },
    { src: L('claudecode.png'), label: 'CLAUDE CODE', y: 720, at: 1.6 },
    { src: L('antigravity.svg'), label: 'ANTIGRAVITY', y: 1040, at: 2.2 },
  ];
  const mcp = ramp(f, 2.54, 0.25);
  const tM = ramp(f, 0, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="PLUGS INTO" />
      <Node {...mod} t={tM} label="ARTEMIS" sub="android agent" size={40} accent={C.red} strong />
      <Img src={staticFile('top6/artemis-banner.png')} style={{
        position: 'absolute', left: mod.x + 20, top: mod.y + 40, width: mod.w - 40, opacity: tM * 0.5, borderRadius: 6,
      }} />
      {tools.map((t, i) => {
        const box = { x: 60, y: t.y, w: 330, h: 150 };
        const tt = ramp(f, t.at - 0.15, 0.3, EASE.back);
        const p = elbow(portAt(box, 'r'), port, 'hvh', 20);
        const tw = ramp(f, t.at, 0.35);
        return (
          <React.Fragment key={t.label}>
            <Node {...box} t={tt} />
            <Logo src={t.src} x={box.x + 64} y={box.y + 75} size={70} t={tt} round />
            <div style={{ position: 'absolute', left: box.x + 116, top: box.y + 60, ...mono(24, C.ink, '0.06em'), opacity: tt }}>{t.label}</div>
            <Wire path={p} t={tw} color={mcp > 0.5 ? C.red : C.hair} />
            <Packets path={p} f={f} n={2} t={tw > 0.95 ? 1 : 0} color={mcp > 0.5 ? C.red : C.ink} r={5} />
          </React.Fragment>
        );
      })}
      <Port p={port} side="l" t={tM} color={C.red} live={mcp > 0.5} />
      <div style={{ position: 'absolute', left: port.x - 96, top: port.y - 70, opacity: Math.max(0.35, mcp) }}>
        <Chip t={1} size={26} bg={mcp > 0.5 ? C.red : C.dead} fg={mcp > 0.5 ? '#0A0A0A' : C.ink}>MCP</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 27.48-30.30  (pip) */
/* Official execution stream on the left; logs typing and screenshots
   stacking on the right, on their own words. */
const LOGS = ['00:01  tap [381, 430]', '00:03  swipe 500,200 > 500,800', '00:05  open settings', '00:07  wifi: on  OK'];
export const ArLogs: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="WHILE IT WORKS" />
    <Window f={f} x={60} y={290} w={560} h={740} label="artemis / live execution stream" bg="#F4F5F7">
      <PageScroll src="top6/artemis-stream.png" f={f} w={560} from={0} to={120} a={0.5} b={2.6} />
    </Window>
    <div style={{ position: 'absolute', left: 650, top: 290, width: 370 }}>
      <div style={{ ...mono(22, C.red, '0.2em'), marginBottom: 16, opacity: ramp(f, 0.9, 0.2) }}>LOGS</div>
      {LOGS.map((l, i) => (
        <div key={i} style={{ ...mono(20, i === 3 ? C.ink : C.muted, '0.02em'), marginBottom: 12, whiteSpace: 'nowrap' }}>
          <Typed text={l} t={ramp(f, 1.0 + i * 0.3, 0.3)} />
        </div>
      ))}
    </div>
    <div style={{ position: 'absolute', left: 650, top: 560, ...mono(22, C.red, '0.2em'), opacity: ramp(f, 1.3, 0.2) }}>SCREENSHOTS</div>
    {[0, 1, 2].map((i) => {
      const t = ramp(f, 1.4 + i * 0.28, 0.3, EASE.back);
      return (
        <div key={i} style={{
          position: 'absolute', left: 660 + i * 34, top: 610 + i * 22, width: 150, height: 270, borderRadius: 18,
          border: `2px solid ${i === 2 ? C.red : C.hair}`, background: '#101014', opacity: t,
          transform: `translateX(${(1 - t) * 60}px) rotate(${(i - 1) * 3}deg)`,
          boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
        }}>
          {[0, 1, 2, 3].map((k) => (
            <div key={k} style={{ margin: '26px 18px 0', height: 16, borderRadius: 4, background: k === i ? 'rgba(240,49,61,0.5)' : C.faint }} />
          ))}
        </div>
      );
    })}
  </S>
);

/* ═════════════════════════════════════════════ 04  30.30-33.06  (pip) */
export const BoBlog: React.FC<SceneProps> = ({ f }) => (
  <S>
    <RankSlam f={f} n={4} y={RANK_Y} size={170} />
    <RepoStamp f={f} x={60} y={STAMP_Y} owner="prism-ml" repo="Ternary-Bonsai-2-27B" logo={L('prism.png')} at={0.25} />
    <Window f={f} {...WIN} label="prismml.com/news/bonsai-2-27b" at={0.35}>
      <PageScroll src="top6/prism-blog.jpg" f={f} w={WIN.w} from={0} to={330} a={0.8} b={2.4} />
    </Window>
    <div style={{ position: 'absolute', left: COL.x, top: 540, width: COL.w, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <Pill t={ramp(f, 0.7, 0.3)} size={22}>SEP 17 2026</Pill>
      <Pill t={ramp(f, 0.9, 0.3)} size={22}>APACHE-2.0</Pill>
      <Pill t={ramp(f, 1.1, 0.3)} size={22}>HUGGING FACE</Pill>
      <div style={{ height: 20 }} />
      <Chip t={ramp(f, 1.44, 0.3, EASE.back)} size={30}>TERNARY</Chip>
      <div style={{ ...mono(22, C.dim), opacity: ramp(f, 1.6, 0.3), lineHeight: 1.5 }}>every weight<br />is -1, 0 or +1</div>
    </div>
  </S>
);

/* ═════════════════════════════════════════════ 33.06-36.86  (off) */
/* Ternary made visible: a lattice of grey floats snaps, in a wave, to three
   states. Then the context window is measured on a dimension line. */
export const BoTernary: React.FC<SceneProps> = ({ f }) => {
  const cols = 13, rows = 9, cs = 62, gap = 12;
  const x0 = (W - (cols * (cs + gap) - gap)) / 2, y0 = 330;
  const r = rnd(27);
  const cells = Array.from({ length: cols * rows }, (_, i) => ({ i, v: Math.floor(r() * 3) - 1, g: 0.15 + r() * 0.5 }));
  return (
    <S>
      <Eyebrow f={f} text="1.76 BITS PER WEIGHT" />
      {cells.map(({ i, v, g }) => {
        const cx = i % cols, cy = Math.floor(i / cols);
        const t = ramp(f, 0.02 * (cx + cy), 0.25);
        const snap = ramp(f, 0.6 + 0.045 * (cx + cy), 0.15);
        const bg = snap < 0.5 ? `rgba(255,255,255,${g * 0.5})` : v === 1 ? C.ink : v === -1 ? C.teal : 'transparent';
        return (
          <div key={i} style={{
            position: 'absolute', left: x0 + cx * (cs + gap), top: y0 + cy * (cs + gap), width: cs, height: cs,
            borderRadius: 6, border: `1.5px solid ${snap < 0.5 ? C.faint : v === 0 ? C.hair : 'transparent'}`,
            background: bg, opacity: t, display: 'flex', alignItems: 'center', justifyContent: 'center',
            ...mono(22, v === 1 ? '#0A0A0A' : C.ink, '0'),
          }}>{snap > 0.5 ? (v === 1 ? '+1' : v === 0 ? '0' : '-1') : ''}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 1030, display: 'flex', alignItems: 'baseline', gap: 20 }}>
        <Counter t={ramp(f, 0.1, 0.9, EASE.out)} to={27} suffix="B" size={130} />
        <span style={mono(26, C.muted)}>PARAMETERS</span>
      </div>
      <DimLine x1={60} x2={1020} y={1330} t={ramp(f, 2.24, 0.9, EASE.inOut)} label="" />
      <div style={{ position: 'absolute', left: 60, top: 1200, width: 960, textAlign: 'center', opacity: ramp(f, 2.3, 0.3) }}>
        <Counter t={ramp(f, 2.24, 1.0, EASE.out)} to={262} suffix="K" size={84} color={C.amber} />
        <span style={{ ...mono(24, C.amber), marginLeft: 16 }}>TOKEN CONTEXT</span>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 36.86-40.22  (wide) */
export const BoLocal: React.FC<SceneProps> = ({ f }) => {
  const pc = { x: 280, y: 290, w: 520, h: 170 };
  const caps = [{ s: 'CODING', at: 1.42 }, { s: 'MATH', at: 1.9 }, { s: 'IMAGE', at: 2.24 }];
  return (
    <S>
      <Node {...pc} t={ramp(f, 0, 0.35, EASE.back)} label="YOUR MACHINE" size={34} strong />
      <div style={{ position: 'absolute', left: pc.x + pc.w - 80, top: pc.y - 22 }}>
        <Chip t={ramp(f, 0.35, 0.3, EASE.back)} size={26}>5.9 GB</Chip>
      </div>
      {caps.map((c, i) => {
        const b = { x: 60 + i * 330, y: 600, w: 300, h: 130 };
        const on = ramp(f, c.at, 0.25);
        const p = elbow(portAt(pc, 'b', 0.2 + i * 0.3), portAt(b, 't'), 'vhv');
        return (
          <React.Fragment key={c.s}>
            <Wire path={p} t={ramp(f, 0.5 + i * 0.1, 0.35)} color={on > 0.5 ? C.red : C.hair} arrow />
            <Packets path={p} f={f} n={2} t={on} r={4} />
            <Node {...b} t={ramp(f, 0.6 + i * 0.1, 0.3)} label={c.s} size={28} accent={on > 0.5 ? C.red : C.hair} strong={on > 0.5} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═════════════════════════════════════════════ 03  40.22-42.80  (pip) */
export const PzBlog: React.FC<SceneProps> = ({ f }) => (
  <S>
    <RankSlam f={f} n={3} y={RANK_Y} size={170} />
    <RepoStamp f={f} x={60} y={STAMP_Y} owner="pizza-bot-app" repo="pizza-bot" logo={L('aws.svg')} at={0.25} />
    <Window f={f} {...WIN} label="aws.amazon.com/blogs/opensource" at={0.35}>
      <PageScroll src="top6/aws-blog.jpg" f={f} w={WIN.w} from={0} to={140} a={0.8} b={2.4} />
    </Window>
    <Img src={staticFile('top6/pizza-icon.png')} style={{
      position: 'absolute', left: COL.x + 40, top: 560, width: 240, height: 240, borderRadius: 48,
      opacity: ramp(f, 1.98, 0.2), transform: `scale(${0.6 + 0.4 * ramp(f, 1.98, 0.4, EASE.back)}) rotate(${(1 - ramp(f, 1.98, 0.4)) * -12}deg)`,
    }} />
    <div style={{ position: 'absolute', left: COL.x, top: 830, width: COL.w, textAlign: 'center' }}>
      <Chip t={ramp(f, 2.1, 0.3, EASE.back)} size={26}>PIZZA BOT</Chip>
    </div>
  </S>
);

/* ═════════════════════════════════════════════ 42.80-46.60  (off) */
/* Four lanes keep working; the person leaves. That is the whole product. */
const LANES = ['market research', 'risk analyst', 'pricing scan', 'support trends'];
export const PzBg: React.FC<SceneProps> = ({ f }) => {
  const away = ramp(f, 2.6, 0.3);
  const you = { x: 60, y: 320, w: 300, h: 120 };
  return (
    <S>
      <Eyebrow f={f} text="INBOX FOR BACKGROUND AGENTS" y={226} />
      <Node {...you} t={ramp(f, 0, 0.3) * (1 - away * 0.6)} label="YOU" size={34} strong={away < 0.5} />
      <div style={{ position: 'absolute', left: you.x + you.w + 24, top: you.y + 36 }}>
        <Pill t={away} size={24} color={C.amber}>AWAY</Pill>
      </div>
      {LANES.map((l, i) => {
        const y = 560 + i * 200;
        const box = { x: 60, y, w: 260, h: 120 };
        const tb = ramp(f, 0.2 + i * 0.12, 0.3, EASE.back);
        const rate = [0.3, 0.22, 0.36, 0.26][i];
        const prog = Math.min(1, Math.max(0, (f / FPS - 0.5) * rate));
        const lane = poly([portAt(box, 'r'), { x: 1020, y: y + 60 }]);
        return (
          <React.Fragment key={l}>
            <Node {...box} t={tb} label={`AGENT ${i + 1}`} sub={l} size={24} />
            <Wire path={lane} t={ramp(f, 0.4 + i * 0.1, 0.4)} color={C.faint} />
            <Packets path={lane} f={f} n={3} speed={0.5 + i * 0.08} t={tb} r={5} />
            <div style={{ position: 'absolute', left: 360, top: y + 88, width: 660, height: 8, background: C.faint, opacity: tb }}>
              <div style={{ width: `${prog * 100}%`, height: '100%', background: C.red }} />
            </div>
            <div style={{ position: 'absolute', left: 360, top: y + 104, ...mono(20, C.dim), opacity: tb }}>
              {`RUNNING  ${Math.round(prog * 100)}%`}
            </div>
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═════════════════════════════════════════════ 46.60-48.30  (off) */
/* The real inbox. Finished work drops in from above and a reticle walks the
   rows it lands in. */
export const PzInbox: React.FC<SceneProps> = ({ f }) => {
  const win = { x: 36, y: 300, w: 1008, h: 748 };
  const k = 1008 / 1312;
  const rowY = [440, 510, 575, 640].map((y) => win.y + 48 + (y - 70) * k);
  const step = Math.min(3, Math.floor(ramp(f, 0.3, 1.2, (t) => t) * 4));
  return (
    <S>
      <Eyebrow f={f} text="SHOWS UP LIKE EMAIL" y={226} />
      <Window f={f} {...win} label="Pizza Bot  /  Inbox" bg="#fff">
        <Img src={staticFile('top6/pizza-inbox.png')} style={{
          position: 'absolute', left: 0, top: -70 * k, width: 1008, transform: `scale(${1 + 0.03 * ramp(f, 0, 1.7, (t) => t)})`,
        }} />
      </Window>
      <Reticle x={win.x + 118 * k} y={rowY[step] - 16} w={300 * k * 1.05} h={56} f={f} t={ramp(f, 0.3, 0.2)} />
      <div style={{ position: 'absolute', left: 60, top: win.y + win.h + 40, display: 'flex', gap: 14, alignItems: 'center' }}>
        {[0, 1, 2, 3].map((i) => (
          <Chip key={i} t={ramp(f, 0.3 + i * 0.3, 0.2, EASE.back)} size={22} bg={i <= step ? C.red : C.dead} fg="#0A0A0A">
            {`DONE ${i + 1}`}
          </Chip>
        ))}
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 48.30-50.24  (wide) */
export const PzOs: React.FC<SceneProps> = ({ f }) => {
  const hub = { x: 390, y: 280, w: 300, h: 150 };
  const os = [{ src: L('apple.svg'), s: 'MACOS', at: 0.52 }, { src: L('windows.svg'), s: 'WINDOWS', at: 0.84 }, { src: L('linux.svg'), s: 'LINUX', at: 1.22 }];
  const tH = ramp(f, 0, 0.3, EASE.back);
  return (
    <S>
      <Node {...hub} t={tH} />
      <Img src={staticFile('top6/pizza-icon.png')} style={{ position: 'absolute', left: hub.x + 20, top: hub.y + 25, width: 100, height: 100, borderRadius: 20, opacity: tH }} />
      <div style={{ position: 'absolute', left: hub.x + 136, top: hub.y + 58, ...mono(26, C.ink), opacity: tH }}>PIZZA BOT</div>
      {os.map((o, i) => {
        const b = { x: 60 + i * 340, y: 560, w: 280, h: 190 };
        const t = ramp(f, o.at - 0.1, 0.3, EASE.back);
        const p = elbow(portAt(hub, 'b', 0.2 + i * 0.3), portAt(b, 't'), 'vhv');
        return (
          <React.Fragment key={o.s}>
            <Wire path={p} t={ramp(f, o.at - 0.15, 0.25)} color={C.red} arrow />
            <Packets path={p} f={f} n={2} t={t} r={4} />
            <Node {...b} t={t} />
            <Logo src={o.src} x={b.x + b.w / 2} y={b.y + 75} size={80} t={t} white />
            <div style={{ position: 'absolute', left: b.x, top: b.y + 138, width: b.w, textAlign: 'center', ...mono(22, C.muted), opacity: t }}>{o.s}</div>
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═════════════════════════════════════════════ 02  50.24-53.28  (pip) */
export const GlBlog: React.FC<SceneProps> = ({ f }) => (
  <S>
    <RankSlam f={f} n={2} y={RANK_Y} size={170} />
    <RepoStamp f={f} x={60} y={STAMP_Y} owner="zai-org" repo="GLM-5.3-Flash" logo={L('zai.png')} at={0.25} />
    <Window f={f} {...WIN} label="z.ai/blog/glm-5.3-flash" at={0.35} bg="#fff">
      <PageScroll src="top6/zai-blog.jpg" f={f} w={WIN.w} from={0} to={60} a={0.8} b={2.8} />
    </Window>
    <div style={{ position: 'absolute', left: COL.x, top: 540, width: COL.w, display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      <Pill t={ramp(f, 0.7, 0.3)} size={22}>Z.AI</Pill>
      <Pill t={ramp(f, 0.9, 0.3)} size={22}>OPEN WEIGHTS</Pill>
      <div style={{ height: 20 }} />
      <Chip t={ramp(f, 2.48, 0.3, EASE.back)} size={26}>FLASH</Chip>
      <Chip t={ramp(f, 2.8, 0.25, EASE.back)} size={26} bg={C.amber}>FLASHX API</Chip>
    </div>
  </S>
);

/* ═════════════════════════════════════════════ 53.28-56.48  (off) */
/* Mixture of experts: a big lattice, and a router that only ever lights a
   handful of it. Three kinds of input fan into the router. */
export const GlMoe: React.FC<SceneProps> = ({ f }) => {
  const cols = 8, rows = 6, cw0 = 104, ch0 = 80, g = 12;
  const x0 = (W - (cols * (cw0 + g) - g)) / 2, y0 = 470;
  const router = { x: 390, y: 1090, w: 300, h: 100 };
  const tick = Math.floor((f / FPS) / 0.45);
  const r = rnd(1000 + tick);
  const active = [0, 1, 2].map(() => Math.floor(r() * cols * rows));
  const inputs = [{ s: 'TEXT', at: 1.56 }, { s: 'IMAGE', at: 1.9 }, { s: 'VIDEO', at: 2.25 }];
  const live = ramp(f, 0.9, 0.2);
  return (
    <S>
      <Eyebrow f={f} text="MIXTURE OF EXPERTS" />
      <div style={{ position: 'absolute', left: 60, top: 270, display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <Counter t={ramp(f, 0.52, 0.8)} to={320} suffix="B" size={110} />
        <span style={mono(24, C.muted)}>TOTAL</span>
      </div>
      <div style={{ position: 'absolute', right: 60, top: 300, display: 'flex', alignItems: 'baseline', gap: 12, opacity: live }}>
        <Counter t={live} to={18} suffix="B" size={80} color={C.red} />
        <span style={mono(24, C.red)}>ACTIVE</span>
      </div>
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = i % cols, cy = Math.floor(i / cols);
        const on = live > 0.5 && active.includes(i);
        return (
          <div key={i} style={{
            position: 'absolute', left: x0 + cx * (cw0 + g), top: y0 + cy * (ch0 + g), width: cw0, height: ch0,
            borderRadius: 6, border: `1.5px solid ${on ? C.red : C.faint}`,
            background: on ? 'rgba(240,49,61,0.35)' : C.panel, opacity: ramp(f, 0.015 * i, 0.2),
          }} />
        );
      })}
      {live > 0.5 ? active.map((a, k) => {
        const cx = a % cols, cy = Math.floor(a / cols);
        const p = elbow(portAt(router, 't', 0.3 + k * 0.2), { x: x0 + cx * (cw0 + g) + cw0 / 2, y: y0 + cy * (ch0 + g) + ch0 }, 'vhv');
        return <React.Fragment key={k}><Wire path={p} color={C.red} op={0.8} /><Packets path={p} f={f} n={1} speed={2} r={4} /></React.Fragment>;
      }) : null}
      <Node {...router} t={ramp(f, 0.6, 0.3, EASE.back)} label="ROUTER" size={28} strong accent={C.red} />
      {inputs.map((inp, i) => {
        const b = { x: 60 + i * 340, y: 1290, w: 280, h: 90 };
        const t = ramp(f, inp.at - 0.1, 0.3, EASE.back);
        const p = elbow(portAt(b, 't'), portAt(router, 'b', 0.25 + i * 0.25), 'vhv');
        return (
          <React.Fragment key={inp.s}>
            <Node {...b} t={t} label={inp.s} size={26} />
            <Wire path={p} t={ramp(f, inp.at, 0.3)} arrow />
            <Packets path={p} f={f} n={2} t={ramp(f, inp.at + 0.2, 0.1)} color={C.teal} r={4} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═════════════════════════════════════════════ 56.48-58.50  (off) */
/* Two readouts, both measured. The speed is the paid API tier and the tag
   says so; the brief flagged that claim and the film does not bury it. */
export const GlCtx: React.FC<SceneProps> = ({ f }) => {
  const fill = ramp(f, 0.1, 1.0, EASE.inOut);
  const spd = ramp(f, 1.12, 0.7, EASE.out);
  return (
    <S>
      <Eyebrow f={f} text="CONTEXT / SPEED" />
      <div style={{ position: 'absolute', left: 60, top: 300, display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <Counter t={fill} to={1000000} size={110} />
        <span style={mono(24, C.muted)}>TOKENS</span>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 450, width: 960, height: 90, border: `1.5px solid ${C.hair}`, borderRadius: 6, overflow: 'hidden' }}>
        {Array.from({ length: 40 }, (_, i) => (
          <div key={i} style={{
            position: 'absolute', left: 6 + i * 23.8, top: 8, width: 18, height: 74, borderRadius: 3,
            background: i / 40 < fill ? (i % 9 === 0 ? C.red : 'rgba(255,255,255,0.7)') : C.faint,
          }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 740, display: 'flex', alignItems: 'baseline', gap: 16, opacity: ramp(f, 1.0, 0.2) }}>
        <Counter t={spd} to={200} size={140} color={C.ink} />
        <span style={mono(28, C.muted)}>TOKENS / SEC</span>
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {Array.from({ length: 16 }, (_, i) => {
          const x = 60 + (((f / FPS) * 900 * spd + i * 64) % 960);
          return <rect key={i} x={x} y={960} width={40} height={18} rx={3} fill={i % 5 === 0 ? C.red : 'rgba(255,255,255,0.55)'} opacity={spd} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 1040, display: 'flex', gap: 14, alignItems: 'center', opacity: ramp(f, 1.4, 0.3) }}>
        <Chip t={1} size={24} bg={C.amber}>FLASHX API</Chip>
        <span style={mono(22, C.amber)}>speed figure is the paid tier</span>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 58.50-60.24  (wide) */
export const GlFree: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Window f={f} x={60} y={260} w={600} h={520} label="huggingface.co/zai-org/GLM-5.3-Flash">
      <PageScroll src="top6/hf-glm.jpg" f={f} w={600} from={0} to={160} a={0.3} b={1.7} />
    </Window>
    <div style={{ position: 'absolute', left: COL.x, top: 270, width: COL.w, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
      <Chip t={ramp(f, 0.3, 0.3, EASE.back)} size={26}>OPEN WEIGHTS</Chip>
      <Pill t={ramp(f, 0.5, 0.3)} size={22}>LICENSE: MIT</Pill>
      <Pill t={ramp(f, 0.6, 0.3)} size={22}>RUN PRIVATE</Pill>
    </div>
    <Hatch x={COL.x} y={560} w={COL.w} h={200} t={ramp(f, 0.8, 0.4)} />
    <DrawRect x={COL.x} y={560} w={COL.w} h={200} t={ramp(f, 0.8, 0.4)} color={C.amber} />
    <div style={{ position: 'absolute', left: COL.x + 20, top: 590, width: COL.w - 40, ...mono(22, C.amber, '0.04em'), lineHeight: 1.45, opacity: ramp(f, 1.0, 0.3) }}>
      320B weights:<br />needs a multi-GPU<br />rig to run
    </div>
  </S>
);

/* ═════════════════════════════════════════════ 01  60.24-62.42  (pip) */
export const UnIntro: React.FC<SceneProps> = ({ f }) => (
  <S>
    <RankSlam f={f} n={1} y={RANK_Y} size={170} />
    <RepoStamp f={f} x={60} y={STAMP_Y} owner="unslothai" repo="unsloth" stars={76.7} logo={L('unsloth.png')} at={0.25} />
    <Window f={f} {...WIN} label="unsloth.ai/docs/new/studio" at={0.35} bg="#fff">
      <PageScroll src="top6/unsloth-docs.jpg" f={f} w={WIN.w} from={0} to={150} a={0.8} b={2.1} />
    </Window>
    <Img src={staticFile('top6/unsloth-logo.png')} style={{
      position: 'absolute', left: COL.x, top: 560, width: COL.w, opacity: ramp(f, 0.6, 0.3),
    }} />
    <div style={{ position: 'absolute', left: COL.x, top: 700 }}>
      <Chip t={ramp(f, 1.14, 0.3, EASE.back)} size={30}>STUDIO</Chip>
    </div>
  </S>
);

/* ═════════════════════════════════════════════ 62.42-65.70  (wide) */
/* 500+ models as a lattice, one gets picked, and the pick is wired to a
   free Colab runtime. */
export const UnModels: React.FC<SceneProps> = ({ f }) => {
  const cols = 25, rows = 7, cs = 32, g = 6;
  const x0 = 65, y0 = 250;
  const pick = 3 * cols + 17;
  const tp = ramp(f, 0.94, 0.25);
  const pc = { x: x0 + (pick % cols) * (cs + g), y: y0 + Math.floor(pick / cols) * (cs + g) };
  const colab = { x: 720, y: 560, w: 300, h: 150 };
  const wire = elbow({ x: pc.x + cs / 2, y: pc.y + cs }, portAt(colab, 't'), 'vh');
  return (
    <S>
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = i % cols, cy = Math.floor(i / cols);
        const on = i === pick && tp > 0.5;
        return (
          <div key={i} style={{
            position: 'absolute', left: x0 + cx * (cs + g), top: y0 + cy * (cs + g), width: cs, height: cs, borderRadius: 5,
            background: on ? C.red : `rgba(255,255,255,${0.1 + 0.25 * ((cx * 7 + cy * 3) % 5) / 5})`,
            opacity: ramp(f, 0.012 * (cx + cy * 3), 0.2) * (tp > 0.5 && !on ? 0.55 : 1),
          }} />
        );
      })}
      <Reticle x={pc.x - 10} y={pc.y - 10} w={cs + 20} h={cs + 20} f={f} t={tp} />
      <div style={{ position: 'absolute', left: 60, top: 560, display: 'flex', alignItems: 'baseline', gap: 14 }}>
        <Counter t={ramp(f, 0.44, 0.7)} to={500} suffix="+" size={120} group={false} />
        <span style={mono(24, C.muted)}>OPEN MODELS</span>
      </div>
      <Wire path={wire} t={ramp(f, 1.3, 0.4)} color={C.red} arrow />
      <Packets path={wire} f={f} n={2} t={ramp(f, 1.7, 0.1)} r={4} />
      <Node {...colab} t={ramp(f, 1.9, 0.3, EASE.back)} />
      <Logo src={L('colab.svg')} x={colab.x + 70} y={colab.y + 75} size={80} t={ramp(f, 1.9, 0.3)} />
      <div style={{ position: 'absolute', left: colab.x + 128, top: colab.y + 40, ...mono(24, C.ink), opacity: ramp(f, 2.0, 0.3), lineHeight: 1.4 }}>GOOGLE<br />COLAB</div>
      <div style={{ position: 'absolute', left: colab.x - 110, top: colab.y + 50 }}>
        <Chip t={ramp(f, 2.1, 0.3, EASE.back)} size={24}>FREE</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ 65.70-69.44  (off) */
/* The four steps light on their own words over the real Studio footage; code
   is struck out on "no code". */
export const UnFlow: React.FC<SceneProps> = ({ f }) => {
  const win = { x: 36, y: 250, w: 1008, h: 615 };
  const steps = [{ s: 'PICK MODEL', at: 0.58 }, { s: 'UPLOAD DATA', at: 1.34 }, { s: 'EXPORT', at: 2.36 }, { s: 'RUN LOCAL', at: 2.94 }];
  const second = f / FPS >= 2.3;
  return (
    <S>
      <Window f={f} {...win} label="unsloth studio" bg="#fff">
        {second
          ? <Clip src="top6/unsloth-export.mp4" f={f - Math.round(2.3 * FPS)} srcIn={0} style={{ objectPosition: '50% 40%' }} />
          : <Clip src="top6/unsloth-config.mp4" f={f} srcIn={0} />}
      </Window>
      {steps.map((st, i) => {
        const b = { x: 60 + i * 245, y: 960, w: 215, h: 130 };
        const on = ramp(f, st.at, 0.25);
        const next = i < 3 ? { x: 60 + (i + 1) * 245, y: 960, w: 215, h: 130 } : null;
        const p = next ? poly([portAt(b, 'r'), portAt(next, 'l')]) : null;
        return (
          <React.Fragment key={st.s}>
            <Node {...b} t={ramp(f, 0.1 + i * 0.08, 0.3)} label={st.s} size={22} accent={on > 0.5 ? C.red : C.hair} strong={on > 0.5} />
            <div style={{ position: 'absolute', left: b.x + 12, top: b.y + 10, ...mono(18, on > 0.5 ? C.red : C.dim) }}>{`0${i + 1}`}</div>
            {p ? <><Wire path={p} t={on} color={C.red} arrow /><Packets path={p} f={f} n={1} speed={1.5} t={on} r={4} /></> : null}
          </React.Fragment>
        );
      })}
      <div style={{
        position: 'absolute', left: 60, top: 1170, padding: '14px 26px', border: `1.5px solid ${C.hair}`, borderRadius: 6,
        ...mono(34, C.dim), opacity: ramp(f, 0, 0.2),
      }}>&lt;/&gt; CODE</div>
      <Strike x={50} y={1203} w={250} t={ramp(f, 0.12, 0.3)} sw={4} />
      <div style={{ position: 'absolute', left: 340, top: 1180 }}>
        <Chip t={ramp(f, 0.3, 0.3, EASE.back)} size={28}>NO CODE</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ CTA 69.44-71.02  (hero) */
export const CtaComment: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.1, 0.25, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="COMMENT" y={226} />
      <div style={{
        position: 'absolute', left: 60, top: 290, width: 960, height: 120, boxSizing: 'border-box',
        border: `2px solid ${C.hair}`, borderRadius: 60, background: 'rgba(8,8,10,0.85)',
        display: 'flex', alignItems: 'center', padding: '0 20px 0 40px', opacity: ramp(f, 0, 0.25),
      }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 52, fontWeight: 700, color: f / FPS < 0.6 ? C.dim : C.ink }}>
          {f / FPS < 0.6 ? 'Add a comment...' : <Typed text="AI" t={ramp(f, 0.6, 0.25)} />}
        </span>
        <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead} fg="#0A0A0A">SEND</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════════ CTA 71.02-72.77  (hero) */
export const CtaSend: React.FC<SceneProps> = ({ f }) => {
  const dm = { x: 360, y: 440, w: 360, h: 90 };
  return (
    <S>
      {MARKS.map((m, i) => {
        const x = 150 + i * 156;
        const t = ramp(f, i * 0.06, 0.3, EASE.back);
        const p = elbow({ x, y: 320 }, portAt(dm, 't', 0.1 + i * 0.16), 'vhv');
        return (
          <React.Fragment key={m.n}>
            <Logo src={m.src} x={x} y={270} size={76} t={t} round />
            <Wire path={p} t={ramp(f, 0.3 + i * 0.05, 0.3)} color={C.red} />
            <Packets path={p} f={f} n={1} speed={1.4} t={ramp(f, 0.5, 0.1)} r={4} />
          </React.Fragment>
        );
      })}
      <Node {...dm} t={ramp(f, 0.4, 0.3, EASE.back)} label="YOUR DMS  /  6 LINKS" size={24} accent={C.red} strong />
    </S>
  );
};

