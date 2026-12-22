import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import { Chip, Clip, Counter, Eyebrow, Node, Packets, Pill, Typed, Wire, Window, mono, ramp } from '../Type7/primitives';
import { poly } from '../Type7/geometry';
import type { SceneProps } from '../Type7/shell';

/*
 * Type 5, In-Frame Motion, dark stage: 011 Apple Design's grammar.
 *   off     the whole frame (Type 5's `motion`)
 *   wide    the band above the card, y 292 to 800
 *   square  a top chip on the card edge + a lower third, y 1126 to 1376
 *   tall    the lower third only
 * Times inside a scene are WORD time minus beat start (data/transcript.json).
 * The retry-loop session that runs through 01, 02 and 03 is claude-mem.ai's
 * own example, so the motion tells the product's story, not an invented one.
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => staticFile(`claudemem/${p}`);
const sec = (f: number) => f / FPS;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const REPO = 'github.com/thedotmack/claude-mem';
const tint = (pct: number) => `color-mix(in srgb, ${C.red} ${pct}%, transparent)`;

const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.3 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 90, height: LOW.h + 90 + (CARD.bottom - LOW.top - LOW.h),
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.86) 38%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}>
        {children}
      </div>
    </>
  );
};

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.35 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px">{children}</Chip>
  </div>
);

/** The list's spine: No. NN and the item's name, as Melies and Apple set it. */
const Section: React.FC<{ f: number; n: string; name: string; x?: number; y?: number; enter?: number; sub?: string }> = ({
  f, n, name, x = 60, y = 250, enter = 0, sub,
}) => {
  const t = ramp(f, enter, 0.35, EASE.back);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ ...mono(30, C.red, '0.1em'), marginTop: 14 }}>No.</span>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, lineHeight: 0.82, color: C.ink, letterSpacing: '-0.04em' }}>{n}</span>
      </div>
      <div style={{ ...mono(34, C.ink, '0.14em'), marginTop: 18, fontWeight: 700 }}>{name}</div>
      {sub ? <div style={{ ...mono(22, C.muted, '0.12em'), marginTop: 10 }}>{sub}</div> : null}
    </div>
  );
};

/** A terminal row: glyph, text, optional right-hand note. */
const Row: React.FC<{ k: string; text: string; note?: string; color?: string; size?: number; style?: React.CSSProperties }> = ({
  k, text, note, color = C.muted, size = 27, style,
}) => (
  <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, whiteSpace: 'nowrap', ...style }}>
    <span style={mono(size, k === '>' || k === '$' ? C.red : C.dim, '0')}>{k}</span>
    <span style={{ ...mono(size, color, '0.01em'), flex: 1 }}>{text}</span>
    {note ? <span style={mono(size - 4, C.dim, '0.02em')}>{note}</span> : null}
  </div>
);

/* ═══════════════════════════ HOOK 0.00-2.45 (wide) */
/* 'forgets' 0.52, 'everything' 0.96, 'close' 1.92. A red scan erases the
   session line by line, then the window shuts. */
const SESSION = [
  { k: '>', t: 'fix the retry loop in checkout', c: C.ink },
  { k: '●', t: 'Read   src/retry.ts', c: C.muted },
  { k: '●', t: 'Edit   src/retry.ts', n: '+12 −4', c: C.muted },
  { k: '●', t: 'Bash   npm test', n: '✓ 14 passed', c: C.muted },
  { k: '✻', t: 'Backoff now runs inside the transaction.', c: C.ink },
];
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const WH = BAND.bottom - BAND.top;
  const ROW0 = 34, RH = 64;
  const scan = ramp(f, 0.96, 0.9, EASE.inOut);
  const scanY = ROW0 - 10 + scan * (SESSION.length * RH + 20);
  const shut = ramp(f, 1.92, 0.28, EASE.inOut);
  const after = ramp(f, 2.02, 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="CLAUDE CODE · ONE SESSION" at={-0.3} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - shut, transform: `scaleY(${1 - 0.85 * shut})`, transformOrigin: `540px ${BAND.top + WH / 2}px` }}>
        <Window f={f} x={60} y={BAND.top} w={960} h={WH} label="claude · ~/checkout-api" at={-0.35}>
          {SESSION.map((r, i) => {
            const e = Math.max(0, Math.min(1, (scanY - (ROW0 + i * RH + 18)) / 46));
            const on = ramp(f, -0.2 + i * 0.1, 0.25);
            return (
              <Row key={i} k={r.k} text={r.t} note={r.n} color={r.c} style={{
                position: 'absolute', left: 34, right: 34, top: ROW0 + i * RH,
                opacity: on * (1 - e), transform: `translateX(${-24 * e}px)`, filter: e > 0 ? `blur(${5 * e}px)` : undefined,
              }} />
            );
          })}
          {scan > 0 && scan < 1 ? (
            <div style={{ position: 'absolute', left: 0, right: 0, top: scanY, height: 3, background: C.red, boxShadow: `0 0 22px 4px ${tint(55)}` }} />
          ) : null}
          <div style={{ position: 'absolute', left: 34, right: 34, top: WH - 48 - 66, display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={mono(22, C.dim, '0.2em')}>CONTEXT</span>
            <div style={{ flex: 1, height: 10, border: `1.5px solid ${C.faint}`, borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${72 * (1 - scan)}%`, height: '100%', background: scan > 0 ? C.red : C.hair }} />
            </div>
            <span style={{ ...mono(22, scan > 0.98 ? C.red : C.muted, '0.06em'), fontVariantNumeric: 'tabular-nums', width: 70, textAlign: 'right' }}>{Math.round(72 * (1 - scan))}%</span>
          </div>
        </Window>
      </div>
      {after > 0 ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: BAND.top + WH / 2 - 60, textAlign: 'center', opacity: Math.min(1, after * 2), transform: `scale(${1.3 - 0.3 * after})` }}>
          <div style={{ ...mono(24, C.dim, '0.24em'), marginBottom: 18 }}>SESSION CLOSED</div>
          <Chip size={40} pad="12px 26px">NEXT SESSION STARTS AT ZERO</Chip>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ THE REPO 2.45-6.15 (off) */
/* 'free' 0.29, 'fixes' 0.71, '96,000' 1.83, 'stars' 2.73, 'GitHub' 3.21. The
   counter and the chart frame arrive on 'fixes'; the curve draws from '96,000'. The capture shows
   96.6k; the counter lands on the API's exact 96,560 (6 Oct 2026). */
export const Stars: React.FC<SceneProps> = ({ f }) => {
  const free = ramp(f, 0.29, 0.28, EASE.back);
  const ring = ramp(f, 1.83, 0.35, EASE.back);
  const c = ramp(f, 1.83, 0.9, EASE.out);
  const wipe = ramp(f, 1.83, 1.2, EASE.inOut);
  return (
    <S>
      <Eyebrow f={f} text="THE FIX · OPEN SOURCE" />
      <Window f={f} x={60} y={262} w={960} h={560} label={REPO} at={0}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 960, transform: `scale(${1 + 0.012 * sec(f)})`, transformOrigin: '93% 10%' }}>
          <Img src={M('repo-top.png')} style={{ width: 960, display: 'block' }} />
          <div style={{
            position: 'absolute', left: 848, top: 53, width: 94, height: 32, borderRadius: 8, border: `3px solid ${C.red}`,
            opacity: ring, transform: `scale(${1.5 - 0.5 * ring})`, boxShadow: `0 0 26px ${tint(60)}`,
          }} />
        </div>
      </Window>
      {free > 0 ? (
        <div style={{ position: 'absolute', left: 770, top: 748, zIndex: 5, transform: `rotate(-6deg) scale(${1.6 - 0.6 * free})`, opacity: Math.min(1, free * 2) }}>
          <Chip size={60} pad="10px 30px">FREE</Chip>
        </div>
      ) : null}
      <div style={{ position: 'absolute', left: 60, top: 884, ...mono(24, C.dim, '0.22em'), opacity: ramp(f, 0.71, 0.3) }}>GITHUB STARS</div>
      <div style={{ position: 'absolute', left: 56, top: 928, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.35 + 0.65 * ramp(f, 1.75, 0.15) - 0.35 * (1 - ramp(f, 0.71, 0.3)) }}>
        <span style={{ color: C.amber, fontSize: 84, lineHeight: 1 }}>&#9733;</span>
        <Counter t={c} to={96560} size={112} color={c > 0.99 ? C.red : C.ink} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1072, display: 'flex', gap: 12 }}>
        <Pill t={ramp(f, 0.55, 0.3)} size={24} color={C.ink}>APACHE-2.0</Pill>
        <Pill t={ramp(f, 0.7, 0.3)} size={24}>8.5K FORKS</Pill>
      </div>
      <Window f={f} x={540} y={884} w={480} h={368} label="star-history.com" at={0.8}>
        <Img src={M('stars.png')} style={{ position: 'absolute', left: 0, top: 0, width: 480, clipPath: `inset(0 ${100 - 100 * wipe}% 0 0)` }} />
      </Window>
    </S>
  );
};

/* ═══════════════════════════ NAME 6.15-7.12 (tall) */
/* 'Claude-Mem' 0.45. The repo's own dark-mode wordmark. */
export const Name: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0.36, 0.35, EASE.back);
  return (
    <S>
      <Lower f={f} at={0.0}>
        <div style={{ marginTop: 40, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 14}px) scale(${0.92 + 0.08 * t})`, transformOrigin: 'left center' }}>
          <Img src={M('logo.png')} style={{ width: 560, height: 102 }} />
        </div>
        <div style={{ ...mono(24, C.muted, '0.18em'), marginTop: 24, opacity: ramp(f, 0.5, 0.3) }}>PERSISTENT MEMORY FOR CLAUDE CODE</div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ 01 RECORDS 7.12-10.04 (off) */
/* 'quietly' 0.50, 'records' 0.82, 'everything' 1.22, 'Claude' 1.58,
   'does' 1.94, 'project' 2.34. Each tool call is logged as an observation
   (PostToolUse hook -> worker -> SQLite, per the README). */
const LOG = [
  { at: 0.50, id: '#138', tool: 'Read', obj: 'src/retry.ts', note: '' },
  { at: 0.82, id: '#139', tool: 'Edit', obj: 'src/retry.ts', note: '+12 −4' },
  { at: 1.22, id: '#140', tool: 'Bash', obj: 'npm test', note: '✓ 14 passed' },
  { at: 1.58, id: '#141', tool: 'Edit', obj: 'src/retry.ts', note: 'max 3 attempts' },
  { at: 1.94, id: '#142', tool: 'Decision', obj: 'retry policy for checkout', note: '' },
];
const CC = { x: 60, y: 660, w: 330, h: 110 };
const WK = { x: 690, y: 660, w: 330, h: 110 };
export const One: React.FC<SceneProps> = ({ f }) => {
  const wire = poly([{ x: CC.x + CC.w, y: CC.y + CC.h / 2 }, { x: WK.x, y: WK.y + WK.h / 2 }]);
  const n = LOG.filter((l) => sec(f) >= l.at).length;
  return (
    <S>
      <Section f={f} n="01" name="RECORDS IT ALL" sub="QUIETLY · VIA 5 HOOKS" />
      <Window f={f} x={560} y={262} w={460} h={307} label="claude-mem · memory stream" at={0.1}>
        <Clip src="claudemem/stream.mp4" f={f} srcIn={1.0} />
      </Window>
      <Node {...CC} label="CLAUDE CODE" sub="your session" t={ramp(f, 0.15, 0.3)} strong />
      <Node {...WK} label="CLAUDE-MEM" sub="worker · sqlite" t={ramp(f, 0.3, 0.3)} accent={C.red} strong />
      <Wire path={wire} t={ramp(f, 0.35, 0.3)} color={C.hair} arrow />
      <Packets path={wire} f={f} n={3} speed={1.1} t={ramp(f, 0.5, 0.2)} />
      <div style={{ position: 'absolute', left: CC.x + CC.w, width: WK.x - CC.x - CC.w, top: CC.y - 8, textAlign: 'center', opacity: ramp(f, 0.45, 0.3) }}>
        <Pill size={21} color={C.ink}>PostToolUse</Pill>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 820, width: 960, height: 460, boxSizing: 'border-box', border: `1.5px solid ${C.faint}`, borderRadius: 10, background: C.panel, opacity: ramp(f, 0.3, 0.3) }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 30px', borderBottom: `1.5px solid ${C.faint}` }}>
          <span style={mono(22, C.dim, '0.22em')}>OBSERVATIONS</span>
          <span style={{ ...mono(26, n ? C.red : C.dim, '0.04em'), fontVariantNumeric: 'tabular-nums' }}>{n} captured</span>
        </div>
        {LOG.map((l, i) => {
          const t = ramp(f, l.at, 0.22);
          const hot = 1 - ramp(f, l.at + 0.25, 0.5);
          return (
            <div key={l.id} style={{
              position: 'absolute', left: 16, right: 16, top: 78 + i * 74, height: 62, borderRadius: 8, padding: '0 16px',
              display: 'flex', alignItems: 'center', gap: 22, opacity: t, transform: `translateY(${(1 - t) * -16}px)`,
              background: hot > 0 && t > 0 ? tint(18 * hot) : 'transparent', border: `1.5px solid ${hot > 0.1 && t > 0 ? C.red : 'transparent'}`,
            }}>
              <span style={mono(22, C.dim, '0.04em')}>{l.id}</span>
              <span style={{ ...mono(26, C.ink, '0.02em'), fontWeight: 700, width: 150 }}>{l.tool}</span>
              <span style={{ ...mono(26, C.muted, '0.01em'), flex: 1 }}>{l.obj}</span>
              <span style={mono(22, C.dim, '0.02em')}>{l.note}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1310, display: 'flex', justifyContent: 'center' }}>
        <Chip t={ramp(f, 2.3, 0.3, EASE.back)} size={28} pad="8px 18px">AUTOMATIC · IN THE BACKGROUND</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 02 COMPRESSES 10.04-12.15 (square) */
/* 'compresses' 0.46, 'into' 1.08, 'short summaries' 1.26-1.54. Five raw
   observations collapse into one line. */
export const Two: React.FC<SceneProps> = ({ f }) => {
  const k = ramp(f, 0.46, 0.55, EASE.inOut);
  const card = ramp(f, 1.0, 0.3, EASE.back);
  return (
    <S>
      <TopChip f={f} at={0.1}>02  COMPRESSES</TopChip>
      <Lower f={f} at={0.0}>
        <div style={{ ...mono(22, C.dim, '0.22em'), marginTop: 22 }}>
          5 OBSERVATIONS <span style={{ color: C.red }}>→</span> 1 SUMMARY
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 20 }}>
          <div style={{ position: 'relative', width: 250, height: 156, flexShrink: 0 }}>
            {LOG.map((l, i) => {
              const y0 = i * 32, y1 = 62;
              return (
                <div key={l.id} style={{
                  position: 'absolute', left: 0, width: 250, top: y0 + (y1 - y0) * k, height: 24, borderRadius: 4,
                  border: `1.5px solid ${C.faint}`, background: 'rgba(255,255,255,0.04)', padding: '0 10px', boxSizing: 'border-box',
                  display: 'flex', alignItems: 'center', gap: 10, opacity: 1 - 0.75 * k, transform: `scaleX(${1 - 0.35 * k})`, transformOrigin: 'left center',
                }}>
                  <span style={{ ...mono(15, C.ink, '0.02em'), fontWeight: 700 }}>{l.tool}</span>
                  <span style={mono(15, C.dim, '0')}>{l.obj}</span>
                </div>
              );
            })}
          </div>
          <div style={{ ...mono(40, C.dim, '0'), opacity: ramp(f, 0.8, 0.25) }}>→</div>
          <div style={{
            flex: 1, borderRadius: 12, border: `2px solid ${C.red}`, background: 'rgba(8,8,10,0.9)', padding: '18px 24px',
            opacity: Math.min(1, card * 2), transform: `scale(${0.9 + 0.1 * card})`, transformOrigin: 'left center',
          }}>
            <Chip size={20} pad="5px 12px">SUMMARY</Chip>
            <div style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 29, color: C.ink, lineHeight: 1.3, marginTop: 12, minHeight: 76 }}>
              <Typed text="Retry loop fixed: backoff inside the transaction, max three attempts." t={ramp(f, 1.2, 0.7)} />
            </div>
          </div>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ 03 STARTS KNOWING 12.15-15.30 (off) */
/* 'next session' 0.53, 'Claude starts' 1.17, 'already' 1.59, 'knowing' 2.03,
   'whole project' 2.47. SessionStart injects the memory before the first
   prompt; claude-mem.ai's own example card is the proof. */
const RECALL = [
  { at: 1.59, k: '◆', t: 'Retry loop fixed: backoff inside the transaction' },
  { at: 1.81, k: '●', t: 'Max three attempts, same idempotency key' },
  { at: 2.03, k: '○', t: 'Tests: npm test, 14 passing' },
];
export const Three: React.FC<SceneProps> = ({ f }) => {
  const head = ramp(f, 1.17, 0.3, EASE.back);
  const ok = ramp(f, 2.47, 0.3, EASE.back);
  return (
    <S>
      <Section f={f} n="03" name="STARTS KNOWING" sub="THE NEXT SESSION" />
      <Window f={f} x={540} y={262} w={480} h={458} label="claude-mem.ai · project memory" at={0.15}>
        <Img src={M('site-card.png')} style={{ position: 'absolute', left: 0, top: 0, width: 480 }} />
      </Window>
      <Window f={f} x={60} y={770} w={960} h={520} label="claude · new session · ~/checkout-api" at={0.45}>
        <Row k="$" text="" color={C.ink} style={{ position: 'absolute', left: 34, top: 30 }} />
        <span style={{ position: 'absolute', left: 64, top: 30, ...mono(27, C.ink, '0.01em') }}>
          <Typed text="claude" t={ramp(f, 0.6, 0.3)} />
        </span>
        <div style={{ position: 'absolute', left: 34, top: 100, display: 'flex', alignItems: 'center', gap: 16, opacity: Math.min(1, head * 2), transform: `translateX(${(1 - head) * -16}px)` }}>
          <Chip size={22} pad="6px 14px">SessionStart</Chip>
          <span style={mono(24, C.muted, '0.06em')}>claude-mem · recent context</span>
        </div>
        {RECALL.map((r, i) => {
          const t = ramp(f, r.at, 0.25);
          return (
            <Row key={i} k={r.k} text={r.t} color={C.ink} size={27} style={{
              position: 'absolute', left: 50, right: 34, top: 172 + i * 62, opacity: t, transform: `translateY(${(1 - t) * 14}px)`,
            }} />
          );
        })}
        <div style={{ position: 'absolute', left: 34, right: 34, top: 380, borderTop: `1.5px solid ${C.faint}`, paddingTop: 22, display: 'flex', alignItems: 'center', gap: 16, opacity: Math.min(1, ok * 2) }}>
          <span style={{ ...mono(28, C.red, '0'), fontWeight: 800 }}>✓</span>
          <span style={mono(26, C.ink, '0.02em')}>context loaded before your first prompt</span>
        </div>
      </Window>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1316, display: 'flex', justifyContent: 'center' }}>
        <Chip t={ramp(f, 2.6, 0.3, EASE.back)} size={28} pad="8px 18px">NO RE-EXPLAINING</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 04 EVERY AGENT 15.30-17.38 (wide) */
/* 'Codex' 0.96, 'Cursor' 1.44, 'too' 1.80. The tree rows are the repo's own
   .codex-plugin and .cursor-plugin folders (repo-tree.png, 39 px rows). */
const AGENTS = [
  { at: 0.0, l: 'CLAUDE CODE', s: 'built for it' },
  { at: 0.96, l: 'CODEX', s: '.codex-plugin' },
  { at: 1.44, l: 'CURSOR', s: '.cursor-plugin' },
];
const TREE_ROW = { codex: 203, cursor: 242 };
export const Four: React.FC<SceneProps> = ({ f }) => {
  const hl = (at: number, y: number) => {
    const t = ramp(f, at, 0.25);
    return (
      <div style={{
        position: 'absolute', left: 6, right: 6, top: y, height: 39, borderRadius: 6, opacity: t,
        border: `2px solid ${C.red}`, background: tint(16), boxShadow: `inset 5px 0 0 ${C.red}`,
      }} />
    );
  };
  return (
    <S>
      <Eyebrow f={f} text="ONE MEMORY · EVERY AGENT" />
      <Window f={f} x={60} y={BAND.top} w={560} h={BAND.bottom - BAND.top} label="thedotmack/claude-mem" at={0}>
        <Img src={M('repo-tree.png')} style={{ position: 'absolute', left: 0, top: 0, width: 560 }} />
        {hl(0.96, TREE_ROW.codex)}
        {hl(1.44, TREE_ROW.cursor)}
      </Window>
      <div style={{ position: 'absolute', left: 660, top: BAND.top + 10, width: 360 }}>
        {AGENTS.map((a) => {
          const t = ramp(f, a.at, 0.3);
          return (
            <div key={a.l} style={{ display: 'flex', gap: 18, marginBottom: 34, opacity: 0.25 + 0.75 * t, transform: `translateX(${(1 - t) * 16}px)` }}>
              <div style={{
                width: 44, height: 44, borderRadius: 22, flexShrink: 0, border: `2px solid ${t > 0.5 ? C.red : C.faint}`,
                background: t > 0.5 ? C.red : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: FONT.sans, fontWeight: 800, fontSize: 26, color: '#0A0A0A',
              }}>{t > 0.5 ? '✓' : ''}</div>
              <div>
                <div style={{ ...mono(34, C.ink, '0.06em'), fontWeight: 700 }}>{a.l}</div>
                <div style={{ ...mono(22, C.muted, '0.04em'), marginTop: 6 }}>{a.s}</div>
              </div>
            </div>
          );
        })}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
          {['+ GEMINI', 'COPILOT', 'OPENCODE', 'MORE'].map((p, i) => (
            <Pill key={p} t={ramp(f, 1.8 + i * 0.06, 0.25)} size={22}>{p}</Pill>
          ))}
        </div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ ONE COMMAND 17.38-18.42 (square) */
/* 'One command' 0.08-0.20, 'install' 0.62. The README's own install line. */
export const Install: React.FC<SceneProps> = ({ f }) => {
  const done = ramp(f, 0.72, 0.25, EASE.back);
  return (
    <S>
      <TopChip f={f} at={0.05}>ONE COMMAND</TopChip>
      <Lower f={f} at={0.0}>
        <div style={{
          marginTop: 40, height: 104, boxSizing: 'border-box', border: `2px solid ${done > 0.5 ? C.red : C.hair}`, borderRadius: 14,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 34px',
        }}>
          <span style={mono(40, C.red, '0')}>$</span>
          <span style={{ ...mono(40, C.ink, '0.01em'), fontWeight: 600 }}>
            <Typed text="npx claude-mem install" t={ramp(f, 0.06, 0.55)} />
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 20, opacity: Math.min(1, done * 2) }}>
          <span style={{ ...mono(26, C.red, '0'), fontWeight: 800 }}>✓</span>
          <span style={mono(24, C.muted, '0.16em')}>HOOKS + WORKER SET UP</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ CTA 18.42-20.03 (tall) */
/* 'MEMORY' 0.26, 'send' 0.92. Trigger word as he says it. */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 0.92, 0.25, EASE.back);
  const typing = sec(f) >= 0.2;
  return (
    <S>
      <Lower f={f} at={0.0}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.04em' : 0 }}>
            {typing ? <Typed text="MEMORY" t={ramp(f, 0.2, 0.35)} /> : 'Add a comment...'}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.1, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};
