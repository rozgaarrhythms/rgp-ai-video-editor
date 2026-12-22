// 088 Open Source App Stack: top-canvas cards for the 082/085/086/087 split (white grid canvas, Manvendra's 16:9 band
// below, captions on the seam). Same card family as 086/087 (Harness082 primitives: ink, #CF2029 light-ground
// red, Plus Jakarta Sans only), so the three read as a series. Reference reel used for beat order only.
// Every count, licence and quote is from proofs/SOURCES.md in the 088 folder (GitHub / GitLab APIs, 3 Dec 2026).
// Every screenshot is the product's own (its site or README), every logo its official org avatar.
// Running motif: the STACK RAIL at the foot of the canvas fills one logo per tool (parts 2 to 8), then in part 9
// the seven logos lift off the rail and snap into one stack diagram.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { Bar, Box, In, K, Lower, Mark, Pill, ProofWindow, RAIL, ZONE, Zone, eOut, pop, ramp, shadow } from '../Harness082/cards';

const BASE = 'stack088';
const A = (p: string) => staticFile(`${BASE}/${p}`);
type CardProps<T> = { t: number; k?: Partial<T> };

export type Tool = { id: string; name: string; logo: string };
export const STACK: Tool[] = [
  { id: 'coolify', name: 'Coolify', logo: 'coolify.png' },
  { id: 'pocketbase', name: 'PocketBase', logo: 'pocketbase.png' },
  { id: 'betterauth', name: 'Better Auth', logo: 'betterauth.png' },
  { id: 'umami', name: 'Umami', logo: 'umami.png' },
  { id: 'glitchtip', name: 'GlitchTip', logo: 'glitchtip.png' },
  { id: 'penpot', name: 'Penpot', logo: 'penpot.png' },
  { id: 'documenso', name: 'Documenso', logo: 'documenso.png' },
];

/* ── the stack rail: 7 slots under every card, left of the IG action rail (x 0 to 784 < RAIL.x) ─────────── */
const SLOT = 100, GAP = 14, RAIL_TOP = 628;
export const slotX = (i: number) => i * (SLOT + GAP);
const Logo: React.FC<{ src: string; size: number; style?: React.CSSProperties }> = ({ src, size, style }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.22, overflow: 'hidden', background: '#fff', boxShadow: shadow, flex: 'none', ...style }}>
    <Img src={A(src)} style={{ width: size, height: size, objectFit: 'cover', display: 'block' }} />
  </div>
);
/** `filled` logos sit in the rail; the newest one (index filled-1) pops in at `at`. `hidden` slots are drawn empty. */
export const StackRail: React.FC<{ t: number; filled: number; at?: number; hidden?: number[] }> = ({ t, filled, at = 0.6, hidden = [] }) => (
  <div style={{ position: 'absolute', left: 0, top: RAIL_TOP, width: slotX(7), height: SLOT }}>
    {STACK.map((tool, i) => {
      const on = i < filled && !hidden.includes(i);
      const isNew = i === filled - 1;
      const p = !on ? 0 : isNew ? pop(t, at, 0.36) : 1;
      return (
        <div key={tool.id} style={{ position: 'absolute', left: slotX(i), top: 0, width: SLOT, height: SLOT }}>
          <div style={{ position: 'absolute', inset: 0, borderRadius: 22, border: `3px dashed ${K.soft}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 34, color: K.soft, background: 'rgba(255,255,255,0.55)' }}>{i + 1}</div>
          {p > 0 ? (
            <div style={{ position: 'absolute', inset: 0, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * -40}px) scale(${0.7 + 0.3 * p})` }}>
              <Logo src={tool.logo} size={SLOT} style={isNew ? { boxShadow: `0 0 0 4px ${K.red}, 0 18px 40px rgba(207,32,41,0.25)` } : undefined} />
            </div>
          ) : null}
        </div>
      );
    })}
  </div>
);

/* ── 0 · Part 1: headline, seven paid tags stack up, get struck, one $0 stamp. Frame 0 is drawn. ─────────── */
const PAID = ['Hosting', 'Backend', 'Logins', 'Analytics', 'Errors', 'Design', 'E-sign'];
export const HookCard: React.FC<CardProps<{ mark: number; tags: number; strike: number; stamp: number; stars: number }>> = ({ t, k = {} }) => {
  const { mark = 0.35, tags = 0.45, strike = 1.55, stamp = 1.95, stars = 2.5 } = k;
  const s = t < stamp ? 0 : pop(t, stamp, 0.3);
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 60, lineHeight: 1.08, letterSpacing: '-0.03em', textAlign: 'center' }}>
        7 <Mark t={t} at={mark}>free</Mark> tools that replace<br />your paid app stack
      </div>
      <div style={{ position: 'absolute', left: 0, top: 170, width: ZONE.w, display: 'flex', flexWrap: 'wrap', gap: 16, justifyContent: 'center' }}>
        {PAID.map((p, i) => {
          const a = pop(t, tags + i * 0.1, 0.3);
          const x = eOut(ramp(t, strike + i * 0.04, 0.25));
          return (
            <div key={p} style={{ opacity: Math.min(1, a * 1.6) * (1 - 0.45 * x), transform: `translateY(${(1 - Math.min(1, a)) * 30}px) rotate(${(i % 2 ? 1.5 : -1.5)}deg)` }}>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, background: '#fff', boxShadow: shadow, borderRadius: 16, padding: '16px 24px 16px 20px' }}>
                <div style={{ width: 16, height: 16, borderRadius: 8, border: `3px solid ${K.soft}` }} />
                <span style={{ fontWeight: 700, fontSize: 32 }}>{p}</span>
                <span style={{ fontWeight: 800, fontSize: 32, color: K.mid }}>$/mo</span>
                <div style={{ position: 'absolute', left: 10, right: 10, top: '50%', height: 6, marginTop: -3, background: K.red, borderRadius: 3, transformOrigin: 'left center', transform: `scaleX(${x})` }} />
              </div>
            </div>
          );
        })}
      </div>
      {s > 0 ? (
        <div style={{ position: 'absolute', left: 0, width: ZONE.w, top: 395, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `rotate(-4deg) scale(${2 - Math.min(s, 1.04)})`, opacity: Math.min(1, s * 1.5), border: `8px solid ${K.red}`, borderRadius: 22, padding: '6px 30px 10px', color: K.red, background: 'rgba(255,255,255,0.94)', fontWeight: 800, fontSize: 76, letterSpacing: '-0.03em' }}>$0 · open source</div>
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 0, top: 540, width: ZONE.w, display: 'flex', justifyContent: 'center' }}>
        <Pill t={t} at={stars} size={26}>★ ~280K stars across the seven</Pill>
      </div>
      <StackRail t={t} filled={0} />
    </Zone>
  );
};

/* ── the swap card: PAID (struck, grey) → FREE (logo + name), proof on the left, star / licence / line right ── */
type Swap = { i: number; paid: string[]; stars: string; starsLabel?: string; lic: string; line: string; chips?: string[]; chipAt?: number[] };
/** Card-local beat times from the film (his words). Defaults are the board's 3.6 s timing. */
export type SK = { strike: number; swap: number; facts: number; shot: number; chips: number[]; x: number; y: number };
/** Star count rolls up from 0 and LANDS on the sourced figure (same decimals, same suffix) 0.9 s after it enters. */
const roll = (v: string, p: number) => {
  const m = /^([\d.]+)(K?)$/.exec(v); if (!m) return v;
  const dec = (m[1].split('.')[1] ?? '').length;
  return p >= 1 ? v : (parseFloat(m[1]) * p).toFixed(dec) + m[2];
};
const SwapBar: React.FC<{ t: number; s: Swap; strike: number; swap: number }> = ({ t, s, strike, swap }) => {
  const tool = STACK[s.i];
  const x = eOut(ramp(t, strike, 0.3));
  const p = pop(t, swap, 0.34);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 118 }}>
      <In t={t} at={0} style={{ width: 400 }}>
        <Box style={{ height: 118, padding: '14px 22px', boxSizing: 'border-box', background: '#F3F2EF', boxShadow: `0 0 0 1.5px ${K.line}` }}>
          <div style={{ fontWeight: 700, fontSize: 20, color: K.mid, letterSpacing: '0.08em' }}>PAID</div>
          <div style={{ position: 'relative', display: 'inline-block', marginTop: 6 }}>
            <span style={{ fontWeight: 800, fontSize: Math.min(40, Math.floor(352 / (s.paid.join(' / ').length * 0.56))), color: K.mid, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{s.paid.join(' / ')}</span>
            <div style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 5, background: K.red, borderRadius: 3, transformOrigin: 'left center', transform: `scaleX(${x})` }} />
          </div>
        </Box>
      </In>
      <div style={{ fontWeight: 800, fontSize: 56, color: x > 0.5 ? K.red : K.soft, width: 50, textAlign: 'center' }}>→</div>
      <div style={{ flex: 1, opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * Math.min(p, 1.06)})`, transformOrigin: 'left center' }}>
        <Box style={{ height: 118, padding: '0 22px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, boxShadow: `0 0 0 3px ${K.ink}, 0 18px 40px rgba(0,0,0,0.12)` }}>
          <Logo src={tool.logo} size={80} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 20, color: K.red, letterSpacing: '0.08em' }}>FREE · OPEN SOURCE</div>
            <div style={{ fontWeight: 800, fontSize: 50, letterSpacing: '-0.03em', lineHeight: 1.05 }}>{tool.name}</div>
          </div>
        </Box>
      </div>
    </div>
  );
};
const Facts: React.FC<{ t: number; s: Swap; at: number }> = ({ t, s, at }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 326 }}>
    <In t={t} at={at}>
      <Box style={{ padding: '18px 22px' }}>
        <div style={{ fontWeight: 700, fontSize: 19, color: K.mid, letterSpacing: '0.06em' }}>{s.starsLabel ?? 'GITHUB STARS'}</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
          <span style={{ fontSize: 46, color: K.red, lineHeight: 1 }}>★</span>
          <span style={{ fontWeight: 800, fontSize: 66, letterSpacing: '-0.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{roll(s.stars, eOut(ramp(t, at + 0.1, 0.8)))}</span>
        </div>
        <div style={{ fontWeight: 600, fontSize: 18, color: K.mid, marginTop: 6 }}>as of 3 Dec 2026</div>
      </Box>
    </In>
    <In t={t} at={at + 0.2}>
      <div style={{ display: 'inline-block', background: K.ink, color: '#fff', fontWeight: 800, fontSize: 28, padding: '10px 20px', borderRadius: 14 }}>{s.lic}</div>
    </In>
    <In t={t} at={at + 0.4}>
      <Box style={{ padding: '16px 20px' }}>
        <div style={{ fontWeight: 800, fontSize: 30, lineHeight: 1.15, letterSpacing: '-0.02em' }}>{s.line}</div>
        {s.chips ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {s.chips.map((c, n) => {
              const on = t >= (s.chipAt?.[n] ?? at + 0.7 + n * 0.2);
              return <span key={c} style={{ fontWeight: 800, fontSize: 22, padding: '6px 14px', borderRadius: 10, background: on ? K.red : '#F1F0EC', color: on ? '#fff' : K.mid }}>{c}</span>;
            })}
          </div>
        ) : null}
      </Box>
    </In>
  </div>
);
const Shot: React.FC<{ t: number; at: number; src: string; url: string; h?: number; pos?: string; children?: React.ReactNode }> = ({ t, at, src, url, h = 400, pos = 'top left', children }) => (
  <In t={t} at={at}>
    <div style={{ width: 566, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff', position: 'relative' }}>
      <Bar label={url} />
      <div style={{ position: 'relative', height: h - 42 }}>
        <Img src={A(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, display: 'block' }} />
        {children}
      </div>
    </div>
  </In>
);
const SwapCard: React.FC<{ t: number; s: Swap; left: React.ReactNode; k?: Partial<SK> }> = ({ t, s, left, k = {} }) => {
  const { strike = 0.35, swap = 0.6, facts = 1.1 } = k;
  return (
  <Zone>
    <SwapBar t={t} s={s} strike={strike} swap={swap} />
    <div style={{ position: 'absolute', left: 0, top: 140, width: ZONE.w, display: 'flex', gap: 20, alignItems: 'flex-start' }}>
      {left}
      <Facts t={t} s={s} at={facts} />
    </div>
    <StackRail t={t} filled={s.i + 1} at={swap + 0.2} />
  </Zone>
  );
};
type TP = { t: number; k?: Partial<SK> };

/* ── 1 · Part 2: Coolify ─────────────────────────────────────────────────────────────────────────────── */
export const CoolifyCard: React.FC<TP> = ({ t, k = {} }) => (
  <SwapCard t={t} k={k} s={{ i: 0, paid: ['Vercel', 'Heroku', 'Netlify'], stars: '67.6K', lic: 'Apache-2.0', line: '360+ one-click services', chips: ['sites', 'databases', 'full apps'], chipAt: k.chips }}
    left={<Shot t={t} at={k.shot ?? 0.85} src="ui-coolify.png" url="coolify.io · your own server" />} />
);

/* ── 2 · Part 3: PocketBase ──────────────────────────────────────────────────────────────────────────── */
export const PocketBaseCard: React.FC<TP> = ({ t, k = {} }) => (
  <SwapCard t={t} k={k} s={{ i: 1, paid: ['Firebase'], stars: '61.6K', lic: 'MIT', line: 'Realtime backend in 1 file', chips: ['realtime', 'SQLite', 'files + users'], chipAt: k.chips }}
    left={<Shot t={t} at={k.shot ?? 0.85} src="ui-pocketbase.png" url="pocketbase.io · admin dashboard" />} />
);

/* ── 3 · Part 4: Better Auth. No app UI (it is a library), so its own install code is the picture ─────── */
const AUTH: [string, number?][] = [
  ['import { betterAuth } from "better-auth";'], [''], ['export const auth = betterAuth({'],
  ['  emailAndPassword: { enabled: true },', 0], ['  socialProviders: {', 1], ['    github: { clientId, clientSecret },', 1],
  ['  },'], ['  plugins: [ /* 2FA */ ],', 2], ['});'],
];
export const BetterAuthCard: React.FC<TP> = ({ t, k = {} }) => {
  const at = k.shot ?? 0.85, lit = k.chips ?? [1.8, 2.0, 2.2];
  return (
    <SwapCard t={t} k={k} s={{ i: 2, paid: ['Auth0', 'Clerk'], stars: '31.0K', lic: 'MIT', line: 'Lives inside your own code', chips: ['email', 'social', '2FA'], chipAt: k.chips }}
      left={
        <In t={t} at={at}>
          <div style={{ width: 566, height: 400, borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
            <Bar label="auth.ts · your repo" dark />
            <div style={{ padding: '16px 22px' }}>
              {AUTH.map(([l, c], n) => {
                const on = c !== undefined && t >= lit[c];
                return (
                  <div key={n} style={{ fontSize: 22, fontWeight: 600, lineHeight: '36px', whiteSpace: 'pre', padding: '0 8px', borderRadius: 8, opacity: ramp(t, at + 0.1 + n * 0.05, 0.15),
                    background: on ? 'rgba(207,32,41,0.9)' : 'transparent', color: on ? '#fff' : c !== undefined ? '#F2F2F2' : '#9FB7C9' }}>{l || ' '}</div>
                );
              })}
            </div>
          </div>
        </In>
      } />
  );
};

/* ── 4 · Part 5: Umami ───────────────────────────────────────────────────────────────────────────────── */
export const UmamiCard: React.FC<TP> = ({ t, k = {} }) => (
  <SwapCard t={t} k={k} s={{ i: 3, paid: ['Google Analytics'], stars: '40.6K', lic: 'MIT', line: 'No cookies, no surveillance' }}
    left={<Shot t={t} at={k.shot ?? 0.85} src="ui-umami.png" url="umami.is · dashboard" />} />
);

/* ── 5 · Part 6: GlitchTip. Same Sentry SDK, only the DSN line changes. On GitLab, so GitLab stars ────── */
const SENTRY = ['import * as Sentry from "@sentry/browser";', '', 'Sentry.init({', '  dsn: DSN,', '  tracesSampleRate: 0.01,', '});'];
export const GlitchTipCard: React.FC<TP> = ({ t, k = {} }) => {
  const at = k.shot ?? 0.85, flip = k.x ?? 1.7, proof = k.y ?? 2.1;
  const f = eOut(ramp(t, flip, 0.35));
  return (
    <SwapCard t={t} k={k} s={{ i: 4, paid: ['Sentry'], stars: '370', starsLabel: 'GITLAB STARS', lic: 'MIT', line: 'Sentry API compatible' }}
      left={
        <div style={{ width: 566 }}>
          <In t={t} at={at}>
            <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
              <Bar label="main.js · same Sentry SDK" dark />
              <div style={{ padding: '14px 22px 18px' }}>
                {SENTRY.map((l, n) => {
                  const dsn = l.includes('DSN');
                  return (
                    <div key={n} style={{ fontSize: 21, fontWeight: 600, lineHeight: '38px', whiteSpace: 'pre', padding: '0 8px', borderRadius: 8, opacity: ramp(t, at + 0.1 + n * 0.05, 0.15),
                      background: dsn ? `rgba(207,32,41,${0.9 * f})` : 'transparent', color: '#F2F2F2' }}>
                      {dsn ? <>  dsn: <span style={{ color: f > 0.5 ? '#fff' : '#9FB7C9' }}>{f > 0.5 ? '"YOUR_GLITCHTIP_DSN"' : '"YOUR_SENTRY_DSN"'}</span>,{f > 0.5 ? <span style={{ fontSize: 18, fontWeight: 800 }}>   only change</span> : null}</> : (l || ' ')}
                    </div>
                  );
                })}
              </div>
            </div>
          </In>
          <div style={{ marginTop: 16 }}>
            <ProofWindow t={t} at={proof} base={BASE} src="glitchtip-gitlab.png" crop={[461, 389, 312, 28]} w={566} hi={proof + 0.3}
              rects={[[466, 396, 301, 17]]} url="gitlab.com/glitchtip/glitchtip-backend" />
          </div>
        </div>
      } />
  );
};

/* ── 6 · Part 7: Penpot ──────────────────────────────────────────────────────────────────────────────── */
export const PenpotCard: React.FC<TP> = ({ t, k = {} }) => (
  <SwapCard t={t} k={k} s={{ i: 5, paid: ['Figma'], stars: '63.1K', lic: 'MPL-2.0', line: 'Design platform, right in your browser' }}
    left={<Shot t={t} at={k.shot ?? 0.85} src="ui-penpot.png" url="penpot.app · design canvas" pos="center" />} />
);

/* ── 7 · Part 8: Documenso. Its own signing screen, a signature field writes itself in ─────────────────── */
const SIG = 'M8 52 C 20 10, 34 10, 30 46 C 28 66, 46 30, 58 28 C 70 26, 60 56, 74 50 C 86 44, 92 24, 104 30 C 114 36, 106 58, 122 50 C 136 42, 148 30, 170 34 L 200 30';
export const DocumensoCard: React.FC<TP> = ({ t, k = {} }) => {
  const d0 = k.x ?? 1.7, draw = eOut(ramp(t, d0, 0.9));
  return (
    <SwapCard t={t} k={k} s={{ i: 6, paid: ['DocuSign'], stars: '16.0K', lic: 'AGPL-3.0', line: 'The open source DocuSign alternative' }}
      left={
        <Shot t={t} at={k.shot ?? 0.85} src="ui-documenso.png" url="documenso.com · sign a document">
          <div style={{ position: 'absolute', left: 300, top: 250, width: 240, height: 96, background: '#fff', borderRadius: 12, border: `3px solid ${draw >= 1 ? K.red : K.ink}`, boxShadow: '0 14px 30px rgba(0,0,0,0.18)', opacity: ramp(t, d0 - 0.3, 0.2) }}>
            <div style={{ position: 'absolute', left: 12, top: 6, fontWeight: 700, fontSize: 16, color: K.mid }}>Signature</div>
            <svg width={220} height={80} style={{ position: 'absolute', left: 10, top: 12 }}>
              <path d={SIG} fill="none" stroke="#1B3FA0" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
            </svg>
            {draw >= 1 ? <div style={{ position: 'absolute', right: -14, top: -14, width: 34, height: 34, borderRadius: 17, background: K.red, color: '#fff', fontWeight: 800, fontSize: 22, display: 'grid', placeItems: 'center' }}>✓</div> : null}
          </div>
        </Shot>
      } />
  );
};

/* ── 8 · Part 9: Claude Code types the ask; the seven logos lift off the rail into one stack ──────────── */
const ASK = 'wire Coolify, PocketBase, Better Auth, Umami, GlitchTip, Penpot and Documenso into one app';
// diagram slots in Zone coords: [x, y, size]
const DIAG: Record<string, [number, number, number]> = {
  penpot: [40, 242, 84], betterauth: [430, 242, 84],
  pocketbase: [40, 360, 84], umami: [262, 360, 84], glitchtip: [484, 360, 84], documenso: [706, 360, 84],
  coolify: [40, 478, 84],
};
export const ClaudeCard: React.FC<CardProps<{ type: number; lift: number }>> = ({ t, k = {} }) => {
  const { type = 0.2, lift = 1.5 } = k;
  const n = Math.floor(ASK.length * ramp(t, type, 1.2));
  const lab = (x: number, y: number, s: string, at: number, w = 160) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontWeight: 800, fontSize: 24, lineHeight: 1.1, opacity: ramp(t, at, 0.2) }}>{s}</div>
  );
  const order = ['coolify', 'pocketbase', 'betterauth', 'umami', 'glitchtip', 'penpot', 'documenso'];
  return (
    <Zone>
      <In t={t} at={0.02}>
        <div style={{ width: ZONE.w, borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="Claude Code" dark />
          <div style={{ padding: '18px 26px 22px', minHeight: 150 }}>
            <div style={{ fontSize: 32, fontWeight: 700, color: '#F2F2F2', lineHeight: 1.35 }}>
              <span style={{ color: '#D97757', fontWeight: 800 }}>&gt; </span>{ASK.slice(0, n)}{n < ASK.length ? <span style={{ background: '#F2F2F2' }}>&nbsp;</span> : null}
            </div>
          </div>
        </div>
      </In>
      {/* the diagram frame: design + your app, the services, Coolify under everything */}
      <div style={{ position: 'absolute', left: 0, top: 230, width: ZONE.w, height: 344, opacity: ramp(t, lift - 0.2, 0.3) }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 380, height: 108, borderRadius: 18, border: `2.5px dashed ${K.soft}` }} />
        <div style={{ position: 'absolute', left: 392, top: 0, width: 520, height: 108, borderRadius: 18, background: '#fff', boxShadow: `0 0 0 3px ${K.ink}` }} />
        <div style={{ position: 'absolute', left: 0, top: 118, width: ZONE.w, height: 108, borderRadius: 18, background: '#fff', boxShadow: shadow }} />
        <div style={{ position: 'absolute', left: 0, top: 236, width: ZONE.w, height: 108, borderRadius: 18, background: K.ink }} />
      </div>
      {lab(140, 270, 'Penpot designs it', lift + 0.9, 220)}
      {lab(530, 252, 'your app', lift + 0.9, 360)}
      {lab(530, 282, 'Better Auth inside', lift + 1.0, 360)}
      {lab(132, 388, 'data', lift + 1.0, 120)}{lab(354, 388, 'traffic', lift + 1.0, 120)}{lab(576, 388, 'errors', lift + 1.0, 120)}{lab(798, 388, 'sign', lift + 1.0, 110)}
      <div style={{ position: 'absolute', left: 140, top: 502, fontWeight: 800, fontSize: 30, color: '#fff', opacity: ramp(t, lift + 1.0, 0.2) }}>Coolify hosts all of it on your server</div>
      {order.map((id, i) => {
        const tool = STACK.find((s) => s.id === id)!;
        const ri = STACK.indexOf(tool);
        const [dx, dy, ds] = DIAG[id];
        const p = eOut(ramp(t, lift + i * 0.1, 0.5));
        const x = slotX(ri) + (dx - slotX(ri)) * p, y = RAIL_TOP + (dy - RAIL_TOP) * p - Math.sin(Math.PI * p) * 60;
        const s = SLOT + (ds - SLOT) * p;
        return <Logo key={id} src={tool.logo} size={s} style={{ position: 'absolute', left: x, top: y, zIndex: 2 }} />;
      })}
      {t < lift ? <StackRail t={t} filled={7} at={-1} /> : <StackRail t={t} filled={0} />}
    </Zone>
  );
};

/* ── 9 · Part 10: COMMENT STACK. The keyword is on screen and in the caption, never spoken. ─────────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = t <= 0 ? 1 : pop(t, 0.05, 0.4);
  const word = 'STACK';
  const n = Math.floor(word.length * ramp(t, type, 0.5));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 600, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * Math.min(p, 1.05)})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 150, letterSpacing: '-0.04em', lineHeight: 1.0, marginTop: 8 }}>STACK</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '30px 0 28px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25 }}>and I'll share the full stack + my setup guide with you</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 612, top: 60 }}>
        <div style={{ width: 290, borderRadius: 10, overflow: 'hidden', boxShadow: shadow, transform: 'rotate(5deg)', background: '#fff' }}>
          <Img src={A('guide-cover.png')} style={{ width: 290, display: 'block' }} />
        </div>
      </In>
      <Lower top={RAIL.y + 2}>
        <In t={t} at={type - 0.3} y={14}>
          <div style={{ width: 700, height: 92, background: '#fff', borderRadius: 46, boxShadow: shadow, display: 'flex', alignItems: 'center', padding: '0 14px 0 34px', gap: 16 }}>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 800, color: n ? K.ink : K.soft }}>{n ? word.slice(0, n) : 'Add a comment…'}</div>
            <div style={{ background: n === word.length ? K.red : K.soft, color: '#fff', fontSize: 28, fontWeight: 800, padding: '16px 28px', borderRadius: 32 }}>Post</div>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

export const CARDS: React.FC<{ t: number; k?: object }>[] = [
  HookCard, CoolifyCard, PocketBaseCard, BetterAuthCard, UmamiCard, GlitchTipCard, PenpotCard, DocumensoCard, ClaudeCard, CommentCard,
];
