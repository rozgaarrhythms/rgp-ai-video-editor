// Faceless Reel kit: the primitives every card in cards.tsx is built from. Generalised from the hand-built 124
// (Bitcoin124) and 126 (NanoBanana126) cards: same dark house style (black grid canvas, white cards, ink #0D0D0D,
// accent #CF2029, Plus Jakarta Sans for every glyph), same motion (pop with overshoot, stamp slam, sticker fly-in).
// Nothing in here knows a topic. Every string on screen comes from reel.json.
//
// Card zone 912 x 900 (x 84..996, y 262..1162). Below local y 598 (abs 860) nothing goes right of local x 803 (IG
// rail). The stack() layout below enforces that: a block that would cross y 598 is narrowed to 803 before it is drawn.
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';
import { ICONS } from '../Type8/icons';
import { LOGO_PATHS } from './logos';
import { CALM, DARK } from '../theme';

export { FONT, K, eOut, pop, ramp };
// Calm: a taller zone from y 290 to 1440, so the caption and the visual can sit together and centre as one unit.
export const ZONE = CALM ? { x: 84, y: 290, w: 912, h: 1150 } : { x: 84, y: 262, w: 912, h: 900 };
export const RAIL = { y: 860 - ZONE.y, x: CALM ? 784 : 803 };   // calm keeps a 19 px margin off the IG rail
export const LIGHT = CALM && !DARK;
export const W = LIGHT ? '#0D0D0D' : '#FFFFFF';
export const DIM = LIGHT ? '#8A8A8A' : '#A3A3A3';
export const GREEN = LIGHT ? '#0E8A5F' : '#1FA65A';
export const AMBER = '#E8A317';
export const shadow = LIGHT ? '0 0 0 2px #D6D2CB, 0 16px 40px rgba(0,0,0,0.16)' : '0 0 0 1.5px #2A2A2A, 0 24px 60px rgba(0,0,0,0.5)';
/** Calm mode: the caption node for the card on screen. Stack draws it as its first block, right above the visual. */
export const CalmCap = React.createContext<React.ReactNode>(null);
export const CALM_CAP = { h: 66, gap: 30 };
export const FPS = 30;
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type P = Record<string, any>;
export type CardProps = { t: number; p: P; dur: number };

/** A time on the card clock: an element's resolved `at` (build.py turns every `say` into `at`), else the default. */
export const AT = (x: P | undefined | null, def: number, key = 'at'): number => {
  const v = x ? x[key] : undefined;
  return typeof v === 'number' ? v : def;
};
export const src = (p: string) => staticFile(p.replace(/^img:/, ''));
const isVideo = (p: string) => /\.(mp4|mov|m4v|webm)$/i.test(p);

/** Calm `theme: "red"` beats: the canvas is red, so ink turns white and *pills* flip to white with red text. */
export const OnRed = React.createContext(false);
export const useW = () => (React.useContext(OnRed) ? '#FFFFFF' : W);
/* ── rich text: *pill* (red pill), ~red~ (red ink), ==marker== (yellow sweep at hl_at), \n (line break) ──────── */
export const Rich: React.FC<{ s: string; t?: number; hl?: number; pill?: string; ink?: string }> = ({ s, t = 0, hl = 0, pill = K.red, ink = K.red }) => {
  const onRed = React.useContext(OnRed);
  const pillInk = onRed ? K.red : '#fff';
  if (onRed) { pill = '#FFFFFF'; ink = '#FFFFFF'; }
  const parts = String(s ?? '').split(/(\*[^*]+\*|~[^~]+~|==[^=]+==|\n)/g).filter((x) => x !== '');
  return (
    <>
      {parts.map((x, i) => {
        if (x === '\n') return <br key={i} />;
        if (x.startsWith('*') && x.endsWith('*') && x.length > 2) return <span key={i} style={{ background: pill, color: pillInk, borderRadius: '0.16em', padding: '0 0.16em 0.05em' }}>{x.slice(1, -1)}</span>;
        if (x.startsWith('~') && x.endsWith('~') && x.length > 2) return <span key={i} style={{ color: ink }}>{x.slice(1, -1)}</span>;
        if (x.startsWith('==') && x.endsWith('==') && x.length > 4) {
          const a = eOut(ramp(t, hl, 0.4));
          return <span key={i} style={{ background: `linear-gradient(transparent 58%, rgba(255,213,74,${0.85 * a}) 58%)` }}>{x.slice(2, -2)}</span>;
        }
        return <React.Fragment key={i}>{x}</React.Fragment>;
      })}
    </>
  );
};
export const plain = (s: string) => String(s ?? '').replace(/\*|~|==/g, '');

/** Rough text measure for Plus Jakarta Sans 800, good to a line: lines needed for `s` at `size` in width `w`. */
export const lines = (s: string, size: number, w: number, k = 0.56) =>
  String(s ?? '').split('\n').reduce((n, ln) => n + Math.max(1, Math.ceil((plain(ln).length * size * k) / w)), 0);
/** Largest size from `size` down that fits `s` in `max` lines. */
export const fit = (s: string, size: number, w: number, max = 2, min = 34) => {
  let z = size;
  while (z > min && lines(s, z, w) > max) z -= 4;
  return z;
};

/* ── layout: a vertical stack that keeps the IG rail ────────────────────────────────────────────────────────── */
export type Block = { h: (w: number) => number; railH?: (w: number) => number; node: (w: number) => React.ReactNode; full?: boolean; gap?: number; key?: string; align?: 'left' | 'center' };
/** Stack blocks top-down. A block may be 912 wide only while it ends above local y 598; else it is laid out at 803.
 * If the stack runs past the 900 px zone it is scaled down from the top-left, so nothing ever leaves the zone. */
export const Stack: React.FC<{ blocks: (Block | null | false | undefined)[]; gap?: number; top?: number }> = ({ blocks, gap = 22, top = 0 }) => {
  const cap = React.useContext(CalmCap);
  const list = blocks.filter(Boolean) as Block[];
  if (CALM && cap) list.unshift({ full: true, gap: CALM_CAP.gap, h: () => CALM_CAP.h, node: () => cap, key: 'calm-cap' });
  const lay = (y0: number) => {
    let y = y0;
    const placed = list.map((b) => {
      let w = b.full ? ZONE.w : RAIL.x;
      let h = b.h(w);
      if (b.full && y + (b.railH ?? b.h)(w) > RAIL.y - (CALM ? 70 : 0)) { w = RAIL.x; h = b.h(w); }
      const at = y;
      y += h + (b.gap ?? gap);
      return { b, y: at, w, h };
    });
    return { placed, total: y - (placed.length ? (placed[placed.length - 1].b.gap ?? gap) : 0) };
  };
  let L = lay(top);
  // Calm: centre caption + visual as one unit on the zone's middle line; re-laid so the IG rail rule still holds.
  if (CALM) {
    const off = Math.round(Math.max(0, ZONE.h - (L.total - top)) * 0.5);
    if (off > 0) { const L2 = lay(top + off); if (L2.total <= ZONE.h) L = L2; }
  }
  const { placed, total } = L;
  const s = total > ZONE.h ? ZONE.h / total : 1;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: ZONE.w, height: ZONE.h, transform: s < 1 ? `scale(${s})` : undefined, transformOrigin: '0 0' }}>
      {placed.map(({ b, y: by, w }, i) => (
        <div key={b.key ?? i} style={{ position: 'absolute', left: b.align === 'center' && !(CALM && w < ZONE.w) ? (ZONE.w - w) / 2 : 0, top: by, width: w }}>{b.node(w)}</div>
      ))}
    </div>
  );
};

/* ── primitives ─────────────────────────────────────────────────────────────────────────────────────────────── */
export const Zone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, fontFamily: FONT, color: W }}>{children}</div>
);
export const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
/** Pop in with a small overshoot, from (x, y) px away. `at` <= 0 means drawn on the card's first frame. */
export const In: React.FC<{ t: number; at: number; y?: number; x?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 26, x = 0, style, children }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.34);
  if (p <= 0) return null;
  const q = Math.min(1, p);
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `translate(${(1 - q) * x}px, ${(1 - q) * y}px) scale(${0.94 + 0.06 * p})` }}>{children}</div>;
};
export const Head: React.FC<{ s: string; size?: number; center?: boolean; color?: string; t?: number; ink?: string }> = ({ s, size = 60, center, color = W, t, ink }) => (
  <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: '-0.03em', textAlign: center ? 'center' : 'left', color: React.useContext(OnRed) ? '#FFFFFF' : color }}><Rich s={s} t={t} ink={ink} /></div>
);
export const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 24, boxShadow: shadow, fontFamily: FONT, color: K.ink, ...style }}>{children}</div>
);
/** Lucide icons beyond Type 8's set. Same encoding (see src/Type8/icons.ts). */
const MORE_ICONS: Record<string, string[]> = {
  phone: ['M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z'],
  'phone-call': ['M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z', 'M14.05 2a9 9 0 0 1 8 7.94', 'M14.05 6A5 5 0 0 1 18 10'],
  watch: ['C12 12 6', 'M12 10v2l1 1', 'm16.13 7.66-.81-4.05a2 2 0 0 0-2-1.61h-2.68a2 2 0 0 0-2 1.61l-.78 4.05', 'm7.88 16.36.8 4a2 2 0 0 0 2 1.61h2.72a2 2 0 0 0 2-1.61l.81-4.05'],
  hammer: ['m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9', 'm18 15 4-4', 'm21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5'],
  'brick-wall': ['R3 3 18 18', 'M12 9v6', 'M16 15v6', 'M16 3v6', 'M3 15h18', 'M3 9h18', 'M8 15v6', 'M8 3v6'],
  'bell-ring': ['M10.268 21a2 2 0 0 0 3.464 0', 'M22 8c0-2.3-.8-4.3-2-6', 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326', 'M4 2C2.8 3.7 2 5.7 2 8'],
  'hard-drive': ['M22 12H2', 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z', 'M6 16h.01', 'M10 16h.01'],
  'memory-stick': ['M6 19v-3', 'M10 19v-3', 'M14 19v-3', 'M18 19v-3', 'M8 11V9', 'M16 11V9', 'M12 11V9', 'M2 15h20', 'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z'],
  library: ['m16 6 4 14', 'M12 6v14', 'M8 8v12', 'M4 4v16'],
  mic: ['M12 19v3', 'M19 10v2a7 7 0 0 1-14 0v-2', 'R 9 2 6 13'],
  'mail-open': ['M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z', 'm22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10'],
  send: ['M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z', 'm21.854 2.147-10.94 10.939'],
  'book-open': ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  landmark: ['M10 18v-7', 'M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z', 'M14 18v-7', 'M18 18v-7', 'M3 22h18', 'M6 18v-7'],
  bitcoin: ['M11.767 19.089c4.924.868 6.14-6.025 1.216-6.894m-1.216 6.894L5.86 18.047m5.908 1.042-.347 1.97m1.563-8.864c4.924.869 6.14-6.025 1.215-6.893m-1.215 6.893-3.94-.694m5.155-6.2L8.29 4.26m5.908 1.042.348-1.97M7.48 20.364l3.126-17.727'],
  'trending-down': ['M16 17h6v-6', 'm22 17-8.5-8.5-5 5L2 7'],
  'trending-up': ['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17'],
  wifi: ['M12 20h.01', 'M2 8.82a15 15 0 0 1 20 0', 'M5 12.859a10 10 0 0 1 14 0', 'M8.5 16.429a5 5 0 0 1 7 0'],
  router: ['R 2 14 20 8', 'M6.01 18H6', 'M10.01 18H10', 'M15 10v4', 'M17.84 7.17a4 4 0 0 0-5.66 0', 'M20.66 4.34a8 8 0 0 0-11.31 0'],
  laptop: ['M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16'],
  radio: ['M4.9 19.1C1 15.2 1 8.8 4.9 4.9', 'M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5', 'C 12 12 2', 'M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5', 'M19.1 4.9C23 8.8 23 15.1 19.1 19'],
  car: ['M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2', 'C 7 17 2', 'M9 17h6', 'C 17 17 2'],
  'clipboard-check': ['R 8 2 8 4', 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'm9 14 2 2 4-4'],
  'id-card': ['M16 10h2', 'M16 14h2', 'M6.17 15a3 3 0 0 1 5.66 0', 'C 9 11 2', 'R 2 5 20 14'],
  coins: ['C 8 8 6', 'M18.09 10.37A6 6 0 1 1 10.34 18', 'M7 6h1v4', 'm16.71 13.88.7.71-2.82 2.82'],
  trophy: ['M6 9H4.5a2.5 2.5 0 0 1 0-5H6', 'M18 9h1.5a2.5 2.5 0 0 0 0-5H18', 'M4 22h16', 'M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22', 'M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22', 'M18 2H6v7a6 6 0 0 0 12 0V2Z'],
};
export const Icon: React.FC<{ name: string; size: number; color?: string; w?: number }> = ({ name, size, color = K.ink, w = 2.2 }) => {
  const d = ICONS[name] ?? MORE_ICONS[name];
  if (!d) return <div style={{ width: size, height: size, borderRadius: size / 4, background: color, opacity: 0.3 }} />;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {d.map((q, i) => {
        const n = q.slice(1).trim().split(/\s+/).map(Number);
        if (q[0] === 'C') return <circle key={i} cx={n[0]} cy={n[1]} r={n[2]} />;
        if (q[0] === 'R') return <rect key={i} x={n[0]} y={n[1]} width={n[2]} height={n[3]} rx={2} />;
        return <path key={i} d={q} />;
      })}
    </svg>
  );
};
export const Logo: React.FC<{ name: string; size: number; color?: string }> = ({ name, size, color = K.ink }) => {
  if (name === 'microsoft') {
    const s = size * 0.47, g = size * 0.06;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect x={0} y={0} width={s} height={s} fill="#F25022" /><rect x={s + g} y={0} width={s} height={s} fill="#7FBA00" />
        <rect x={0} y={s + g} width={s} height={s} fill="#00A4EF" /><rect x={s + g} y={s + g} width={s} height={s} fill="#FFB900" />
      </svg>
    );
  }
  const d = LOGO_PATHS[name];
  if (!d) return <Icon name="help-circle" size={size} color={color} />;
  return <svg width={size} height={size} viewBox="0 0 24 24"><path d={d} fill={color} /></svg>;
};
/**
 * A mark, written as one string in reel.json:
 *   "logo:openai" or "logo:openai:#10A37F" (brand mark, optional colour)  "icon:lock" (lucide)
 *   "img:faceless/126/banana.svg" (any picture)  "#00A3FF" (colour swatch)  anything else = a letter disc.
 */
export const Mark: React.FC<{ m?: string; size: number; color?: string }> = ({ m, size, color = K.ink }) => {
  if (!m) return null;
  if (m.startsWith('logo:')) { const [, n, c] = m.split(':'); return <Logo name={n} size={size} color={c || color} />; }
  if (m.startsWith('icon:')) { const [, n, c] = m.split(':'); return <Icon name={n} size={size} color={c || color} />; }
  if (m.startsWith('#')) return <span style={{ width: size, height: size, borderRadius: size * 0.26, background: m, display: 'inline-block', border: `${Math.max(2, size * 0.1)}px solid #fff`, boxSizing: 'border-box', flexShrink: 0 }} />;
  if (/\.(png|jpe?g|webp|svg|gif)$/i.test(m)) return <Img src={src(m)} style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }} />;
  return <span style={{ width: size, height: size, borderRadius: '50%', background: K.ink, color: '#fff', display: 'inline-grid', placeItems: 'center', fontWeight: 800, fontSize: size * 0.46, flexShrink: 0 }}>{m.slice(0, 2)}</span>;
};
export const Tick: React.FC<{ size: number; color?: string }> = ({ size, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={color} /><path d="M6.5 12.5l3.6 3.6 7.4-8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
export const Cross: React.FC<{ size: number; color?: string }> = ({ size, color = K.red }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={color} /><path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></svg>
);
export const Arrow: React.FC<{ dir?: 'down' | 'up'; size: number }> = ({ dir = 'down', size }) => (
  <svg width={size} height={size * 0.85} viewBox="0 0 10 8.5"><path d={dir === 'down' ? 'M0 0H10L5 8.5Z' : 'M0 8.5H10L5 0Z'} fill="#fff" /></svg>
);

const CHIP_BG: Record<string, [string, string]> = { white: ['#fff', K.ink], red: [K.red, '#fff'], dark: ['#2A2A2A', '#fff'], green: [GREEN, '#fff'] };
/** A chip from reel.json: "text" or {text, style: white|red|dark|green, size, mark, say}. */
/** Estimated chip width at font size 1 (Plus Jakarta 800), so a chip can shrink to fit its column. */
const chipW1 = (o: P) => plain(o.text).length * 0.6 + 1.4 + (o.mark ? 1.45 : 0) + (o.arrow ? 1.2 : 0);
export const Chip: React.FC<{ c: P | string; size?: number; style?: React.CSSProperties; maxW?: number }> = ({ c, size: sz, style, maxW = RAIL.x }) => {
  const o: P = typeof c === 'string' ? { text: c } : c;
  const size = Math.min(o.size ?? sz ?? 32, Math.floor(maxW / chipW1(o)));
  const [bg, color] = CHIP_BG[o.style ?? (o.red ? 'red' : 'white')] ?? CHIP_BG.white;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.38, background: bg, color, fontWeight: 800, fontSize: size, lineHeight: 1.1, padding: `${size * 0.36}px ${size * 0.7}px`, borderRadius: size * 0.5, whiteSpace: 'nowrap', boxShadow: LIGHT && bg === '#fff' ? '0 0 0 2px #D6D2CB, 0 10px 24px rgba(0,0,0,0.12)' : '0 14px 30px rgba(0,0,0,0.35)', ...style }}>
      {o.arrow ? <Arrow dir={o.arrow} size={size * 0.8} /> : null}
      {o.mark ? <Mark m={o.mark} size={size * 1.05} color={color} /> : null}
      <span><Rich s={o.text} pill={bg === K.red ? K.ink : K.red} ink={bg === K.red ? '#fff' : K.red} /></span>
    </div>
  );
};
export const chipH = (c: P | string, def = 32) => ((typeof c === 'string' ? def : c.size ?? def) * 1.82);

/** A stamp that slams down (1.9x to 1x in 0.18 s, small settle). {text, at, x, y, size, rot, outline} */
export const Stamp: React.FC<{ t: number; s: P }> = ({ t, s }) => {
  const at = AT(s, 1);
  if (t < at) return null;
  const size = s.size ?? 80;
  const p = eOut(ramp(t, at, 0.18));
  const settle = t - at > 0.18 ? Math.exp(-(t - at - 0.18) * 9) * Math.sin((t - at - 0.18) * 40) * 0.03 : 0;
  return (
    <div style={{ position: 'absolute', left: s.x ?? 200, top: s.y ?? 300, transform: `rotate(${s.rot ?? -6}deg) scale(${1.9 - 0.9 * p + settle})`, transformOrigin: 'center', opacity: Math.min(1, p * 2.5),
      background: s.outline ? 'transparent' : K.red, color: s.outline ? K.red : '#fff', border: `6px solid ${s.outline ? K.red : '#fff'}`, borderRadius: 16,
      padding: `${size * 0.06}px ${size * 0.3}px`, fontWeight: 800, fontSize: size, letterSpacing: '0.04em', lineHeight: 1.05, whiteSpace: 'nowrap',
      boxShadow: s.outline ? 'none' : '0 18px 40px rgba(0,0,0,0.45)', zIndex: 20 }}>{s.text}</div>
  );
};
export const Stamps: React.FC<{ t: number; p: P }> = ({ t, p }) => {
  const list = ([] as P[]).concat(p.stamp ?? [], p.stamps ?? []);
  return <>{list.map((s, i) => <Stamp key={i} t={t} s={s} />)}</>;
};

/** Absolute frame of this card's t = 0, so a clip inside starts on the card. */
const useCardStart = (t: number) => useCurrentFrame() - Math.round(t * FPS);
/** A muted 16:9 clip (or still) in a white-edged frame, the credit under it. {src, from, rate, credit, aspect, fit} */
export const Film: React.FC<{ t: number; m: P; w: number }> = ({ t, m, w }) => {
  const start = useCardStart(t);
  const h = Math.round(w / (m.aspect ?? 16 / 9));
  const fitMode = (m.fit ?? 'cover') as 'cover' | 'contain';
  return (
    <div style={{ width: w }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: `0 0 0 4px #fff, ${shadow}`, background: '#111', position: 'relative' }}>
        {isVideo(m.src) ? (
          <Sequence from={start} layout="none">
            <OffthreadVideo src={src(m.src)} muted trimBefore={Math.round((m.from ?? 0) * FPS)} playbackRate={m.rate ?? 1} style={{ width: w, height: h, objectFit: fitMode, display: 'block' }} />
          </Sequence>
        ) : (
          <Img src={src(m.src)} style={{ width: w, height: h, objectFit: fitMode, display: 'block', transform: `scale(${1.02 + 0.02 * Math.sin(t * 0.7)})` }} />
        )}
      </div>
      {m.credit ? <div style={{ marginTop: 12, fontSize: 22, fontWeight: 600, color: DIM, whiteSpace: 'nowrap' }}>{m.credit}</div> : null}
    </div>
  );
};
export const filmH = (m: P, w: number) => Math.round(w / (m.aspect ?? 16 / 9)) + (m.credit ? 38 : 4);

const BrowserBar: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#F1F0EC', borderBottom: `1px solid ${K.line}` }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
    <div style={{ marginLeft: 10, flex: 1, height: 24, borderRadius: 12, background: '#fff', fontSize: 16, color: K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12, fontFamily: FONT, whiteSpace: 'nowrap', overflow: 'hidden' }}>{label}</div>
  </div>
);
/** A crop of a real capture with marker highlights. {src, crop:[x,y,w,h], url, nat_w, oy, rects:[{r:[x,y,w,h], at}], at}
 *  crop and rects are in capture pixels; nat_w is the capture's width, oy the y the file starts at in the full capture. */
export const Proof: React.FC<{ t: number; q: P; w: number }> = ({ t, q, w }) => {
  const crop: number[] = q.crop ?? [0, 0, q.nat_w ?? 1400, 300];
  const k = w / crop[2];
  return (
    <In t={t} at={AT(q, 0.25)} y={60}>
      <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff' }}>
        <BrowserBar label={q.url ?? ''} />
        <div style={{ position: 'relative', width: w, height: crop[3] * k, overflow: 'hidden' }}>
          <Img src={src(q.src)} style={{ position: 'absolute', left: -crop[0] * k, top: -(crop[1] - (q.oy ?? 0)) * k, width: (q.nat_w ?? 1400) * k }} />
          {(q.rects ?? []).map((rr: P, n: number) => {
            const r: number[] = rr.r ?? rr;
            const p = eOut(ramp(t, AT(rr, AT(q, 0.25) + 0.4 + n * 0.25), 0.35));
            return <div key={n} style={{ position: 'absolute', left: (r[0] - crop[0] - 4) * k, top: (r[1] - crop[1] - 3) * k, height: (r[3] + 6) * k, width: (r[2] + 8) * k * p, borderRadius: 4 * k, background: K.hi, mixBlendMode: 'multiply' }} />;
          })}
        </div>
      </div>
    </In>
  );
};
export const proofH = (q: P, w: number) => { const c: number[] = q.crop ?? [0, 0, 1400, 300]; return 40 + c[3] * (w / c[2]); };

/** A die-cut cut-out (white edge) or a framed photo that flies in on its word, then breathes.
 *  {src, at, pos: right|left, x, y, w, rot, photo, label} */
export const Sticker: React.FC<{ t: number; s: P }> = ({ t, s }) => {
  const right = (s.pos ?? 'right') === 'right';
  const x = s.x ?? (right ? 548 : -6), y = s.y ?? (right ? 236 : 150), w = s.w ?? (right ? 330 : 370), rot = s.rot ?? (right ? 3 : -4);
  const from: number[] = s.from ?? (right ? [480, 40] : [-420, 60]);
  const at = AT(s, 0.15);
  const p = at <= 0 ? 1 : pop(t, at, 0.42);
  if (p <= 0) return null;
  const q = Math.min(1, p);
  const breathe = Math.sin(t * 1.6) * 1.2;
  const edge = s.photo ? '' : ['6px 0', '-6px 0', '0 6px', '0 -6px'].map((o) => `drop-shadow(${o} 0 #fff)`).join(' ');
  return (
    <>
      <Img src={src(s.src)} style={{ position: 'absolute', left: x + (1 - q) * from[0], top: y + (1 - q) * from[1], width: w, opacity: Math.min(1, p * 2),
        transform: `rotate(${rot + (1 - q) * 18 + breathe}deg) scale(${0.9 + 0.1 * p})`, filter: `${edge} drop-shadow(0 18px 24px rgba(0,0,0,0.55))`.trim(),
        ...(s.photo ? { border: '10px solid #fff', borderRadius: 6 } : {}) }} />
      {s.label ? <Abs x={Math.max(0, Math.min(x - 28, ZONE.w - 8 - (plain(typeof s.label === 'string' ? s.label : s.label.text).length * 26 * 0.58 + 40)))} y={y + (s.label_dy ?? w * 0.95)} w={600}><In t={t} at={AT(s, at + 0.2, 'label_at')} y={14}><Chip c={s.label} size={26} /></In></Abs> : null}
    </>
  );
};
export const Stickers: React.FC<{ t: number; p: P }> = ({ t, p }) => {
  const list = ([] as P[]).concat(p.sticker ?? [], p.stickers ?? []);
  return <>{list.map((s, i) => <Sticker key={i} t={t} s={s} />)}</>;
};

export const Avatar: React.FC<{ a?: string; size: number; letter?: string; bg?: string }> = ({ a, size, letter, bg = '#C9C9C9' }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: a ? '#D9D6D0' : bg, flexShrink: 0, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: size * 0.42 }}>
    {a ? <Img src={src(a)} style={{ width: size, height: size, objectFit: 'cover', objectPosition: '50% 10%', transform: 'scale(2.2)', transformOrigin: '50% 8%' }} /> : letter ?? '?'}
  </div>
);
/** Words that land one at a time on their own times. Words wrapped in *...* or ~...~ are red. */
export const Words: React.FC<{ t: number; text: string; times: number[]; size: number; color?: string; strike?: number }> = ({ t, text, times, size, color = K.ink, strike }) => {
  const ws = String(text).split(/\s+/).filter(Boolean);
  let inRed = false;
  return (
    <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.26, rowGap: 2, fontSize: size, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.12 }}>
      {ws.map((w, i) => {
        const at = times[i] ?? 0;
        const on = at <= 0 ? 1 : pop(t, at, 0.26);
        const opens = /^["“(]?[*~]/.test(w), closes = /[*~][.,!?:;…"”')]*$/.test(w) && (w.replace(/[^*~]/g, '').length > 1 || !opens);
        const red = inRed || opens;
        if (opens && !closes) inRed = true;
        if (closes) inRed = false;
        return <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, on * 1.8), transform: `translateY(${(1 - Math.min(1, on)) * 18}px) scale(${0.8 + 0.2 * on})`, color: red ? K.red : color }}>{w.replace(/[*~]/g, '')}</span>;
      })}
      {strike !== undefined && t >= strike ? <div style={{ position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, background: K.red, width: `${eOut(ramp(t, strike, 0.3)) * 104}%` }} /> : null}
    </div>
  );
};

/** Chips stacked down the left (or in one row), each on its own word. */
export const chipsBlock = (t: number, chips: (P | string)[] | undefined, o: { size?: number; row?: boolean; center?: boolean; gap?: number; from?: number } = {}): Block | null => {
  if (!chips || !chips.length) return null;
  const size = o.size ?? 32, gap = o.gap ?? 14;
  const h = o.row ? Math.max(...chips.map((c) => chipH(c, size))) : chips.reduce((a, c) => a + chipH(c, size) + gap, -gap);
  return {
    h: () => h,
    node: () => (
      <div style={{ display: 'flex', flexDirection: o.row ? 'row' : 'column', gap, alignItems: o.center ? 'center' : 'flex-start', justifyContent: o.center ? 'center' : 'flex-start', flexWrap: 'nowrap' }}>
        {chips.map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, (o.from ?? 0.5) + i * 0.6)} x={o.row ? 0 : -60} y={o.row ? 16 : 0}><Chip c={c} size={size} maxW={o.row ? RAIL.x / chips.length - gap : RAIL.x} /></In>)}
      </div>
    ),
  };
};
export const headBlock = (t: number, s: string | undefined, o: { size?: number; center?: boolean; max?: number; full?: boolean; at?: number; ink?: string } = {}): Block | null => {
  if (!s) return null;
  return {
    full: o.full ?? true, gap: 12, align: o.center ? 'center' : 'left',
    // calm: fit to a column 48 px narrower than the block, as *pill* padding isn't in the text estimate
    h: (w) => { const z = fit(s, o.size ?? 62, CALM ? w - 48 : w, o.max ?? 2); return lines(s, z, CALM ? w - 48 : w) * z * 1.08; },
    node: (w) => <In t={t} at={o.at ?? 0} y={10}><Head s={s} size={fit(s, o.size ?? 62, CALM ? w - 48 : w, o.max ?? 2)} center={o.center} t={t} ink={o.ink} /></In>,
  };
};
export const kickerBlock = (t: number, s: string | undefined, center = false): Block | null =>
  s ? { full: true, gap: 10, h: () => 44, node: () => <In t={t} at={0} y={10}><div style={{ fontWeight: 700, fontSize: 34, color: DIM, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap' }}><Rich s={s} /></div></In> } : null;
export const noteBlock = (t: number, n: P | string | undefined): Block | null => {
  if (!n) return null;
  const o: P = typeof n === 'string' ? { text: n } : n;
  return { h: (w) => lines(o.text, 22, w, 0.5) * 28, node: () => <In t={t} at={AT(o, 0.6)} y={10}><div style={{ fontWeight: 600, fontSize: 22, lineHeight: 1.25, color: DIM }}><Rich s={o.text} /></div></In> };
};
export const filmBlock = (t: number, m: P | undefined, full = true): Block | null =>
  m ? { full, gap: 26, h: (w) => filmH(m, w), railH: (w) => Math.round(w / (m.aspect ?? 16 / 9)) + 6, node: (w) => <Film t={t} m={m} w={w} /> } : null;
export const proofBlock = (t: number, q: P | undefined): Block | null =>
  q ? { full: true, h: (w) => proofH(q, Math.min(w, q.w ?? w)), node: (w) => <Proof t={t} q={q} w={Math.min(w, q.w ?? w)} /> } : null;
/** "A → B": a dark chip, a nudging arrow, a green chip. {from, to, at} */
export const pairBlock = (t: number, q: P | undefined): Block | null => {
  if (!q) return null;
  const at = AT(q, 1);
  return {
    h: () => 62,
    node: () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <In t={t} at={at} y={16}><Chip c={{ text: q.from, style: 'dark' }} size={32} /></In>
        <In t={t} at={at + 0.2} y={16}><svg width={60} height={36} viewBox="0 0 60 36" style={{ transform: `translateX(${Math.sin(t * 6) * 4}px)` }}><path d="M4 18H52M38 5L54 18L38 31" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></In>
        <In t={t} at={at + 0.35} y={16}><Chip c={{ text: q.to, style: 'green' }} size={32} /></In>
      </div>
    ),
  };
};
/** Common tail every card accepts: chips, pair, note. Stamps and stickers are overlays (Overlays). */
export const tail = (t: number, p: P, o: { size?: number; from?: number } = {}): (Block | null)[] => [
  pairBlock(t, p.pair), chipsBlock(t, p.chips, { size: p.chip_size ?? o.size, row: p.chips_row, from: o.from }), noteBlock(t, p.note),
];
export const Overlays: React.FC<{ t: number; p: P }> = ({ t, p }) => (<><Stickers t={t} p={p} /><Stamps t={t} p={p} /></>);

/* ── calm stage: a media beat with no box. The clip melts into the canvas, fills the safe column and the camera
 * moves: a slow push the whole beat, plus a zoom to `zoom` (default 1.3) around `focus` [x, y] (0..1 of the source;
 * it also steers the cover crop) that lands on
 * `zoom_say` (default: 40% into the beat). Caption + visual are centred as one unit on the safe zone's centre line
 * (y 875). Safe zone: x 84..887 the whole height, so the IG rail is clear wherever the unit lands. */
export const STAGE = { x: 84, w: 803, mid: 875 };
const eIO = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2);
// With a `focus` the stage is tall and crops in on the subject; without one the media is shown whole (no crop), as a
// blind crop + zoom cuts the text off UI screen recordings.
export const stageH = (m: P) => m.focus
  ? Math.round(Math.max(520, Math.min(880, (STAGE.w / (m.aspect ?? 16 / 9)) * 1.85)))
  : Math.round(Math.max(380, Math.min(880, STAGE.w / (m.aspect ?? 16 / 9))));
export const CalmStage: React.FC<{ t: number; m: P; dur: number; cap?: React.ReactNode }> = ({ t, m, dur, cap }) => {
  const start = useCardStart(t);
  const W = STAGE.w, H = m.stage_h ?? stageH(m);
  const credH = m.credit ? 40 : 0;
  const capH = cap ? CALM_CAP.h + CALM_CAP.gap : 0;
  const top = Math.round(STAGE.mid - (capH + H + credH) / 2);
  const hold = c01(t / Math.max(0.5, dur));
  const zAt = typeof m.zoom_at === 'number' ? m.zoom_at : dur * 0.4;
  const k = eIO(ramp(t, zAt - 0.1, m.zoom_d ?? 0.8));
  const sc = (1.02 + 0.05 * hold) * (1 + ((m.zoom ?? (m.focus ? 1.3 : 1.08)) - 1) * k);
  const [fx, fy] = m.focus ?? [0.5, 0.5];
  const feather = typeof m.feather === 'number' ? m.feather : 0.08;   // off by default (sir: one rounded-box system)
  const mask = `linear-gradient(to right, transparent, #000 ${feather * 100}%, #000 ${100 - feather * 100}%, transparent), linear-gradient(to bottom, transparent, #000 ${feather * 120}%, #000 ${100 - feather * 120}%, transparent)`;
  const fitMode = (m.fit ?? 'cover') as 'cover' | 'contain';
  const media = isVideo(m.src) ? (
    <Sequence from={start} layout="none">
      <OffthreadVideo src={src(m.src)} muted trimBefore={Math.round((m.from ?? 0) * FPS)} playbackRate={m.rate ?? 1} style={{ width: W, height: H, objectFit: fitMode, objectPosition: `${fx * 100}% ${fy * 100}%`, display: 'block' }} />
    </Sequence>
  ) : (
    <Img src={src(m.src)} style={{ width: W, height: H, objectFit: fitMode, objectPosition: `${fx * 100}% ${fy * 100}%`, display: 'block' }} />
  );
  return (
    <>
      {cap ? <div style={{ position: 'absolute', left: STAGE.x, top }}>{cap}</div> : null}
      <div style={{ position: 'absolute', left: STAGE.x, top: top + capH, width: W, height: H, overflow: 'hidden', borderRadius: 24, boxShadow: shadow, background: '#111', ...(m.feather ? { WebkitMaskImage: mask, WebkitMaskComposite: 'source-in', maskImage: mask, maskComposite: 'intersect' } : {}) }}>
        <div style={{ width: W, height: H, transform: `scale(${sc})`, transformOrigin: `${fx * 100}% ${fy * 100}%` }}>{media}</div>
      </div>
      {m.credit ? <div style={{ position: 'absolute', left: STAGE.x, top: top + capH + H + 10, fontFamily: FONT, fontSize: 22, fontWeight: 600, color: DIM, whiteSpace: 'nowrap' }}>{m.credit}</div> : null}
    </>
  );
};
