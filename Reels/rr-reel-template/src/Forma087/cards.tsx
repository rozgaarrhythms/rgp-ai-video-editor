// 087 Forma: top-canvas cards for the 082/085/086 split (white grid canvas, Manvendra's 16:9 band below, captions on
// the seam). Same card family as 086 (Harness082 primitives: ink, #CF2029 light-ground red, Jakarta only).
// Every number and quote is from github.com/wrong-nebula/forma (proofs/SOURCES.md in the 087 folder).
// Every 3D picture is a real Forma render (npx forma-3d, work/forma/ in the 087 folder), never a mock.
// RUST (#F74C00) is the one colour beyond the palette, confined to the Rust chip, as in 086.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { BRAND } from '../brand';
import { Bar, Box, In, K, Lower, Mark, Pill, ProofWindow, RAIL, ZONE, Zone, eOut, pop, ramp, shadow } from '../Harness082/cards';

const MONO = BRAND.fonts.house;
const BASE = 'forma087';
const REPO = 'github.com/wrong-nebula/forma';
const RUST = '#F74C00';
const GREEN = '#1F9D55';
export const STARS = 3320;
const A = (p: string) => staticFile(`${BASE}/${p}`);
type CardProps<T> = { t: number; k?: Partial<T> };

const Head: React.FC<{ t: number; at?: number; size?: number; children: React.ReactNode }> = ({ t, at = 0.05, size = 54, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', lineHeight: 1.06 }}>{children}</div>
  </In>
);
const RustChip: React.FC<{ size?: number; children?: React.ReactNode }> = ({ size = 28, children = 'Rust' }) => (
  <div style={{ display: 'inline-block', fontWeight: 800, fontSize: size, color: '#fff', background: RUST, padding: `${size * 0.28}px ${size * 0.6}px`, borderRadius: size * 0.4, boxShadow: '0 10px 22px rgba(247,76,0,0.28)' }}>{children}</div>
);
const Chip: React.FC<{ on?: number; size?: number; children: React.ReactNode }> = ({ on = 0, size = 30, children }) => (
  <div style={{ display: 'inline-block', fontWeight: 800, fontSize: size, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size * 0.45,
    background: on > 0.5 ? K.red : '#fff', color: on > 0.5 ? '#fff' : K.ink, boxShadow: on > 0.5 ? '0 12px 26px rgba(207,32,41,0.28)' : shadow, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, on))})` }}>{children}</div>
);
/** A real Forma ISO render (512 px crop of the 4-view PNG) in a viewport frame. */
const Render: React.FC<{ src: string; size: number; label?: string; style?: React.CSSProperties }> = ({ src, size, label, style }) => (
  <div style={{ width: size, height: size, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, position: 'relative', background: '#EEF1F6', ...style }}>
    <Img src={A(src)} style={{ width: size, height: size, display: 'block' }} />
    {label ? <div style={{ position: 'absolute', left: 14, bottom: 12, fontWeight: 700, fontSize: 20, color: K.mid }}>{label}</div> : null}
  </div>
);

/* ── 0 · Part 1: headline, then the two file-size bars and the 530x stamp. Frame 0 is drawn. ─────────── */
export const HookCard: React.FC<CardProps<{ mark: number; bars: number; stamp: number }>> = ({ t, k = {} }) => {
  const { mark = 0.35, bars = 0.6, stamp = 1.9 } = k;
  const b = eOut(ramp(t, bars, 0.9));
  const s = t < stamp ? 0 : pop(t, stamp, 0.3);
  const Row: React.FC<{ name: string; size: string; w: number; red?: boolean }> = ({ name, size, w, red }) => (
    <div style={{ marginBottom: 30 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <span style={{ fontWeight: 800, fontSize: 40 }}>{name}</span>
        <span style={{ fontWeight: 800, fontSize: 46, color: red ? K.red : K.ink, fontVariantNumeric: 'tabular-nums' }}>{size}</span>
      </div>
      <div style={{ height: 64, borderRadius: 14, background: K.line, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: Math.max(red ? 8 : 0, w * b), background: red ? K.red : K.ink, borderRadius: 14 }} />
      </div>
    </div>
  );
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 56, lineHeight: 1.1, letterSpacing: '-0.03em', textAlign: 'center' }}>
        Someone replaced Blender<br />for AI agents, and it's <Mark t={t} at={mark}>530x smaller</Mark>
      </div>
      <In t={t} at={0} style={{ position: 'absolute', left: 0, top: 170 }}>
        <Box style={{ width: ZONE.w, padding: '40px 44px 16px', boxSizing: 'border-box', position: 'relative' }}>
          <Row name="Blender" size="953 MB" w={ZONE.w - 88} />
          <Row name="Forma" size="1.7 MB" w={(ZONE.w - 88) * 1.7 / 953} red />
          <div style={{ fontWeight: 600, fontSize: 22, color: K.mid, marginBottom: 14 }}>install footprint · Forma README</div>
        </Box>
      </In>
      <Lower top={RAIL.y + 26}>
        {s > 0 ? (
          <div style={{ transform: `rotate(-5deg) scale(${2.1 - 1.1 * Math.min(s, 1.04)})`, opacity: Math.min(1, s * 1.5), transformOrigin: 'left center', marginLeft: 10,
            border: `7px solid ${K.red}`, borderRadius: 20, padding: '6px 26px', color: K.red, background: 'rgba(255,255,255,0.92)', fontWeight: 800, fontSize: 60, letterSpacing: '-0.02em' }}>530× smaller</div>
        ) : null}
      </Lower>
    </Zone>
  );
};

/* ── 1 · Part 2: the GitHub page, star button ringed, live count, Rust + free ───────────────────────── */
export const RepoCard: React.FC<CardProps<{ page: number; ring: number; roll: number }>> = ({ t, k = {} }) => {
  const { page = 0.05, ring = 0.45, roll = 0.5 } = k;
  const p = eOut(ramp(t, roll, 1.4));
  const v = Math.round(STARS * p);
  return (
    <Zone>
      <ProofWindow t={t} at={page} base={BASE} src="gh-top.png" crop={[566, 176, 700, 52]} w={ZONE.w} hi={ring} ring
        rects={[[1142, 188, 106, 28]]} url={REPO} />
      <div style={{ position: 'absolute', left: 0, top: 130, width: ZONE.w, display: 'flex', gap: 18 }}>
        <In t={t} at={roll - 0.25} style={{ width: 470 }}>
          <Box style={{ padding: '30px 32px', height: 400, boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 700, fontSize: 26, color: K.mid, letterSpacing: '0.06em' }}>GITHUB STARS</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 18 }}>
              <span style={{ fontSize: 70, color: K.red, lineHeight: 1 }}>★</span>
              <span style={{ fontWeight: 800, fontSize: 112, letterSpacing: '-0.04em', lineHeight: 1, color: p >= 1 ? K.red : K.ink, fontVariantNumeric: 'tabular-nums' }}>{v.toLocaleString('en-US')}</span>
            </div>
            <div style={{ fontWeight: 800, fontSize: 34, marginTop: 26 }}>in about a day</div>
            <div style={{ fontWeight: 600, fontSize: 23, color: K.mid, marginTop: 14, opacity: ramp(t, roll + 1.4, 0.3) }}>created 2 Dec · counted 3 Dec 2026</div>
          </Box>
        </In>
        <In t={t} at={roll} style={{ flex: 1 }}>
          <Box style={{ padding: '30px 30px', height: 400, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', lineHeight: 1 }}>Forma</div>
            <div style={{ fontWeight: 600, fontSize: 28, color: K.mid, lineHeight: 1.25 }}>a 3D modeling engine built for AI agents</div>
            <div><RustChip size={30}>written in Rust</RustChip></div>
            <div style={{ fontWeight: 800, fontSize: 30 }}>Free · GPL-3.0</div>
          </Box>
        </In>
      </div>
      <Lower top={RAIL.y + 26}><Pill t={t} at={roll + 1.3} red size={30}>Plain text in, a 3D part out</Pill></Lower>
    </Zone>
  );
};

/* ── 2 · Part 2: Claude Code types one line; the README flange comes out (real Forma render) ─────────── */
const ASK = 'make a steel plate with 5 holes';
const FLANGE = ['flange = box(4, 2, 0.4)', '  | cut(cyl(0.5, 1))', '  | cut(cyl(0.25, 1), at=[…4 corners])'];
export const PromptCard: React.FC<CardProps<{ type: number; code: number; part: number }>> = ({ t, k = {} }) => {
  const { type = 0.2, code = 1.0, part = 1.6 } = k;
  const n = Math.floor(ASK.length * ramp(t, type, 0.7));
  const r = eOut(ramp(t, part, 0.5));
  return (
    <Zone>
      <In t={t} at={0.05}>
        <div style={{ width: ZONE.w, borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)' }}>
          <Bar label="Claude Code" dark />
          <div style={{ padding: '22px 28px 24px' }}>
            <div style={{ fontSize: 34, fontWeight: 700, color: '#F2F2F2' }}><span style={{ color: '#D97757', fontWeight: 800 }}>&gt; </span>{ASK.slice(0, n)}{n < ASK.length ? <span style={{ background: '#F2F2F2' }}>&nbsp;</span> : null}</div>
            <div style={{ marginTop: 14 }}>
              {FLANGE.map((l, i) => (
                <div key={i} style={{ fontSize: 26, fontWeight: 600, color: '#8FD19E', lineHeight: '40px', whiteSpace: 'pre', opacity: ramp(t, code + i * 0.15, 0.2) }}>{l}</div>
              ))}
            </div>
          </div>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 300, width: ZONE.w, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ opacity: r, transform: `scale(${0.85 + 0.15 * r})`, transformOrigin: 'left center' }}>
          <Render src="iso-flange.png" size={400} label="real Forma render" />
        </div>
        <div style={{ opacity: ramp(t, part + 0.4, 0.3), flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: 48, letterSpacing: '-0.03em', lineHeight: 1.08 }}>22 ms</div>
          <div style={{ fontWeight: 600, fontSize: 26, color: K.mid, marginTop: 6 }}>to build it, on this Mac</div>
          <div style={{ fontWeight: 800, fontSize: 34, color: GREEN, marginTop: 22 }}>WT=ok · NM=0</div>
          <div style={{ fontWeight: 600, fontSize: 24, color: K.mid, marginTop: 6 }}>watertight, no broken edges</div>
        </div>
      </div>
    </Zone>
  );
};

/* ── 3 · Part 3: the bpy way. A vertex index goes red, Blender spins, tokens climb ──────────────────── */
const BPY: [string, boolean?][] = [
  ['import bpy, bmesh'], ['bm = bmesh.from_edit_mesh(obj.data)'], ['v = bm.verts[1047]', true],
  ['bmesh.ops.bevel(bm, geom=[v], offset=0.2)'], ['bpy.ops.object.modifier_apply("Solidify")'],
];
export const BpyCard: React.FC<CardProps<{ code: number; bad: number; spin: number }>> = ({ t, k = {} }) => {
  const { code = 0.1, bad = 0.9, spin = 1.3 } = k;
  const b = eOut(ramp(t, bad, 0.3));
  const tok = Math.round(294661 * eOut(ramp(t, spin, 1.6)));
  return (
    <Zone>
      <In t={t} at={0.05}>
        <div style={{ width: ZONE.w, borderRadius: 18, overflow: 'hidden', background: '#fff', boxShadow: shadow }}>
          <Bar label="blender_script.py" />
          <div style={{ padding: '16px 24px 18px' }}>
            {BPY.map(([l, hot], i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', fontSize: 27, fontWeight: 600, lineHeight: '52px', padding: '0 12px', borderRadius: 10, whiteSpace: 'pre', opacity: ramp(t, code + i * 0.08, 0.2),
                background: hot ? `rgba(207,32,41,${0.9 * b})` : 'transparent', color: hot && b > 0.5 ? '#fff' : K.ink }}>
                <span style={{ color: hot && b > 0.5 ? '#fff' : K.soft, fontSize: 20, width: 34 }}>{i + 1}</span>{l}
                {hot && b > 0.5 ? <span style={{ marginLeft: 'auto', fontSize: 22, fontWeight: 800 }}>one number off</span> : null}
              </div>
            ))}
          </div>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 360, width: ZONE.w, display: 'flex', gap: 18 }}>
        <In t={t} at={spin - 0.2} style={{ width: 380 }}>
          <Box style={{ height: 210, padding: '26px 28px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 24 }}>
            <svg width={90} height={90} style={{ transform: `rotate(${t * 360}deg)` }}>
              <circle cx={45} cy={45} r={36} stroke={K.line} strokeWidth={10} fill="none" />
              <path d="M45 9 A36 36 0 0 1 81 45" stroke={K.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
            </svg>
            <div>
              <div style={{ fontWeight: 800, fontSize: 34 }}>Blender</div>
              <div style={{ fontWeight: 600, fontSize: 24, color: K.mid }}>starting up…</div>
            </div>
          </Box>
        </In>
        <In t={t} at={spin} style={{ flex: 1 }}>
          <Box style={{ height: 210, padding: '26px 30px', boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 700, fontSize: 24, color: K.mid, letterSpacing: '0.06em' }}>TOKENS BURNED</div>
            <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: '-0.04em', color: K.red, fontVariantNumeric: 'tabular-nums', lineHeight: 1.1 }}>{tok.toLocaleString('en-US')}</div>
            <div style={{ fontWeight: 600, fontSize: 20, color: K.mid }}>bpy total · 12 models · developer's benchmark</div>
          </Box>
        </In>
      </div>
    </Zone>
  );
};

/* ── 4 · Part 4: box | bevel | shell | cut, each word morphs the real Forma part ────────────────────── */
const STEPS: [string, string, string][] = [
  ['box', 'iso-1-box.png', 'box(3, 2, 1)'], ['bevel', 'iso-2-bevel.png', 'bevel(vertical, 0.2)'],
  ['shell', 'iso-3-shell.png', 'shell(0.15)'], ['cut', 'iso-4-cut.png', 'cut(cyl(0.25, 4))'],
];
export const PipeCard: React.FC<CardProps<{ words: number[] }>> = ({ t, k = {} }) => {
  const { words = [0.15, 0.75, 1.35, 1.95] } = k;
  const cur = words.reduce((a, w, i) => (t >= w ? i : a), -1);
  return (
    <Zone>
      <In t={t} at={0.02}>
        <Box style={{ padding: '22px 28px', display: 'flex', alignItems: 'center', gap: 12, width: ZONE.w, boxSizing: 'border-box' }}>
          {STEPS.map(([w], i) => (
            <React.Fragment key={w}>
              {i ? <span style={{ fontWeight: 800, fontSize: 60, color: t >= words[i] ? K.red : K.line }}>|</span> : null}
              <span style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', color: t >= words[i] ? (i === cur ? K.red : K.ink) : K.line }}>{w}</span>
            </React.Fragment>
          ))}
        </Box>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 150, width: ZONE.w, display: 'flex', gap: 22, alignItems: 'flex-start' }}>
        <div style={{ position: 'relative', width: 430, height: 430, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#EEF1F6' }}>
          {STEPS.map(([, src], i) => {
            const o = i === 0 ? (t >= 0 ? 1 : 0) : ramp(t, words[i], 0.25);
            return <Img key={src} src={A(src)} style={{ position: 'absolute', inset: 0, width: 430, height: 430, opacity: o }} />;
          })}
          <div style={{ position: 'absolute', left: 14, bottom: 12, fontWeight: 700, fontSize: 20, color: K.mid }}>real Forma render</div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {STEPS.map(([w, , code], i) => (
            <In key={w} t={t} at={words[i] + 0.05} y={10}>
              <div style={{ fontSize: 26, fontWeight: 700, padding: '18px 20px', borderRadius: 14, background: i === cur ? K.ink : '#fff', color: i === cur ? '#fff' : K.ink, boxShadow: i === cur ? 'none' : shadow }}>
                <span style={{ color: i === cur ? '#FF6B72' : K.red }}>| </span>{code}
              </div>
            </In>
          ))}
        </div>
      </div>
      <Lower top={RAIL.y + 26}><Pill t={t} at={words[3] + 0.6} size={28}>One short word per step</Pill></Lower>
    </Zone>
  );
};

/* ── 5 · Part 5: selectors by name. Each chip lights its edges on the box ───────────────────────────── */
const ISO = (x: number, y: number, z: number): [number, number] => [230 + (x - y) * 0.866 * 70, 300 - (x + y) * 0.5 * 70 - z * 70];
const P = (pts: [number, number, number][]) => pts.map((p) => ISO(...p).join(',')).join(' ');
export const SelectorsCard: React.FC<CardProps<{ chips: number[] }>> = ({ t, k = {} }) => {
  const { chips = [0.3, 0.8, 1.3, 1.8] } = k;
  const on = chips.map((c, i) => (i < chips.length - 1 ? ramp(t, c, 0.2) * (1 - ramp(t, chips[i + 1], 0.2)) : ramp(t, c, 0.2)));
  const NAMES = ['top_rim', 'sides', 'top', 'vertical'];
  const X = 1.5, Y = 1, Z = 2.2;
  const red = (v: number) => `rgba(207,32,41,${v})`;
  const edge = (a: [number, number, number], b: [number, number, number], lit: number, key: string) => {
    const [x1, y1] = ISO(...a), [x2, y2] = ISO(...b);
    return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={lit > 0.5 ? K.red : K.ink} strokeWidth={lit > 0.5 ? 9 : 3} strokeLinecap="round" />;
  };
  const top: [number, number, number][] = [[-X, -Y, Z], [X, -Y, Z], [X, Y, Z], [-X, Y, Z]];
  return (
    <Zone>
      <Head t={t}>It points at parts <Mark t={t} at={0.25}>by name</Mark></Head>
      <div style={{ position: 'absolute', left: 0, top: 96, width: ZONE.w, display: 'flex', gap: 20 }}>
        <In t={t} at={0.05}>
          <Box style={{ width: 470, height: 470, position: 'relative' }}>
            <svg width={470} height={470} viewBox="0 -40 470 470">
              <polygon points={P([[X, -Y, 0], [X, Y, 0], [X, Y, Z], [X, -Y, Z]])} fill={on[1] > 0.5 ? red(0.55) : '#C9D1DC'} />
              <polygon points={P([[-X, -Y, 0], [X, -Y, 0], [X, -Y, Z], [-X, -Y, Z]])} fill={on[1] > 0.5 ? red(0.4) : '#B2BCCA'} />
              <polygon points={P(top)} fill={on[2] > 0.5 ? red(0.7) : '#E9EDF2'} />
              {[[X, -Y], [X, Y], [-X, -Y]].map(([x, y], i) => edge([x, y, 0], [x, y, Z], on[3], `v${i}`))}
              {top.map((a, i) => edge(a, top[(i + 1) % 4], on[0], `t${i}`))}
              {edge([-X, -Y, 0], [X, -Y, 0], 0, 'b1')}{edge([X, -Y, 0], [X, Y, 0], 0, 'b2')}
            </svg>
            <div style={{ position: 'absolute', left: 18, bottom: 14, fontWeight: 600, fontSize: 20, color: K.mid }}>no vertex numbers, ever</div>
          </Box>
        </In>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, paddingTop: 10 }}>
          {NAMES.map((n, i) => (
            <In key={n} t={t} at={chips[i] - 0.2} y={10}><Chip on={Math.max(on[i], 0)} size={36}>{n}</Chip></In>
          ))}
          <In t={t} at={chips[3] + 0.4} y={10}>
            <Render src="iso-bevel-vertical.png" size={200} style={{ marginTop: 4 }} />
          </In>
        </div>
      </div>
    </Zone>
  );
};

/* ── 6 · Part 6: cold start, 1,306.8 ms down to 16.9 ms, with the README row ───────────────────────── */
export const SpeedCard: React.FC<CardProps<{ run: number; proof: number }>> = ({ t, k = {} }) => {
  const { run = 0.3, proof = 1.5 } = k;
  const p = eOut(ramp(t, run, 1.0));
  const v = 1306.8 - (1306.8 - 16.9) * p;
  return (
    <Zone>
      <In t={t} at={0.02}>
        <Box style={{ width: ZONE.w, padding: '30px 40px', boxSizing: 'border-box' }}>
          <div style={{ fontWeight: 700, fontSize: 26, color: K.mid, letterSpacing: '0.06em' }}>COLD START + EXPORT</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 26, marginTop: 10 }}>
            <span style={{ fontWeight: 800, fontSize: 132, letterSpacing: '-0.05em', color: p >= 1 ? K.red : K.ink, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{v.toFixed(1)}</span>
            <span style={{ fontWeight: 800, fontSize: 56 }}>ms</span>
          </div>
          <div style={{ display: 'flex', gap: 30, marginTop: 18, fontWeight: 700, fontSize: 28 }}>
            <span style={{ color: K.mid }}>Blender 1,306.8 ms</span>
            <span style={{ color: K.red, opacity: ramp(t, run + 1, 0.3) }}>Forma 16.9 ms</span>
          </div>
          <div style={{ marginTop: 20, display: 'inline-block', background: K.red, color: '#fff', fontWeight: 800, fontSize: 44, padding: '10px 24px', borderRadius: 14, opacity: ramp(t, run + 1.1, 0.3) }}>77 to 89× faster</div>
        </Box>
      </In>
      <div style={{ position: 'absolute', left: 0, top: RAIL.y - 215, width: RAIL.x }}>
        <ProofWindow t={t} at={proof} base={BASE} src="gh-metrics.png" crop={[300, 100, 420, 62]} w={RAIL.x} hi={proof + 0.3}
          rects={[[387, 127, 84, 18], [531, 115, 62, 18]]} url={`${REPO} · README`} />
      </div>
    </Zone>
  );
};

/* ── 7 · Part 6: tokens and pass rate, with the footnote ────────────────────────────────────────────── */
export const TokensCard: React.FC<CardProps<{ tok: number; pass: number }>> = ({ t, k = {} }) => {
  const { tok = 0.2, pass = 1.2 } = k;
  const a = eOut(ramp(t, tok, 0.8)), b = eOut(ramp(t, pass, 0.8));
  const Bars: React.FC<{ l: [string, number, string]; r: [string, number, string]; p: number }> = ({ l, r, p }) => (
    <div style={{ display: 'flex', gap: 26, alignItems: 'flex-end', height: 250 }}>
      {[l, r].map(([name, h, label], i) => (
        <div key={name} style={{ width: 130, textAlign: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: i ? K.red : K.ink, marginBottom: 6, opacity: p }}>{label}</div>
          <div style={{ height: 150 * h * p, background: i ? K.red : K.ink, borderRadius: 12 }} />
          <div style={{ fontWeight: 700, fontSize: 24, color: K.mid, marginTop: 8 }}>{name}</div>
        </div>
      ))}
    </div>
  );
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 20 }}>
        <In t={t} at={0.02} style={{ flex: 1 }}>
          <Box style={{ padding: '28px 30px', height: 500, boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 800, fontSize: 76, letterSpacing: '-0.04em', color: K.red, lineHeight: 1 }}>3.49×</div>
            <div style={{ fontWeight: 800, fontSize: 34, marginTop: 6 }}>fewer tokens</div>
            <div style={{ marginTop: 16 }}><Bars l={['bpy', 1, '294,661']} r={['Forma', 84551 / 294661, '84,551']} p={a} /></div>
          </Box>
        </In>
        <In t={t} at={pass - 0.3} style={{ flex: 1 }}>
          <Box style={{ padding: '28px 30px', height: 500, boxSizing: 'border-box' }}>
            <div style={{ fontWeight: 800, fontSize: 76, letterSpacing: '-0.04em', color: K.red, lineHeight: 1 }}>95.5%</div>
            <div style={{ fontWeight: 800, fontSize: 34, marginTop: 6 }}>pass rate</div>
            <div style={{ marginTop: 16 }}><Bars l={['bpy', 0.791, '79.1%']} r={['Forma', 0.955, '95.5%']} p={b} /></div>
          </Box>
        </In>
      </div>
      <Lower top={RAIL.y + 26}><Pill t={t} at={pass + 0.8} size={24}>Developer's benchmark · 12 models · Blender 5.3</Pill></Lower>
    </Zone>
  );
};

/* ── 8 · Part 7: its own 4-view studio render and blueprint, no graphics card ───────────────────────── */
export const RendersCard: React.FC<CardProps<{ grid: number; draw: number }>> = ({ t, k = {} }) => {
  const { grid = 0.1, draw = 1.0 } = k;
  return (
    <Zone>
      <Head t={t}>Renders its own previews, <Mark t={t} at={0.3}>no GPU</Mark></Head>
      <div style={{ position: 'absolute', left: 0, top: 90, width: ZONE.w, display: 'flex', gap: 18, alignItems: 'flex-start' }}>
        <In t={t} at={grid}>
          <div style={{ width: 440, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff' }}>
            <Img src={A('flange-1024.png')} style={{ width: 440, height: 440, display: 'block' }} />
            <div style={{ padding: '10px 16px', fontWeight: 700, fontSize: 21, color: K.mid }}>Front · Right · Top · Iso, forma render</div>
          </div>
        </In>
        <In t={t} at={draw} style={{ flex: 1 }}>
          <div style={{ borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff', transform: 'rotate(2deg)', marginTop: 30 }}>
            <Img src={A('flange-blueprint.png')} style={{ width: '100%', display: 'block' }} />
            <div style={{ padding: '10px 16px', fontWeight: 700, fontSize: 21, color: K.mid }}>dimensioned blueprint, forma draw</div>
          </div>
        </In>
      </div>
    </Zone>
  );
};

/* ── 9 · Part 7: export chips, then the MCP block for Claude Code ───────────────────────────────────── */
const EXPORTS = ['.glb', '.stl', '.3mf', '.step', '.obj'];
const MCP = ['{', '  "mcpServers": {', '    "forma": {', '      "command": "npx",', '      "args": ["-y", "-p", "forma-3d",', '               "forma-3d-mcp"]', '    }', '  }', '}'];
export const ExportsCard: React.FC<CardProps<{ chips: number; mcp: number }>> = ({ t, k = {} }) => {
  const { chips = 0.15, mcp = 1.0 } = k;
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        {EXPORTS.map((e, i) => {
          const p = pop(t, chips + i * 0.1, 0.3);
          return <div key={e} style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${0.8 + 0.2 * Math.min(p, 1.05)})` }}><Chip size={40} on={0}>{e}</Chip></div>;
        })}
      </div>
      <In t={t} at={chips + 0.5} y={8}><div style={{ fontWeight: 700, fontSize: 26, color: K.mid, marginTop: 14 }}>3D printing (.stl .3mf) · games (.glb .obj) · CAD (.step)</div></In>
      <In t={t} at={mcp} style={{ marginTop: 22 }}>
        <div style={{ borderRadius: 18, overflow: 'hidden', background: '#111', boxShadow: '0 22px 50px rgba(0,0,0,0.28)', width: RAIL.x }}>
          <Bar label=".mcp.json · Claude Code" dark />
          <div style={{ padding: '14px 28px 18px' }}>
            {MCP.map((l, i) => (
              <div key={i} style={{ fontSize: 26, fontWeight: 600, lineHeight: '36px', whiteSpace: 'pre', color: l.includes('forma') ? '#FF8A8F' : '#F2F2F2', opacity: ramp(t, mcp + 0.1 + i * 0.05, 0.15) }}>{l}</div>
            ))}
          </div>
        </div>
      </In>
    </Zone>
  );
};

/* ── 10 · Part 8: the honest catch. A smooth circle vs Forma's faceted one, and the README line ──────── */
export const CatchCard: React.FC<CardProps<{ shapes: number; proof: number }>> = ({ t, k = {} }) => {
  const { shapes = 0.3, proof = 1.4 } = k;
  const poly = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `${95 + 80 * Math.cos(a)},${95 + 80 * Math.sin(a)}`; }).join(' ');
  return (
    <Zone>
      <Head t={t}>One <Mark t={t} at={0.25}>honest catch</Mark></Head>
      <div style={{ display: 'flex', gap: 18, marginTop: 22 }}>
        {[0, 1].map((i) => (
          <In key={i} t={t} at={shapes + i * 0.35} style={{ flex: 1 }}>
            <Box style={{ padding: '22px 24px', display: 'flex', alignItems: 'center', gap: 20, height: 236, boxSizing: 'border-box' }}>
              <svg width={190} height={190}>
                {i ? <polygon points={poly} fill="none" stroke={K.red} strokeWidth={7} strokeLinejoin="round" /> : <circle cx={95} cy={95} r={80} fill="none" stroke={K.ink} strokeWidth={7} />}
              </svg>
              <div>
                <div style={{ fontWeight: 800, fontSize: 34, color: i ? K.red : K.ink }}>{i ? 'Forma' : 'true CAD'}</div>
                <div style={{ fontWeight: 600, fontSize: 23, color: K.mid, marginTop: 4, lineHeight: 1.25 }}>{i ? 'flat faces' : 'real curves'}</div>
              </div>
            </Box>
          </In>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: RAIL.y - 230, width: ZONE.w }}>
        <ProofWindow t={t} at={proof} base={BASE} src="gh-step.png" crop={[240, 280, 660, 30]} w={ZONE.w} hi={proof + 0.3}
          rects={[[253, 287, 163, 18], [685, 287, 206, 18]]} url={`${REPO} · Features`} />
      </div>
      <Lower top={RAIL.y + 26}><Pill t={t} at={proof + 0.9} size={28}>Great for prototypes, not precision parts</Pill></Lower>
    </Zone>
  );
};

/* ── 11 · Part 9: COMMENT FORMA. The keyword is on screen and in the caption, never spoken. ─────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = t <= 0 ? 1 : pop(t, 0.05, 0.4);
  const word = 'FORMA';
  const n = Math.floor(word.length * ramp(t, type, 0.5));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 600, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * Math.min(p, 1.05)})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 150, letterSpacing: '-0.04em', lineHeight: 1.0, marginTop: 8 }}>FORMA</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '30px 0 28px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 38, lineHeight: 1.25 }}>and I'll send you the repo + my step by step setup guide</div>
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

export const CARDS: React.FC<{ t: number }>[] = [
  HookCard, RepoCard, PromptCard, BpyCard, PipeCard, SelectorsCard, SpeedCard, TokensCard, RendersCard, ExportsCard, CatchCard, CommentCard,
];
