// 124 "Six words crashed Bitcoin": full-frame cards for the Motion Builder "fullCards" layout, DARK house style
// (121/123: black grid canvas, white cards, ink #0D0D0D, accent #CF2029, Plus Jakarta Sans for every glyph).
// Faceless: the Kokoro voice is the only speaker, so every card keeps something moving every 1 to 2 s.
//
// Proof plates are real captures from the visual research pack (124-bitcoin-six-words/assets/static), cropped in
// capture pixels (all captures are 1400 px wide). Prince's and Elon's posts did not capture, so they are QUOTE CARDS,
// labelled as such with their source; nothing here imitates a screenshot of a post.
//
// Zone 912 x 900 (x 84..996, y 262..1162). Below local y 598 (abs 860) nothing goes right of local x 803 (IG rail).
// Each card takes `t` (seconds since it came on) and `k`, inner beats keyed to the VO by build.py (motion.json k).
import React from 'react';
import { Img, random, staticFile } from 'remotion';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';
import { LOGO_PATHS } from './logos';

export const ZONE = { x: 84, y: 262, w: 912, h: 900 };
export const RAIL = { y: 598, x: 803 };
const A = (p: string) => staticFile(`bitcoin124/${p}`);
const W = '#FFFFFF';
const DIM = '#A3A3A3';
const GREEN = '#1FA65A';
const BTC = '#F7931A';
const shadow = '0 0 0 1.5px #2A2A2A, 0 24px 60px rgba(0,0,0,0.5)';
type CardProps<T> = { t: number; k?: Partial<T> };
type Rect = [number, number, number, number];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const c01 = (x: number) => Math.max(0, Math.min(1, x));

/* ── primitives ───────────────────────────────────────────────────────────────────────────────────────────── */
const Zone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, fontFamily: FONT, color: W }}>{children}</div>
);
const Abs: React.FC<{ x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, ...style }}>{children}</div>
);
/** Enter from below with a small overshoot. `at` <= 0 means drawn on the card's first frame. */
const In: React.FC<{ t: number; at: number; y?: number; x?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 26, x = 0, style, children }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.34);
  if (p <= 0) return null;
  const q = Math.min(1, p);
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `translate(${(1 - q) * x}px, ${(1 - q) * y}px) scale(${0.94 + 0.06 * p})` }}>{children}</div>;
};
const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 24, boxShadow: shadow, fontFamily: FONT, color: K.ink, ...style }}>{children}</div>
);
const Head: React.FC<{ size?: number; center?: boolean; children: React.ReactNode }> = ({ size = 64, center, children }) => (
  <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.03em', textAlign: center ? 'center' : 'left', color: W }}>{children}</div>
);
const Chip: React.FC<{ bg?: string; color?: string; size?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ bg = '#fff', color = K.ink, size = 30, children, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: bg, color, fontWeight: 800, fontSize: size, padding: `${size * 0.4}px ${size * 0.75}px`, borderRadius: size * 0.5, whiteSpace: 'nowrap', boxShadow: '0 14px 30px rgba(0,0,0,0.35)', ...style }}>{children}</div>
);
/** A stamp that slams down: scale 1.9 -> 1 in 0.18 s, then a small settle. Filled red, white type. */
const Stamp: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; size?: number; outline?: boolean; children: React.ReactNode }> = ({ t, at, x, y, rot = -6, size = 92, outline, children }) => {
  if (t < at) return null;
  const p = eOut(ramp(t, at, 0.18));
  const settle = t - at > 0.18 ? Math.exp(-(t - at - 0.18) * 9) * Math.sin((t - at - 0.18) * 40) * 0.03 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * p + settle})`, transformOrigin: 'center', opacity: Math.min(1, p * 2.5),
      background: outline ? 'rgba(255,255,255,0.0)' : K.red, color: outline ? K.red : '#fff', border: `7px solid ${outline ? K.red : '#fff'}`, borderRadius: 16,
      padding: `${size * 0.06}px ${size * 0.3}px`, fontWeight: 800, fontSize: size, letterSpacing: '0.04em', lineHeight: 1.05, whiteSpace: 'nowrap',
      boxShadow: outline ? 'none' : '0 18px 40px rgba(207,32,41,0.45)' }}>{children}</div>
  );
};
/** 075 collage move: a die-cut sticker (white edge) that flies in on its word with a spin, then breathes. */
const Sticker: React.FC<{ t: number; at: number; src: string; x: number; y: number; w: number; rot?: number; from?: [number, number]; photo?: boolean }> = ({ t, at, src, x, y, w, rot = 0, from = [520, 80], photo }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.42);
  if (p <= 0) return null;
  const q = Math.min(1, p);
  const breathe = Math.sin(t * 1.6) * 1.2;
  const edge = photo ? '' : ['6px 0', '-6px 0', '0 6px', '0 -6px'].map((o) => `drop-shadow(${o} 0 #fff)`).join(' ');
  return (
    <Img src={A(src)} style={{ position: 'absolute', left: x + (1 - q) * from[0], top: y + (1 - q) * from[1], width: w, opacity: Math.min(1, p * 2),
      transform: `rotate(${rot + (1 - q) * 18 + breathe}deg) scale(${0.9 + 0.1 * p})`,
      filter: `${edge} drop-shadow(0 18px 24px rgba(0,0,0,0.55))`.trim(),
      ...(photo ? { border: '10px solid #fff', borderRadius: 6 } : {}) }} />
  );
};
const Bar: React.FC<{ label: string }> = ({ label }) => (
  <div style={{ height: 40, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#F1F0EC', borderBottom: `1px solid ${K.line}` }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
    <div style={{ marginLeft: 10, flex: 1, height: 24, borderRadius: 12, background: '#fff', fontSize: 16, color: K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12, fontFamily: FONT }}>{label}</div>
  </div>
);
/** A crop of a real capture. `crop` and `rects` in capture px; `oy` is the y the source file starts at in the full capture. */
const Proof: React.FC<{ t: number; at: number; src: string; crop: Rect; w: number; url: string; rects?: [Rect, number][]; oy?: number; natW?: number }> = ({ t, at, src, crop, w, url, rects = [], oy = 0, natW = 1400 }) => {
  const k = w / crop[2];
  return (
    <In t={t} at={at} y={60}>
      <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff' }}>
        <Bar label={url} />
        <div style={{ position: 'relative', width: w, height: crop[3] * k, overflow: 'hidden' }}>
          <Img src={A(src)} style={{ position: 'absolute', left: -crop[0] * k, top: -(crop[1] - oy) * k, width: natW * k }} />
          {rects.map(([r, hi], n) => {
            const p = eOut(ramp(t, hi, 0.35));
            return <div key={n} style={{ position: 'absolute', left: (r[0] - crop[0] - 4) * k, top: (r[1] - crop[1] - 3) * k, height: (r[3] + 6) * k, width: (r[2] + 8) * k * p, borderRadius: 4 * k, background: K.hi, mixBlendMode: 'multiply' }} />;
          })}
        </div>
      </div>
    </In>
  );
};
const Logo: React.FC<{ name: string; size: number; color: string }> = ({ name, size, color }) => {
  if (name === 'microsoft') {
    const s = size * 0.47, g = size * 0.06;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <rect x={0} y={0} width={s} height={s} fill="#F25022" /><rect x={s + g} y={0} width={s} height={s} fill="#7FBA00" />
        <rect x={0} y={s + g} width={s} height={s} fill="#00A4EF" /><rect x={s + g} y={s + g} width={s} height={s} fill="#FFB900" />
      </svg>
    );
  }
  return <svg width={size} height={size} viewBox="0 0 24 24"><path d={LOGO_PATHS[name]} fill={color} /></svg>;
};
const Coin: React.FC<{ size: number; style?: React.CSSProperties }> = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={style}>
    <circle cx={12} cy={12} r={11.6} fill="#fff" />
    <path d={LOGO_PATHS.bitcoin} fill={BTC} />
  </svg>
);
const Padlock: React.FC<{ size: number; color?: string; open?: number }> = ({ size, color = K.ink, open = 0 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 40 48">
    <g transform={`translate(0 ${-open * 7}) rotate(${open * 28} 11 22)`}><path d="M11 22V14a9 9 0 0 1 18 0V22" stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" /></g>
    <rect x={5} y={21} width={30} height={25} rx={6} fill={color} />
    <circle cx={20} cy={32} r={3.4} fill="#fff" /><rect x={18.6} y={33} width={2.8} height={7} rx={1.2} fill="#fff" />
  </svg>
);
const Avatar: React.FC<{ src?: string; size: number; letter?: string; pos?: string }> = ({ src, size, letter, pos = '50% 12%' }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden', background: src ? '#D9D6D0' : '#C9C9C9', flexShrink: 0, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: size * 0.42 }}>
    {src ? <Img src={A(src)} style={{ width: size, height: size, objectFit: 'cover', objectPosition: pos, transform: 'scale(2.2)', transformOrigin: '50% 8%' }} /> : letter}
  </div>
);
/** "Quote card" tag, so a rebuilt post never reads as a screenshot. */
const SourceLine: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1.5px solid ${dark ? '#333' : K.line}`, fontSize: 21, fontWeight: 600, color: dark ? DIM : K.mid, letterSpacing: '0.01em' }}>{children}</div>
);
/** Words that land one at a time. `times[i]` is when word i lands; red words carry their own time. */
const Words: React.FC<{ t: number; words: string[]; times: number[]; red?: number[]; size: number; color?: string; strike?: number }> = ({ t, words, times, red = [], size, color = K.ink, strike }) => (
  <div style={{ position: 'relative', display: 'flex', flexWrap: 'wrap', columnGap: size * 0.26, rowGap: 2, fontSize: size, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.12 }}>
    {words.map((w, i) => {
      const p = pop(t, times[i] ?? 0, 0.26);
      const on = times[i] <= 0 ? 1 : p;
      return <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, on * 1.8), transform: `translateY(${(1 - Math.min(1, on)) * 18}px) scale(${0.8 + 0.2 * on})`, color: red.includes(i) ? K.red : color }}>{w}</span>;
    })}
    {strike !== undefined && t >= strike ? <div style={{ position: 'absolute', left: -6, top: '52%', height: 8, borderRadius: 4, background: K.red, width: `${eOut(ramp(t, strike, 0.3)) * 104}%` }} /> : null}
  </div>
);
const DateStamp: React.FC<{ t: number; label: string; sub: string }> = ({ t, label, sub }) => {
  const p = t <= 0.05 ? 1 : eOut(ramp(t, 0, 0.2));
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ transform: `rotate(-4deg) scale(${1.6 - 0.6 * p})`, opacity: Math.min(1, p * 2), background: K.red, color: '#fff', borderRadius: 16, padding: '8px 26px', fontWeight: 800, fontSize: 92, letterSpacing: '0.02em', lineHeight: 1.05, boxShadow: '0 18px 40px rgba(207,32,41,0.45)', border: '6px solid #fff' }}>{label}</div>
      <div style={{ fontWeight: 700, fontSize: 34, color: DIM, opacity: eOut(ramp(t, 0.2, 0.3)) }}>{sub}</div>
    </div>
  );
};

/* ── 1 · Hook: headline on frame 0, the coin cracks, -14%, six blank words, Prince flies in ──────────────── */
export const Hook124Card: React.FC<CardProps<{ pct: number; six: number; ceo: number }>> = ({ t, k = {} }) => {
  const { pct = 0.92, six = 2.82, ceo = 3.56 } = k;
  const crack = eOut(ramp(t, 0.55, 0.3));
  const shake = t > 0.55 && t < 1.2 ? Math.sin(t * 70) * 6 * (1 - ramp(t, 0.55, 0.65)) : 0;
  const fall = eOut(ramp(t, pct, 1.4));
  return (
    <Zone>
      <Head size={100} center><span style={{ background: K.red, borderRadius: 18, padding: '0 18px 6px' }}>6 words</span> crashed<br />Bitcoin<span style={{ color: K.red }}>?</span></Head>
      <Abs x={30} y={262} w={320}>
        <div style={{ position: 'relative', width: 300, height: 300, transform: `translate(${shake}px, ${fall * 40}px) rotate(${-fall * 14 + Math.sin(t * 1.4) * 2}deg)` }}>
          <Coin size={300} style={{ filter: 'drop-shadow(0 24px 40px rgba(247,147,26,0.35))' }} />
          <svg width={300} height={300} viewBox="0 0 300 300" style={{ position: 'absolute', left: 0, top: 0 }}>
            <path d="M150 6 L132 78 L168 118 L124 176 L160 214 L138 296" stroke="#0D0D0D" strokeWidth={9} fill="none" strokeLinejoin="round" strokeDasharray={420} strokeDashoffset={420 * (1 - crack)} />
          </svg>
        </div>
      </Abs>
      {t >= pct ? (
        <Abs x={250} y={250}><div style={{ transform: `rotate(-8deg) scale(${pop(t, pct, 0.3)})`, transformOrigin: 'left center' }}><Chip bg={K.red} color="#fff" size={56}><svg width={40} height={34} viewBox="0 0 10 8.5"><path d="M0 0H10L5 8.5Z" fill="#fff" /></svg>14%</Chip></div></Abs>
      ) : null}
      <Sticker t={t} at={ceo} src="prince1-cut.png" x={548} y={236} w={330} rot={3} from={[480, 40]} />
      <Abs x={520} y={548} w={390}>
        <In t={t} at={ceo + 0.2} y={14}><Chip size={26}>Matthew Prince · Cloudflare CEO</Chip></In>
      </Abs>
      <Abs x={0} y={640} w={800} style={{ display: 'flex', gap: 14 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = pop(t, six + i * 0.07, 0.28);
          if (p <= 0) return null;
          return (
            <div key={i} style={{ width: 120, height: 84, borderRadius: 16, background: '#fff', boxShadow: shadow, display: 'grid', placeItems: 'center', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - Math.min(1, p)) * 40}px) rotate(${(i % 2 ? 2 : -2) * (1 - Math.min(1, p))}deg)` }}>
              <div style={{ width: 70, height: 18, borderRadius: 9, background: '#D2CFC9', opacity: 0.6 + 0.4 * Math.sin(t * 5 + i) }} />
            </div>
          );
        })}
      </Abs>
      <Abs x={0} y={746} w={800}><In t={t} at={six + 0.5} y={12}><div style={{ fontWeight: 700, fontSize: 30, color: DIM, textAlign: 'center' }}>six words · one post</div></In></Abs>
    </Zone>
  );
};

/* ── 2 · DEC 1: the Guardian, 1 Dec 2026 ────────────────────────────────────────────────────────────────── */
export const Dec1Card: React.FC<CardProps<{ proof: number; hi: number; pq: number; paper: number }>> = ({ t, k = {} }) => {
  const { proof = 1.1, hi = 2.8, pq = 3.9, paper = 5.5 } = k;
  return (
    <Zone>
      <DateStamp t={t} label="DEC 1" sub="2026" />
      <Abs x={560} y={30}><In t={t} at={0.35} x={60} y={0}><div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 46 }}><Logo name="anthropic" size={52} color="#fff" />Anthropic</div></In></Abs>
      <Abs x={0} y={176}>
        <Proof t={t} at={proof} src="s12.png" crop={[50, 520, 890, 345]} w={912} url="theguardian.com · Tue 1 Dec 2026"
          rects={[[[70, 830, 152, 18], proof + 0.4], [[650, 538, 228, 40], hi], [[310, 578, 572, 36], hi + 0.25]]} />
      </Abs>
      <Abs x={0} y={600} w={800}>
        <In t={t} at={pq} y={20}>
          <Chip size={34}><span style={{ color: K.red }}>Claude</span> found weaknesses in post-quantum encryption</Chip>
        </In>
      </Abs>
      <Abs x={0} y={706} w={800}>
        <In t={t} at={paper} y={20}>
          <Chip bg={K.red} color="#fff" size={40} style={{ transform: `rotate(${-2 + Math.sin(t * 3) * 0.8}deg)` }}>On paper only · for now</Chip>
        </In>
      </Abs>
    </Zone>
  );
};

/* ── 3 · DEC 2: the joint statement PDF, NSA, IMMEDIATELY ───────────────────────────────────────────────── */
export const Dec2Card: React.FC<CardProps<{ nsa: number; hi: number; switch: number; now: number }>> = ({ t, k = {} }) => {
  const { nsa = 1.2, hi = 2.6, switch: sw = 3.9, now = 6.0 } = k;
  return (
    <Zone>
      <DateStamp t={t} label="DEC 2" sub="2026" />
      <Sticker t={t} at={nsa} src="nsa-hq.jpg" x={524} y={-6} w={330} rot={5} from={[420, -60]} photo />
      <Abs x={0} y={250}>
        <Proof t={t} at={nsa + 0.15} src="s3.png" crop={[520, 120, 580, 262]} w={803} url="whitehouse.gov · Encryption-Statement.pdf"
          rects={[[[538, 147, 262, 18], nsa + 0.5], [[538, 233, 120, 18], nsa + 0.75], [[648, 296, 404, 40], hi]]} />
      </Abs>
      <Abs x={0} y={706} w={800} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <In t={t} at={sw} y={16}><Chip bg="#2A2A2A" color="#fff" size={32}>Today's encryption</Chip></In>
        <In t={t} at={sw + 0.2} y={16}><svg width={60} height={36} viewBox="0 0 60 36" style={{ transform: `translateX(${Math.sin(t * 6) * 4}px)` }}><path d="M4 18H52M38 5L54 18L38 31" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></In>
        <In t={t} at={sw + 0.35} y={16}><Chip bg={GREEN} color="#fff" size={32}>Quantum-safe</Chip></In>
      </Abs>
      <Stamp t={t} at={now} x={90} y={420} rot={-7} size={96}>IMMEDIATELY</Stamp>
    </Zone>
  );
};

/* ── 4 · Nine tech giants (joint statement signers, 2 Dec): 3x3 logo grid, each lights as she names it ─────────────────────────────── */
const GIANTS: [string, string, string, string][] = [
  ['anthropic', 'Anthropic', '#191919', 'anthropic'], ['openai', 'OpenAI', '#0D0D0D', 'openai'], ['google', 'Google', '#4285F4', 'google'],
  ['apple', 'Apple', '#0D0D0D', 'apple'], ['microsoft', 'Microsoft', '', 'microsoft'], ['amazon', 'Amazon', '#FF9900', 'more'],
  ['cloudflare', 'Cloudflare', '#F38020', 'more'], ['meta', 'Meta', '#0467DF', 'more'], ['oracle', 'Oracle', '#C74634', 'more'],
];
export const GiantsCard: React.FC<CardProps<Record<string, number>>> = ({ t, k = {} }) => {
  const grid = k.grid ?? 0.65;
  const TW = 284, TH = 128, G = 20, X0 = (912 - 3 * TW - 2 * G) / 2, Y0 = 160;
  return (
    <Zone>
      <In t={t} at={0} y={10}><div style={{ fontWeight: 700, fontSize: 34, color: DIM, textAlign: 'center' }}>Hours later</div></In>
      <In t={t} at={grid - 0.1} y={14}><Head size={70} center><span style={{ color: K.red }}>9</span> tech giants back it</Head></In>
      {GIANTS.map(([key, name, col, cue], i) => {
        const at = grid + 0.15 + i * 0.07;
        const p = pop(t, at, 0.3);
        if (p <= 0) return null;
        const x = X0 + (i % 3) * (TW + G), y = Y0 + Math.floor(i / 3) * (TH + G);
        const said = k[cue] ?? 99;
        const lit = pop(t, said + (cue === 'more' ? (i - 5) * 0.08 : 0), 0.3);
        const ring = t >= said ? 1 : 0;
        return (
          <div key={key} style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, borderRadius: 24, background: '#fff', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16,
            boxShadow: ring ? `0 0 0 6px ${K.red}, 0 22px 44px rgba(207,32,41,0.35)` : shadow, opacity: Math.min(1, p * 2),
            transform: `scale(${(0.4 + 0.6 * p) * (1 + 0.07 * Math.sin(Math.PI * c01(lit)) )}) rotate(${(1 - Math.min(1, p)) * (i % 2 ? 10 : -10)}deg)` }}>
            <Logo name={key} size={60} color={col} />
            <div style={{ fontWeight: 800, fontSize: 30, color: K.ink, letterSpacing: '-0.01em' }}>{name}</div>
          </div>
        );
      })}
      <Abs x={0} y={640} w={800}>
        <In t={t} at={(k.openai ?? 3) + 0.1} y={18}>
          <Chip size={30}>Backing the US call to upgrade encryption</Chip>
          <div style={{ marginTop: 14, fontWeight: 600, fontSize: 22, color: DIM }}>Joint industry statement · AP, 3 Dec 2026</div>
        </In>
      </Abs>
    </Zone>
  );
};

/* ── 5 · Prince: cut-out + quote card ("assume anything...") ────────────────────────────────────────────── */
export const PrinceCard: React.FC<CardProps<{ quote: number; rsa: number; ecc: number; aff: number }>> = ({ t, k = {} }) => {
  const { quote = 2.3, rsa = 2.9, ecc = 4.2, aff = 4.9 } = k;
  const words = ['Assume', 'anything', 'that', 'uses', 'RSA', 'or', 'Elliptic', 'Curve', 'cryptography.'];
  const step = Math.max(0.1, (rsa - quote) / 4);
  const times = words.map((_, i) => (i <= 4 ? quote + i * step : i <= 5 ? rsa + 0.25 : i <= 7 ? ecc + (i - 6) * 0.12 : ecc + 0.35));
  return (
    <Zone>
      <In t={t} at={0} y={10}><div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 48 }}><Logo name="cloudflare" size={72} color="#F38020" />Cloudflare's CEO, on X</div></In>
      <Sticker t={t} at={0.15} src="prince1-cut.png" x={-6} y={150} w={370} rot={-4} from={[-420, 60]} />
      <Abs x={384} y={130} w={528}>
        <In t={t} at={Math.max(0.3, quote - 0.6)} x={80} y={0}>
          <Box style={{ padding: '26px 28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Avatar src="prince1-cut.png" size={62} />
              <div><div style={{ fontWeight: 800, fontSize: 28 }}>Matthew Prince</div><div style={{ fontWeight: 600, fontSize: 22, color: K.mid }}>@eastdakota</div></div>
            </div>
            <div style={{ marginTop: 18 }}><Words t={t} words={words} times={times} red={[4, 6, 7]} size={42} /></div>
            <SourceLine>Quote card · reply on X, as reported by Gizmodo, 3 Dec</SourceLine>
          </Box>
        </In>
      </Abs>
      <Abs x={0} y={640} w={800} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <In t={t} at={rsa} y={16}><Chip size={34}>RSA</Chip></In>
        <In t={t} at={ecc} y={16}><Chip size={34}>Elliptic curves</Chip></In>
        <In t={t} at={aff} y={16}><Chip bg={K.red} color="#fff" size={34}>= affected</Chip></In>
      </Abs>
    </Zone>
  );
};

/* ── 6 · The six words, one by one, then DELETED. Gizmodo's paragraph as the proof. ─────────────────────── */
export const DeletedCard: React.FC<CardProps<{ ask: number; reply: number; w1: number; w4: number; del: number }>> = ({ t, k = {} }) => {
  const { ask = 0.8, reply = 3.0, w1 = 4.0, w4 = 4.45, del = 5.4 } = k;
  const six = ['There', 'are', 'things', 'worse', 'than', 'that.'];
  const times = [w1, w1 + 0.08, w1 + 0.22, w4, w4 + 0.22, w4 + 0.48];
  const n = times.filter((x) => t >= x).length;
  const gone = t >= del ? eOut(ramp(t, del, 0.3)) : 0;
  return (
    <Zone>
      <In t={t} at={0.05} x={-60} y={0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <Avatar size={64} letter="?" />
          <div style={{ background: '#2A2A2A', color: '#fff', borderRadius: '24px 24px 24px 6px', padding: '16px 26px', fontWeight: 800, fontSize: 40 }}>
            <Words t={t} words={['Has', 'AI', 'cracked', 'RSA-2048?']} times={[ask - 0.2, ask, ask + 0.25, ask + 0.6]} size={40} color="#fff" red={[3]} />
          </div>
        </div>
        <div style={{ marginTop: 8, marginLeft: 80, fontWeight: 600, fontSize: 21, color: DIM }}>another X user asks (paraphrased)</div>
      </In>
      <Abs x={0} y={178} w={912}>
        <In t={t} at={reply} y={40}>
          <Box style={{ padding: '24px 30px', filter: `grayscale(${gone})`, opacity: 1 - 0.35 * gone }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Avatar src="prince1-cut.png" size={58} />
              <div style={{ flex: 1 }}><div style={{ fontWeight: 800, fontSize: 28 }}>Matthew Prince</div><div style={{ fontWeight: 600, fontSize: 22, color: K.mid }}>@eastdakota · replying</div></div>
              <div style={{ fontWeight: 800, fontSize: 30, color: n === 6 ? K.red : K.mid, fontVariantNumeric: 'tabular-nums' }}>{n} / 6 words</div>
            </div>
            <div style={{ marginTop: 14 }}><Words t={t} words={six} times={times} size={74} strike={del + 0.1} /></div>
          </Box>
        </In>
      </Abs>
      <Stamp t={t} at={del} x={290} y={240} rot={-9} size={104}>DELETED</Stamp>
      <Abs x={0} y={470}>
        <Proof t={t} at={reply + 0.35} src="s7-quote.png" oy={2960} crop={[56, 3062, 760, 74]} w={900} url="gizmodo.com · 3 Dec 2026"
          rects={[[[635, 3072, 122, 26], w1], [[64, 3107, 132, 26], w4], [[238, 3107, 224, 26], del]]} />
      </Abs>
      <Abs x={0} y={622} w={800}><In t={t} at={del + 0.2} y={10}><div style={{ fontWeight: 600, fontSize: 24, color: DIM }}>Deleted post, as reported by BeInCrypto and Gizmodo</div></In></Abs>
    </Zone>
  );
};

/* ── 7 · BTC falls: chart draws down, counter 59,300 -> 50,900, Gizmodo's numbers highlighted ───────────── */
const PATH = (() => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const base = x < 0.18 ? 0.04 * Math.sin(x * 30) : 0.04 + 0.96 * Math.pow((x - 0.18) / 0.82, 0.75);
    pts.push([x, Math.min(1, Math.max(0, base + (random(`btc${i}`) - 0.5) * 0.07 * (i > 0 && i < 60 ? 1 : 0)))]);
  }
  return pts;
})();
export const CrashCard: React.FC<CardProps<{ drop: number; end: number }>> = ({ t, k = {} }) => {
  const { drop = 0.5, end = 1.9 } = k;
  const p = eOut(ramp(t, drop - 0.2, end - drop + 0.5));
  const price = Math.round(lerp(59300, 50900, p) / 10) * 10;
  const CW = 852, CH = 300, X0 = 30, Y0 = 74;
  const n = Math.max(1, Math.round(p * 60));
  const d = PATH.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${X0 + x * CW} ${Y0 + y * CH}`).join(' ');
  const head = PATH[n];
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <Coin size={92} style={{ transform: `rotate(${-p * 30}deg)` }} />
        <div style={{ fontWeight: 800, fontSize: 118, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: p > 0.05 ? K.red : W, lineHeight: 1 }}>${price.toLocaleString('en-US')}</div>
      </div>
      <Abs x={0} y={150} w={912}>
        <Box style={{ height: 420, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 30, top: 22, fontWeight: 800, fontSize: 28 }}>BTC / USD</div>
          <div style={{ position: 'absolute', left: 30, top: Y0 + CH + 12, fontWeight: 600, fontSize: 22, color: K.mid }}>Wed night to Thu morning</div>
          <svg width={912} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={X0} x2={X0 + CW} y1={Y0} y2={Y0} stroke="#D9D6D0" strokeWidth={2} strokeDasharray="8 8" />
            <line x1={X0} x2={X0 + CW} y1={Y0 + CH} y2={Y0 + CH} stroke="#D9D6D0" strokeWidth={2} strokeDasharray="8 8" />
            <path d={`${d} L${X0 + head[0] * CW} ${Y0 + CH + 30} L${X0} ${Y0 + CH + 30} Z`} fill="rgba(207,32,41,0.10)" />
            <path d={d} stroke={K.red} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={X0 + head[0] * CW} cy={Y0 + head[1] * CH} r={12 + 3 * Math.sin(t * 10)} fill={K.red} stroke="#fff" strokeWidth={4} />
          </svg>
          <div style={{ position: 'absolute', right: 40, top: Y0 - 34, fontWeight: 700, fontSize: 22, color: K.mid }}>about $59,300</div>
          <div style={{ position: 'absolute', right: 40, top: Y0 + CH - 34, fontWeight: 700, fontSize: 22, color: K.mid, opacity: p }}>low near $50,900</div>
        </Box>
      </Abs>
      {t >= end ? <Abs x={600} y={110}><div style={{ transform: `rotate(-6deg) scale(${pop(t, end, 0.3)})` }}><Chip bg={K.red} color="#fff" size={52}><svg width={40} height={34} viewBox="0 0 10 8.5"><path d="M0 0H10L5 8.5Z" fill="#fff" /></svg>14%</Chip></div></Abs> : null}
      <Abs x={0} y={604}>
        <Proof t={t} at={0.25} src="s7-para.png" oy={1100} crop={[60, 1254, 762, 76]} w={803} url="gizmodo.com · 3 Dec 2026"
          rects={[[[730, 1260, 52, 26], drop], [[114, 1296, 78, 26], drop + 0.2], [[610, 1296, 82, 26], end]]} />
      </Abs>
    </Zone>
  );
};

/* ── 8 · Why Bitcoin: key -> lock, one way. Reverse it and the coins fly out. ───────────────────────────── */
const KeyIcon: React.FC<{ size: number; color?: string }> = ({ size, color = K.ink }) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <circle cx={15} cy={24} r={10} stroke={color} strokeWidth={5} fill="none" />
    <path d="M25 24H44M37 24V32M43 24V30" stroke={color} strokeWidth={5} strokeLinecap="round" fill="none" />
  </svg>
);
export const MechanismCard: React.FC<CardProps<{ key: number; math: number; easy: number; rev: number; ai: number; coins: number }>> = ({ t, k = {} }) => {
  const { key = 1, math = 1.8, easy = 3.3, rev = 4.7, ai = 6.4, coins = 7.9 } = k;
  const AX0 = 262, AX1 = 650, AY = 330, BY = 450;
  const arrow = eOut(ramp(t, math, 0.5));
  const go = ramp(t, easy, 0.6);
  const back = ramp(t, rev, 0.9);           // tries to go back, bounces at the middle
  const bx = back < 0.5 ? lerp(AX1, (AX0 + AX1) / 2 + 30, eOut(back * 2)) : lerp((AX0 + AX1) / 2 + 30, AX1 - 40, eOut((back - 0.5) * 2));
  const aiP = eOut(ramp(t, ai, 0.9));
  const open = eOut(ramp(t, coins - 0.15, 0.3));
  const keyHot = t >= ai + 0.85;
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={84} center>Why <span style={{ color: BTC }}>Bitcoin</span>?</Head></In>
      <Abs x={0} y={206}>
        <In t={t} at={key} y={30}>
          <Box style={{ width: 250, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: keyHot ? `0 0 0 6px ${K.red}, ${shadow}` : shadow }}>
            <div style={{ transform: `rotate(${Math.sin(t * 2) * 6}deg)` }}><KeyIcon size={120} color={keyHot ? K.red : K.ink} /></div>
            <div style={{ fontWeight: 800, fontSize: 28 }}>Wallet key</div>
          </Box>
        </In>
      </Abs>
      <Abs x={662} y={206}>
        <In t={t} at={key + 0.3} y={30}>
          <Box style={{ width: 250, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <Padlock size={96} color={open > 0 ? K.red : K.ink} open={open} />
            <div style={{ fontWeight: 800, fontSize: 28 }}>Your coins</div>
          </Box>
        </In>
      </Abs>
      <svg width={912} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {arrow > 0 ? <>
          <line x1={AX0} y1={AY} x2={lerp(AX0, AX1, arrow)} y2={AY} stroke="#fff" strokeWidth={8} strokeLinecap="round" />
          {arrow > 0.9 ? <path d={`M${AX1 - 22} ${AY - 18} L${AX1} ${AY} L${AX1 - 22} ${AY + 18}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </> : null}
        {go > 0 && go < 1 ? <circle cx={lerp(AX0, AX1, eOut(go))} cy={AY} r={16} fill={GREEN} stroke="#fff" strokeWidth={4} /> : null}
        {back > 0 && back < 1 ? <circle cx={bx} cy={AY} r={16} fill={K.red} stroke="#fff" strokeWidth={4} /> : null}
        {t >= rev + 0.42 && t < rev + 1.8 ? <g transform={`translate(${(AX0 + AX1) / 2 + 6} ${AY - 60})`} opacity={1 - ramp(t, rev + 1.4, 0.4)}>
          <path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke={K.red} strokeWidth={10} strokeLinecap="round" />
        </g> : null}
        {aiP > 0 ? <>
          <line x1={AX1} y1={BY} x2={lerp(AX1, AX0, aiP)} y2={BY} stroke={K.red} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={-t * 60} />
          {aiP > 0.9 ? <path d={`M${AX0 + 22} ${BY - 18} L${AX0} ${BY} L${AX0 + 22} ${BY + 18}`} stroke={K.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </> : null}
      </svg>
      <Abs x={AX0 + 10} y={AY - 82} w={AX1 - AX0 - 20} style={{ display: 'flex', justifyContent: 'center' }}>
        <In t={t} at={math + 0.15} y={10}><Chip size={24}>elliptic curve math</Chip></In>
      </Abs>
      <Abs x={AX0} y={AY + 34} w={AX1 - AX0} style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
        <In t={t} at={easy + 0.4} y={10}><Chip bg={GREEN} color="#fff" size={24}>easy one way</Chip></In>
        <In t={t} at={rev + 0.5} y={10}><Chip bg="#2A2A2A" color="#fff" size={24}>back: impossible</Chip></In>
      </Abs>
      {aiP > 0 ? <Abs x={lerp(AX1, AX0, aiP) - 10} y={BY - 30}><Chip bg={K.red} color="#fff" size={26}>AI</Chip></Abs> : null}
      <Abs x={AX0} y={BY + 44} w={AX1 - AX0} style={{ display: 'flex', justifyContent: 'center' }}>
        <In t={t} at={ai + 0.3} y={10}><div style={{ fontWeight: 800, fontSize: 30, color: K.red }}>AI finds the way back?</div></In>
      </Abs>
      {t >= coins ? Array.from({ length: 12 }).map((_, i) => {
        const tt = t - coins - i * 0.05;
        if (tt <= 0) return null;
        const vx = -120 - random(`cx${i}`) * 520, vy = -420 - random(`cy${i}`) * 260;
        const x = 787 + vx * tt, y = 330 + vy * tt + 0.5 * 1400 * tt * tt;
        if (y > 860) return null;
        return <Coin key={i} size={64 + (i % 3) * 10} style={{ position: 'absolute', left: Math.min(x, 730), top: y, transform: `rotate(${tt * 400 * (i % 2 ? 1 : -1)}deg)`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.5))' }} />;
      }) : null}
      <Abs x={0} y={700} w={800} style={{ display: 'flex', justifyContent: 'center' }}>
        <In t={t} at={coins + 0.2} y={16}><Chip bg={K.red} color="#fff" size={38}>Anyone can take your coins</Chip></In>
      </Abs>
    </Zone>
  );
};

/* ── 9 · Not just Bitcoin: bank, government, browser, padlocks multiplying ──────────────────────────────── */
const BankIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 60 60"><path d="M30 6 L56 20 H4 Z" fill={K.ink} />{[10, 21, 32, 43].map((x) => <rect key={x} x={x} y={24} width={7} height={22} fill={K.ink} />)}<rect x={4} y={48} width={52} height={7} fill={K.ink} /></svg>
);
const DomeIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 60 60"><path d="M14 30 A16 16 0 0 1 46 30 Z" fill={K.ink} /><rect x={28.5} y={4} width={3} height={12} fill={K.ink} /><rect x={10} y={31} width={40} height={4} fill={K.ink} />{[13, 22, 31, 40].map((x) => <rect key={x} x={x} y={36} width={6} height={13} fill={K.ink} />)}<rect x={6} y={50} width={48} height={6} fill={K.ink} /></svg>
);
const BrowserIcon: React.FC<{ s: number; t: number }> = ({ s, t }) => (
  <div style={{ width: s * 1.5, height: s, borderRadius: 14, border: `5px solid ${K.ink}`, overflow: 'hidden' }}>
    <div style={{ height: s * 0.34, background: '#EFEDE9', display: 'flex', alignItems: 'center', gap: 6, padding: '0 10px', borderBottom: `3px solid ${K.ink}` }}>
      <Padlock size={18} color={GREEN} /><div style={{ fontSize: 17, fontWeight: 700, color: K.ink }}>https://</div>
    </div>
    <div style={{ padding: 10 }}>{[0.9, 0.6, 0.75].map((w, i) => <div key={i} style={{ height: 8, borderRadius: 4, background: '#D2CFC9', width: `${w * 100}%`, marginTop: 6, opacity: 0.6 + 0.4 * Math.sin(t * 3 + i) }} />)}</div>
  </div>
);
export const PadlocksCard: React.FC<CardProps<{ bank: number; gov: number; browser: number; same: number }>> = ({ t, k = {} }) => {
  const { bank = 1.1, gov = 1.7, browser = 2.2, same = 3.6 } = k;
  const tiles: [number, string, React.ReactNode][] = [[bank, 'Banks', <BankIcon s={120} />], [gov, 'Governments', <DomeIcon s={120} />], [browser, 'Your browser', <BrowserIcon s={100} t={t} />]];
  const red = t >= same;
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={78} center>Not just <span style={{ color: BTC }}>Bitcoin</span></Head></In>
      {tiles.map(([at, label, icon], i) => {
        const x = i * 312;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 140, width: 288, height: 330 }}>
            <In t={t} at={at} y={40}>
              <Box style={{ width: 288, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
                {icon}
                <div style={{ fontWeight: 800, fontSize: 30 }}>{label}</div>
              </Box>
            </In>
            {Array.from({ length: 9 }).map((_, j) => {
              const pa = at + 0.18 + j * 0.09;
              const p = pop(t, pa, 0.25);
              if (p <= 0) return null;
              const px = 6 + random(`px${i}${j}`) * 236, py = -14 + random(`py${i}${j}`) * 190;
              return <div key={j} style={{ position: 'absolute', left: px, top: py, transform: `scale(${Math.min(1.1, p)}) rotate(${(random(`pr${i}${j}`) - 0.5) * 30}deg)`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))' }}><Padlock size={34 + (j % 3) * 6} color={red ? K.red : '#5E5E5E'} /></div>;
            })}
          </div>
        );
      })}
      <Abs x={0} y={500} w={912} style={{ display: 'flex', justifyContent: 'center' }}>
        <In t={t} at={same} y={20}><Chip bg={K.red} color="#fff" size={42}>Same math: RSA + elliptic curves</Chip></In>
      </Abs>
    </Zone>
  );
};

/* ── 10 · The catch: the joint statement's own words, green tick ────────────────────────────────────────── */
export const CatchCard: React.FC<CardProps<{ gov: number; tick: number; wide: number }>> = ({ t, k = {} }) => {
  const { gov = 0.95, tick = 1.9, wide = 2.8 } = k;
  const tp = pop(t, tick, 0.35);
  const words = ['“…do', 'not', 'present', 'an', 'immediate', 'and', 'widespread', 'threat…”'];
  const times = [gov, gov + 0.08, gov + 0.16, gov + 0.24, tick, tick + 0.1, wide, wide + 0.15];
  return (
    <Zone>
      <In t={t} at={0} y={10}><Chip bg="#fff" color={K.red} size={40}>The catch</Chip></In>
      <Abs x={0} y={118} w={912}>
        <In t={t} at={0.2} y={40}>
          <Box style={{ padding: '30px 34px', display: 'flex', gap: 28, alignItems: 'flex-start' }}>
            <div style={{ width: 110, height: 110, borderRadius: 55, background: tp > 0 ? GREEN : '#E6E3DE', flexShrink: 0, display: 'grid', placeItems: 'center', transform: `scale(${tp > 0 ? Math.min(1.15, tp) : 1})`, boxShadow: tp > 0 ? '0 14px 30px rgba(31,166,90,0.4)' : 'none' }}>
              <svg width={64} height={64} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7.5" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - c01(tp))} /></svg>
            </div>
            <div style={{ flex: 1 }}>
              <Words t={t} words={words} times={times} size={50} red={[]} />
              <SourceLine>Joint statement · ONCD, NSA and CISA · 2 Dec 2026</SourceLine>
            </div>
          </Box>
        </In>
      </Abs>
      <Abs x={0} y={470}>
        <Proof t={t} at={0.5} src="s3.png" crop={[520, 862, 620, 86]} w={803} url="whitehouse.gov · Encryption-Statement.pdf" rects={[[[775, 908, 332, 22], tick]]} />
      </Abs>
    </Zone>
  );
};

/* ── 11 · Elon: cut-out + quote card "Ur BTC is safe (for now)" ─────────────────────────────────────────── */
export const ElonCard: React.FC<CardProps<{ quote: number; fornow: number }>> = ({ t, k = {} }) => {
  const { quote = 1.1, fornow = 2.45 } = k;
  const wob = t >= fornow ? Math.sin((t - fornow) * 26) * 5 * Math.exp(-(t - fornow) * 3) : 0;
  return (
    <Zone>
      <In t={t} at={0} y={10}><div style={{ fontWeight: 700, fontSize: 38, color: DIM }}>Or as Elon put it…</div></In>
      <Sticker t={t} at={0.08} src="elon1-cut.png" x={566} y={70} w={330} rot={4} from={[440, 30]} />
      <Abs x={0} y={120} w={560}>
        <In t={t} at={Math.max(0.25, quote - 0.6)} x={-80} y={0}>
          <Box style={{ padding: '26px 30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <Avatar src="elon1-cut.png" size={62} pos="50% 6%" />
              <div><div style={{ fontWeight: 800, fontSize: 28 }}>Elon Musk</div><div style={{ fontWeight: 600, fontSize: 22, color: K.mid }}>@elonmusk</div></div>
            </div>
            <div style={{ marginTop: 18 }}>
              <Words t={t} words={['Ur', 'BTC', 'is', 'safe']} times={[quote, quote + 0.15, quote + 0.35, quote + 0.55]} size={78} red={[1]} />
              {t >= fornow ? <div style={{ display: 'inline-block', marginTop: 6, fontWeight: 800, fontSize: 78, color: K.red, transform: `rotate(${wob}deg) scale(${Math.min(1.1, pop(t, fornow, 0.3))})`, transformOrigin: 'left center' }}>(for now)</div> : <div style={{ height: 93 }} />}
            </div>
            <SourceLine>Quote card · post on X, as reported by Wccftech</SourceLine>
          </Box>
        </In>
      </Abs>
    </Zone>
  );
};

/* ── 12 · Follow card, held into the RR end screen ──────────────────────────────────────────────────────── */
export const Follow124Card: React.FC<CardProps<{ press: number }>> = ({ t, k = {} }) => {
  const { press = 0.6 } = k;
  const on = t >= press;
  const squash = 1 - 0.1 * Math.sin(Math.PI * c01((t - press) / 0.24));
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={72} center>AI news that<br />actually matters</Head></In>
      <Abs x={56} y={250} w={800}>
        <In t={t} at={0.1} y={30}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 26, padding: '26px 28px', boxShadow: `0 0 0 3px #fff, 10px 10px 0 ${K.red}` }}>
            <Img src={staticFile('type8/rr-avatar.jpg')} style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${K.red}` }} />
            <div style={{ flex: 1, color: K.ink }}>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em' }}>rozgaarrhythms</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: K.mid, marginTop: 4 }}>Rozgaar Rhythms · RR</div>
            </div>
            <div style={{ transform: `scale(${on ? squash : 1})`, height: 76, padding: '0 34px', borderRadius: 38, display: 'flex', alignItems: 'center', background: on ? '#EFEDE9' : K.red, color: on ? K.ink : '#fff', fontSize: 32, fontWeight: 800 }}>
              {on ? 'Following' : 'Follow'}
            </div>
          </div>
        </In>
      </Abs>
    </Zone>
  );
};

export const CARDS_124: Record<string, React.FC<{ t: number; k?: Record<string, number> }>> = {
  Hook124: Hook124Card, Dec1: Dec1Card, Dec2: Dec2Card, Giants: GiantsCard as React.FC<{ t: number; k?: Record<string, number> }>, Prince: PrinceCard, Deleted: DeletedCard,
  Crash: CrashCard, Mechanism: MechanismCard, Padlocks: PadlocksCard, Catch: CatchCard, Elon: ElonCard, Follow124: Follow124Card,
};
