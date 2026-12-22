// 084 AI Brain Box cards, FULL FRAME (faceless VO, 1 Dec 2026). The 16:9 person band is gone: each card owns a
// 912 x 900 zone (x 84..996, y 262..1162) on the 082 white grid canvas, and the big word captions sit below it
// (MotionBuilder layout "fullCards"). Palette as Harness082: ink #0D0D0D, accent #CF2029, Plus Jakarta Sans for
// every glyph. Proof crops come from Main Files- RR/AI Brain Box (084)/proofs (SOURCES.md has the lines).
// The mini PC is our own SVG, no brand. Agents are named in type only, never with logos.
//
// Safe zone in card space: full width (912) down to local y 598 (abs 860); below it nothing goes right of local
// x 803 (abs 887). Each card takes `t` (seconds since it came on) and `k`, its inner beats keyed to the words by
// tools/motion_builder/build.py (motion.json beats[].k). The defaults are the 3 s preview board's pacing.
import React from 'react';
import { Img, random, staticFile } from 'remotion';
import { FONT, K, ramp, eOut, pop } from '../Harness082/cards';

export const ZONE = { x: 84, y: 262, w: 912, h: 900 };
export const RAIL = { y: 598, x: 803 };

const A = (p: string) => staticFile(`brainbox084/${p}`);
const shadow = `0 0 0 1.5px ${K.line}, 0 18px 40px rgba(0,0,0,0.09)`;
const GREEN = '#1FA65A';
type CardProps<T> = { t: number; k?: Partial<T> };
type Rect = [number, number, number, number];

const In: React.FC<{ t: number; at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 26, style, children }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.34);
  if (p <= 0) return null;
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `${style?.transform ?? ''} translateY(${(1 - Math.min(1, p)) * y}px) scale(${0.96 + 0.04 * p})` }}>{children}</div>;
};
const Zone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, fontFamily: FONT, color: K.ink }}>{children}</div>
);
const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 22, boxShadow: shadow, fontFamily: FONT, color: K.ink, ...style }}>{children}</div>
);
const Mark: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const p = eOut(ramp(t, at, 0.35));
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px', margin: '0 -4px' }}>
      <span style={{ position: 'absolute', left: 0, top: '8%', bottom: '4%', width: `${p * 100}%`, background: K.red, borderRadius: 8 }} />
      <span style={{ position: 'relative', color: p > 0.5 ? '#fff' : 'inherit' }}>{children}</span>
    </span>
  );
};
const Bar: React.FC<{ label: string; dark?: boolean }> = ({ label, dark }) => (
  <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: dark ? '#1C1C1C' : '#F1F0EC', borderBottom: `1px solid ${dark ? '#2A2A2A' : K.line}` }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
    <div style={{ marginLeft: 10, flex: 1, height: 24, borderRadius: 12, background: dark ? '#262626' : '#fff', fontSize: 15, color: dark ? '#8A8A8A' : K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12 }}>{label}</div>
  </div>
);
const Pill: React.FC<{ t: number; at: number; red?: boolean; size?: number; bg?: string; children: React.ReactNode }> = ({ t, at, red, size = 36, bg, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: RAIL.x, background: bg ?? (red ? K.red : K.ink), color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, padding: '14px 24px', borderRadius: 16, boxShadow: red ? '0 12px 26px rgba(207,32,41,0.28)' : '0 12px 26px rgba(0,0,0,0.16)' }}>{children}</div>
  </In>
);
const Lower: React.FC<{ top?: number; center?: boolean; children: React.ReactNode }> = ({ top = RAIL.y + 50, center, children }) => (
  <div style={{ position: 'absolute', left: 0, top, width: RAIL.x, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start' }}>{children}</div>
);
const Title: React.FC<{ size?: number; w?: number; children: React.ReactNode }> = ({ size = 64, w, children }) => (
  <div style={{ width: w, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.03em', textAlign: 'center' }}>{children}</div>
);

/** A crop of a real capture (2x PNG, `crop` and `rects` in CSS px of a 1280 wide page). */
const Proof: React.FC<{ t: number; at: number; src: string; crop: Rect; w: number; rects?: Rect[]; hi?: number; url: string; dark?: boolean }> = ({ t, at, src, crop, w, rects = [], hi = 0.6, url, dark }) => {
  const k = w / crop[2];
  return (
    <In t={t} at={at}>
      <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: dark ? '#111' : '#fff' }}>
        <Bar label={url} dark={dark} />
        <div style={{ position: 'relative', width: w, height: crop[3] * k, overflow: 'hidden' }}>
          <Img src={A(src)} style={{ position: 'absolute', left: -crop[0] * k, top: -crop[1] * k, width: 1280 * k }} />
          {rects.map((r, n) => {
            const p = eOut(ramp(t, hi + n * 0.22, 0.35));
            return <div key={n} style={{ position: 'absolute', left: (r[0] - crop[0] - 3) * k, top: (r[1] - crop[1] - 2) * k, height: (r[3] + 4) * k, width: (r[2] + 6) * k * p, borderRadius: 3 * k, background: dark ? 'rgba(255,213,74,0.38)' : K.hi, mixBlendMode: dark ? 'screen' : 'multiply' }} />;
          })}
        </div>
      </div>
    </In>
  );
};

/* ── The box: our own isometric mini PC. No logo, a power LED, vents and ports. ─────────────────────────── */
export const MiniPC: React.FC<{ w?: number; led?: number }> = ({ w = 520, led = 1 }) => {
  // iso box: width a (x), depth b, height h
  const a = 300, b = 300, h = 110;
  const c = Math.cos(Math.PI / 6), s = 0.5;
  const P = (x: number, y: number, z: number) => [200 + (x - y) * c, 40 + (x + y) * s - z + h] as const;
  const pts = (arr: (readonly [number, number])[]) => arr.map((p) => p.join(',')).join(' ');
  const top = pts([P(0, 0, h), P(a, 0, h), P(a, b, h), P(0, b, h)]);
  const front = pts([P(0, b, h), P(a, b, h), P(a, b, 0), P(0, b, 0)]);
  const side = pts([P(a, 0, h), P(a, b, h), P(a, b, 0), P(a, 0, 0)]);
  const vw = 520, vh = 470;
  return (
    <svg width={w} height={(w * vh) / vw} viewBox={`-60 0 ${vw} ${vh}`}>
      <defs>
        <linearGradient id="bbTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3A3A3C" /><stop offset="1" stopColor="#232325" /></linearGradient>
        <linearGradient id="bbFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2A2C" /><stop offset="1" stopColor="#141415" /></linearGradient>
        <linearGradient id="bbSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C1C1E" /><stop offset="1" stopColor="#0B0B0C" /></linearGradient>
        <radialGradient id="bbGlow"><stop offset="0" stopColor={K.red} stopOpacity="0.55" /><stop offset="1" stopColor={K.red} stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx={200} cy={P(a / 2, b / 2, 0)[1] + 18} rx={250} ry={60} fill="rgba(0,0,0,0.16)" />
      <polygon points={top} fill="url(#bbTop)" />
      <polygon points={front} fill="url(#bbFront)" />
      <polygon points={side} fill="url(#bbSide)" />
      {/* rounded-edge highlights */}
      <polyline points={pts([P(0, b, h), P(a, b, h), P(a, 0, h)])} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={2} />
      {/* top vent grille */}
      {Array.from({ length: 9 }, (_, i) => {
        const y = 60 + i * 22;
        return <line key={i} x1={P(60, y, h)[0]} y1={P(60, y, h)[1]} x2={P(240, y, h)[0]} y2={P(240, y, h)[1]} stroke="rgba(0,0,0,0.45)" strokeWidth={5} strokeLinecap="round" />;
      })}
      {/* front: power LED + two ports */}
      <circle cx={P(40, b, h * 0.5)[0]} cy={P(40, b, h * 0.5)[1]} r={26 * led} fill="url(#bbGlow)" />
      <circle cx={P(40, b, h * 0.5)[0]} cy={P(40, b, h * 0.5)[1]} r={6} fill={led > 0.3 ? '#FF4A55' : '#5a1a1e'} />
      {[150, 200].map((x) => {
        const p0 = P(x, b, h * 0.62), p1 = P(x + 34, b, h * 0.62), p2 = P(x + 34, b, h * 0.38), p3 = P(x, b, h * 0.38);
        return <polygon key={x} points={pts([p0, p1, p2, p3])} fill="#060606" stroke="#3A3A3C" strokeWidth={1.5} />;
      })}
      {/* side vents */}
      {Array.from({ length: 6 }, (_, i) => {
        const y = 70 + i * 32;
        return <line key={i} x1={P(a, y, h * 0.7)[0]} y1={P(a, y, h * 0.7)[1]} x2={P(a, y, h * 0.3)[0]} y2={P(a, y, h * 0.3)[1]} stroke="rgba(255,255,255,0.08)" strokeWidth={6} strokeLinecap="round" />;
      })}
    </svg>
  );
};

/* ── 0 · Part 1: headline on frame 0 + the box ──────────────────────────────────────────────────────────── */
export const BoxHookCard: React.FC<CardProps<{ mark: number; led: number; pill: number }>> = ({ t, k = {} }) => {
  const { mark = 0.5, led = 1.0, pill = 1.6 } = k;
  const l = eOut(ramp(t, led, 0.4)) * (0.85 + 0.15 * Math.sin(t * 5));
  const float = Math.sin(t * 1.6) * 8;
  return (
    <Zone>
      <Title size={76}>Your AI agents forget you.<br />Mine share <Mark t={t} at={mark}>one brain</Mark>.</Title>
      <div style={{ position: 'absolute', left: (ZONE.w - 620) / 2, top: 196, transform: `translateY(${float}px)` }}><MiniPC w={620} led={l} /></div>
      <Lower top={RAIL.y + 176} center>
        <Pill t={t} at={pill} red>My AI brain</Pill>
        <Pill t={t} at={pill + 0.2}>always on</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: "It's called Rohit". Manvendra's own name for his memory map (Manvendra, 1 Dec 2026: no third-party branding) */
export const RohitCard: React.FC<CardProps<{ hi: number; pill: number }>> = ({ t, k = {} }) => {
  const { hi = 0.9, pill = 1.8 } = k;
  const g = eOut(ramp(t, 0.1, 1.2));
  const ring = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 18) * Math.PI * 2 + t * 0.15;
    const r = 250 + 40 * random(`rr${i}`);
    return { x: 456 + Math.cos(a) * r * g, y: 330 + Math.sin(a) * r * 0.62 * g, o: 0.35 + 0.4 * Math.abs(Math.sin(t * 2 + i)) };
  });
  return (
    <Zone>
      <Title size={64}>This is my <span style={{ color: K.red }}>memory map</span></Title>
      <svg width={ZONE.w} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
        {ring.map((d, i) => <g key={i}><line x1={456} y1={330} x2={d.x} y2={d.y} stroke={K.ink} strokeOpacity={0.12} strokeWidth={2} /><circle cx={d.x} cy={d.y} r={9} fill={i % 5 === 0 ? K.red : K.ink} fillOpacity={d.o} /></g>)}
      </svg>
      <In t={t} at={hi} style={{ position: 'absolute', left: 156, top: 196, width: 600 }}>
        <div style={{ background: K.ink, color: '#fff', borderRadius: 34, padding: '30px 40px 38px', textAlign: 'center', boxShadow: '0 24px 54px rgba(0,0,0,0.25)' }}>
          <div style={{ fontWeight: 700, fontSize: 28, letterSpacing: '0.1em', opacity: 0.7 }}>IT'S CALLED</div>
          <div style={{ fontWeight: 800, fontSize: 150, letterSpacing: '-0.04em', lineHeight: 1.05, color: K.red }}>Rohit</div>
        </div>
      </In>
      <Lower top={RAIL.y + 150} center><Pill t={t} at={pill} red size={40}>Rohit · my memory map</Pill></Lower>
    </Zone>
  );
};

/* ── 2 · Part 2: the Rohit memory map. Neuron dots, four labelled hubs ──────────────────────────────── */
const HUBS = [
  { x: 190, y: 140, label: 'People' }, { x: 722, y: 130, label: 'Places' },
  { x: 220, y: 440, label: 'Goals' }, { x: 680, y: 430, label: 'Project status' },
];
const DOTS = Array.from({ length: 54 }, (_, i) => {
  const hub = HUBS[i % 4];
  const r = 50 + random(`r${i}`) * 130, th = random(`a${i}`) * Math.PI * 2;
  return { x: hub.x + Math.cos(th) * r, y: hub.y + Math.sin(th) * r * 0.62, h: i % 4 };
});
export const MemoryMapCard: React.FC<CardProps<{ grow: number; labels: number; pill: number }>> = ({ t, k = {} }) => {
  const { grow = 0.1, labels = 0.9, pill = 2.0 } = k;
  const g = eOut(ramp(t, grow, 1.0));
  const C = { x: 456, y: 290 };
  const pulse = 1 + 0.06 * Math.sin(t * 4);
  return (
    <Zone>
      <Box style={{ position: 'absolute', left: 0, top: 0, width: ZONE.w, height: 594, overflow: 'hidden' }}>
        <svg width={ZONE.w} height={594} style={{ position: 'absolute', inset: 0 }}>
          {HUBS.map((h, i) => <line key={`c${i}`} x1={C.x} y1={C.y} x2={C.x + (h.x - C.x) * g} y2={C.y + (h.y - C.y) * g} stroke={K.ink} strokeOpacity={0.35} strokeWidth={3} />)}
          {DOTS.map((d, i) => {
            const h = HUBS[d.h];
            const p = eOut(ramp(t, grow + 0.3 + (i % 12) * 0.05, 0.4));
            const tw = 0.45 + 0.35 * Math.abs(Math.sin(t * 2.2 + i));
            return <g key={i} opacity={p}>
              <line x1={h.x} y1={h.y} x2={d.x} y2={d.y} stroke={K.ink} strokeOpacity={0.14} strokeWidth={2} />
              <circle cx={d.x} cy={d.y} r={8} fill={K.ink} fillOpacity={tw} />
            </g>;
          })}
          {HUBS.map((h, i) => <circle key={`h${i}`} cx={h.x} cy={h.y} r={24 * g * (t > labels + i * 0.18 ? pulse : 1)} fill={K.red} />)}
          <circle cx={C.x} cy={C.y} r={54} fill={K.ink} />
        </svg>
        <div style={{ position: 'absolute', left: C.x - 54, top: C.y - 54, width: 108, height: 108, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: 21 }}>memory</div>
        {HUBS.map((h, i) => (
          <In key={i} t={t} at={labels + i * 0.32} y={10} style={{ position: 'absolute', left: h.x - 170, top: h.y + 30, width: 340, textAlign: 'center' }}>
            <span style={{ background: '#fff', border: `3px solid ${K.ink}`, borderRadius: 14, padding: '6px 18px', fontWeight: 800, fontSize: 36 }}>{h.label}</span>
          </In>
        ))}
      </Box>
      <In t={t} at={0.2} style={{ position: 'absolute', left: 0, top: 636, width: RAIL.x, textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 48, letterSpacing: '-0.02em', lineHeight: 1.12 }}>Tiny neurons, each holding<br /><span style={{ color: K.red }}>what matters</span></div>
      </In>
      <Lower top={RAIL.y + 200} center><Pill t={t} at={pill} red>Rohit</Pill><Pill t={t} at={pill + 0.2}>my memory map</Pill></Lower>
    </Zone>
  );
};

/* ── 3 · Part 3: the vault, an Obsidian-style folder tree with generic notes ─────────────────────────────── */
const TREE: { d: number; name: string; folder?: boolean }[] = [
  { d: 0, name: 'Vault', folder: true },
  { d: 1, name: 'Projects', folder: true }, { d: 2, name: 'Project breakdown.md' },
  { d: 1, name: 'Workflow', folder: true }, { d: 2, name: 'How I edit.md' },
  { d: 1, name: 'Life', folder: true }, { d: 2, name: 'What I ate last night.md' },
];
const Folder: React.FC<{ c?: string; s?: number }> = ({ c = K.ink, s = 36 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinejoin="round"><path d="M3 6.5a1.5 1.5 0 0 1 1.5-1.5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18z" /></svg>;
const Note: React.FC<{ c?: string; s?: number }> = ({ c = K.ink, s = 34 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinejoin="round"><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></svg>;
export const VaultCard: React.FC<CardProps<{ rows: number; count: number; ate: number }>> = ({ t, k = {} }) => {
  const { rows = 0.1, count = 1.6, ate = 2.4 } = k;
  const n = Math.round(300 * eOut(ramp(t, count, 1.0)));
  return (
    <Zone>
      <Box style={{ position: 'absolute', left: 0, top: 0, width: ZONE.w, height: 594, overflow: 'hidden', background: '#FCFBF8' }}>
        <Bar label="my vault" />
        <div style={{ padding: '24px 44px' }}>
          {TREE.map((r, i) => (
            <In key={i} t={t} at={i === TREE.length - 1 ? Math.max(ate, rows + i * 0.16) : rows + i * 0.16} y={10}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginLeft: r.d * 60, height: 74, fontSize: r.folder ? 42 : 38, fontWeight: r.folder ? 800 : 700 }}>
                {r.folder ? <Folder /> : <Note c={K.red} />}{r.name}
              </div>
            </In>
          ))}
        </div>
      </Box>
      <Lower top={RAIL.y + 70} center>
        <In t={t} at={count} y={14}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 18, background: K.red, color: '#fff', padding: '16px 34px', borderRadius: 20, fontWeight: 800, boxShadow: '0 18px 36px rgba(207,32,41,0.3)' }}>
            <span style={{ fontSize: 96, letterSpacing: '-0.03em', lineHeight: 1 }}>{n}+</span><span style={{ fontSize: 38 }}>detailed manuals</span>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/* ── 4 · Part 4: Obsidian Sync to every device ──────────────────────────────────────────────────────────── */
const Dev: React.FC<{ kind: 'laptop' | 'phone' | 'desktop'; s?: number }> = ({ kind, s = 150 }) => (
  <svg width={s} height={s * 0.87} viewBox="0 0 48 42" fill="none" stroke={K.ink} strokeWidth={2.4} strokeLinejoin="round" strokeLinecap="round">
    {kind === 'laptop' && <><rect x="8" y="8" width="32" height="21" rx="2" /><path d="M3 34h42l-3 4H6z" /></>}
    {kind === 'phone' && <><rect x="15" y="4" width="18" height="34" rx="3.5" /><path d="M22 33h4" /></>}
    {kind === 'desktop' && <><rect x="5" y="5" width="38" height="25" rx="2" /><path d="M20 30l-2 7h12l-2-7M15 37h18" /></>}
  </svg>
);
export const SyncCard: React.FC<CardProps<{ devs: number; sync: number; pill: number }>> = ({ t, k = {} }) => {
  const { devs = 0.2, sync = 0.9, pill = 1.9 } = k;
  const s = ramp(t, sync, 0.8);
  const XS = [140, 456, 772];
  return (
    <Zone>
      <Title size={66}>One vault, <span style={{ color: K.red }}>every device</span></Title>
      <Box style={{ position: 'absolute', left: 296, top: 112, width: 320, height: 108, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontWeight: 800, fontSize: 42, background: K.ink, color: '#fff' }}>
        <Folder c="#fff" s={40} />Vault
      </Box>
      <svg width={ZONE.w} height={190} style={{ position: 'absolute', left: 0, top: 220 }}>
        {XS.map((x, i) => (
          <g key={i}>
            <path d={`M456 0 C456 90 ${x} 80 ${x} 190`} stroke={K.ink} strokeOpacity={0.25} strokeWidth={4} fill="none" strokeDasharray="10 10" />
            {s > 0 && [0, 0.5].map((o) => { const p = (t * 0.9 + i * 0.3 + o) % 1; const bx = (1 - p) ** 3 * 456 + 3 * (1 - p) ** 2 * p * 456 + 3 * (1 - p) * p * p * x + p ** 3 * x; const by = 3 * (1 - p) ** 2 * p * 90 + 3 * (1 - p) * p * p * 80 + p ** 3 * 190; return <circle key={o} cx={bx} cy={by} r={11} fill={K.red} />; })}
          </g>
        ))}
      </svg>
      {(['laptop', 'phone', 'desktop'] as const).map((d, i) => (
        <In key={d} t={t} at={devs + i * 0.15} style={{ position: 'absolute', left: XS[i] - 100, top: 404, width: 200, textAlign: 'center' }}>
          <Box style={{ padding: '10px 10px 8px' }}><Dev kind={d} s={140} /><div style={{ fontWeight: 700, fontSize: 26, color: K.mid }}>{d}</div></Box>
        </In>
      ))}
      <Lower top={RAIL.y + 90} center><Pill t={t} at={pill} red size={40}>Obsidian Sync</Pill><Pill t={t} at={pill + 0.2} size={40}>end-to-end encrypted</Pill></Lower>
    </Zone>
  );
};

/* ── 5 · Part 4: Claude → Codex, the blank slate ────────────────────────────────────────────────────────── */
const Bubble: React.FC<{ who: string; text: string; me?: boolean; red?: boolean }> = ({ who, text, me, red }) => (
  <div style={{ display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start' }}>
    <div style={{ fontWeight: 700, fontSize: 24, color: K.mid, letterSpacing: '0.06em', margin: '0 8px 6px' }}>{who.toUpperCase()}</div>
    <div style={{ maxWidth: 700, padding: '20px 28px', borderRadius: me ? '28px 28px 6px 28px' : '28px 28px 28px 6px', background: me ? K.ink : red ? K.red : '#EEECE8', color: me || red ? '#fff' : K.ink, fontWeight: 700, fontSize: 36, lineHeight: 1.18 }}>{text}</div>
  </div>
);
export const BlankSlateCard: React.FC<CardProps<{ a: number; b: number; c: number; o: number; pill: number }>> = ({ t, k = {} }) => {
  const { a = 0.1, b = 0.8, o = 1.8, pill = 2.4 } = k;
  const c = k.c ?? b + 0.35;
  const shake = t > c && t < c + 0.45 ? Math.sin((t - c) * 60) * 10 * (1 - (t - c) / 0.45) : 0;
  const o2 = t > o && t < o + 0.45 ? Math.sin((t - o) * 60) * 10 * (1 - (t - o) / 0.45) : 0;
  return (
    <Zone>
      <Box style={{ position: 'absolute', left: 0, top: 0, width: ZONE.w, height: 594, padding: '24px 36px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <In t={t} at={a} y={12}><Bubble who="Claude" text="Your cut list from yesterday is ready." /></In>
        <In t={t} at={b} y={12}><Bubble who="me" me text="Switching to Codex." /></In>
        <In t={t} at={c} y={12} style={{ transform: `translateX(${shake}px)` }}><Bubble who="Codex" red text="Hi! Who are you?" /></In>
        <In t={t} at={o} y={12} style={{ transform: `translateX(${o2}px)` }}><Bubble who="OpenRouter" red text="New chat. What are we working on?" /></In>
      </Box>
      <Lower top={RAIL.y + 90} center>
        <In t={t} at={pill} y={14}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, background: '#fff', border: `4px solid ${K.ink}`, borderRadius: 22, padding: '12px 30px', fontWeight: 800, fontSize: 44 }}>
            Starting from <span style={{ fontSize: 96, color: K.red, lineHeight: 1 }}>0</span>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/* ── 6 · Part 5: the hub. Claude, Codex, Hermes → one memory, inside a Tailscale tunnel ─────────────────── */
export const HubCard: React.FC<CardProps<{ agents: number; wires: number; tunnel: number; sorted: number }>> = ({ t, k = {} }) => {
  const { agents = 0.1, wires = 0.7, tunnel = 1.5, sorted = 2.4 } = k;
  const AG = [{ n: 'Claude', x: 150, y: 90 }, { n: 'Codex', x: 456, y: 60 }, { n: 'Hermes', x: 762, y: 90 }];
  const M = { x: 456, y: 420 };
  const w = eOut(ramp(t, wires, 0.6));
  const tu = eOut(ramp(t, tunnel, 0.7));
  return (
    <Zone>
      <svg width={ZONE.w} height={598} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={10} y={8} width={ZONE.w - 20} height={582} rx={64} fill="none" stroke={K.red} strokeWidth={6} strokeDasharray="100" pathLength={100} strokeDashoffset={100 - 100 * tu} opacity={tu > 0 ? 1 : 0} />
        {AG.map((a, i) => <line key={i} x1={a.x} y1={a.y + 54} x2={a.x + (M.x - a.x) * w} y2={a.y + 54 + (M.y - 80 - a.y - 54) * w} stroke={K.ink} strokeWidth={6} strokeLinecap="round" />)}
        {w >= 1 && AG.map((a, i) => [0, 0.5].map((o) => { const p = (t * 0.8 + i * 0.33 + o) % 1; return <circle key={`p${i}${o}`} cx={a.x + (M.x - a.x) * p} cy={a.y + 54 + (M.y - 80 - a.y - 54) * p} r={11} fill={K.red} />; }))}
      </svg>
      {AG.map((a, i) => (
        <In key={a.n} t={t} at={agents + i * 0.25} style={{ position: 'absolute', left: a.x - 125, top: a.y - 30, width: 250 }}>
          <Box style={{ height: 96, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 42 }}>{a.n}</Box>
        </In>
      ))}
      <In t={t} at={wires + 0.3} style={{ position: 'absolute', left: M.x - 260, top: M.y - 90, width: 520 }}>
        <div style={{ background: K.ink, color: '#fff', borderRadius: 30, padding: '26px 28px', textAlign: 'center', boxShadow: '0 22px 50px rgba(0,0,0,0.24)' }}>
          <div style={{ fontWeight: 800, fontSize: 54 }}>One memory</div>
          <div style={{ fontWeight: 600, fontSize: 30, opacity: 0.8, marginTop: 4 }}>Rohit + the vault</div>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 340, top: 500, transform: `scale(${pop(t, sorted, 0.34)}) rotate(-4deg)` }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: GREEN, color: '#fff', borderRadius: 20, padding: '12px 24px', fontWeight: 800, fontSize: 42, boxShadow: '0 16px 34px rgba(31,166,90,0.35)' }}>
          <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>sorted
        </div>
      </div>
      <Lower top={RAIL.y + 90} center><Pill t={t} at={tunnel + 0.3} red size={42}>Tailscale · private network</Pill></Lower>
    </Zone>
  );
};

/* ── 7 · Part 5: Tailscale, what it is (real capture) + the private tunnel ───────────────────────────────── */
export const TailscaleProofCard: React.FC<CardProps<{ hi: number; pill: number }>> = ({ t, k = {} }) => {
  const { hi = 0.8, pill = 1.8 } = k;
  const flow = (t * 0.7) % 1;
  return (
    <Zone>
      <Title size={60}>A <span style={{ color: K.red }}>private network</span><br />for my devices</Title>
      <div style={{ position: 'absolute', left: 0, top: 168 }}>
        <Proof t={t} at={0.05} src="ts-what.png" crop={[240, 130, 800, 262]} w={ZONE.w} url="tailscale.com" hi={hi} rects={[[262, 320, 751, 24]]} />
      </div>
      <In t={t} at={pill} style={{ position: 'absolute', left: 0, top: 640, width: RAIL.x }}>
        <div style={{ position: 'relative', height: 200, borderRadius: 100, border: `5px dashed ${K.red}`, background: 'rgba(207,32,41,0.05)' }}>
          {(['laptop', 'desktop', 'phone'] as const).map((d, i) => (
            <div key={d} style={{ position: 'absolute', left: 80 + i * 250, top: 30 }}><Dev kind={d} s={130} /></div>
          ))}
          <div style={{ position: 'absolute', left: 120 + flow * 540, top: 92, width: 18, height: 18, borderRadius: 9, background: K.red }} />
          <div style={{ position: 'absolute', left: 0, top: 210, width: RAIL.x, textAlign: 'center', fontWeight: 800, fontSize: 32 }}>Not on the public internet</div>
        </div>
      </In>
    </Zone>
  );
};

/* ── 8 · Part 6: two lanes, then the MCP bridge ─────────────────────────────────────────────────────────── */
export const LanesCard: React.FC<CardProps<{ a: number; b: number; bridge: number }>> = ({ t, k = {} }) => {
  const { a = 0.2, b = 1.1, bridge = 2.0 } = k;
  const Lane: React.FC<{ at: number; name: string; what: string; how: string; red?: boolean; meter: number }> = ({ at, name, what, how, red, meter }) => (
    <In t={t} at={at}>
      <Box style={{ width: ZONE.w, height: 280, padding: '30px 38px', position: 'relative', border: red ? `5px solid ${K.red}` : undefined, boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: '0.08em', color: red ? K.red : K.mid }}>{how.toUpperCase()}</div>
        <div style={{ fontWeight: 800, fontSize: 66, letterSpacing: '-0.025em', marginTop: 4 }}>{name}</div>
        <div style={{ fontWeight: 700, fontSize: 38, marginTop: 6 }}>{what}</div>
        <div style={{ position: 'absolute', right: 38, top: 38, textAlign: 'right' }}>
          <div style={{ fontWeight: 700, fontSize: 22, color: K.mid, letterSpacing: '0.06em' }}>TOKENS</div>
          <div style={{ display: 'flex', gap: 7, marginTop: 8 }}>{Array.from({ length: 8 }, (_, i) => <div key={i} style={{ width: 20, height: 46, borderRadius: 5, background: i < meter * eOut(ramp(t, at + 0.3, 0.6)) ? (red ? K.red : K.ink) : K.line }} />)}</div>
        </div>
      </Box>
    </In>
  );
  const CH: React.FC<{ red?: boolean; children: React.ReactNode }> = ({ red, children }) => (
    <div style={{ background: red ? K.red : K.ink, color: '#fff', fontWeight: 800, fontSize: 38, padding: '16px 26px', borderRadius: 18 }}>{children}</div>
  );
  return (
    <Zone>
      <Lane at={a} name="Rohit" what="quick answers, few tokens" how="lane 1 · small and fast" meter={2} />
      <div style={{ height: 30 }} />
      <Lane at={b} name="The vault" what="the deep stuff" how="lane 2 · full docs" meter={7} red />
      <In t={t} at={bridge} style={{ position: 'absolute', left: 0, top: RAIL.y + 90, width: RAIL.x }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <CH>Agents</CH>
          <div style={{ fontWeight: 800, fontSize: 48 }}>→</div>
          <CH red>MCP bridge</CH>
          <div style={{ fontWeight: 800, fontSize: 48 }}>→</div>
          <CH>Vault</CH>
        </div>
      </In>
    </Zone>
  );
};

/* ── 9 · Part 7: not profitable yet, two major-outlet headlines (CEO note under Anthropic's) ─────────────── */
export const LossCard: React.FC<CardProps<{ a: number; b: number; pill: number }>> = ({ t, k = {} }) => {
  const { a = 0.4, b = 1.0, pill = 1.8 } = k;
  return (
    <Zone>
      <Title size={56}>The part <span style={{ color: K.red }}>most people miss</span></Title>
      <div style={{ position: 'absolute', left: 0, top: 96, width: ZONE.w }}>
        <Proof t={t} at={a} src="aj-anthropic.png" crop={[40, 120, 790, 125]} w={ZONE.w} url="aljazeera.com · Reuters · 21 Oct 2026" hi={a + 0.4} rects={[[55, 135, 744, 47], [55, 187, 195, 47]]} />
        <In t={t} at={a + 0.5} y={8}>
          <div style={{ marginTop: 12, fontWeight: 600, fontSize: 28, color: K.mid, fontStyle: 'italic' }}>net loss, driven by accounting charges (Reuters)</div>
        </In>
        <div style={{ height: 26 }} />
        <Proof t={t} at={b} src="bbg-openai.png" crop={[150, 148, 980, 110]} w={ZONE.w} url="news.bloomberglaw.com · 16 Jun 2026" hi={b + 0.4} rects={[[160, 160, 956, 47], [160, 202, 40, 47]]} />
      </div>
      <Lower top={RAIL.y + 90} center><Pill t={t} at={pill} red size={46}>Not profitable yet</Pill><Pill t={t} at={pill + 0.2} size={34}>as reported</Pill></Lower>
    </Zone>
  );
};

/* ── 10 · Part 7: $20 plan vs API value. Labelled estimates, Anthropic's own cost line as proof ───────────── */
export const PlanValueCard: React.FC<CardProps<{ plan: number; value: number; proof: number; reddit: number }>> = ({ t, k = {} }) => {
  const { plan = 0.1, value = 0.7, proof = 1.5, reddit = 2.6 } = k;
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <In t={t} at={plan}>
          <Box style={{ width: 330, height: 300, padding: '28px 30px', boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 700, fontSize: 26, color: K.mid, letterSpacing: '0.06em' }}>YOU PAY</div>
            <div style={{ fontWeight: 800, fontSize: 132, letterSpacing: '-0.04em', lineHeight: 1.05 }}>$20</div>
            <div style={{ fontWeight: 700, fontSize: 30 }}>a month, maxed out</div>
          </Box>
        </In>
        <In t={t} at={value - 0.1} y={0}><div style={{ width: 52, textAlign: 'center', fontWeight: 800, fontSize: 52, color: K.soft }}>vs</div></In>
        <In t={t} at={value}>
          <div style={{ width: 498, height: 300, padding: '28px 32px', boxSizing: 'border-box', background: K.red, color: '#fff', borderRadius: 22, boxShadow: '0 22px 46px rgba(207,32,41,0.3)' }}>
            <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: '0.06em', opacity: 0.9 }}>API VALUE OF THE TOKENS</div>
            <div style={{ fontWeight: 800, fontSize: 88, letterSpacing: '-0.035em', lineHeight: 1.02, marginTop: 8 }}>hundreds<br />of $</div>
          </div>
        </In>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 336 }}>
        <Proof t={t} at={proof} src="cc-costs.png" crop={[355, 266, 510, 70]} w={ZONE.w} url="code.claude.com/docs/en/costs" hi={proof + 0.5} rects={[[607, 280, 252, 20], [363, 308, 476, 20]]} />
      </div>
      <Lower top={RAIL.y + 110} center><Pill t={t} at={proof + 0.4} size={34}>Estimates · at API list prices</Pill></Lower>
      <Lower top={RAIL.y + 200} center><Pill t={t} at={reddit} red size={34}>Reddit threads about plan limits</Pill></Lower>
    </Zone>
  );
};

/* ── 11 · Part 8: the price tag flips $20 → $200, "10x?", then the backup ────────────────────────────────── */
export const PriceTagCard: React.FC<CardProps<{ flip: number; tenx: number; backup: number }>> = ({ t, k = {} }) => {
  const { flip = 0.7, tenx = 1.2, backup = 2.0 } = k;
  const f = eOut(ramp(t, flip, 0.45));
  const ang = f * 180;
  const face = ang < 90 ? '$20' : '$200';
  const swing = Math.sin(t * 2.2) * 3 * (1 - f * 0.6);
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 130, top: 40, width: 620, height: 477, perspective: 1600 }}>
        <div style={{ width: '100%', height: '100%', transform: `rotateY(${ang < 90 ? ang : ang - 180}deg) rotate(${-6 + swing}deg)`, transformOrigin: '50% 50%' }}>
          <svg width={620} height={477} viewBox="0 0 520 400" style={{ position: 'absolute', inset: 0 }}>
            <path d="M120 20 H480 a20 20 0 0 1 20 20 V360 a20 20 0 0 1 -20 20 H120 L20 200 Z" fill={ang < 90 ? '#fff' : K.red} stroke={ang < 90 ? K.ink : K.red} strokeWidth={5} />
            <circle cx={110} cy={200} r={22} fill={K.paper} stroke={ang < 90 ? K.ink : '#fff'} strokeWidth={5} />
          </svg>
          <div style={{ position: 'absolute', left: 220, top: 0, width: 360, height: 477, display: 'flex', flexDirection: 'column', justifyContent: 'center', color: ang < 90 ? K.ink : '#fff' }}>
            <div style={{ fontWeight: 700, fontSize: 32, letterSpacing: '0.08em', opacity: 0.75 }}>THE PLAN</div>
            <div style={{ fontWeight: 800, fontSize: face === '$20' ? 168 : 134, letterSpacing: '-0.05em', lineHeight: 1 }}>{face}</div>
            <div style={{ fontWeight: 700, fontSize: 32, opacity: 0.75 }}>per month</div>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 660, top: 0, transform: `scale(${pop(t, tenx, 0.35)}) rotate(8deg)`, transformOrigin: '50% 50%' }}>
        <div style={{ background: K.ink, color: '#fff', fontWeight: 800, fontSize: 76, padding: '10px 28px', borderRadius: 20 }}>10x?</div>
      </div>
      <Lower top={RAIL.y + 90} center>
        <In t={t} at={backup} y={14}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, background: '#fff', border: `4px solid ${K.ink}`, borderRadius: 20, padding: '16px 28px', fontWeight: 800, fontSize: 40 }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, background: GREEN, boxShadow: `0 0 14px ${GREEN}` }} />I have a backup that knows me
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/* ── 12 · Part 9: lives with you, learns your preferences, then the box specs ───────────────────────────── */
const PREFS = ['Prefers short answers', 'Edits in 9:16 first', 'Works late on Fridays'];
export const PrefsCard: React.FC<CardProps<{ line: number; prefs: number; specs: number }>> = ({ t, k = {} }) => {
  const { line = 0.1, prefs = 0.6, specs = 1.6 } = k;
  return (
    <Zone>
      <In t={t} at={Math.min(line, 0.05)} style={{ position: 'absolute', left: 0, top: 0, width: ZONE.w }}>
        <Title size={60}>A memory that <Mark t={t} at={line}>lives with you</Mark></Title>
      </In>
      <Box style={{ position: 'absolute', left: 0, top: 112, width: 480, height: 482, padding: '26px 28px', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: '-0.02em', lineHeight: 1.1 }}>Learns your <span style={{ color: K.red }}>preferences</span></div>
        {PREFS.map((p, i) => (
          <In key={p} t={t} at={prefs + 0.2 + i * 0.3} y={10}>
            <div style={{ marginTop: 20, display: 'flex', alignItems: 'center', gap: 14, background: '#F4F2EE', borderRadius: 14, padding: '16px 18px', fontWeight: 700, fontSize: 29 }}>
              <svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{p}
            </div>
          </In>
        ))}
      </Box>
      <In t={t} at={specs - 0.4} style={{ position: 'absolute', left: 496, top: 120 }}><MiniPC w={416} /></In>
      <Lower top={RAIL.y + 60} center>
        {['Unified memory', 'CUDA', 'Runs locally'].map((s, i) => <Pill key={s} t={t} at={specs + i * 0.45} red={i === 2} size={34}>{s}</Pill>)}
      </Lower>
      <In t={t} at={prefs + 1.4} style={{ position: 'absolute', left: 0, top: RAIL.y + 190, width: RAIL.x, textAlign: 'center' }}>
        <div style={{ fontWeight: 600, fontSize: 30, color: K.mid }}>Saved over time, not per chat</div>
      </In>
    </Zone>
  );
};

/* ── 13 · Part 10: Hermes page, local vs frontier, then "AI company shuts down?" → still working ─────────── */
export const HermesCard: React.FC<CardProps<{ proof: number; split: number; big: number; q: number; ok: number }>> = ({ t, k = {} }) => {
  const { proof = 0.1, split = 0.9, q = 1.5, ok = 2.1 } = k;
  const blink = 0.6 + 0.4 * Math.abs(Math.sin(t * 4));
  return (
    <Zone>
      <Proof t={t} at={Math.min(proof, 0.05)} src="hermes-home.png" crop={[40, 150, 1200, 420]} w={ZONE.w} url="hermes-agent.nousresearch.com" hi={proof + 0.4} />
      <In t={t} at={split} style={{ position: 'absolute', left: 0, top: 392, width: ZONE.w }}>
        <div style={{ display: 'flex', gap: 18 }}>
          <Box style={{ flex: 1, padding: '20px 26px', background: K.ink, color: '#fff' }}>
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: '0.08em', opacity: 0.7 }}>EVERY DAY</div>
            <div style={{ fontWeight: 800, fontSize: 44 }}>Local models</div>
          </Box>
          <Box style={{ flex: 1, padding: '20px 26px', border: `4px solid ${K.red}`, boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: '0.08em', color: K.red }}>BIG PROJECTS</div>
            <div style={{ fontWeight: 800, fontSize: 44 }}>Frontier</div>
          </Box>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: RAIL.y + 40, width: RAIL.x, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
        <In t={t} at={q} y={14}>
          <div style={{ display: 'inline-block', background: '#fff', border: `4px solid ${K.ink}`, borderRadius: 20, padding: '14px 28px', fontWeight: 800, fontSize: 42 }}>AI company shuts down?</div>
        </In>
        <In t={t} at={ok} y={14}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 18, background: K.ink, color: '#fff', borderRadius: 20, padding: '16px 30px', fontWeight: 800, fontSize: 48 }}>
            <span style={{ width: 28, height: 28, borderRadius: 14, background: GREEN, boxShadow: `0 0 ${20 * blink}px ${GREEN}` }} />still working
          </div>
        </In>
      </div>
    </Zone>
  );
};

/* ── 14 · Part 11: OFFLINE · LOCAL · MINE (CEO fix: not PERMANENT), then "$20 won't stay $20" ─────────────── */
export const MineCard: React.FC<CardProps<{ c0: number; c1: number; c2: number; build: number; line: number }>> = ({ t, k = {} }) => {
  const c0 = k.c0 ?? 0.1;
  const c2 = k.c2 ?? c0 + 0.6;
  const c1 = k.c1 ?? (c0 + c2) / 2;
  const line = k.line ?? 1.6;
  const build = k.build ?? line - 0.6;
  const at = [c0, c1, c2];
  return (
    <Zone>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26, marginTop: 10 }}>
        {['OFFLINE', 'LOCAL', 'MINE'].map((c, i) => (
          <div key={c} style={{ transform: `scale(${pop(t, at[i], 0.34)})` }}>
            <div style={{ fontWeight: 800, fontSize: 112, letterSpacing: '0.02em', lineHeight: 1.08, padding: '6px 54px', borderRadius: 26, background: i === 2 ? K.red : '#fff', color: i === 2 ? '#fff' : K.ink, boxShadow: i === 2 ? '0 18px 40px rgba(207,32,41,0.3)' : shadow }}>{c}</div>
          </div>
        ))}
      </div>
      <Lower top={RAIL.y + 20} center>
        <In t={t} at={build} y={10}>
          <div style={{ fontWeight: 700, fontSize: 40, color: K.mid }}>Build your setup now</div>
        </In>
        <In t={t} at={line} y={14}>
          <div style={{ fontWeight: 800, fontSize: 70, letterSpacing: '-0.02em' }}>
            $20 <span style={{ color: K.red }}>won't stay</span> $20
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/* ── 15 · Part 12: COMMENT VAULT + the PDF cover. Spoken now ("Comment VAULT"), on screen and in the caption. ─ */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 0.3 } = k;
  const p = pop(t, 0.05, 0.4);
  const word = 'VAULT';
  const n = Math.floor(word.length * ramp(t, type, 0.5));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 600, height: 580, background: K.red, borderRadius: 32, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '52px 48px', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 50, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 140, letterSpacing: '-0.03em', lineHeight: 1.02, marginTop: 8 }}>VAULT</div>
        <div style={{ height: 6, width: 140, background: '#fff', borderRadius: 3, margin: '36px 0 30px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 40, lineHeight: 1.25 }}>and I'll send you the full build guide</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 616, top: 80 }}>
        <div style={{ width: 268, height: 400, background: K.cream, borderRadius: 14, boxShadow: shadow, transform: 'rotate(5deg)', padding: '26px 24px', position: 'relative', overflow: 'hidden', boxSizing: 'border-box' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: K.red, letterSpacing: '0.1em' }}>FREE PDF</div>
          <div style={{ fontSize: 31, fontWeight: 800, lineHeight: 1.08, marginTop: 10, letterSpacing: '-0.02em' }}>Build Your AI Memory Box</div>
          <div style={{ marginTop: 6, marginLeft: -10 }}><MiniPC w={200} /></div>
          {[0.85, 0.65].map((w, i) => <div key={i} style={{ height: 9, width: `${w * 100}%`, background: i === 1 ? 'rgba(207,32,41,0.35)' : '#E2DCD0', borderRadius: 5, marginTop: 10 }} />)}
          <div style={{ position: 'absolute', bottom: 20, left: 24, fontSize: 15, fontWeight: 600, color: K.mid }}>Rozgaar Rhythms</div>
        </div>
      </In>
      <Lower top={RAIL.y + 70}>
        <In t={t} at={Math.max(0.1, type - 0.2)} y={14}>
          <div style={{ width: RAIL.x, height: 110, background: '#fff', borderRadius: 55, boxShadow: shadow, display: 'flex', alignItems: 'center', padding: '0 16px 0 40px', gap: 16, boxSizing: 'border-box' }}>
            <div style={{ flex: 1, fontSize: 44, fontWeight: 800, color: n ? K.ink : K.soft }}>
              {n ? word.slice(0, n) : 'Add a comment…'}
              {n && n < word.length ? <span style={{ display: 'inline-block', width: 4, height: 44, background: K.ink, marginLeft: 3, verticalAlign: -5 }} /> : null}
            </div>
            <div style={{ background: n === word.length ? K.red : K.soft, color: '#fff', fontSize: 32, fontWeight: 800, padding: '18px 32px', borderRadius: 38 }}>Post</div>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/** Cards by name: motion.json beats[].card and cta.card pick from here (MotionBuilder layout "fullCards"). */
export const CARD_MAP: Record<string, React.FC<{ t: number; k?: Record<string, number> }>> = {
  BoxHook: BoxHookCard, Rohit: RohitCard, MemoryMap: MemoryMapCard, Vault: VaultCard, Sync: SyncCard,
  BlankSlate: BlankSlateCard, Hub: HubCard, TailscaleProof: TailscaleProofCard, Lanes: LanesCard, Loss: LossCard,
  PlanValue: PlanValueCard, PriceTag: PriceTagCard, Prefs: PrefsCard, Hermes: HermesCard, Mine: MineCard, Comment: CommentCard,
};

/** In script order (the preview board and contact sheet). */
export const CARDS: { part: number; C: React.FC<{ t: number }> }[] = [
  { part: 1, C: BoxHookCard }, { part: 2, C: RohitCard }, { part: 2, C: MemoryMapCard }, { part: 3, C: VaultCard },
  { part: 4, C: SyncCard }, { part: 4, C: BlankSlateCard }, { part: 5, C: HubCard }, { part: 5, C: TailscaleProofCard },
  { part: 6, C: LanesCard }, { part: 7, C: LossCard }, { part: 7, C: PlanValueCard }, { part: 8, C: PriceTagCard },
  { part: 9, C: PrefsCard }, { part: 10, C: HermesCard }, { part: 11, C: MineCard }, { part: 12, C: CommentCard },
];
