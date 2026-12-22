import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, CARD, EASE, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { elbow } from '../Type7/geometry';
import { Chip, Clip, Eyebrow, Node, Packets, Pill, Strike, Window, Wire, mono, ramp } from '../Type7/primitives';
import { CommentCta, Lower, Reel, Ring, S, SQ_TOP, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import type { BeatId } from './beats';

/*
 * 027 LTX Alpha Gen. Type 7 dark, NYC street AI-clone render. Every cutout
 * and matte on screen is real Alpha Gen output from Lightricks' own launch
 * material (the launch reel and the input/matte demo pairs); nothing here is
 * our matte passed off as theirs.
 */
export const ALPHAGEN_FRAMES = reelFrames(TOTAL_SECONDS);
const M = (p: string) => `alphagen/${p}`;
const B = (id: BeatId) => BEATS.find((b) => b.id === id)!;
const W = (id: BeatId) => wordAt(WORDS, B(id).start);

/** An input clip beside its matte, frame-locked (both Clips share the beat's start). */
const Pair: React.FC<{ f: number; n: string; x: number; y: number; w: number; h: number; lit: number; rate?: number }> = ({ f, n, x, y, w, h, lit, rate = 0.6 }) => (
  <>
    {(['in', 'matte'] as const).map((k, i) => (
      <div key={k} style={{
        position: 'absolute', left: x + i * (w + 12), top: y, width: w, height: h, overflow: 'hidden', borderRadius: 8,
        border: `1.5px solid ${lit > 0.5 ? (i ? C.ink : C.hair) : C.faint}`, opacity: 0.28 + 0.72 * lit, background: '#000',
      }}>
        <Clip src={M(`${k}_${n}.mp4`)} f={f} rate={rate} />
      </div>
    ))}
  </>
);

/* ═══════════════════════════ HOOK (off) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  return (
    <S>
      <Eyebrow f={f} text="THIS IS INSANE" />
      <Window f={f} x={60} y={262} w={960} h={588} label="LTX · Alpha Gen launch reel" at={-0.1}>
        <Clip src={M('ltx_reel.mp4')} f={f} srcIn={0.4} />
      </Window>
      <div style={{ position: 'absolute', left: 60, top: 920 }}>
        <div style={{ ...big(116), ...rise(ramp(f, w('remove') - 0.1, 0.3, EASE.back)) }}>REMOVE THE</div>
        <div style={{ ...big(116), color: C.red, ...rise(ramp(f, w('background') - 0.1, 0.3, EASE.back)) }}>BACKGROUND</div>
      </div>
      <Slam f={f} at={w('any') - 0.05} x={560} y={1170} size={40} rot={-5}>FROM ANY VIDEO</Slam>
    </S>
  );
};

/* ═══════════════════════════ WHERE (hero) */
const Where: React.FC<SceneProps> = ({ f }) => {
  const w = W('where');
  return (
    <S>
      <div style={{ position: 'absolute', left: 60, top: 206 }}>
        <div style={{ ...big(96), ...rise(ramp(f, w('where') - 0.1, 0.3)) }}>WHERE WAS THIS</div>
        <div style={{ ...big(96), color: C.red, ...rise(ramp(f, w('tool') - 0.1, 0.3, EASE.back)) }}>TOOL TILL NOW?</div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ LTX (off) */
const Ltx: React.FC<SceneProps> = ({ f }) => {
  const w = W('ltx');
  return (
    <S>
      <Eyebrow f={f} text="huggingface.co/Lightricks" />
      <Window f={f} x={60} y={262} w={960} h={700} label="huggingface.co · Lightricks/LTX-2.5-22b-IC-LoRA-Alpha-Gen" at={-0.1}>
        <Img src={staticFile(M('hf.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
      </Window>
      <Ring f={f} at={w('alpha') - 0.1} x={60 + 34} y={262 + 48 + 10} w={570} h={50} r={8} />
      <Slam f={f} at={w('dropped') - 0.05} x={500} y={1000} size={56} rot={-5}>ALPHA GEN</Slam>
      <div style={{ position: 'absolute', left: 60, top: 1020, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
        <Pill t={ramp(f, w('ltx') - 0.1, 0.3)} size={26} color={C.ink}>by LTX · Lightricks</Pill>
        <Pill t={ramp(f, w('ltx') + 0.1, 0.3)} size={24}>an IC-LoRA on LTX-2.5 22B</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ HOW (off) */
const How: React.FC<SceneProps> = ({ f }) => {
  const w = W('how');
  const a = { x: 60, y: 300, w: 300, h: 578 }, n = { x: 400, y: 520, w: 280, h: 140 }, b = { x: 720, y: 300, w: 300, h: 578 };
  const p1 = elbow({ x: a.x + a.w, y: n.y + n.h / 2 }, { x: n.x, y: n.y + n.h / 2 }, 'hv');
  const p2 = elbow({ x: n.x + n.w, y: n.y + n.h / 2 }, { x: b.x, y: n.y + n.h / 2 }, 'hv');
  const out = w('clean') - 0.1;
  const fr = w('frame');
  return (
    <S>
      <Eyebrow f={f} text="HOW IT WORKS" />
      <Window f={f} x={a.x} y={a.y} w={a.w} h={a.h} label="a normal clip" at={w('normal') - 0.2}>
        <Clip src={M('in_pampas.mp4')} f={f} rate={0.66} />
      </Window>
      <Wire path={p1} t={ramp(f, w('gives') - 0.3, 0.3)} arrow />
      <Packets path={p1} f={f} t={ramp(f, w('gives') - 0.1, 0.3)} n={2} />
      <Node x={n.x} y={n.y} w={n.w} h={n.h} label="ALPHA GEN" sub="no prompt" strong accent={C.red} size={30} t={ramp(f, w('gives') - 0.2, 0.3, EASE.back)} />
      <Wire path={p2} t={ramp(f, out - 0.2, 0.3)} arrow />
      <Packets path={p2} f={f} t={ramp(f, out, 0.3)} n={2} color={C.ink} />
      {f / FPS >= out ? (
        <Window f={f} x={b.x} y={b.y} w={b.w} h={b.h} label="a clean matte" at={out}>
          <Clip src={M('matte_pampas.mp4')} f={f} rate={0.66} />
        </Window>
      ) : null}
      {Array.from({ length: 12 }, (_, i) => {
        const t = ramp(f, fr + i * 0.05, 0.15);
        return (
          <div key={i} style={{
            position: 'absolute', left: 60 + i * 80, top: 960, width: 68, height: 92, borderRadius: 4, boxSizing: 'border-box',
            border: `1.5px solid ${t > 0.5 ? C.ink : C.faint}`, background: t > 0.5 ? 'rgba(255,255,255,0.85)' : 'transparent', opacity: Math.max(0.3, t),
          }} />
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 1090 }}>
        <Chip t={ramp(f, fr - 0.05, 0.3, EASE.back)} size={34} pad="10px 22px" style={{ fontWeight: 800 }}>FRAME BY FRAME</Chip>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1170, ...mono(24, C.muted, '0.12em'), opacity: ramp(f, fr + 0.3, 0.3) }}>WHITE = KEEP · BLACK = GONE</div>
    </S>
  );
};

/* ═══════════════════════════ NO GREEN (wide) */
const NoGreen: React.FC<SceneProps> = ({ f }) => {
  const w = W('nogreen');
  const rows = [{ k: 'GREEN SCREEN', n: 0 }, { k: 'MASKS', n: 1 }, { k: 'PROMPT', n: 2 }];
  return (
    <S>
      <Eyebrow f={f} text="WHAT YOU DON'T NEED" />
      {rows.map((r, i) => {
        const at = w('no', r.n);
        const t = ramp(f, at - 0.1, 0.25, EASE.back);
        const y = 330 + i * 150;
        return (
          <React.Fragment key={r.k}>
            <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', alignItems: 'center', gap: 26, opacity: t, transform: `translateX(${(1 - t) * -20}px)` }}>
              <Chip size={40} pad="6px 18px" style={{ fontWeight: 800 }}>NO</Chip>
              <span style={{ ...big(92), color: C.muted }}>{r.k}</span>
            </div>
            <Strike x={200} y={y + 48} w={r.k.length * 58} t={ramp(f, at + 0.2, 0.25)} sw={6} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═══════════════════════════ HANDLES (off) */
const HARD = [
  { k: 'HAIR', n: 'hair', word: 'hair' },
  { k: 'SMOKE', n: 'smoke', word: 'smoke' },
  { k: 'FIRE', n: 'fire', word: 'fire' },
  { k: 'GLASS', n: 'glass', word: 'glass' },
  { k: 'WATER', n: 'water', word: 'water' },
];
const Handles: React.FC<SceneProps> = ({ f }) => {
  const w = W('handles');
  return (
    <S>
      <Eyebrow f={f} text="THE HARD STUFF · REAL ALPHA GEN OUTPUT" />
      <div style={{ position: 'absolute', left: 290, top: 236, width: 360, textAlign: 'center', ...mono(22, C.dim, '0.14em') }}>INPUT</div>
      <div style={{ position: 'absolute', left: 662, top: 236, width: 360, textAlign: 'center', ...mono(22, C.dim, '0.14em') }}>MATTE</div>
      {HARD.map((h, i) => {
        const lit = ramp(f, w(h.word) - 0.12, 0.2);
        const y = 272 + i * 214;
        return (
          <React.Fragment key={h.k}>
            <div style={{ position: 'absolute', left: 60, top: y + 70, ...big(54), color: lit > 0.5 ? C.red : C.dim }}>{h.k}</div>
            <Pair f={f} n={h.n} x={290} y={y} w={360} h={196} lit={lit} />
          </React.Fragment>
        );
      })}
      <Slam f={f} at={w('stuff') - 0.05} x={330} y={1338} size={34} rot={-3}>A NIGHTMARE TO ROTO</Slam>
    </S>
  );
};

/* ═══════════════════════════ OPEN (square) */
const Open: React.FC<SceneProps> = ({ f }) => {
  const w = W('open');
  return (
    <S>
      <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
        <Chip t={ramp(f, w('open') - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>LTX-2.5 · ALPHA GEN</Chip>
      </div>
      <Lower f={f}>
        <div style={{ ...big(100), ...rise(ramp(f, w('open') - 0.1, 0.3, EASE.back)) }}><span style={{ color: C.red }}>OPEN</span> WEIGHTS</div>
        <div style={{ marginTop: 22, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <Pill t={ramp(f, w('free') - 0.1, 0.3)} size={26} color={C.ink}>FREE under $10M revenue</Pill>
          <Pill t={ramp(f, w('creators') - 0.1, 0.3)} size={24}>LTX-2 community license</Pill>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ CTA (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => (
  <S><CommentCta f={f} word="ALPHA" sendAt={W('cta')('send')} note="THE LINK COMES TO YOUR DMS" /></S>
);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, where: Where, ltx: Ltx, how: How, nogreen: NoGreen, handles: Handles, open: Open, cta: Cta,
};

/** 027 LTX ALPHA GEN: Type 7 dark, NYC street render, Lightricks' own mattes as proof. */
export const AlphaGen: React.FC = () => (
  <Reel pub="alphagen" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);

