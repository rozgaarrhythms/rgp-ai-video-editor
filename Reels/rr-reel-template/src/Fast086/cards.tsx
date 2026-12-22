// 086 fast-anything: top-canvas cards for the 082/085 split (white grid canvas, Manvendra's 16:9 band below,
// captions on the seam). Built on the Harness082 card system: ink, #CF2029 light-ground red, cream, Jakarta only.
// Every number and quote is from github.com/EL4CTEO/fast-anything (proofs/SOURCES.md in the 086 folder).
// The one colour beyond the palette is RUST (#F74C00, the repo's own badge orange), confined to the Rust chip.
// Each card takes `t` (seconds since the card came on) and `k`, its beat times; the defaults pace the 3 s board.
import React from 'react';
import { BRAND } from '../brand';
import { Box, In, K, Lower, Mark, Pill, ProofWindow, RAIL, Tag, ZONE, Zone, eOut, pop, ramp, shadow, Bar } from '../Harness082/cards';

const MONO = BRAND.fonts.house;
const BASE = 'fast086';
const REPO = 'github.com/EL4CTEO/fast-anything';
const RUST = '#F74C00';
const GREEN = '#1F9D55';
export const STARS = 5666;
type CardProps<T> = { t: number; k?: Partial<T> };

const Head: React.FC<{ t: number; at?: number; size?: number; children: React.ReactNode }> = ({ t, at = 0.05, size = 54, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', lineHeight: 1.06 }}>{children}</div>
  </In>
);
const RustChip: React.FC<{ size?: number; children?: React.ReactNode }> = ({ size = 28, children = 'Rust' }) => (
  <div style={{ display: 'inline-block', fontFamily: MONO, fontWeight: 800, fontSize: size, color: '#fff', background: RUST, padding: `${size * 0.28}px ${size * 0.6}px`, borderRadius: size * 0.4, boxShadow: '0 10px 22px rgba(247,76,0,0.28)' }}>{children}</div>
);
const AgentChip: React.FC<{ label: string; dot: string }> = ({ label, dot }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 28, padding: '12px 20px', borderRadius: 30, background: '#fff', boxShadow: shadow }}>
    <span style={{ width: 16, height: 16, borderRadius: 8, background: dot }} />{label}
  </div>
);
const Lock: React.FC<{ s?: number; color?: string }> = ({ s = 14, color = '#fff' }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><rect x={5} y={10} width={14} height={11} rx={2} fill={color} /><path d="M8 10 V7 a4 4 0 0 1 8 0 V10" stroke={color} strokeWidth={2.6} fill="none" /></svg>
);

/* ── 0 · Part 1: headline, then the 116x counter. Frame 0 is drawn. ──────────────────────────────────── */
export const HookCard: React.FC<CardProps<{ mark: number; count: number; row: number }>> = ({ t, k = {} }) => {
  const { mark = 0.35, count = 0.6, row = 1.9 } = k;
  const v = Math.max(1, Math.round(116 * eOut(ramp(t, count, 1.2))));
  const done = v >= 116;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.1, letterSpacing: '-0.03em', textAlign: 'center' }}>
        This free tool made a Python app<br /><Mark t={t} at={mark}>116x faster</Mark> without a rewrite
      </div>
      <In t={t} at={0} style={{ position: 'absolute', left: 0, top: 170 }}>
        <Box style={{ width: ZONE.w, height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, position: 'relative' }}>
          <div style={{ fontWeight: 800, fontSize: 250, letterSpacing: '-0.06em', lineHeight: 1, color: done ? K.red : K.ink, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
          <div style={{ fontWeight: 800, fontSize: 150, color: K.red, lineHeight: 1, transform: `scale(${done ? 1 : 0.85})` }}>×</div>
          <div style={{ position: 'absolute', bottom: 26, left: 0, right: 0, textAlign: 'center', fontWeight: 700, fontSize: 28, color: K.mid, opacity: ramp(t, count + 1.1, 0.3) }}>
            Python fuzzy dedupe · 4.91s → 42ms
          </div>
        </Box>
      </In>
      <Lower><Pill t={t} at={row}>Same app. No rewrite.</Pill></Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: a code file of 15 functions; three light up red, the slow 5% ───────────────────────── */
export const FNS = [
  'load_config', 'parse_args', 'read_rows', 'normalise', 'fuzzy_score', 'tokenize', 'dedupe_pairs', 'merge_groups',
  'levenshtein', 'write_csv', 'log_progress', 'format_report', 'validate', 'cache_get', 'main',
];
export const HOT = new Set(['fuzzy_score', 'dedupe_pairs', 'levenshtein']);
export const CodeCard: React.FC<CardProps<{ lines: number; hot: number; label: number }>> = ({ t, k = {} }) => {
  const { lines = 0.15, hot = 1.3, label = 1.9 } = k;
  return (
    <Zone>
      <In t={t} at={0.05}>
        <div style={{ width: ZONE.w, borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: shadow }}>
          <Bar label="app.py" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 18, padding: '18px 24px 20px' }}>
            {FNS.map((f, i) => {
              const on = ramp(t, lines + i * 0.04, 0.2);
              const h = HOT.has(f) ? eOut(ramp(t, hot + [...HOT].indexOf(f) * 0.15, 0.3)) : 0;
              return (
                <div key={f} style={{ opacity: on, display: 'flex', alignItems: 'center', gap: 12, fontFamily: MONO, fontSize: 27, fontWeight: 600, lineHeight: '58px', padding: '0 12px', borderRadius: 10,
                  background: h ? `rgba(207,32,41,${0.12 + 0.88 * h})` : 'transparent', color: h > 0.5 ? '#fff' : K.ink }}>
                  <span style={{ color: h > 0.5 ? '#fff' : K.soft, fontSize: 20, width: 26 }}>{String(i * 6 + 1).padStart(2, '0')}</span>
                  <span style={{ color: h > 0.5 ? '#fff' : K.red, fontWeight: 700 }}>def</span> {f}()
                  {h > 0.5 ? <span style={{ marginLeft: 'auto', fontSize: 20, fontWeight: 800 }}>SLOW</span> : null}
                </div>
              );
            })}
          </div>
        </div>
      </In>
      <Lower top={RAIL.y + 26}><Pill t={t} at={label} red size={32}>The slow 5%: where the time goes</Pill></Lower>
    </Zone>
  );
};

/* ── 2 · Part 2: the README tagline, "the 5%" highlighted, the page itself under it ──────────────────── */
export const TaglineCard: React.FC<CardProps<{ quote: number; hi: number; proof: number }>> = ({ t, k = {} }) => {
  const { quote = 0.05, hi = 0.7, proof = 1.2 } = k;
  return (
    <Zone>
      <In t={t} at={quote}>
        <Box style={{ padding: '44px 46px 46px', position: 'relative' }}>
          <div style={{ position: 'absolute', top: -6, left: 26, fontWeight: 800, fontSize: 130, color: K.red, lineHeight: 1 }}>“</div>
          <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', lineHeight: 1.12, marginTop: 40 }}>
            Don't rewrite it in Rust.<br />Rewrite <Mark t={t} at={hi}>the 5%</Mark> that's slow.
          </div>
          <div style={{ fontWeight: 700, fontSize: 26, color: K.mid, marginTop: 24 }}>the fast-anything README</div>
        </Box>
      </In>
      <div style={{ height: 22 }} />
      <ProofWindow t={t} at={proof} base={BASE} src="gh-tagline.png" crop={[272, 196, 424, 46]} w={ZONE.w} hi={proof + 0.3}
        rects={[[470, 210, 207, 18]]} url={`${REPO} · README`} />
    </Zone>
  );
};

/* ── 3 · Part 3: the GitHub page, star button ringed, a star line rising to the live count ───────────── */
const LINE = [0, 0.01, 0.03, 0.05, 0.09, 0.16, 0.27, 0.4, 0.55, 0.68, 0.78, 0.86, 0.92, 0.96, 1];
export const StarsCard: React.FC<CardProps<{ page: number; ring: number; roll: number }>> = ({ t, k = {} }) => {
  const { page = 0.05, ring = 0.45, roll = 0.5 } = k;
  const p = eOut(ramp(t, roll, 1.6));
  const v = Math.round(STARS * p);
  const W = 520, H = 230;
  const pts = LINE.map((y, i) => [20 + (i / (LINE.length - 1)) * (W - 40), H - 20 - y * (H - 50)]);
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x} ${y}`).join(' ');
  return (
    <Zone>
      <ProofWindow t={t} at={page} base={BASE} src="gh-top.png" crop={[566, 176, 700, 52]} w={ZONE.w} hi={ring} ring
        rects={[[1143, 188, 105, 28]]} url={REPO} />
      <div style={{ position: 'absolute', left: 0, top: 150, width: ZONE.w, display: 'flex', gap: 18 }}>
        <In t={t} at={roll - 0.25} style={{ width: 360 }}>
          <Box style={{ padding: '28px 30px', height: 400 }}>
            <div style={{ fontWeight: 700, fontSize: 26, color: K.mid, letterSpacing: '0.06em' }}>GITHUB STARS</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 18 }}>
              <span style={{ fontSize: 64, color: K.red, lineHeight: 1 }}>★</span>
              <span style={{ fontWeight: 800, fontSize: 96, letterSpacing: '-0.04em', lineHeight: 1, color: p >= 1 ? K.red : K.ink, fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString('en-US')}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 36, marginTop: 22 }}>444 forks</div>
            <div style={{ fontWeight: 600, fontSize: 23, color: K.mid, marginTop: 18, opacity: ramp(t, roll + 1.6, 0.3) }}>on 3 Dec 2026 · live API count</div>
          </Box>
        </In>
        <In t={t} at={roll - 0.1} style={{ flex: 1 }}>
          <Box style={{ padding: '24px 18px 10px', height: 400 }}>
            <div style={{ fontWeight: 700, fontSize: 24, color: K.mid, marginLeft: 10 }}>since 21 Nov 2026</div>
            <svg width={W} height={H + 60} style={{ display: 'block' }}>
              {[0, 1, 2, 3].map((g) => <line key={g} x1={20} x2={W - 20} y1={40 + g * 60} y2={40 + g * 60} stroke={K.line} strokeWidth={2} />)}
              <path d={d} fill="none" stroke={K.red} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - p)} />
              <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={11} fill={K.red} opacity={ramp(t, roll + 1.5, 0.2)} />
            </svg>
          </Box>
        </In>
      </div>
      <Lower><Pill t={t} at={roll + 1.3} red size={30}>Free and open source · MIT or Apache-2.0</Pill></Lower>
    </Zone>
  );
};

/* ── 4 · Part 3: scan → rank → port, with the agents; the red functions come out as Rust ─────────────── */
export const PipelineCard: React.FC<CardProps<{ steps: number; agents: number; rust: number }>> = ({ t, k = {} }) => {
  const { steps = 0.1, agents = 1.1, rust = 1.7 } = k;
  const S: [string, string][] = [['scan', 'profile the app'], ['rank', 'slowest first'], ['port', 'only those']];
  const r = eOut(ramp(t, rust, 0.5));
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {S.map(([w, sub], i) => (
          <React.Fragment key={w}>
            {i ? <In t={t} at={steps + i * 0.28 - 0.1} y={0}><div style={{ fontWeight: 800, fontSize: 48, color: K.red }}>→</div></In> : null}
            <In t={t} at={steps + i * 0.28} style={{ flex: 1 }}>
              <Box style={{ padding: '22px 0 20px', textAlign: 'center', background: i === 2 ? K.ink : '#fff', color: i === 2 ? '#fff' : K.ink }}>
                <div style={{ fontWeight: 800, fontSize: 56, letterSpacing: '-0.03em', fontFamily: MONO }}>{w}</div>
                <div style={{ fontWeight: 600, fontSize: 25, marginTop: 4, color: i === 2 ? '#C9C9C9' : K.mid }}>{sub}</div>
              </Box>
            </In>
          </React.Fragment>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 26, alignItems: 'center' }}>
        <In t={t} at={agents - 0.15} y={10}><div style={{ fontWeight: 700, fontSize: 28, color: K.mid }}>handed to</div></In>
        <In t={t} at={agents} y={10}><AgentChip label="Claude Code" dot="#D97757" /></In>
        <In t={t} at={agents + 0.15} y={10}><AgentChip label="Codex" dot={K.ink} /></In>
      </div>
      <In t={t} at={rust - 0.4} style={{ marginTop: 26 }}>
        <Box style={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[...HOT].map((f, i) => {
            const q = eOut(ramp(t, rust + i * 0.15, 0.4));
            return (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: MONO, fontWeight: 700, fontSize: 27 }}>
                <div style={{ width: 300, background: K.red, color: '#fff', padding: '8px 14px', borderRadius: 10, opacity: 1 - 0.55 * q }}>{f}()</div>
                <div style={{ fontWeight: 800, fontSize: 32, color: K.soft }}>→</div>
                <div style={{ opacity: q, transform: `translateX(${(1 - q) * -30}px)` }}><RustChip size={26}>{`fn ${f}`}</RustChip></div>
              </div>
            );
          })}
        </Box>
      </In>
      <Lower top={RAIL.y + 52}><Pill t={t} at={rust + 0.7} size={28}>Only the slow functions move to <span style={{ color: RUST }}>Rust</span>. {r > 0.9 ? 'The rest stays.' : ''}</Pill></Lower>
    </Zone>
  );
};

/* ── 5 / 6 · Parts 4-5: 500 replayed calls. Card 5 fills them green; card 6 darkens every 5th, locked ── */
const COLS = 25, ROWS = 20, CELL = 23;
const Grid: React.FC<{ t: number; fill: number; held: number }> = ({ t, fill, held }) => {
  const f = ramp(t, fill, 1.3);
  const h = held < 0 ? 0 : eOut(ramp(t, held, 0.6));
  return (
    <svg width={COLS * CELL} height={ROWS * CELL} style={{ display: 'block' }}>
      {Array.from({ length: COLS * ROWS }, (_, i) => {
        const x = (i % COLS) * CELL + CELL / 2, y = Math.floor(i / COLS) * CELL + CELL / 2;
        const lit = i / (COLS * ROWS) < f;
        const hold = (i + 1) % 5 === 0 && h > 0;
        const c = hold ? K.ink : lit ? GREEN : K.line;
        return (
          <g key={i}>
            <rect x={x - 10} y={y - 10} width={20} height={20} rx={5} fill={c} opacity={hold ? 0.35 + 0.65 * h : 1} />
            {hold && h > 0.6 ? <g transform={`translate(${x - 6} ${y - 7})`}><Lock s={12} /></g> : null}
          </g>
        );
      })}
    </svg>
  );
};
export const ReplayCard: React.FC<CardProps<{ grid: number; fill: number; eq: number }>> = ({ t, k = {} }) => {
  const { grid = 0.05, fill = 0.4, eq = 1.4 } = k;
  const n = Math.min(500, Math.round(500 * ramp(t, fill, 1.3)));
  return (
    <Zone>
      <Head t={t}>Replays up to <Mark t={t} at={0.3}>500 real calls</Mark></Head>
      <div style={{ display: 'flex', gap: 22, marginTop: 22 }}>
        <In t={t} at={grid}>
          <Box style={{ padding: 18 }}><Grid t={t} fill={fill} held={-1} /></Box>
        </In>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'stretch' }}>
          <In t={t} at={eq - 0.4}><Box style={{ padding: '16px 0', textAlign: 'center', fontWeight: 800, fontSize: 28 }}>original</Box></In>
          <In t={t} at={eq} y={8}><div style={{ textAlign: 'center', fontWeight: 800, fontSize: 70, color: GREEN, lineHeight: 1 }}>=</div></In>
          <In t={t} at={eq - 0.2}><div style={{ textAlign: 'center' }}><RustChip size={28}>Rust port</RustChip></div></In>
          <In t={t} at={eq + 0.3}><div style={{ textAlign: 'center', fontWeight: 800, fontSize: 52, color: GREEN, fontVariantNumeric: 'tabular-nums', marginTop: 16 }}>{n} ✓</div></In>
          <In t={t} at={eq + 0.5}><div style={{ textAlign: 'center', fontWeight: 600, fontSize: 22, color: K.mid }}>same answer, every call</div></In>
        </div>
      </div>
    </Zone>
  );
};
export const HeldOutCard: React.FC<CardProps<{ held: number; proof: number }>> = ({ t, k = {} }) => {
  const { held = 0.3, proof = 1.2 } = k;
  return (
    <Zone>
      <Head t={t}>Every 5th call is <Mark t={t} at={held}>held out</Mark></Head>
      <div style={{ display: 'flex', gap: 22, marginTop: 22, alignItems: 'flex-start' }}>
        <In t={t} at={0}>
          <Box style={{ padding: 18 }}><Grid t={t} fill={-5} held={held} /></Box>
        </In>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <In t={t} at={held + 0.4}>
            <Box style={{ padding: '20px 20px', background: K.ink, color: '#fff' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 30 }}><Lock s={26} /> 1 in 5 calls</div>
              <div style={{ fontWeight: 600, fontSize: 24, marginTop: 8, color: '#C9C9C9', lineHeight: 1.25 }}>the agent never sees</div>
            </Box>
          </In>
          <In t={t} at={held + 0.7}>
            <Box style={{ padding: '20px 20px' }}>
              <div style={{ fontWeight: 800, fontSize: 30, lineHeight: 1.2 }}>so the port can't cheat</div>
            </Box>
          </In>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, top: RAIL.y + 24, width: RAIL.x }}>
        <ProofWindow t={t} at={proof} base={BASE} src="gh-proof.png" crop={[90, 530, 660, 34]} w={RAIL.x} hi={proof + 0.3}
          rects={[[97, 538, 638, 18]]} url={`${REPO} · Proof, not vibes`} />
      </div>
    </Zone>
  );
};

/* ── 7 · Part 6: the stamp. Nothing switches on until every case matches. ────────────────────────────── */
export const StampCard: React.FC<CardProps<{ proof: number; stamp: number }>> = ({ t, k = {} }) => {
  const { proof = 0.05, stamp = 0.8 } = k;
  const s = t < stamp ? 0 : pop(t, stamp, 0.3);
  return (
    <Zone>
      <ProofWindow t={t} at={proof} base={BASE} src="gh-proof.png" crop={[90, 478, 700, 108]} w={ZONE.w} hi={proof + 0.35}
        rects={[[97, 566, 286, 18]]} url={`${REPO} · Proof, not vibes`} />
      <div style={{ position: 'absolute', left: 0, top: 250, width: ZONE.w, display: 'flex', justifyContent: 'center' }}>
        {s > 0 ? (
          <div style={{ transform: `rotate(-6deg) scale(${2.2 - 1.2 * Math.min(s, 1.04)})`, opacity: Math.min(1, s * 1.5), border: `8px solid ${K.red}`, borderRadius: 22, padding: '20px 40px', color: K.red, textAlign: 'center', background: 'rgba(255,255,255,0.9)' }}>
            <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: '0.08em' }}>NOTHING SWITCHES ON</div>
            <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.02em', lineHeight: 1.05, marginTop: 6 }}>until all<br />cases match</div>
          </div>
        ) : null}
      </div>
      <Lower top={RAIL.y + 40}><Pill t={t} at={stamp + 0.9} size={28}>A port that's slower per call stays off</Pill></Lower>
    </Zone>
  );
};

/* ── 8 · Part 6: the timer dial, 4.91s down to 0.042s, with the machine footnote ─────────────────────── */
export const TimerCard: React.FC<CardProps<{ dial: number; run: number }>> = ({ t, k = {} }) => {
  const { dial = 0.05, run = 0.5 } = k;
  const p = eOut(ramp(t, run, 1.5));
  const v = 4.91 - (4.91 - 0.042) * p;
  const R = 170, C = 2 * Math.PI * R;
  const frac = v / 4.91;
  return (
    <Zone>
      <In t={t} at={dial} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Box style={{ width: ZONE.w, height: 580, position: 'relative' }}>
          <div style={{ position: 'absolute', left: 34, top: 28, fontWeight: 700, fontSize: 26, color: K.mid, letterSpacing: '0.06em' }}>PYTHON FUZZY DEDUPE</div>
          <svg width={440} height={440} style={{ position: 'absolute', left: 40, top: 90 }}>
            <circle cx={220} cy={220} r={R} stroke={K.line} strokeWidth={30} fill="none" />
            <circle cx={220} cy={220} r={R} stroke={p >= 1 ? K.red : K.ink} strokeWidth={30} fill="none" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - frac)} transform="rotate(-90 220 220)" />
            <text x={220} y={238} textAnchor="middle" fontFamily={MONO} fontWeight={800} fontSize={86} fill={p >= 1 ? K.red : K.ink} style={{ fontVariantNumeric: 'tabular-nums' }}>
              {v < 1 ? v.toFixed(3) : v.toFixed(2)}s
            </text>
          </svg>
          <div style={{ position: 'absolute', left: 520, top: 130, width: 360 }}>
            <div style={{ fontWeight: 700, fontSize: 28, color: K.mid }}>before</div>
            <div style={{ fontWeight: 800, fontSize: 72, letterSpacing: '-0.03em' }}>4.91s</div>
            <div style={{ opacity: ramp(t, run + 1.3, 0.3) }}>
              <div style={{ fontWeight: 700, fontSize: 28, color: K.mid, marginTop: 18 }}>after</div>
              <div style={{ fontWeight: 800, fontSize: 72, letterSpacing: '-0.03em', color: K.red }}>0.042s</div>
            </div>
          </div>
          <div style={{ position: 'absolute', left: 34, bottom: 22, fontWeight: 600, fontSize: 22, color: K.mid }}>developer's benchmark, i5-10500</div>
        </Box>
      </In>
      <Lower top={RAIL.y + 10}><Pill t={t} at={run + 1.5} red size={30}>116× faster</Pill></Lower>
    </Zone>
  );
};

/* ── 9 · Part 7: the language wall ───────────────────────────────────────────────────────────────────── */
const LANGS = ['Python', 'JS / TS', 'Ruby', 'Java', 'Kotlin', 'Go', 'PHP', 'C', 'C++', 'C#', 'R', 'PowerShell'];
export const LanguagesCard: React.FC<CardProps<{ wall: number; pill: number }>> = ({ t, k = {} }) => {
  const { wall = 0.3, pill = 1.8 } = k;
  return (
    <Zone>
      <Head t={t}>Works across <Mark t={t} at={0.3}>more than a dozen</Mark> languages</Head>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 30 }}>
        {LANGS.map((l, i) => {
          const p = pop(t, wall + i * 0.07, 0.3);
          return (
            <div key={l} style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${0.8 + 0.2 * Math.min(p, 1.05)})`, fontWeight: 800, fontSize: 40, padding: '18px 30px', borderRadius: 18,
              background: l === 'Python' ? K.red : '#fff', color: l === 'Python' ? '#fff' : K.ink, boxShadow: l === 'Python' ? 'none' : shadow }}>{l}</div>
          );
        })}
      </div>
      <Lower top={RAIL.y + 36}><Pill t={t} at={pill} size={28}>Free · open source · MIT or Apache-2.0</Pill></Lower>
    </Zone>
  );
};

/* ── 10 · Part 7: the switch. Rust ON, then OFF, and the one command that does it ────────────────────── */
export const ToggleCard: React.FC<CardProps<{ off: number; type: number }>> = ({ t, k = {} }) => {
  const { off = 1.0, type = 1.3 } = k;
  const o = eOut(ramp(t, off, 0.35));
  const cmd = 'fast-anything disable';
  const n = Math.floor(cmd.length * ramp(t, type, 0.6));
  return (
    <Zone>
      <Head t={t}>Switch back <Mark t={t} at={0.3}>any time</Mark></Head>
      <In t={t} at={0.1} style={{ marginTop: 26 }}>
        <Box style={{ padding: '36px 44px', display: 'flex', alignItems: 'center', gap: 40 }}>
          <div style={{ width: 230, height: 118, borderRadius: 59, background: o > 0.5 ? K.soft : RUST, position: 'relative', boxShadow: 'inset 0 4px 10px rgba(0,0,0,0.15)' }}>
            <div style={{ position: 'absolute', top: 9, left: 9 + (1 - o) * 112, width: 100, height: 100, borderRadius: 50, background: '#fff', boxShadow: '0 6px 14px rgba(0,0,0,0.25)' }} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 66, letterSpacing: '-0.03em' }}>Rust <span style={{ color: o > 0.5 ? K.mid : RUST }}>{o > 0.5 ? 'OFF' : 'ON'}</span></div>
            <div style={{ fontWeight: 600, fontSize: 26, color: K.mid, marginTop: 4 }}>{o > 0.5 ? 'the original code runs' : 'the port runs'}</div>
          </div>
        </Box>
      </In>
      <In t={t} at={type - 0.3} style={{ marginTop: 22 }}>
        <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="terminal" dark />
          <div style={{ padding: '22px 30px', fontSize: 34, fontWeight: 600, color: '#F2F2F2', whiteSpace: 'pre' }}>
            <span style={{ color: K.red, fontWeight: 800 }}>$ </span>{cmd.slice(0, n)}
          </div>
        </div>
      </In>
      <Lower top={RAIL.y + 40}><Pill t={t} at={type + 0.8} size={26}>or FAST_ANYTHING_DISABLE=1</Pill></Lower>
    </Zone>
  );
};

/* ── 11 · Part 8: the honest catch ───────────────────────────────────────────────────────────────────── */
export const CatchCard: React.FC<CardProps<{ a: number; b: number; proof: number }>> = ({ t, k = {} }) => {
  const { a = 0.4, b = 1.0, proof = 1.6 } = k;
  const Row: React.FC<{ at: number; n: string; title: string; sub: string }> = ({ at, n, title, sub }) => (
    <In t={t} at={at}>
      <Box style={{ padding: '20px 26px', display: 'flex', gap: 22, alignItems: 'center' }}>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: K.red, color: '#fff', fontWeight: 800, fontSize: 32, display: 'grid', placeItems: 'center', flexShrink: 0 }}>{n}</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 38, letterSpacing: '-0.02em' }}>{title}</div>
          <div style={{ fontWeight: 600, fontSize: 25, color: K.mid, marginTop: 2 }}>{sub}</div>
        </div>
      </Box>
    </In>
  );
  return (
    <Zone>
      <Head t={t}>One <Mark t={t} at={0.25}>honest catch</Mark></Head>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 22 }}>
        <Row at={a} n="1" title="Plain data only" sub="numbers, strings, lists, maps" />
        <Row at={b} n="2" title="Needs Rust installed" sub="rustup, for porting" />
      </div>
      <div style={{ position: 'absolute', left: 0, top: RAIL.y - 10, width: RAIL.x }}>
        <ProofWindow t={t} at={proof} base={BASE} src="gh-languages.png" crop={[440, 551, 420, 36]} w={RAIL.x} hi={proof + 0.3}
          rects={[[476, 560, 347, 18]]} url={`${REPO} · Languages`} />
      </div>
    </Zone>
  );
};

/* ── 12 · Part 8: the one command ────────────────────────────────────────────────────────────────────── */
const GO = 'fast-anything go --agent claude -- python app.py';
export const TerminalCard: React.FC<CardProps<{ type: number; tip: number }>> = ({ t, k = {} }) => {
  const { type = 0.4, tip = 1.9 } = k;
  const n = Math.floor(GO.length * ramp(t, type, 1.0));
  const caret = n < GO.length;
  return (
    <Zone>
      <Head t={t}>Start with <Mark t={t} at={0.3}>your slowest loop</Mark></Head>
      <In t={t} at={0.15} style={{ marginTop: 26 }}>
        <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="fast-anything" dark />
          <div style={{ padding: '26px 30px 30px' }}>
            <div style={{ fontSize: 24, fontWeight: 600, color: '#8A8A8A', lineHeight: '46px' }}># the one command, from the README</div>
            <div style={{ fontSize: 33, fontWeight: 600, color: '#F2F2F2', lineHeight: '50px', wordBreak: 'break-all' }}>
              <span style={{ color: K.red, fontWeight: 800 }}>$ </span>{GO.slice(0, n)}{caret && t >= type ? <span style={{ background: '#F2F2F2', color: '#111' }}> </span> : null}
            </div>
            <div style={{ fontSize: 25, fontWeight: 600, color: '#8FD19E', marginTop: 14, opacity: ramp(t, type + 1.1, 0.2) }}>✓ ports verified before anything switches on</div>
          </div>
        </div>
      </In>
      <Lower top={RAIL.y + 26}>
        <Pill t={t} at={tip} size={26}>Swap in your own run command</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 13 · Part 9: COMMENT RUST. The keyword is on screen and in the caption, never spoken. ──────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = t <= 0 ? 1 : pop(t, 0.05, 0.4);
  const word = 'RUST';
  const n = Math.floor(word.length * ramp(t, type, 0.5));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 620, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * Math.min(p, 1.05)})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 168, letterSpacing: '-0.03em', lineHeight: 1.0, marginTop: 8 }}>RUST</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '30px 0 28px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25 }}>and I'll send you the repo + my step by step setup guide</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 628, top: 70 }}>
        <div style={{ width: 268, height: 400, background: '#fff', borderRadius: 14, boxShadow: shadow, transform: 'rotate(5deg)', padding: '26px 24px', position: 'relative' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: K.red, letterSpacing: '0.1em' }}>FREE PDF</div>
          <div style={{ fontSize: 33, fontWeight: 800, lineHeight: 1.08, marginTop: 10, letterSpacing: '-0.02em' }}>fast-anything Setup Guide</div>
          {[0.9, 0.75, 0.85, 0.6, 0.8, 0.55].map((w, i) => <div key={i} style={{ height: 10, width: `${w * 100}%`, background: i === 2 ? 'rgba(207,32,41,0.35)' : K.line, borderRadius: 5, marginTop: i ? 16 : 24 }} />)}
          <div style={{ position: 'absolute', bottom: 22, left: 24, fontSize: 15, fontWeight: 600, color: K.mid }}>Rozgaar Rhythms</div>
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

export const CARDS: React.FC<{ t: number }>[] = [
  HookCard, CodeCard, TaglineCard, StarsCard, PipelineCard, ReplayCard, HeldOutCard, StampCard,
  TimerCard, LanguagesCard, ToggleCard, CatchCard, TerminalCard, CommentCard,
];
export { Tag };
