import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { elbow } from '../Type7/geometry';
import { Chip, Eyebrow, Node, Packets, Pill, Typed, Window, Wire, breathe, mono, ramp } from '../Type7/primitives';
import { CommentCta, Reel, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import type { BeatId } from './beats';

/*
 * 028 PNG to SVG. Type 7 dark, NYC street AI-clone render. The proof is our
 * own test of the DM prompt (Main Files- RR/PNG to SVG/PROMPT.md): web/logo.png,
 * a 160 px raster, traced in Claude Code to web/logo.svg. <Logo> below is that
 * SVG's geometry verbatim, so the film can draw, scale, recolour and animate it.
 */
export const PNGSVG_FRAMES = reelFrames(TOTAL_SECONDS);
const M = (p: string) => `pngsvg/${p}`;
const B = (id: BeatId) => BEATS.find((b) => b.id === id)!;
const W = (id: BeatId) => wordAt(WORDS, B(id).start);

const BARS = [[29.1, 62, 36], [51, 46.4, 67.2], [72.8, 33.1, 93.8], [94.6, 46.4, 67.2], [116.5, 62, 36]];

/** web/logo.svg. `draw` traces outlines then fills; `bars` scales each bar about its centre. */
const Logo: React.FC<{ size: number; draw?: number; c1?: string; bars?: number[]; anchors?: number }> = ({
  size, draw = 1, c1 = '#F0313D', bars = [1, 1, 1, 1, 1], anchors = 0,
}) => {
  const line = Math.min(1, draw / 0.7), fill = Math.max(0, (draw - 0.6) / 0.4);
  const st = (k: number) => ({
    stroke: C.ink, strokeWidth: 1.2, pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - Math.min(1, Math.max(0, line * 1.4 - k * 0.08)),
  });
  const pts: [number, number][] = [[10, 10], [150, 10], [150, 150], [10, 150], [126.6, 31.3],
    ...BARS.flatMap(([x, y, h]) => [[x, y], [x + 14.4, y + h]] as [number, number][])];
  return (
    <svg viewBox="0 0 160 160" width={size} height={size} style={{ overflow: 'visible' }}>
      <rect x={10} y={10} width={140} height={140} rx={34.4} fill={c1} fillOpacity={fill} {...st(0)} strokeOpacity={1 - fill} />
      {BARS.map(([x, y, h], i) => {
        const s = bars[i];
        const hh = h * s, yy = 80 - hh / 2;
        return <rect key={i} x={x} y={draw < 1 ? y : yy} width={14.4} height={draw < 1 ? h : hh} rx={7.2} fill="#FFFFFF" fillOpacity={fill} {...st(i + 1)} strokeOpacity={1 - fill} />;
      })}
      <circle cx={126.6} cy={31.3} r={7.8} fill="#0D0D0D" fillOpacity={fill} {...st(6)} strokeOpacity={1 - fill} />
      {anchors > 0 ? pts.map(([x, y], i) => (
        <rect key={`a${i}`} x={x - 2} y={y - 2} width={4} height={4} fill={C.stage} stroke={C.red} strokeWidth={0.9} opacity={anchors} />
      )) : null}
    </svg>
  );
};

/* ═══════════════════════════ HOOK (hero) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  return (
    <S>
      <div style={{ position: 'absolute', left: 60, top: 206 }}>
        <div style={{ ...big(100), ...rise(ramp(f, w('video') - 0.05, 0.3)) }}>VIDEO EDITORS</div>
        <div style={{ ...big(100), color: C.red, ...rise(ramp(f, w('motion') - 0.1, 0.3, EASE.back)) }}>+ MOTION DESIGNERS</div>
      </div>
      <Slam f={f} at={w('this') - 0.05} x={560} y={430} size={34} rot={-5}>THIS ONE'S FOR YOU</Slam>
    </S>
  );
};

/* ═══════════════════════════ PNG (off) */
const Png: React.FC<SceneProps> = ({ f }) => {
  const w = W('png');
  const z = 1 + 4 * ramp(f, w('only') - 0.2, 0.9, EASE.inOut);
  const box = { x: 220, y: 300, s: 640 };
  return (
    <S>
      <Eyebrow f={f} text="THE PROBLEM" />
      <Window f={f} x={box.x} y={box.y} w={box.s} h={box.s + 48} label="logo.png · 160 × 160 px" at={-0.1}>
        <Img src={staticFile(M('logo.png'))} style={{
          position: 'absolute', left: 0, top: 0, width: box.s, height: box.s, imageRendering: 'pixelated',
          transform: `scale(${z})`, transformOrigin: '33% 30%',
        }} />
      </Window>
      <div style={{ position: 'absolute', left: box.x, top: 1010, display: 'flex', gap: 18, alignItems: 'center' }}>
        <Chip t={ramp(f, w('png') - 0.1, 0.3, EASE.back)} size={34} pad="10px 22px" bg={C.ink} style={{ fontWeight: 800 }}>HAVE: PNG</Chip>
        <span style={{
          display: 'inline-block', padding: '10px 22px', border: `3px dashed ${C.red}`, borderRadius: 4, opacity: ramp(f, w('svg') - 0.1, 0.3),
          fontFamily: FONT.mono, fontSize: 34, letterSpacing: '0.1em', color: C.red, fontWeight: 800,
        }}>NEED: SVG</span>
      </div>
      <div style={{ position: 'absolute', left: box.x, top: 1100, ...mono(24, C.amber, '0.12em'), opacity: ramp(f, w('png') + 0.2, 0.3) }}>
        ZOOM IN AND IT FALLS APART
      </div>
    </S>
  );
};

/* ═══════════════════════════ PROMPT (off) */
const PROMPT = 'Rebuild it as a clean, hand-authored SVG.\nReal geometry, as few anchor points as possible.\nColours as variables. One group per part.';
const Prompt: React.FC<SceneProps> = ({ f }) => {
  const w = W('prompt');
  const draw = ramp(f, w('turns') - 0.1, 1.5, EASE.inOut);
  const a = { x: 60, y: 700, s: 300 }, b = { x: 600, y: 640, s: 420 };
  const p = elbow({ x: a.x + a.s, y: a.y + a.s / 2 }, { x: b.x, y: a.y + a.s / 2 }, 'hv');
  return (
    <S>
      <Eyebrow f={f} text="ONE PROMPT" />
      <Window f={f} x={60} y={262} w={960} h={330} label="PROMPT.md" at={-0.1}>
        <div style={{ padding: '24px 30px', fontFamily: FONT.mono, fontSize: 30, color: C.ink, lineHeight: 1.55 }}>
          <Typed text={PROMPT} t={ramp(f, w('prompt') - 0.1, 1.4, (x) => x)} />
        </div>
      </Window>
      <div style={{ position: 'absolute', left: a.x, top: a.y, width: a.s, height: a.s, opacity: ramp(f, w('image') - 0.2, 0.3), borderRadius: 8, overflow: 'hidden', border: `1.5px solid ${C.hair}` }}>
        <Img src={staticFile(M('logo.png'))} style={{ width: a.s, height: a.s, imageRendering: 'pixelated' }} />
      </div>
      <div style={{ position: 'absolute', left: a.x, top: a.y + a.s + 14, ...mono(22, C.dim, '0.12em'), opacity: ramp(f, w('image'), 0.3) }}>logo.png · 7.2 KB</div>
      <Wire path={p} t={ramp(f, w('into') - 0.1, 0.3)} arrow />
      <Packets path={p} f={f} t={ramp(f, w('into'), 0.3)} n={2} />
      <div style={{ position: 'absolute', left: b.x, top: b.y }}>
        <Logo size={b.s} draw={draw} anchors={Math.min(ramp(f, w('turns'), 0.3), 1 - ramp(f, w('svg'), 0.4))} />
      </div>
      <div style={{ position: 'absolute', left: b.x, top: b.y + b.s + 14, ...mono(22, C.amber, '0.12em'), opacity: ramp(f, w('clean') - 0.1, 0.3) }}>logo.svg · 662 bytes · 7 shapes</div>
      <Slam f={f} at={w('clean') - 0.1} x={640} y={590} size={36} rot={-5}>CLEAN SVG</Slam>
      <div style={{ position: 'absolute', left: 60, top: 1130 }}>
        <Pill t={ramp(f, w('svg'), 0.3)} size={22}>our test · run in Claude Code</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ VECTOR (wide) */
const HUES = ['#F0313D', '#2BD9C4', '#FFB020', '#8E7CFF', '#F0313D'];
const Vector: React.FC<SceneProps> = ({ f }) => {
  const w = W('vector');
  const sc = ramp(f, w('scale') - 0.1, 0.5, EASE.inOut);
  const size = 220 + 230 * sc;
  const rc = (f / FPS - w('recolor')) / 0.22;
  const c1 = rc < 0 ? HUES[0] : HUES[Math.min(HUES.length - 1, Math.floor(rc))];
  const an = ramp(f, w('animate') - 0.1, 0.2);
  const bars = [0, 1, 2, 3, 4].map((i) => 1 - an * 0.45 * (0.5 + 0.5 * Math.sin((f / FPS) * 9 + i * 1.3)));
  const tags = [{ k: 'SCALE', at: w('scale') }, { k: 'RECOLOR', at: w('recolor') }, { k: 'ANIMATE', at: w('animate') }];
  return (
    <S>
      <Eyebrow f={f} text="REAL VECTOR SHAPES" />
      <div style={{ position: 'absolute', left: 300 - size / 2, top: 545 - size / 2 }}>
        <Logo size={size} c1={c1} bars={bars} />
      </div>
      <div style={{ position: 'absolute', left: 640, top: 360, display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'flex-start' }}>
        {tags.map((t) => (
          <Chip key={t.k} t={Math.max(0.25, ramp(f, t.at - 0.1, 0.25, EASE.back))} size={40} pad="10px 24px"
            bg={f / FPS >= t.at - 0.1 ? C.red : C.dead} style={{ fontWeight: 800 }}>{t.k}</Chip>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 640, top: 700, ...mono(22, C.muted, '0.12em'), opacity: ramp(f, w('scale') + 0.3, 0.3) }}>
        ANY SIZE · ZERO BLUR
      </div>
    </S>
  );
};

/* ═══════════════════════════ WORKS (off) */
const TOOLS = [
  { k: 'Claude', at: (w: ReturnType<typeof W>) => w('claude', 0) },
  { k: 'Claude Code', at: (w: ReturnType<typeof W>) => w('claude', 1) },
  { k: 'Codex', at: (w: ReturnType<typeof W>) => w('codex') },
  { k: 'Cursor', at: (w: ReturnType<typeof W>) => w('cursor') },
];
const Works: React.FC<SceneProps> = ({ f }) => {
  const w = W('works');
  return (
    <S>
      <Eyebrow f={f} text="WORKS IN" />
      {TOOLS.map((t, i) => {
        const at = t.at(w);
        const lit = ramp(f, at - 0.1, 0.25);
        const x = 60 + (i % 2) * 492, y = 270 + Math.floor(i / 2) * 400;
        return (
          <Window key={t.k} f={f} x={x} y={y} w={468} h={370} label={t.k} at={at - 0.15} accent={lit > 0.5 ? C.ink : C.muted}>
            <div style={{ padding: '22px 24px' }}>
              <div style={{ ...big(56), color: lit > 0.5 ? C.ink : C.dim }}>{t.k}</div>
              <div style={{ ...mono(22, C.muted, '0.04em'), marginTop: 16 }}>› prompt + logo.png</div>
              <div style={{ position: 'absolute', right: 26, bottom: 22, opacity: ramp(f, at + 0.15, 0.3) }}>
                <Logo size={130} draw={ramp(f, at + 0.1, 0.7, EASE.inOut)} />
              </div>
            </div>
          </Window>
        );
      })}
      <Slam f={f} at={w('anything') - 0.05} x={330} y={1100} size={64} rot={-6}>ANYTHING</Slam>
    </S>
  );
};

/* ═══════════════════════════ STEPS (wide) */
const Steps: React.FC<SceneProps> = ({ f }) => {
  const w = W('steps');
  const steps = [
    { k: 'LOGO.PNG', sub: 'drop it in', at: w('logo') },
    { k: 'PROMPT', sub: 'paste it', at: w('paste') },
    { k: 'LOGO.SVG', sub: 'get it back', at: w('svg') },
    { k: 'YOUR EDIT', sub: 'animate it', at: w('edit') },
  ];
  const y = 400, h = 150, bw = 214;
  const fl = 1 + breathe(f, 0.8, 0.02);
  return (
    <S>
      <Eyebrow f={f} text="3 STEPS" />
      {steps.map((s, i) => {
        const x = 60 + i * 249;
        const t = ramp(f, s.at - 0.15, 0.3, EASE.back);
        const p = elbow({ x: x + bw, y: y + h / 2 }, { x: x + 249, y: y + h / 2 }, 'hv');
        return (
          <React.Fragment key={s.k}>
            {i < 3 ? <><Wire path={p} t={ramp(f, steps[i + 1].at - 0.3, 0.25)} arrow /><Packets path={p} f={f} t={ramp(f, steps[i + 1].at - 0.1, 0.3)} n={1} /></> : null}
            <Node x={x} y={y} w={bw} h={h} label={s.k} sub={s.sub} strong accent={i === 3 ? C.red : C.hair} size={26} t={t} />
          </React.Fragment>
        );
      })}
      <div style={{
        position: 'absolute', left: 60, top: 620, width: 960, height: 120, borderRadius: 8, border: `1.5px solid ${C.faint}`,
        opacity: ramp(f, w('edit') - 0.3, 0.3), overflow: 'hidden',
      }}>
        {[0, 1].map((r) => <div key={r} style={{ position: 'absolute', left: 0, right: 0, top: 18 + r * 46, height: 36, background: 'rgba(255,255,255,0.04)' }} />)}
        <div style={{
          position: 'absolute', left: 300, top: 18, width: 380 * ramp(f, w('edit') - 0.1, 0.4), height: 36, borderRadius: 4,
          background: C.red, transform: `scaleY(${fl})`, display: 'flex', alignItems: 'center', paddingLeft: 12,
          ...mono(20, '#0A0A0A', '0.1em'), fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden',
        }}>logo.svg</div>
        <div style={{ position: 'absolute', left: 60, top: 64, width: 840, height: 36, borderRadius: 4, background: 'rgba(255,255,255,0.14)' }} />
      </div>
    </S>
  );
};

/* ═══════════════════════════ CTA (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => (
  <S><CommentCta f={f} word="SVG" sendAt={W('cta')('send')} note="THE PROMPT COMES TO YOUR DMS" /></S>
);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, png: Png, prompt: Prompt, vector: Vector, works: Works, steps: Steps, cta: Cta,
};

/** 028 PNG TO SVG: Type 7 dark, NYC street render, our own run of the DM prompt as proof. */
export const PngSvg: React.FC = () => (
  <Reel pub="pngsvg" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);

