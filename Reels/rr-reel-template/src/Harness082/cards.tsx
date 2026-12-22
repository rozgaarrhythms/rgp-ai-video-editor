// 082 Harness² top-canvas cards. The reference reel's card language (white grid canvas, white cards, one
// highlighted word) rebuilt in RR's light palette: ink #0D0D0D, accent #CF2029 (the light-ground red, never
// #F0313D on white), cream, greys. Plus Jakarta Sans for every glyph, including the terminal.
//
// V1 geometry (CEO preview fix: the old layout left the bottom 27% empty). The band dropped to bottom y 1635,
// so the only empty strip is the IG UI zone. Cards grew from 920x528 to 920x740 (y 262 to 1002).
// The IG action rail rule still holds: below y 860 nothing goes right of x 887. In card space that is
// RAIL = local y 598, local x 799. Every card fills the full width above RAIL.y and keeps its lower row
// left of RAIL.x.
// Each card takes `t` (seconds since the card came on) and `k`, its beat times in the same seconds. The film keys
// `k` to the spoken words; the defaults are the preview board's 3 s pacing.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { BRAND } from '../brand';
import { DARK } from '../theme';

export const FONT = BRAND.fonts.house;
export const K = {
  ink: '#0D0D0D', red: '#CF2029', cream: '#F5F0E8', paper: DARK ? '#000000' : '#FBFAF7', mid: '#6B6B6B', soft: '#B9B6B0',
  line: '#E6E3DE', hi: 'rgba(255, 213, 74, 0.62)',
};
export const ZONE = { x: 84, y: 262, w: 912, h: 740 }; // 4 px inside x 80 to 1000: pop overshoot and red rings stay in
export const RAIL = { y: 598, x: 799 };
export const BAND = { x: 36, y: 1068, w: 1008, h: 567, r: 26 };

const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const ramp = (t: number, at: number, d = 0.3) => c01((t - at) / d);
export const eOut = (x: number) => 1 - Math.pow(1 - x, 3);
const back = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
export const pop = (t: number, at: number, d = 0.32) => (t < at ? 0 : back(ramp(t, at, d)));
const A = (p: string) => staticFile(`harness082/${p}`);
export const shadow = `0 0 0 1.5px ${K.line}, 0 18px 40px rgba(0,0,0,0.09)`;

type CardProps<T> = { t: number; k?: Partial<T> };

/** Enter from below with a small overshoot. `at` 0 means drawn on frame 0. */
export const In: React.FC<{ t: number; at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 26, style, children }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.34);
  if (p <= 0) return null;
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `${style?.transform ?? ''} translateY(${(1 - Math.min(1, p)) * y}px) scale(${0.96 + 0.04 * p})` }}>{children}</div>;
};
export const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 22, boxShadow: shadow, fontFamily: FONT, color: K.ink, ...style }}>{children}</div>
);
/** A highlighter that sweeps left to right. */
export const Mark: React.FC<{ t: number; at: number; color?: string; ink?: string; children: React.ReactNode }> = ({ t, at, color = K.red, ink = '#fff', children }) => {
  const p = eOut(ramp(t, at, 0.35));
  return (
    <span style={{ position: 'relative', display: 'inline-block', padding: '0 10px', margin: '0 -4px' }}>
      <span style={{ position: 'absolute', left: 0, top: '8%', bottom: '4%', width: `${p * 100}%`, background: color, borderRadius: 8 }} />
      <span style={{ position: 'relative', color: p > 0.5 ? ink : 'inherit' }}>{children}</span>
    </span>
  );
};
export const Bar: React.FC<{ label: string; dark?: boolean }> = ({ label, dark }) => (
  <div style={{ height: 42, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: dark ? '#1C1C1C' : '#F1F0EC', borderBottom: `1px solid ${dark ? '#2A2A2A' : K.line}` }}>
    {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
    <div style={{ marginLeft: 10, flex: 1, height: 26, borderRadius: 13, background: dark ? '#262626' : '#fff', fontSize: 16, color: dark ? '#8A8A8A' : K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12 }}>{label}</div>
  </div>
);
/** The lower row: a pill under the card, left of the IG rail. */
export const Pill: React.FC<{ t: number; at: number; red?: boolean; size?: number; children: React.ReactNode }> = ({ t, at, red, size = 30, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: RAIL.x, background: red ? K.red : K.ink, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, padding: '14px 24px', borderRadius: 16, boxShadow: red ? '0 12px 26px rgba(207,32,41,0.28)' : '0 12px 26px rgba(0,0,0,0.16)' }}>{children}</div>
  </In>
);
export const Lower: React.FC<{ top?: number; children: React.ReactNode }> = ({ top = RAIL.y + 26, children }) => (
  <div style={{ position: 'absolute', left: 0, top, width: RAIL.x, display: 'flex', gap: 14, alignItems: 'center' }}>{children}</div>
);
export const Zone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, fontFamily: FONT, color: DARK ? '#FFFFFF' : K.ink }}>{children}</div>
);

/* ── proof window: a crop of a real capture (2x DPI), quoted words highlighted from measured rects ─────── */
export type Rect = [number, number, number, number];
export const ProofWindow: React.FC<{ t: number; at: number; src: string; crop: Rect; w: number; rects: Rect[]; hi: number; url?: string; ring?: boolean; base?: string; ringColor?: string }> = ({ t, at, src, crop, w, rects, hi, url = 'github.com/google-research/harness2', ring, base = 'harness082', ringColor }) => {
  const k = w / crop[2];
  return (
    <In t={t} at={at}>
      <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff', fontFamily: FONT }}>
        <Bar label={url} />
        <div style={{ position: 'relative', width: w, height: crop[3] * k, overflow: 'hidden' }}>
          <Img src={staticFile(`${base}/${src}`)} style={{ position: 'absolute', left: -crop[0] * k, top: -crop[1] * k, width: 1280 * k }} />
          {rects.map((r, n) => {
            const p = eOut(ramp(t, hi + n * 0.25, 0.35));
            const box: React.CSSProperties = { position: 'absolute', left: (r[0] - crop[0] - 4) * k, top: (r[1] - crop[1] - 3) * k, height: (r[3] + 6) * k, borderRadius: 4 * k };
            return ring
              ? <div key={n} style={{ ...box, width: (r[2] + 8) * k, border: `${4}px solid ${ringColor ?? K.red}`, opacity: p, transform: `scale(${1.3 - 0.3 * p})` }} />
              : <div key={n} style={{ ...box, width: (r[2] + 8) * k * p, background: K.hi, mixBlendMode: 'multiply' }} />;
          })}
        </div>
      </div>
    </In>
  );
};
export const Tag: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => (
  <In t={t} at={at} y={12}>
    <div style={{ display: 'inline-block', marginTop: 12, background: K.ink, color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '9px 18px', borderRadius: 10 }}>{children}</div>
  </In>
);

/* ── 0 · Part 1: headline + the repo page, star count ringed. Frame 0 is drawn. ───────────────────────── */
const HOOK_CROP: Rect = [620, 250, 660, 270];
export const HookCard: React.FC<CardProps<{ mark: number; ring: number; stars: number; google: number }>> = ({ t, k = {} }) => {
  const { mark = 0.5, ring = 1.1, stars = 1.5, google = 2.0 } = k;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 74, lineHeight: 1.06, letterSpacing: '-0.03em', textAlign: 'center' }}>
        Your AI agent can now<br /><Mark t={t} at={mark}>fix its own setup</Mark>
      </div>
      <div style={{ position: 'absolute', left: 0, top: 180 }}>
        <ProofWindow t={t} at={0} src="gh-top.png" crop={HOOK_CROP} w={ZONE.w} hi={ring} ring rects={[[976, 504, 98, 17]]} />
      </div>
      <In t={t} at={stars} style={{ position: 'absolute', left: 36, top: 520, transform: 'rotate(-4deg)' }}>
        <div style={{ background: K.red, color: '#fff', fontWeight: 800, fontSize: 64, letterSpacing: '-0.02em', padding: '12px 30px', borderRadius: 18, boxShadow: '0 16px 32px rgba(207,32,41,0.32)' }}>★ 26.0k stars</div>
      </In>
      <Lower top={RAIL.y + 58}>
        <div style={{ marginLeft: 470 }}><Pill t={t} at={google} size={28}>Google Research</Pill></div>
      </Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: the eight harness components (README order and its own C1 to C8 numbering) ────────────── */
const COMPONENTS: [string, string][] = [
  ['System prompt', 'systemprompt.md'], ['Guardrails', 'guardrails.md'], ['Memory', 'LongTermMEMORY.md'],
  ['Tool guidance', 'tool_guidance.md'], ['Subagents', 'sub_agents/<n>/AGENT.md'], ['Skills', 'skills/<n>/SKILL.md'],
  ['Scripts', 'scripts/<name>.py'], ['Plugins', 'plugin/<name>.ts'],
];
/** `say`: [time, row] pairs, the row he is naming goes red. Without it the red follows the reveal. */
export const ComponentsCard: React.FC<CardProps<{ rows: number; step: number; say: [number, number][]; fixed: number }>> = ({ t, k = {} }) => {
  const { rows = 0.35, step = 0.16, say, fixed = 2.2 } = k;
  const spoken = say ? [...say].reverse().find(([s]) => t >= s) : undefined;
  return (
    <Zone>
      <In t={t} at={0.05}>
        <Box style={{ width: ZONE.w, padding: '26px 36px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontWeight: 800, fontSize: 50, letterSpacing: '-0.025em' }}>Harness components</div>
            <div style={{ fontWeight: 700, fontSize: 26, color: K.red }}>8 editable parts</div>
          </div>
          {COMPONENTS.map(([name, file], i) => {
            const at = rows + i * step;
            const cur = spoken ? spoken[1] === i : i === COMPONENTS.length - 1 ? true : t < rows + (i + 1) * step + 0.12;
            return (
              <In key={name} t={t} at={at} y={12}>
                <div style={{ display: 'flex', alignItems: 'center', height: 56, borderTop: i ? `1px solid ${K.line}` : 'none' }}>
                  <div style={{ width: 60, fontSize: 21, fontWeight: 700, color: K.soft }}>C{i + 1}</div>
                  <div style={{ flex: 1, fontSize: 36, fontWeight: 700 }}><Mark t={t} at={at + 0.12} color={cur ? K.red : K.cream} ink={cur ? '#fff' : K.ink}>{name}</Mark></div>
                  <div style={{ fontSize: 22, color: K.mid, fontWeight: 500 }}>{file}</div>
                </div>
              </In>
            );
          })}
        </Box>
      </In>
      <Lower><Pill t={t} at={fixed}>The model itself stays the same</Pill></Lower>
    </Zone>
  );
};

/* ── 2 · Part 3: one task, four setups run side by side, one kept ─────────────────────────────────────── */
const TaskHead: React.FC<{ t: number; at: number; n: number; title: string; chip: string; chipRed?: boolean }> = ({ t, at, n, title, chip, chipRed }) => (
  <In t={t} at={at}>
    <Box style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px 26px' }}>
      <div style={{ width: 64, height: 64, borderRadius: 16, background: K.cream, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26, color: K.ink }}>T{n}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 22, color: K.mid, fontWeight: 600 }}>Task {n}</div>
        <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em' }}>{title}</div>
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, padding: '9px 16px', borderRadius: 22, background: chipRed ? K.red : K.cream, color: chipRed ? '#fff' : K.ink }}>{chip}</div>
    </Box>
  </In>
);
export const SetupsCard: React.FC<CardProps<{ setups: number; run: number; pick: number }>> = ({ t, k = {} }) => {
  const { setups = 0.3, run: runAt = 0.5, pick = 1.9 } = k;
  return (
    <Zone>
      <TaskHead t={t} at={0.05} n={1} title="Clean up the monthly sales report" chip="One task" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginTop: 20 }}>
        {[1, 2, 3, 4].map((n, i) => {
          const won = n === 3 && t >= pick;
          const lose = n !== 3 && t >= pick;
          const run = eOut(ramp(t, runAt + i * 0.12, 1.2 + i * 0.1));
          return (
            <In key={n} t={t} at={setups + i * 0.12}>
              <Box style={{ height: 196, padding: '22px 26px', opacity: lose ? 0.45 : 1, background: won ? K.red : '#fff', color: won ? '#fff' : K.ink, transform: won ? `scale(${1 + 0.04 * eOut(ramp(t, pick, 0.25))})` : undefined, transformOrigin: i % 2 ? 'right center' : 'left center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 14, background: won ? '#fff' : K.ink, color: won ? K.red : '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 28 }}>{n}</div>
                  <div style={{ fontSize: 38, fontWeight: 800 }}>Setup {n}</div>
                  {won ? <div style={{ marginLeft: 'auto', fontSize: 22, fontWeight: 800, background: '#fff', color: K.red, padding: '6px 14px', borderRadius: 18 }}>KEPT</div> : null}
                </div>
                <div style={{ fontSize: 25, marginTop: 18, color: won ? 'rgba(255,255,255,0.88)' : K.mid, fontWeight: 600 }}>{t < runAt ? 'Same task, queued' : run < 1 ? 'Same task, running' : won ? 'Behaved best' : 'Same task, done'}</div>
                <div style={{ height: 10, borderRadius: 5, background: won ? 'rgba(255,255,255,0.3)' : K.line, marginTop: 20, overflow: 'hidden' }}>
                  <div style={{ width: `${run * 100}%`, height: '100%', background: won ? '#fff' : K.ink }} />
                </div>
              </Box>
            </In>
          );
        })}
      </div>
      <Lower><Pill t={t} at={pick + 0.2} red>Keeps the one that behaved best</Pill></Lower>
    </Zone>
  );
};

/* ── 3 · Part 4: lessons saved, then Task 2 starts from them ──────────────────────────────────────────── */
const LESSONS = ['Read the data file before editing', 'Check totals after every change', 'Keep the summary to one page'];
export const LessonsCard: React.FC<CardProps<{ lessons: number; next: number }>> = ({ t, k = {} }) => {
  const { lessons = 0.35, next = 1.5 } = k;
  return (
    <Zone>
      <TaskHead t={t} at={0.05} n={1} title="Setup 3 kept" chip="Saving lessons" chipRed={t >= lessons} />
      <In t={t} at={lessons} style={{ marginTop: 16, marginLeft: 44 }}>
        <Box style={{ padding: '20px 30px 24px', borderLeft: `9px solid ${K.red}`, borderRadius: 20 }}>
          <div style={{ fontSize: 23, fontWeight: 800, color: K.red, letterSpacing: '0.07em' }}>LESSONS SAVED</div>
          {LESSONS.map((l, i) => (
            <In key={l} t={t} at={lessons + 0.25 + i * 0.2} y={10}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 33, fontWeight: 600, marginTop: 14 }}>
                <span style={{ width: 34, height: 34, borderRadius: 17, background: K.ink, color: '#fff', fontSize: 19, display: 'grid', placeItems: 'center', fontWeight: 800, flex: 'none' }}>{i + 1}</span>{l}
              </div>
            </In>
          ))}
        </Box>
      </In>
      <In t={t} at={next - 0.2} y={10}>
        <div style={{ textAlign: 'center', fontSize: 44, color: K.red, fontWeight: 800, lineHeight: '44px', margin: '10px 0 8px' }}>↓</div>
      </In>
      <In t={t} at={next}>
        <Box style={{ display: 'flex', alignItems: 'center', gap: 20, padding: '20px 26px', boxShadow: `0 0 0 3px ${K.red}, 0 18px 40px rgba(0,0,0,0.09)` }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: K.red, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26 }}>T2</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 22, color: K.mid, fontWeight: 600 }}>Task 2 · next time</div>
            <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.02em' }}>Guided by Task 1's lessons</div>
          </div>
        </Box>
      </In>
      <Lower><Pill t={t} at={next + 0.5}>Starts from a better place</Pill></Lower>
    </Zone>
  );
};

/* ── 4 · Part 5: the cook's notebook. One dish four ways, one ticked, the fix written for tomorrow ──────── */
const Draw: React.FC<{ d: string; t: number; at: number; dur?: number; color?: string; w?: number; len?: number }> = ({ d, t, at, dur = 0.5, color = K.ink, w = 4, len = 600 }) => {
  const p = eOut(ramp(t, at, dur));
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};
const bowl = (cx: number, cy: number) =>
  `M ${cx - 70} ${cy} Q ${cx - 66} ${cy + 62} ${cx} ${cy + 64} Q ${cx + 68} ${cy + 61} ${cx + 71} ${cy + 1} Z`;
const steam = (cx: number, cy: number, s: number) =>
  `M ${cx + s} ${cy - 14} q -10 -14 0 -26 q 10 -12 0 -26`;
export const NotebookCard: React.FC<CardProps<{ bowls: number; keep: number; note: number; sum: number }>> = ({ t, k = {} }) => {
  const { bowls = 0.3, keep = 1.45, note = 2.0, sum = 2.2 } = k;
  const cols = [140, 360, 580, 800];
  const CY = 236;
  const S = (cx: number) => `translate(${cx} ${CY}) scale(1.22) translate(${-cx} ${-CY})`;
  const H = RAIL.y - 14;
  return (
    <Zone>
      <In t={t} at={0.05}>
        <div style={{ position: 'relative', width: ZONE.w, height: H, background: '#FFFEF9', borderRadius: 16, boxShadow: shadow, overflow: 'hidden', transform: 'rotate(-1.2deg)' }}>
          {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: 100 + i * 46, height: 1.5, background: 'rgba(80,120,200,0.16)' }} />)}
          <div style={{ position: 'absolute', left: 74, top: 0, bottom: 0, width: 2, background: 'rgba(207,32,41,0.35)' }} />
          {Array.from({ length: 8 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 26, top: 40 + i * 70, width: 20, height: 20, borderRadius: 10, background: '#EEEBE4', boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.15)' }} />)}
          <div style={{ position: 'absolute', left: 100, top: 30, fontSize: 50, fontWeight: 800, fontStyle: 'italic', letterSpacing: '-0.02em' }}>
            Tonight: one dish <span style={{ color: K.red }}>× 4</span>
          </div>
          <svg width={ZONE.w} height={H} style={{ position: 'absolute', inset: 0 }}>
            {cols.map((cx, i) => (
              <g key={cx} transform={S(cx)}>
                <Draw d={bowl(cx, CY)} t={t} at={bowls + i * 0.22} len={420} />
                <Draw d={`M ${cx - 82} ${CY} L ${cx + 82} ${CY}`} t={t} at={bowls + 0.08 + i * 0.22} len={170} w={3.5} />
                <Draw d={steam(cx, CY, -18)} t={t} at={bowls + 0.25 + i * 0.22} len={70} w={3} color={K.soft} />
                <Draw d={steam(cx, CY, 18)} t={t} at={bowls + 0.3 + i * 0.22} len={70} w={3} color={K.soft} />
                {i !== 2 ? <Draw d={`M ${cx - 28} ${CY + 56} l 56 -40 M ${cx - 28} ${CY + 16} l 56 40`} t={t} at={keep + 0.15 + i * 0.05} dur={0.25} color={K.soft} w={4} len={160} /> : null}
              </g>
            ))}
            <g transform={S(cols[2])}>
              <Draw d={`M ${cols[2] - 104} ${CY + 26} C ${cols[2] - 110} ${CY - 56}, ${cols[2] + 100} ${CY - 68}, ${cols[2] + 106} ${CY + 18} C ${cols[2] + 112} ${CY + 104}, ${cols[2] - 96} ${CY + 122}, ${cols[2] - 100} ${CY + 36}`} t={t} at={keep} dur={0.45} color={K.red} w={5} len={720} />
              <Draw d={`M ${cols[2] + 74} ${CY - 46} l 18 20 l 36 -46`} t={t} at={keep + 0.35} dur={0.25} color={K.red} w={6} len={120} />
            </g>
          </svg>
          {cols.map((cx, i) => (
            <div key={cx} style={{ position: 'absolute', left: cx - 70, width: 140, top: 368, textAlign: 'center', fontSize: 30, fontWeight: 700, fontStyle: 'italic', color: i === 2 && t > keep + 0.35 ? K.red : K.mid, opacity: ramp(t, bowls + 0.3 + i * 0.22, 0.25) }}>Try {i + 1}</div>
          ))}
          <div style={{ position: 'absolute', left: 100, top: 456, fontSize: 38, fontWeight: 700, fontStyle: 'italic', color: K.ink, opacity: ramp(t, note, 0.3), transform: `translateX(${(1 - eOut(ramp(t, note, 0.4))) * -14}px)` }}>
            Keep Try 3. <span style={{ color: K.red }}>Tomorrow:</span> less salt, start hotter.
          </div>
        </div>
      </In>
      <Lower><Pill t={t} at={sum}>= test 4 setups, keep the best, save the lesson</Pill></Lower>
    </Zone>
  );
};

/* ── 5 · Part 6: the honest part. Two README crops + a struck "works with Claude Code" ─────────────────── */
export const HonestCard: React.FC<CardProps<{ exec: number; strike: number; cost: number; costHi: number }>> = ({ t, k = {} }) => {
  const { exec = 0.45, strike = 1.9, cost = 0.9, costHi = 1.25 } = k;
  const s = eOut(ramp(t, strike, 0.35));
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 58, letterSpacing: '-0.03em', lineHeight: 1.05 }}>Now, <Mark t={t} at={0.25}>the honest part</Mark></div>
      </In>
      <div style={{ height: 20 }} />
      <ProofWindow t={t} at={exec - 0.3} src="gh-executors.png" crop={[240, 270, 520, 46]} w={ZONE.w} hi={exec}
        rects={[[477, 280, 113, 18], [594, 280, 127, 18]]} url="github.com/google-research/harness2 · README" />
      <Tag t={t} at={exec + 0.3}>"OpenCode and Codex executors"</Tag>
      <div style={{ height: 18 }} />
      <ProofWindow t={t} at={cost} src="gh-cost.png" crop={[40, 198, 840, 60]} w={ZONE.w} hi={costHi}
        rects={[[724, 210, 141, 18], [65, 234, 108, 18]]} url="github.com/google-research/harness2 · README" />
      <Tag t={t} at={costHi + 0.3}>"Model-backed runs incur API costs"</Tag>
      <div style={{ display: 'flex', gap: 14, marginTop: 22 }}>
        <Pill t={t} at={costHi - 0.6}>Code: free</Pill>
        <Pill t={t} at={costHi} red>Every run: model credits</Pill>
      </div>
      <Lower top={RAIL.y + 34}>
        <In t={t} at={strike - 0.35} style={{ marginLeft: 20 }}>
          <div style={{ position: 'relative', fontWeight: 800, fontSize: 40, color: K.ink, background: '#fff', border: `3px solid ${K.ink}`, borderRadius: 14, padding: '12px 26px', transform: 'rotate(-2deg)', boxShadow: '0 12px 24px rgba(0,0,0,0.12)' }}>
            Works with Claude Code
            <div style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${s * 100}% + 16px)`, background: K.red, borderRadius: 3, transform: 'rotate(-4deg)' }} />
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

/* ── 6 · Part 7: research tool, then the free demo in a terminal (README "Install", no keys needed) ─────── */
const DEMO = [
  'uv venv --python 3.12 .venv && source .venv/bin/activate',
  "uv pip install -e '.[render]'",
  'harness2-demo --output runs/demo --k 2',
];
export const TerminalCard: React.FC<CardProps<{ needs: number; type: number; keys: number }>> = ({ t, k = {} }) => {
  const { needs = 0.4, type = 0.4, keys = 2.1 } = k;
  return (
    <Zone>
      <In t={t} at={0.05} y={14}>
        <div style={{ fontWeight: 800, fontSize: 58, letterSpacing: '-0.03em', lineHeight: 1.05 }}>It's a <Mark t={t} at={0.3}>research tool</Mark></div>
      </In>
      <div style={{ display: 'flex', gap: 14, marginTop: 22 }}>
        {['Linux', 'Python 3.12', 'uv', 'some setup'].map((l, i) => (
          <In key={l} t={t} at={needs + i * 0.12} y={12}>
            <div style={{ fontWeight: 700, fontSize: 30, padding: '12px 22px', borderRadius: 30, background: '#fff', color: K.ink, boxShadow: shadow }}>{l}</div>
          </In>
        ))}
      </div>
      <div style={{ height: 26 }} />
      <In t={t} at={type - 0.3}>
        <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="harness2 · free local demo" dark />
          <div style={{ padding: '26px 30px 30px' }}>
            {DEMO.map((line, i) => {
              const start = type + i * 0.55;
              const n = Math.floor(line.length * ramp(t, start, 0.45));
              const caret = t >= start && n < line.length;
              return (
                <div key={i} style={{ fontSize: 28, fontWeight: 600, color: '#F2F2F2', lineHeight: '58px', whiteSpace: 'pre', opacity: t >= start ? 1 : 0.0 }}>
                  <span style={{ color: K.red, fontWeight: 800 }}>$ </span>{line.slice(0, n)}{caret ? <span style={{ background: '#F2F2F2', color: '#111' }}> </span> : null}
                </div>
              );
            })}
            <div style={{ fontSize: 25, fontWeight: 600, color: '#8FD19E', marginTop: 10, opacity: ramp(t, type + 1.7, 0.2) }}>✓ demo runs both recursion modes</div>
          </div>
        </div>
      </In>
      <Lower><Pill t={t} at={keys} red size={34}>Free demo · no keys needed</Pill></Lower>
    </Zone>
  );
};

/* ── 7 · Part 8: COMMENT SQUARED. The keyword is on screen and in the caption, never spoken. ──────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = pop(t, 0.05, 0.4);
  const word = 'SQUARED';
  const n = Math.floor(word.length * ramp(t, type, 0.6));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 620, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 112, letterSpacing: '-0.03em', lineHeight: 1.02, marginTop: 8 }}>SQUARED</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '36px 0 30px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25 }}>and I'll send you the setup guide + the demo commands</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 628, top: 70 }}>
        <div style={{ width: 268, height: 400, background: '#fff', borderRadius: 14, boxShadow: shadow, transform: 'rotate(5deg)', padding: '26px 24px', position: 'relative' }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: K.red, letterSpacing: '0.1em' }}>FREE PDF</div>
          <div style={{ fontSize: 33, fontWeight: 800, lineHeight: 1.08, marginTop: 10, letterSpacing: '-0.02em' }}>Harness² Setup Guide</div>
          {[0.9, 0.75, 0.85, 0.6, 0.8, 0.7, 0.55].map((w, i) => <div key={i} style={{ height: 10, width: `${w * 100}%`, background: i === 2 ? 'rgba(207,32,41,0.35)' : K.line, borderRadius: 5, marginTop: i ? 16 : 26 }} />)}
          <div style={{ position: 'absolute', bottom: 22, left: 24, fontSize: 15, fontWeight: 600, color: K.mid }}>Rozgaar Rhythms</div>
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

export const CARDS: React.FC<{ t: number }>[] = [HookCard, ComponentsCard, SetupsCard, LessonsCard, NotebookCard, HonestCard, TerminalCard, CommentCard];
