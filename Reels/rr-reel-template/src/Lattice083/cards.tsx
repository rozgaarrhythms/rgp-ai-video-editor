// 083 Claude Lattice Attack: top-canvas cards for the 082 split (white grid canvas on top, Manvendra's 16:9 band below,
// captions on the seam). Same geometry and palette as Harness082: ink #0D0D0D, accent #CF2029 (light-ground red),
// Plus Jakarta Sans for every glyph. Every quoted line comes from a captured proof; see
// Main Files- RR/Claude Lattice Attack (083)/proofs/SOURCES.md. Generic bank/messages/password cards, no brands.
//
// Safe zone in card space: ZONE is x 84..996, y 262..1002. Below local y 598 (RAIL.y) nothing goes right of
// local x 799 (the IG action rail). Each card takes `t` (seconds since it came on) and optional `k` beat times;
// defaults pace the 3 s preview board, the film keys `k` to the spoken words.
import React from 'react';
import { Img, random, staticFile } from 'remotion';
import { FONT, K, ZONE, RAIL, ramp, eOut, pop } from '../Harness082/cards';
import { RSA2048 } from './rsa';

const A = (p: string) => staticFile(`lattice083/${p}`);
const shadow = `0 0 0 1.5px ${K.line}, 0 18px 40px rgba(0,0,0,0.09)`;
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
const Pill: React.FC<{ t: number; at: number; red?: boolean; size?: number; children: React.ReactNode }> = ({ t, at, red, size = 30, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: RAIL.x, background: red ? K.red : K.ink, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, padding: '14px 24px', borderRadius: 16, boxShadow: red ? '0 12px 26px rgba(207,32,41,0.28)' : '0 12px 26px rgba(0,0,0,0.16)' }}>{children}</div>
  </In>
);
const Lower: React.FC<{ top?: number; children: React.ReactNode }> = ({ top = RAIL.y + 26, children }) => (
  <div style={{ position: 'absolute', left: 0, top, width: RAIL.x, display: 'flex', gap: 14, alignItems: 'center', flexWrap: 'wrap' }}>{children}</div>
);

/** A crop of a real capture. `srcW` is the image width in the units of `crop` and `rects` (CSS px for web
 *  captures at 2x, image px for the 144 dpi paper pages). Highlights sweep in from the measured rects. */
const Proof: React.FC<{ t: number; at: number; src: string; srcW: number; crop: Rect; w: number; rects?: Rect[]; hi?: number; url: string; dark?: boolean }> = ({ t, at, src, srcW, crop, w, rects = [], hi = 0.6, url, dark }) => {
  const k = w / crop[2];
  return (
    <In t={t} at={at}>
      <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: dark ? '#111' : '#fff' }}>
        <Bar label={url} dark={dark} />
        <div style={{ position: 'relative', width: w, height: crop[3] * k, overflow: 'hidden' }}>
          <Img src={A(src)} style={{ position: 'absolute', left: -crop[0] * k, top: -crop[1] * k, width: srcW * k }} />
          {rects.map((r, n) => {
            const p = eOut(ramp(t, hi + n * 0.22, 0.35));
            return <div key={n} style={{ position: 'absolute', left: (r[0] - crop[0] - 3) * k, top: (r[1] - crop[1] - 2) * k, height: (r[3] + 4) * k, width: (r[2] + 6) * k * p, borderRadius: 3 * k, background: dark ? 'rgba(255,213,74,0.38)' : K.hi, mixBlendMode: dark ? 'screen' : 'multiply' }} />;
          })}
        </div>
      </div>
    </In>
  );
};

const GH = 'github.com/anthropics/formal-math/tree/main/lattices';
const CIRG = 'cirg.org/statements/1';
const CF = 'blog.cloudflare.com/pq-is-still-safe';

/* ── 0 · Part 1: headline + paper 1's title page, title highlighted. Frame 0 is drawn. ──────────────────── */
export const HookCard: React.FC<CardProps<{ mark: number; hi: number; pill: number }>> = ({ t, k = {} }) => {
  const { mark = 0.5, hi = 1.0, pill = 1.8 } = k;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.1, letterSpacing: '-0.03em', textAlign: 'center' }}>
        Claude just found a <Mark t={t} at={mark}>new attack</Mark><br />on quantum-proof encryption
      </div>
      <div style={{ position: 'absolute', left: 0, top: 156 }}>
        <Proof t={t} at={0} src="paper-01-p1.png" srcW={1191} crop={[190, 200, 810, 330]} w={ZONE.w} url={`${GH}/papers/01-quasi-polynomial-quantum-algorithms.pdf`}
          hi={hi} rects={[[271, 251, 648, 31], [379, 295, 433, 31]]} />
      </div>
      <Lower top={RAIL.y + 30}>
        <Pill t={t} at={pill} red size={30}>Anthropic · 30 Nov 2026</Pill>
        <Pill t={t} at={pill + 0.2} size={30}>4 papers</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: bank, messages, password (generic), then a real 617-digit RSA-2048 modulus = ? × ? ───────── */
const LockIcon: React.FC<{ s?: number; c?: string }> = ({ s = 34, c = K.ink }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round"><rect x="4" y="11" width="16" height="10" rx="2.5" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const BankMini: React.FC<{ w?: number; h?: number }> = ({ w = 280, h = 200 }) => (
  <Box style={{ width: w, height: h, padding: '20px 22px', position: 'relative' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <svg width={34} height={34} viewBox="0 0 24 24" fill="none" stroke={K.ink} strokeWidth={2} strokeLinejoin="round"><path d="M3 10 12 4l9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></svg>
      <div style={{ fontWeight: 800, fontSize: 26 }}>Your Bank</div>
    </div>
    <div style={{ marginTop: 16, height: 36, borderRadius: 9, border: `2px solid ${K.line}`, fontSize: 18, color: K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12 }}>Customer ID</div>
    <div style={{ marginTop: 10, height: 38, borderRadius: 9, background: K.ink, color: '#fff', fontWeight: 700, fontSize: 19, display: 'grid', placeItems: 'center' }}>Sign in</div>
  </Box>
);
export const EverydayCard: React.FC<CardProps<{ cards: number; num: number; q: number }>> = ({ t, k = {} }) => {
  const { cards = 0.1, num = 1.2, q = 2.1 } = k;
  const shown = Math.floor(RSA2048.length * eOut(ramp(t, num + 0.1, 0.8)));
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 36, justifyContent: 'center' }}>
        <In t={t} at={cards}><BankMini /></In>
        <In t={t} at={cards + 0.15}>
          <Box style={{ width: 280, height: 200, padding: '20px 22px' }}>
            <div style={{ fontWeight: 800, fontSize: 26 }}>Messages</div>
            <div style={{ marginTop: 14, background: '#EEECE8', borderRadius: '16px 16px 16px 4px', padding: '8px 14px', fontSize: 19, fontWeight: 600, width: 170 }}>see you at 7?</div>
            <div style={{ marginTop: 10, marginLeft: 'auto', background: K.red, color: '#fff', borderRadius: '16px 16px 4px 16px', padding: '8px 14px', fontSize: 19, fontWeight: 600, width: 120 }}>on my way</div>
          </Box>
        </In>
        <In t={t} at={cards + 0.3}>
          <Box style={{ width: 280, height: 200, padding: '20px 22px' }}>
            <div style={{ fontWeight: 800, fontSize: 26 }}>Password</div>
            <div style={{ marginTop: 22, height: 54, borderRadius: 12, border: `2px solid ${K.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', fontSize: 30, letterSpacing: '0.12em', fontWeight: 800 }}>
              ••••••••<LockIcon s={28} />
            </div>
            <div style={{ marginTop: 14, fontSize: 18, color: K.mid, fontWeight: 600 }}>Encrypted on the way</div>
          </Box>
        </In>
      </div>
      <In t={t} at={num} style={{ position: 'absolute', left: 0, top: 236 }}>
        <div style={{ width: ZONE.w, height: 340, borderRadius: 20, background: '#111', padding: '20px 28px', boxShadow: '0 22px 50px rgba(0,0,0,0.26)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 24, color: '#fff', letterSpacing: '0.04em' }}>
            <span>RSA-2048 KEY</span><span style={{ color: '#FF6B73' }}>617 DIGITS</span>
          </div>
          <div style={{ marginTop: 12, fontSize: 18.5, lineHeight: '25px', color: '#D9D9D9', fontWeight: 600, wordBreak: 'break-all', fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
            {RSA2048.slice(0, shown)}
          </div>
        </div>
      </In>
      <Lower top={RAIL.y + 10}>
        <In t={t} at={q} y={14}>
          <div style={{ fontWeight: 800, fontSize: 96, letterSpacing: '-0.02em', lineHeight: 1 }}>= <span style={{ color: K.red }}>?</span> × <span style={{ color: K.red }}>?</span></div>
        </In>
        <In t={t} at={q + 0.3} y={10}><div style={{ fontWeight: 700, fontSize: 26, color: K.mid, maxWidth: 320, lineHeight: 1.2 }}>Today's computers can't find the two primes</div></In>
      </Lower>
    </Zone>
  );
};

/* ── 2 · Part 3: our own quantum computer drawing (dilution-fridge chandelier) + the move to new encryption ── */
const Chandelier: React.FC<{ t: number }> = ({ t }) => {
  const plates = [[200, 60, 170], [200, 160, 150], [200, 255, 128], [200, 345, 104], [200, 430, 80]];
  const glow = 0.55 + 0.45 * Math.sin(t * 3.2);
  return (
    <svg width={400} height={560} viewBox="0 0 400 560">
      <defs>
        <linearGradient id="gold" x1="0" x2="1"><stop offset="0" stopColor="#9C6B1E" /><stop offset="0.45" stopColor="#F1C76A" /><stop offset="1" stopColor="#A9741F" /></linearGradient>
        <radialGradient id="chip"><stop offset="0" stopColor="#FF6B73" /><stop offset="1" stopColor="#CF2029" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x="185" y="0" width="30" height="50" fill="url(#gold)" />
      {[-60, -30, 0, 30, 60].map((dx, i) => (
        <path key={i} d={`M${200 + dx * 1.3} 60 C ${200 + dx * 1.3} 200, ${200 + dx * 0.6} 330, ${200 + dx * 0.35} 470`} stroke={i % 2 ? '#C9A25A' : '#B8B8B8'} strokeWidth={4} fill="none" />
      ))}
      {plates.map(([cx, cy, rx], i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy + 8} rx={rx} ry={rx * 0.16} fill="#7A5216" />
          <ellipse cx={cx} cy={cy} rx={rx} ry={rx * 0.16} fill="url(#gold)" />
          {i < 4 && [-0.7, 0.7].map((f) => <rect key={f} x={cx + rx * f - 5} y={cy + 8} width={10} height={(plates[i + 1][1] - cy) - 8} fill="url(#gold)" />)}
        </g>
      ))}
      <rect x="176" y="470" width="48" height="34" rx="4" fill="#1A1A1A" />
      <circle cx="200" cy="520" r={34} fill="url(#chip)" opacity={glow} />
      <rect x="186" y="476" width="28" height="22" rx="2" fill="#CF2029" />
    </svg>
  );
};
export const QuantumCard: React.FC<CardProps<{ txt: number; mig: number; pill: number }>> = ({ t, k = {} }) => {
  const { txt = 0.3, mig = 1.2, pill = 2.0 } = k;
  const a = eOut(ramp(t, mig + 0.35, 0.5));
  return (
    <Zone>
      <In t={t} at={0.05} style={{ position: 'absolute', left: -6, top: 0 }}><Chandelier t={t} /></In>
      <div style={{ position: 'absolute', left: 410, top: 10, width: 502 }}>
        <In t={t} at={txt} y={14}>
          <div style={{ fontWeight: 800, fontSize: 52, lineHeight: 1.08, letterSpacing: '-0.025em' }}>A big enough<br /><Mark t={t} at={txt + 0.3}>quantum</Mark> computer</div>
          <div style={{ fontWeight: 600, fontSize: 30, color: K.mid, marginTop: 14, lineHeight: 1.25 }}>could break the math behind today's encryption</div>
        </In>
        <div style={{ marginTop: 34 }}>
          <In t={t} at={mig}>
            <Box style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <LockIcon s={30} c={K.mid} />
              <div><div style={{ fontSize: 18, fontWeight: 700, color: K.mid, letterSpacing: '0.06em' }}>TODAY</div><div style={{ fontSize: 30, fontWeight: 800 }}>RSA, elliptic curves</div></div>
            </Box>
          </In>
          <div style={{ height: 70, display: 'flex', justifyContent: 'center' }}>
            <svg width={40} height={70}><line x1={20} y1={4} x2={20} y2={4 + 52 * a} stroke={K.red} strokeWidth={5} strokeLinecap="round" />{a > 0.9 && <path d="M8 50 L20 64 L32 50" stroke={K.red} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</svg>
          </div>
          <In t={t} at={mig + 0.7}>
            <div style={{ background: K.red, color: '#fff', borderRadius: 22, padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 16px 34px rgba(207,32,41,0.28)' }}>
              <LockIcon s={30} c="#fff" />
              <div><div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '0.06em', opacity: 0.85 }}>MOVING TO</div><div style={{ fontSize: 30, fontWeight: 800 }}>post-quantum encryption</div></div>
            </div>
          </In>
        </div>
      </div>
      <Lower top={RAIL.y + 26}><Pill t={t} at={pill} size={30}>Companies and governments are already moving</Pill></Lower>
    </Zone>
  );
};

/* ── 3 · Part 4a: the lattice dot field, "find the right point", ML-KEM and ML-DSA ──────────────────────── */
const B1: [number, number] = [74, 18];
const B2: [number, number] = [26, 66];
const pt = (i: number, j: number): [number, number] => [456 + i * B1[0] + j * B2[0], 230 + i * B1[1] + j * B2[1]];
const PATH: [number, number][] = [[-5, -2], [-4, -2], [-3, -1], [-2, -1], [-1, 0], [0, 0]];
export const LatticeCard: React.FC<CardProps<{ path: number; found: number; chips: number }>> = ({ t, k = {} }) => {
  const { path = 0.6, found = 1.6, chips = 1.9 } = k;
  const dots: [number, number][] = [];
  for (let i = -9; i <= 9; i++) for (let j = -5; j <= 5; j++) { const [x, y] = pt(i, j); if (x > 14 && x < 898 && y > 14 && y < 446) dots.push([x, y]); }
  const target: [number, number] = [pt(0, 0)[0] + 21, pt(0, 0)[1] - 17];
  const pts = PATH.map(([i, j]) => pt(i, j));
  const seg = ramp(t, path, 0.9) * (pts.length - 1);
  const shownPts = pts.slice(0, Math.floor(seg) + 1);
  const f = seg - Math.floor(seg);
  const head = Math.floor(seg) < pts.length - 1 ? [pts[Math.floor(seg)][0] + (pts[Math.floor(seg) + 1][0] - pts[Math.floor(seg)][0]) * f, pts[Math.floor(seg)][1] + (pts[Math.floor(seg) + 1][1] - pts[Math.floor(seg)][1]) * f] : pts[pts.length - 1];
  const ok = eOut(ramp(t, found, 0.3));
  return (
    <Zone>
      <In t={t} at={0}>
        <Box style={{ width: ZONE.w, height: 460, position: 'relative', overflow: 'hidden' }}>
          <svg width={ZONE.w} height={460} style={{ position: 'absolute', left: 0, top: 0 }}>
            {dots.map(([x, y], n) => <circle key={n} cx={x} cy={y} r={5} fill={K.ink} opacity={0.22 + 0.2 * eOut(ramp(t, 0.02 * (n % 12), 0.3))} />)}
            <polyline points={[...shownPts, head].map((p) => p.join(',')).join(' ')} fill="none" stroke={K.red} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            {shownPts.map(([x, y], n) => <circle key={n} cx={x} cy={y} r={8} fill={K.red} />)}
            <circle cx={target[0]} cy={target[1]} r={13} fill="none" stroke={K.ink} strokeWidth={3} strokeDasharray="5 5" />
            <circle cx={pt(0, 0)[0]} cy={pt(0, 0)[1]} r={22 * ok} fill="none" stroke={K.red} strokeWidth={4} opacity={ok} />
          </svg>
          <div style={{ position: 'absolute', left: 24, top: 18, fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em' }}>
            <Mark t={t} at={0.25}>Lattice</Mark> cryptography
          </div>
          <div style={{ position: 'absolute', left: 26, bottom: 20, fontWeight: 700, fontSize: 26, color: ok > 0.5 ? K.red : K.mid }}>
            {ok > 0.5 ? 'Found the right point' : 'Find the right point, in hundreds of dimensions'}
          </div>
        </Box>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 486, display: 'flex', gap: 18 }}>
        {[['ML-KEM', 'encryption'], ['ML-DSA', 'signatures']].map(([a, b], n) => (
          <In key={a} t={t} at={chips + n * 0.18} y={14}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, background: n ? K.ink : K.red, color: '#fff', borderRadius: 16, padding: '14px 24px', boxShadow: '0 12px 26px rgba(0,0,0,0.16)' }}>
              <span style={{ fontWeight: 800, fontSize: 40 }}>{a}</span><span style={{ fontWeight: 600, fontSize: 24, opacity: 0.85 }}>{b}</span>
            </div>
          </In>
        ))}
      </div>
      <Lower top={RAIL.y + 18}><In t={t} at={chips + 0.5} y={10}><div style={{ fontWeight: 700, fontSize: 26, color: K.mid }}>The new standards, built on lattices</div></In></Lower>
    </Zone>
  );
};

/* ── 4 · Part 4b: Cloudflare's own figure, 73%, with the line from its blog (1 Dec 2026) ───────────────── */
export const CloudflareCard: React.FC<CardProps<{ num: number; proof: number }>> = ({ t, k = {} }) => {
  const { num = 0.1, proof = 0.9 } = k;
  const n = Math.round(73 * eOut(ramp(t, num, 0.9)));
  return (
    <Zone>
      <In t={t} at={num}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
          <div style={{ fontWeight: 800, fontSize: 210, lineHeight: 0.86, letterSpacing: '-0.05em', color: K.red, fontVariantNumeric: 'tabular-nums' }}>{n}%</div>
          <div style={{ fontWeight: 800, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.02em', paddingBottom: 6 }}>of human traffic<br />to Cloudflare is<br />post-quantum</div>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 250 }}>
        <Proof t={t} at={proof} src="cf-73.png" srcW={1280} crop={[270, 306, 700, 64]} w={ZONE.w} url={CF} hi={proof + 0.4}
          rects={[[364, 315, 193, 20], [566, 315, 159, 20], [725, 315, 230, 20], [283, 343, 77, 20]]} />
      </div>
      <Lower top={RAIL.y - 120}>
        <Pill t={t} at={proof + 0.9} size={28}>Cloudflare blog · 1 Dec 2026</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 5 · Part 5: the four papers fanned, then the README line highlighted ──────────────────────────────── */
export const PapersCard: React.FC<CardProps<{ fan: number; line: number; pill: number; pill2: number; attack: number }>> = ({ t, k = {} }) => {
  const { fan = 0.05, line = 1.2, pill = 2.1, pill2 = pill + 0.2, attack = 99 } = k;
  const rot = [-10, -3.5, 3.5, 10];
  return (
    <Zone>
      <div style={{ position: 'relative', height: 360 }}>
        {[1, 2, 3, 4].map((n, i) => {
          const p = pop(t, fan + i * 0.14, 0.4);
          return (
            <div key={n} style={{ position: 'absolute', left: 20 + i * 206, top: 18 + Math.abs(i - 1.5) * 12, width: 260, height: 300, borderRadius: 10, overflow: 'hidden', background: '#fff', boxShadow: shadow, opacity: Math.min(1, p * 1.6), transform: `rotate(${rot[i] * Math.min(1, p)}deg) translateY(${(1 - Math.min(1, p)) * 40}px)` }}>
              <Img src={A(`paper-0${n}-p1.png`)} style={{ position: 'absolute', left: -170 * (260 / 850), top: -190 * (260 / 850), width: 1191 * (260 / 850) }} />
              <div style={{ position: 'absolute', left: 10, bottom: 10, background: K.ink, color: '#fff', fontWeight: 800, fontSize: 20, padding: '4px 10px', borderRadius: 8 }}>Paper {n}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 360 }}>
        <Proof t={t} at={line - 0.2} src="gh-readme.png" srcW={1280} crop={[358, 238, 830, 44]} w={ZONE.w} url={GH} hi={line + 0.2}
          rects={[[370, 250, 800, 18]]} />
      </div>
      <Lower top={RAIL.y + 2}>
        <Pill t={t} at={pill} red size={28}>Found by Claude</Pill>
        <Pill t={t} at={pill2} size={28}>Proofs written by AI</Pill>
        <Pill t={t} at={attack} red size={28}>Quantum algorithms for lattices</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 6 · Part 6: "Is your bank in trouble?" then NOT TODAY ─────────────────────────────────────────────── */
export const NotTodayCard: React.FC<CardProps<{ no: number; pill: number }>> = ({ t, k = {} }) => {
  const { no = 1.2, pill = 2.0 } = k;
  const s = pop(t, no, 0.36);
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', textAlign: 'center' }}>Is your bank in trouble?</div>
      </In>
      <In t={t} at={0.25} style={{ position: 'absolute', left: (ZONE.w - 420) / 2, top: 120 }}><BankMini w={420} h={300} /></In>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 30, top: 200, width: 852, display: 'flex', justifyContent: 'center', transform: `rotate(-6deg) scale(${1.6 - 0.6 * Math.min(1, s)})`, opacity: Math.min(1, s * 1.6) }}>
          <div style={{ border: `10px solid ${K.red}`, borderRadius: 26, background: 'rgba(255,255,255,0.94)', color: K.red, fontWeight: 800, fontSize: 150, letterSpacing: '-0.03em', lineHeight: 1, padding: '18px 40px 26px', boxShadow: '0 24px 50px rgba(207,32,41,0.25)' }}>NOT TODAY</div>
        </div>
      )}
      <Lower top={RAIL.y + 26}><Pill t={t} at={pill} size={26}>Cloudflare: "Post-quantum cryptography is still safe"</Pill></Lower>
    </Zone>
  );
};

/* ── 7 · Part 7a: "galactic" on a starfield; the paper's own word ─────────────────────────────────────── */
export const GalacticCard: React.FC<CardProps<{ word: number; quote: number; pill: number }>> = ({ t, k = {} }) => {
  const { word = 0.3, quote = 1.1, pill = 1.9 } = k;
  const stars = Array.from({ length: 160 }, (_, i) => ({ x: random(`x${i}`) * ZONE.w, y: random(`y${i}`) * 560, r: 0.6 + random(`r${i}`) * 2.2, ph: random(`p${i}`) * 6 }));
  const w = eOut(ramp(t, word, 0.7));
  return (
    <Zone>
      <div style={{ width: ZONE.w, height: 560, borderRadius: 26, overflow: 'hidden', position: 'relative', background: 'radial-gradient(ellipse at 60% 45%, #2A1420 0%, #120A10 45%, #050505 100%)', boxShadow: '0 24px 50px rgba(0,0,0,0.3)' }}>
        <svg width={ZONE.w} height={560} style={{ position: 'absolute', inset: 0 }}>
          {stars.map((s, i) => <circle key={i} cx={(s.x + t * 8 * s.r) % ZONE.w} cy={s.y} r={s.r} fill="#fff" opacity={0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * 2 + s.ph))} />)}
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center', fontWeight: 800, fontStyle: 'italic', fontSize: 170, letterSpacing: `${-0.04 + 0.08 * (1 - w)}em`, color: '#fff', opacity: w, transform: `scale(${0.9 + 0.1 * w})`, textShadow: '0 0 40px rgba(255,107,115,0.55)' }}>galactic</div>
        <In t={t} at={quote} y={12} style={{ position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: 'rgba(255,255,255,0.1)', border: '1.5px solid rgba(255,255,255,0.25)', color: '#fff', borderRadius: 16, padding: '14px 24px', fontWeight: 600, fontSize: 28 }}>
            "The algorithms are <span style={{ color: '#FF6B73', fontWeight: 800 }}>galactic</span>": paper 1, abstract
          </div>
        </In>
      </div>
      <Lower top={RAIL.y + 2}><Pill t={t} at={pill} red size={28}>Not practical for ML-KEM or ML-DSA</Pill></Lower>
    </Zone>
  );
};

/* ── 8/9 · Parts 7b and 8: CIRG quote cards, typeset quote + the captured line ────────────────────────── */
const QuoteCard: React.FC<{ t: number; quote: React.ReactNode; proof: { src: string; crop: Rect; rects: Rect[] }; at: { proof: number; pill: number }; pill: string; red?: boolean }> = ({ t, quote, proof, at, pill, red }) => (
  <Zone>
    <In t={t} at={0.05}>
      <Box style={{ width: ZONE.w, padding: '30px 40px 28px', position: 'relative' }}>
        <div style={{ position: 'absolute', left: 26, top: -14, fontWeight: 800, fontSize: 130, color: K.red, lineHeight: 1 }}>“</div>
        <div style={{ fontWeight: 800, fontSize: 50, lineHeight: 1.12, letterSpacing: '-0.025em', marginTop: 34 }}>{quote}</div>
        <div style={{ marginTop: 20, fontWeight: 700, fontSize: 24, color: K.mid }}>Cryptography Incident Review Group · 30 Nov 2026</div>
      </Box>
    </In>
    <div style={{ position: 'absolute', left: 0, top: 380 }}>
      <Proof t={t} at={at.proof} src={proof.src} srcW={1280} crop={proof.crop} w={ZONE.w} url={CIRG} dark hi={at.proof + 0.4} rects={proof.rects} />
    </div>
    <Lower top={RAIL.y + 26}><Pill t={t} at={at.pill} red={red} size={30}>{pill}</Pill></Lower>
  </Zone>
);
export const CirgCostCard: React.FC<CardProps<{ proof: number; pill: number }>> = ({ t, k = {} }) => (
  <QuoteCard t={t} at={{ proof: k.proof ?? 1.0, pill: k.pill ?? 1.9 }} pill="Independent cryptographers"
    quote={<>requires <span style={{ color: K.red }}>vastly more computation</span> than the best previously known attacks</>}
    proof={{ src: 'cirg-cost.png', crop: [330, 312, 630, 106], rects: [[842, 320, 67, 21], [338, 344, 521, 21], [842, 368, 101, 21], [338, 392, 218, 21]] }} />
);
export const CirgRecommendCard: React.FC<CardProps<{ proof: number; pill: number }>> = ({ t, k = {} }) => (
  <QuoteCard t={t} at={{ proof: k.proof ?? 1.0, pill: k.pill ?? 1.9 }} pill="Keep moving to post-quantum" red
    quote={<>We recommend <span style={{ color: K.red }}>continuing the transition</span> to post-quantum cryptography.</>}
    proof={{ src: 'cirg-recommend.png', crop: [330, 312, 630, 106], rects: [[338, 320, 571, 21], [506, 368, 412, 21], [338, 392, 134, 21]] }} />
);

/* ── 10 · Part 9: the timeline. AI found it in Nov 2026; the big quantum computer: not yet ────────────── */
const STOPS: { when: string; what: string; red?: boolean; open?: boolean }[] = [
  { when: '16 Nov 2026', what: 'Shared with cryptographers' },
  { when: '30 Nov 2026', what: 'AI found it: papers out', red: true },
  { when: 'Today', what: 'Experts: keep the transition going (CIRG)' },
  { when: 'Not yet', what: 'A quantum computer big enough for this', open: true },
];
export const TimelineCard: React.FC<CardProps<{ draw: number; q: number }>> = ({ t, k = {} }) => {
  const { draw = 0.2, q = 2.1 } = k;
  const L = 400;
  const d = eOut(ramp(t, draw, 1.6));
  return (
    <Zone>
      <In t={t} at={0} y={12}><div style={{ fontWeight: 800, fontSize: 50, letterSpacing: '-0.025em' }}>The order things happened</div></In>
      <div style={{ position: 'absolute', left: 30, top: 96, width: 10, height: L, borderRadius: 5, background: K.line }} />
      <div style={{ position: 'absolute', left: 30, top: 96, width: 10, height: L * d, borderRadius: 5, background: K.ink }} />
      {STOPS.map((s, i) => {
        const y = 96 + (i / (STOPS.length - 1)) * (L - 20);
        const at = draw + (i / (STOPS.length - 1)) * 1.5;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 35 - 20, top: y - 10, width: 40, height: 40, borderRadius: 20, background: s.open ? '#fff' : s.red ? K.red : K.ink, border: s.open ? `4px dashed ${K.red}` : 'none', transform: `scale(${Math.min(1, pop(t, at, 0.3))})` }} />
            <In t={t} at={at} y={10} style={{ position: 'absolute', left: 84, top: y - 16 }}>
              <div style={{ fontWeight: 700, fontSize: 22, color: s.red || s.open ? K.red : K.mid, letterSpacing: '0.04em' }}>{s.when.toUpperCase()}</div>
              <div style={{ fontWeight: 800, fontSize: 34, letterSpacing: '-0.015em', maxWidth: 700 }}>{s.what}</div>
            </In>
          </div>
        );
      })}
      <Lower top={RAIL.y + 26}><Pill t={t} at={q} red size={30}>How fast does the next one arrive?</Pill></Lower>
    </Zone>
  );
};

/* ── 11 · Part 10: COMMENT LATTICE + the PDF cover. The keyword is on screen and in the caption. ─────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = pop(t, 0.05, 0.4);
  const word = 'LATTICE';
  const n = Math.floor(word.length * ramp(t, type, 0.6));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 620, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 108, letterSpacing: '-0.03em', lineHeight: 1.02, marginTop: 8 }}>LATTICE</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '36px 0 30px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 36, lineHeight: 1.25 }}>and I'll send you the plain English guide</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 628, top: 70 }}>
        <div style={{ width: 268, height: 400, background: K.cream, borderRadius: 14, boxShadow: shadow, transform: 'rotate(5deg)', padding: '26px 24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: K.red, letterSpacing: '0.1em' }}>FREE PDF</div>
          <div style={{ fontSize: 31, fontWeight: 800, lineHeight: 1.08, marginTop: 10, letterSpacing: '-0.02em' }}>Post-Quantum in Plain English</div>
          <svg width={220} height={120} style={{ marginTop: 18 }}>
            {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={14 + (i % 6) * 38 + Math.floor(i / 6) * 8} cy={12 + Math.floor(i / 6) * 24} r={4} fill={i === 14 ? K.red : K.ink} opacity={i === 14 ? 1 : 0.3} />)}
          </svg>
          {[0.85, 0.65, 0.75].map((w, i) => <div key={i} style={{ height: 9, width: `${w * 100}%`, background: i === 1 ? 'rgba(207,32,41,0.35)' : '#E2DCD0', borderRadius: 5, marginTop: 12 }} />)}
          <div style={{ position: 'absolute', bottom: 20, left: 24, fontSize: 15, fontWeight: 600, color: K.mid }}>Rozgaar Rhythms</div>
        </div>
      </In>
      <Lower top={RAIL.y + 2}>
        <In t={t} at={type - 0.3} y={14}>
          <div style={{ width: 700, height: 92, background: '#fff', borderRadius: 46, boxShadow: shadow, display: 'flex', alignItems: 'center', padding: '0 14px 0 34px', gap: 16 }}>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 800, color: n ? K.ink : K.soft }}>
              {n ? word.slice(0, n) : 'Add a comment…'}
              {n && n < word.length ? <span style={{ display: 'inline-block', width: 3, height: 36, background: K.ink, marginLeft: 3, verticalAlign: -4 }} /> : null}
            </div>
            <div style={{ background: n === word.length ? K.red : K.soft, color: '#fff', fontSize: 28, fontWeight: 800, padding: '16px 28px', borderRadius: 32 }}>Post</div>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/** In script order. `part` is the Flow part each card sits on. */
export const CARDS: { part: number; C: React.FC<{ t: number }>; seam: [string, string] }[] = [
  { part: 1, C: HookCard, seam: ['a faster way to', 'attack'] },
  { part: 2, C: EverydayCard, seam: ['your bank, your', 'passwords'] },
  { part: 3, C: QuantumCard, seam: ['a big enough', 'quantum computer'] },
  { part: 4, C: LatticeCard, seam: ['it is called', 'lattice'] },
  { part: 4, C: CloudflareCard, seam: ['most human', 'traffic'] },
  { part: 5, C: PapersCard, seam: ['four research', 'papers'] },
  { part: 6, C: NotTodayCard, seam: ['not', 'today'] },
  { part: 7, C: GalacticCard, seam: ['the paper calls it', 'galactic'] },
  { part: 7, C: CirgCostCard, seam: ['vastly more', 'computing'] },
  { part: 8, C: CirgRecommendCard, seam: ['keep', 'moving'] },
  { part: 9, C: TimelineCard, seam: ['how fast the', 'next one'] },
  { part: 10, C: CommentCard, seam: ['comment', 'below'] },
];
