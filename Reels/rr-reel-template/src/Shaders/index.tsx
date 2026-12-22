import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD, EASE, FONT, FPS, SAFE } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { elbow } from '../Type7/geometry';
import { Chip, Eyebrow, Node, Packets, Pill, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { BEATS, CAPS, FACE, FACE_NY, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';

/*
 * 012 Shaders: Type 7 Mechanism Motion, dark stage. Real Manvendra talking head
 * at his studio desk with laptop showing Shaders.
 * Live WebGPU recordings and Retina screenshots from shaders.com & GitHub.
 */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const SHADERS_FRAMES = MAIN_FRAMES + END_FRAMES;

const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `shaders/${p}`;
const BAND = { top: 292, bottom: 820 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const big = (size = 112): React.CSSProperties => ({
  fontFamily: FONT.sans,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 0.95,
  letterSpacing: '-0.045em',
  color: C.ink,
});
const rise = (t: number, px = 24): React.CSSProperties => ({
  opacity: Math.min(1, t * 2),
  transform: `translateY(${(1 - t) * px}px)`,
});

const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: CARD.x,
          width: CARD.w,
          top: LOW.top - 110,
          height: CARD.bottom - LOW.top + 110,
          borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`,
          opacity: t,
          background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.85) 40%, rgba(8,8,10,0.95) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: CARD.x + 60,
          width: CARD.w - 120,
          top: LOW.top,
          height: LOW.h,
          ...rise(t, 18),
        }}
      >
        {children}
      </div>
    </>
  );
};

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number; color?: string }> = ({
  f,
  children,
  at = 0,
  color = C.red,
}) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px" bg={color} style={{ fontWeight: 800 }}>
      {children}
    </Chip>
  </div>
);

const Slam: React.FC<{
  f: number;
  at: number;
  x: number;
  y: number;
  size?: number;
  rot?: number;
  color?: string;
  children: React.ReactNode;
}> = ({ f, at, x, y, size = 56, rot = -6, color = C.red, children }) => {
  const t = ramp(f, at, 0.28, EASE.back);
  return t > 0 ? (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 6,
        transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`,
        opacity: Math.min(1, t * 2),
        boxShadow: `0 0 40px ${tint(color, 45)}`,
      }}
    >
      <Chip size={size} pad="10px 28px" bg={color} style={{ fontWeight: 800 }}>
        {children}
      </Chip>
    </div>
  ) : null;
};

const Ring: React.FC<{
  f: number;
  at: number;
  x: number;
  y: number;
  w: number;
  h: number;
  r?: number;
  color?: string;
}> = ({ f, at, x, y, w, h, r = 10, color = C.red }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        border: `4px solid ${color}`,
        borderRadius: r,
        zIndex: 4,
        opacity: t,
        transform: `scale(${1.3 - 0.3 * t})`,
        boxShadow: `0 0 26px ${tint(color, 60)}`,
      }}
    />
  );
};

/* ═══════════════════════════ HOOK 0.00-3.40 (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <Eyebrow f={f} text="WEB DESIGN TRENDS 2026" />
      <Window f={f} x={90} y={BAND.top} w={900} h={480} label="shaders.com · WebGPU interactive canvas" at={0.0}>
        <OffthreadVideo
          src={staticFile(M('cursor_demo.mp4'))}
          muted
          style={{ position: 'absolute', left: 0, top: 0, width: 900 }}
        />
      </Window>
      <Slam f={f} at={0.5} x={110} y={BAND.top + 340} size={36} rot={-4} color={C.teal}>
        GLOWING GRADIENTS
      </Slam>
      <Slam f={f} at={1.4} x={520} y={BAND.top + 380} size={36} rot={5} color={C.red}>
        LIQUID GLASS
      </Slam>
    </S>
  );
};

/* ═══════════════════════════ DROP 3.40-6.20 (off) */
const Drop: React.FC<SceneProps> = ({ f }) => {
  const tTitle = ramp(f, 0.1, 0.35, EASE.back);
  const tTerm = ramp(f, 0.45, 0.35);
  const tPills = ramp(f, 1.2, 0.35);

  return (
    <S>
      <Eyebrow f={f} text="github.com/shader-effects-inc/shaders" />
      <div style={{ position: 'absolute', left: 80, top: 250, ...rise(tTitle, 20) }}>
        <div style={{ ...big(76) }}>DROP INTO YOUR OWN SITE.</div>
        <div style={{ ...big(76), color: C.teal, marginTop: 4 }}>100% FOR FREE.</div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 80,
          top: 500,
          width: 920,
          height: 350,
          borderRadius: 18,
          background: 'rgba(12,12,16,0.92)',
          border: `1.5px solid ${C.hair}`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          overflow: 'hidden',
          opacity: tTerm,
          ...rise(tTerm, 15),
        }}
      >
        <div
          style={{
            height: 48,
            background: 'rgba(255,255,255,0.05)',
            borderBottom: `1px solid ${C.faint}`,
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            gap: 10,
          }}
        >
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#FF5F56' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#FFBD2E' }} />
          <div style={{ width: 14, height: 14, borderRadius: '50%', background: '#27C93F' }} />
          <span style={{ marginLeft: 16, ...mono(22, C.muted), letterSpacing: '0.04em' }}>
            terminal · npx shaders
          </span>
        </div>
        <div style={{ padding: '28px 32px' }}>
          <div style={{ ...mono(36, C.ink), fontWeight: 700 }}>
            <span style={{ color: C.teal }}>$</span> npm install <span style={{ color: C.red }}>shaders</span>
          </div>
          <div style={{ ...mono(26, C.muted), marginTop: 20 }}>
            ✔ installed 200+ WebGPU shader components
          </div>
          <div style={{ ...mono(26, C.muted), marginTop: 10 }}>
            ✔ react, vue, svelte, solid, js bindings ready
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: 80, top: 900, display: 'flex', gap: 14, opacity: tPills }}>
        <Pill t={tPills} size={28} color={C.ink}>
          ZERO BUNDLE BLOAT
        </Pill>
        <Pill t={tPills} size={28} color={C.teal}>
          GPU ACCELERATED
        </Pill>
        <Pill t={tPills} size={28}>
          MIT LICENSED
        </Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ REPO 6.20-9.80 (wide) */
const Repo: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <Eyebrow f={f} text="THE REPO · JUST OPEN SOURCED" />
      <Window f={f} x={80} y={BAND.top} w={920} h={490} label="shaders.com · Open source shader library" at={-0.1}>
        <Img src={staticFile(M('hero.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 920 }} />
      </Window>
      <Ring f={f} at={0.5} x={80 + 510} y={BAND.top + 348} w={190} h={46} r={10} color={C.amber} />
      <Slam f={f} at={0.8} x={460} y={BAND.top + 390} size={38} rot={-4} color={C.amber}>
        3.8K STARS
      </Slam>
      <Slam f={f} at={1.9} x={90} y={BAND.top + 400} size={34} rot={-5} color={C.teal}>
        COOLEST DESIGN REPO
      </Slam>
    </S>
  );
};

/* ═══════════════════════════ FX200 9.80-13.20 (off) */
const Fx200: React.FC<SceneProps> = ({ f }) => {
  const tStat = ramp(f, 0.1, 0.35, EASE.back);
  const tWindow = ramp(f, 0.6, 0.35);

  return (
    <S>
      <Eyebrow f={f} text="WEBGPU COMPONENT ARCHITECTURE" />
      <div style={{ position: 'absolute', left: 80, top: 260, ...rise(tStat, 20) }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
          <span style={{ ...big(140), color: C.red, textShadow: `0 0 50px ${tint(C.red, 40)}` }}>200+</span>
          <span style={{ ...big(70), color: C.ink }}>WEBGPU FX</span>
        </div>
        <div style={{ ...mono(28, C.muted), marginTop: 8 }}>BUILT DIRECTLY AS REACT & WEB COMPONENTS</div>
      </div>

      <Window f={f} x={80} y={490} w={920} h={480} label="trusted by design engineering teams" at={0.6}>
        <Img src={staticFile(M('showcase.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 920 }} />
      </Window>

      <div style={{ position: 'absolute', left: 90, top: 1010, zIndex: 5, opacity: tWindow }}>
        <Chip t={ramp(f, 1.4, 0.3, EASE.back)} size={32} pad="10px 24px" bg={C.teal} style={{ fontWeight: 800 }}>
          VERCEL · SHOPIFY · ADOBE · FRAMER
        </Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CATALOG 13.20-16.70 (square) */
const EFFECTS = [
  { name: 'GRADIENTS', at: 0.1, c: '#FF4FBA' },
  { name: 'NOISE', at: 0.35, c: '#8D30FF' },
  { name: 'GLASS', at: 0.6, c: '#0368FF' },
  { name: 'METAL', at: 0.85, c: '#FFBD2E' },
  { name: 'LIGHT', at: 1.1, c: '#2BD9C4' },
  { name: 'DISTORTIONS', at: 1.35, c: '#F0313D' },
  { name: 'CURSOR TRAILS', at: 1.6, c: '#10B981' },
];

const Catalog: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: 216,
          width: 960,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        {EFFECTS.map((e) => {
          const t = ramp(f, e.at, 0.28, EASE.back);
          return (
            <div
              key={e.name}
              style={{
                opacity: t,
                transform: `scale(${0.8 + 0.2 * t})`,
                boxShadow: t > 0.5 ? `0 0 24px ${tint(e.c, 30)}` : 'none',
              }}
            >
              <Chip size={24} pad="7px 18px" bg={e.c} style={{ fontWeight: 800 }}>
                {e.name}
              </Chip>
            </div>
          );
        })}
      </div>

      <Lower f={f} at={0.5}>
        <div style={{ ...big(80), ...rise(ramp(f, 0.6, 0.3, EASE.back)) }}>
          STACK LIKE <span style={{ color: C.red }}>LAYERS</span>
        </div>
        <div style={{ marginTop: 18, display: 'flex', gap: 14 }}>
          <Pill t={ramp(f, 0.8, 0.3)} size={26} color={C.ink}>
            HARDWARE BLENDED
          </Pill>
          <Pill t={ramp(f, 1.0, 0.3)} size={26} color={C.teal}>
            60 FPS SMOOTH
          </Pill>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ LAYERS 16.70-20.00 (off) */
const Layers: React.FC<SceneProps> = ({ f }) => {
  const stack = [
    { n: '<LinearGradient />', sub: 'color & flow', at: 0.1 },
    { n: '<WaveDistortion />', sub: 'fluid ripple', at: 0.4 },
    { n: '<CursorTrail />', sub: 'pointer reactive', at: 0.7 },
  ];
  const gpu = { x: 620, y: 440, w: 380, h: 220 };

  return (
    <S>
      <Eyebrow f={f} text="GPU ACCELERATION PIPELINE" />
      <div style={{ position: 'absolute', left: 60, top: 270 }}>
        <div style={{ ...big(72) }}>NEST THEM. BLEND THEM.</div>
        <div style={{ ...mono(26, C.muted), marginTop: 8 }}>EVALUATED TOP-TO-BOTTOM ON HARDWARE</div>
      </div>

      {stack.map((item, i) => {
        const b = { x: 60, y: 390 + i * 140, w: 420, h: 110 };
        const t = ramp(f, item.at, 0.3, EASE.back);
        const p = elbow({ x: b.x + b.w, y: b.y + b.h / 2 }, { x: gpu.x, y: gpu.y + 40 + i * 70 }, 'hv');
        return (
          <React.Fragment key={item.n}>
            <Wire path={p} t={t} color={C.teal} arrow />
            <Packets path={p} f={f} t={t} n={2} speed={1.2} />
            <Node
              x={b.x}
              y={b.y}
              w={b.w}
              h={b.h}
              label={item.n}
              sub={item.sub}
              t={t}
              strong
              accent={C.hair}
              size={28}
            />
          </React.Fragment>
        );
      })}

      <div
        style={{
          position: 'absolute',
          left: gpu.x,
          top: gpu.y,
          width: gpu.w,
          height: gpu.h,
          borderRadius: 20,
          background: 'rgba(10,10,14,0.95)',
          border: `2px solid ${C.teal}`,
          boxShadow: `0 0 45px ${tint(C.teal, 35)}`,
          padding: '24px 28px',
          boxSizing: 'border-box',
          opacity: ramp(f, 0.3, 0.35, EASE.back),
        }}
      >
        <div style={{ ...mono(24, C.teal), fontWeight: 800 }}>HARDWARE ENGINE</div>
        <div style={{ ...big(44), marginTop: 12, color: C.ink }}>WebGPU Core</div>
        <div style={{ ...mono(22, C.muted), marginTop: 14 }}>Zero CPU overhead</div>
      </div>

      <div style={{ position: 'absolute', left: 60, top: 880 }}>
        <Chip t={ramp(f, 1.4, 0.3, EASE.back)} size={26} pad="10px 24px" bg={C.red} style={{ fontWeight: 800 }}>
          YOUR GRAPHICS CARD DOES ALL THE HEAVY LIFTING
        </Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ FRAMEWORKS 20.00-24.50 (wide) */
const FW = [
  { name: 'React', c: '#61DAFB' },
  { name: 'Vue', c: '#42B883' },
  { name: 'Svelte', c: '#FF3E00' },
  { name: 'Solid', c: '#2C4F7C' },
  { name: 'Vanilla JS', c: '#F7DF1E' },
];

const Frameworks: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <Eyebrow f={f} text="UNIVERSAL FRAMEWORK SUPPORT" />
      <div
        style={{
          position: 'absolute',
          left: 60,
          top: BAND.top,
          width: 960,
          height: 180,
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        {FW.map((fw, i) => {
          const t = ramp(f, 0.2 + i * 0.16, 0.3, EASE.back);
          return (
            <div
              key={fw.name}
              style={{
                width: 176,
                height: 140,
                borderRadius: 18,
                background: 'rgba(12,12,16,0.92)',
                border: `1.5px solid ${t > 0.5 ? fw.c : C.hair}`,
                boxShadow: t > 0.5 ? `0 0 28px ${tint(fw.c, 30)}` : 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: t,
                transform: `scale(${0.85 + 0.15 * t})`,
              }}
            >
              <div style={{ width: 16, height: 16, borderRadius: '50%', background: fw.c, marginBottom: 12 }} />
              <div style={{ fontFamily: FONT.sans, fontSize: 32, fontWeight: 800, color: C.ink }}>
                {fw.name}
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ position: 'absolute', left: 60, top: BAND.top + 210 }}>
        <div style={{ ...big(64), ...rise(ramp(f, 1.2, 0.3, EASE.back)) }}>
          THE <span style={{ color: C.teal }}>SAME PROPS</span> EVERYWHERE
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 14 }}>
          <Pill t={ramp(f, 1.4, 0.3)} size={26} color={C.ink}>
            TYPE-SAFE PROPS
          </Pill>
          <Pill t={ramp(f, 1.6, 0.3)} size={26} color={C.teal}>
            SSR COMPATIBLE
          </Pill>
        </div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ EDITOR 24.50-29.00 (off) */
const Editor: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <Eyebrow f={f} text="VISUAL CANVAS · shaders.com" />
      <Window f={f} x={60} y={262} w={960} h={520} label="design visually on shaders.com canvas" at={-0.1}>
        <Img src={staticFile(M('editor.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
      </Window>
      <Ring f={f} at={0.6} x={60 + 760} y={262 + 40} w={180} h={54} r={10} color={C.teal} />
      <Slam f={f} at={1.2} x={80} y={790} size={36} rot={-4} color={C.teal}>
        EXPORT THE EXACT CODE
      </Slam>
      <div style={{ position: 'absolute', left: 80, top: 900 }}>
        <div style={{ ...big(76), ...rise(ramp(f, 1.8, 0.35, EASE.back)) }}>DESIGN VISUALLY.</div>
        <div style={{ ...big(76), color: C.red, ...rise(ramp(f, 2.2, 0.35, EASE.back)) }}>EXPORT TO CODE.</div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ LICENSE 29.00-35.80 (wide) */
const CASES = [
  { title: 'CLIENT SITES', sub: 'production ready', at: 0.8 },
  { title: 'TEMPLATES', sub: 'commercial sale', at: 1.4 },
  { title: 'YOUR PRODUCT', sub: 'saas & apps', at: 2.0 },
];

const License: React.FC<SceneProps> = ({ f }) => {
  return (
    <S>
      <Eyebrow f={f} text="COMMERCIAL FREEDOM · MIT" />
      <div style={{ position: 'absolute', left: 60, top: BAND.top }}>
        <div style={{ ...big(92), ...rise(ramp(f, 0.1, 0.3, EASE.back)) }}>
          FOR <span style={{ color: C.teal }}>FREE.</span>
        </div>
        <div style={{ ...mono(28, C.muted), marginTop: 12 }}>
          PERMISSIVE MIT LICENSE · ZERO RESTRICTIONS
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 60,
          top: BAND.top + 180,
          width: 960,
          display: 'flex',
          gap: 20,
        }}
      >
        {CASES.map((c) => {
          const t = ramp(f, c.at, 0.3, EASE.back);
          return (
            <div
              key={c.title}
              style={{
                flex: 1,
                height: 160,
                borderRadius: 18,
                background: 'rgba(12,12,16,0.92)',
                border: `1.5px solid ${t > 0.5 ? C.teal : C.hair}`,
                boxShadow: t > 0.5 ? `0 0 28px ${tint(C.teal, 25)}` : 'none',
                padding: '24px 20px',
                boxSizing: 'border-box',
                opacity: t,
                transform: `scale(${0.9 + 0.1 * t})`,
              }}
            >
              <div style={{ ...mono(22, C.teal), fontWeight: 800 }}>USE CASE</div>
              <div style={{ fontFamily: FONT.sans, fontSize: 32, fontWeight: 800, color: C.ink, marginTop: 8 }}>
                {c.title}
              </div>
              <div style={{ ...mono(20, C.muted), marginTop: 8 }}>{c.sub}</div>
            </div>
          );
        })}
      </div>
    </S>
  );
};

/* ═══════════════════════════ CTA 35.80-40.00 (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.4, 0.25, EASE.back);
  const typing = f / FPS >= 0.2;

  return (
    <S>
      <Lower f={f}>
        <div
          style={{
            marginTop: 46,
            height: 112,
            boxSizing: 'border-box',
            border: `2px solid ${sent > 0.5 ? C.red : C.hair}`,
            borderRadius: 56,
            background: 'rgba(8,8,10,0.92)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px 0 36px',
            boxShadow: sent > 0.5 ? `0 0 40px ${tint(C.red, 50)}` : 'none',
          }}
        >
          <span
            style={{
              flex: 1,
              fontFamily: FONT.sans,
              fontSize: 48,
              fontWeight: 700,
              color: typing ? C.ink : C.dim,
              letterSpacing: typing ? '0.04em' : 0,
            }}
          >
            {typing ? <Typed text="SHADERS" t={ramp(f, 0.2, 0.35)} /> : 'Add a comment...'}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>
            SEND
          </Chip>
        </div>
        <div
          style={{
            ...mono(24, C.muted, '0.16em'),
            marginTop: 18,
            textAlign: 'center',
            opacity: ramp(f, 1.6, 0.3),
          }}
        >
          THE REPO LINK COMES TO YOUR DMS
        </div>
      </Lower>
    </S>
  );
};

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook,
  drop: Drop,
  repo: Repo,
  fx200: Fx200,
  catalog: Catalog,
  layers: Layers,
  frameworks: Frameworks,
  editor: Editor,
  license: License,
  cta: Cta,
};

/** Type 5/7 locked caption, white on the dark stage. */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div
      style={{
        position: 'absolute',
        left: 40,
        right: 40,
        top: 1432,
        textAlign: 'center',
        opacity: t,
        transform: `translateY(${(1 - t) * 7}px)`,
      }}
    >
      <span
        style={{
          fontFamily: BRAND.fonts.sans,
          fontWeight: 700,
          fontSize: 54,
          color: C.ink,
          letterSpacing: '-0.02em',
          textShadow: '0 3px 16px rgba(0,0,0,0.85)',
        }}
      >
        {cap.text}
      </span>
    </div>
  );
};

const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.x + 20,
        width: CARD.w - 40,
        top: CARD.bottom + 10,
        height: 3,
        background: 'rgba(255,255,255,0.12)',
        borderRadius: 2,
      }}
    >
      <div style={{ width: `${Math.min(100, k * 100)}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

export interface ShadersProps {
  variant?: 'studio' | 'ny';
}

/** 012 SHADERS: Type 7 Mechanism Motion, dark stage. Supports studio (V1) and ny (V2) variants. */
export const Shaders: React.FC<ShadersProps> = ({ variant = 'studio' }) => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  const isNy = variant === 'ny';
  const speakerSrc = isNy ? M('speaker_ny.mp4') : M('speaker.mp4');
  const mixSrc = isNy ? M('mix_ny.wav') : M('mix.wav');
  const faceData = isNy ? FACE_NY : FACE;

  return (
    <Stage>
      <Audio src={staticFile(mixSrc)} />
      {main ? (
        <>
          <Speaker beats={BEATS} src={speakerSrc} face={faceData} />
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

export const ShadersV2: React.FC = () => <Shaders variant="ny" />;
