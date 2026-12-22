import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, staticFile } from 'remotion';

// 162 V3: the inserted section (parts 5a, 5b, 5c), on the V3 clock (absolute seconds).
// Proof plates are crops of the report's Figure 2.2 (PDF p24, rendered at 400 dpi),
// positioned in PDF points so every ring sits on the row it names.
export const FPS = 30;
export const V3 = { T5: 1298, D: 935 }; // insert frame (end of part 5 on the plate) and length in frames

const RED = '#CF2029';
const GREEN = '#1F9D55';
const INK = '#0D0D0D';
const HOUSE = '"PlusJakartaSans", system-ui, sans-serif';
const PAGE = 'fj162/page24-hi.png';
const PW = 595.276, PH = 841.89;
const f = (s: number) => Math.round(s * FPS);
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const io = (fr: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(fr, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });

export const Ground: React.FC<{ children?: React.ReactNode; fr: number; a: number }> = ({ children, fr, a }) => {
  const drift = (fr - a) * 0.4;
  return (
    <AbsoluteFill style={{
      background: `radial-gradient(1100px 760px at ${1650 - drift}px 80px, color-mix(in srgb, ${RED} 16%, transparent), transparent 70%),
        radial-gradient(1000px 700px at ${180 + drift}px 1040px, color-mix(in srgb, ${GREEN} 12%, transparent), transparent 70%),
        radial-gradient(900px 600px at 960px 540px, #ffffff, transparent 80%),
        linear-gradient(160deg, #FBFAF8 0%, #F3F0EC 100%)`,
      fontFamily: HOUSE, color: INK,
    }}>{children}</AbsoluteFill>
  );
};

const Kicker: React.FC<{ text: string; color?: string; fr: number; a: number; top?: number; left?: number }> = ({ text, color = RED, fr, a, top = 70, left = 120 }) => {
  const p = io(fr, a, a + 12);
  return (
    <div style={{ position: 'absolute', left, top, display: 'flex', alignItems: 'center', gap: 16, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: color }} />
      <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color }}>{text}</div>
    </div>
  );
};

const Source: React.FC<{ fr: number; a: number; top?: number; left?: number }> = ({ fr, a, top = 1000, left = 120 }) => (
  <div style={{ position: 'absolute', left, top, fontSize: 24, color: '#777', opacity: io(fr, a + 8, a + 18) }}>
    Source: WEF Future of Jobs Report 2027, Figure 2.2
  </div>
);

// a mark in PDF points: ring = hand-drawn ellipse, box = filled highlight
type Mark = { x0: number; y0: number; x1: number; y1: number; at: number; color: string; kind?: 'ring' | 'box' };
type Chip = { text: string; at: number; color: string; x: number; y: number; align?: 'left' | 'right'; size?: number };

// Fig: a crop of the page (x0,y0,x1,y1 in points) laid into a white printout at box.x, box.y, width box.w
const Fig: React.FC<{
  fr: number; a: number; b: number; crop: [number, number, number, number]; box: { x: number; y: number; w: number };
  marks?: Mark[]; tilt?: number; zoom?: number; card?: boolean; enterAt?: number;
}> = ({ fr, a, b, crop, box, marks = [], tilt = -1, zoom = 1.04, card = true, enterAt }) => {
  const [x0, y0, x1, y1] = crop;
  const s = box.w / (x1 - x0);
  const h = (y1 - y0) * s;
  const e0 = enterAt ?? a;
  const enter = io(fr, e0, e0 + 14);
  const z = interpolate(fr, [a, b], [1, zoom], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute', left: box.x, top: box.y, width: box.w, height: h, overflow: 'hidden',
      borderRadius: card ? 18 : 12, background: '#fff',
      boxShadow: card ? '0 40px 90px rgba(13,13,13,0.18), 0 6px 18px rgba(13,13,13,0.10)' : '0 14px 36px rgba(13,13,13,0.10)',
      transform: `translateY(${(1 - enter) * 50}px) rotate(${tilt * enter}deg) scale(${z})`, opacity: enter,
    }}>
      <Img src={staticFile(PAGE)} style={{ position: 'absolute', left: -x0 * s, top: -y0 * s, width: PW * s, height: PH * s, maxWidth: 'none' }} />
      <svg width={box.w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {marks.map((m, i) => {
          const p = io(fr, f(m.at), f(m.at) + 12);
          if (p <= 0) return null;
          const X0 = (m.x0 - x0) * s, X1 = (m.x1 - x0) * s, Y0 = (m.y0 - y0) * s, Y1 = (m.y1 - y0) * s;
          if (m.kind === 'box') {
            return <rect key={i} x={X0} y={Y0} width={(X1 - X0) * p} height={Y1 - Y0} rx={6}
              fill={`color-mix(in srgb, ${m.color} 14%, transparent)`} stroke={m.color} strokeWidth={4} />;
          }
          // a pill drawn on like a marker, starting at the left end
          const r = (Y1 - Y0) / 2, cy = (Y0 + Y1) / 2;
          const d = `M ${X0} ${cy} A ${r} ${r} 0 0 1 ${X0 + r} ${Y0} L ${X1 - r} ${Y0} A ${r} ${r} 0 0 1 ${X1 - r} ${Y1} L ${X0 + r} ${Y1} A ${r} ${r} 0 0 1 ${X0} ${cy} Z`;
          return <path key={i} d={d} fill={`color-mix(in srgb, ${m.color} ${8 * p}%, transparent)`} stroke={m.color}
            strokeWidth={5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinecap="round" strokeLinejoin="round" />;
        })}
      </svg>
    </div>
  );
};

const Chips: React.FC<{ fr: number; chips: Chip[] }> = ({ fr, chips }) => (
  <>{chips.map((c, i) => {
    const p = io(fr, f(c.at), f(c.at) + 10);
    return (
      <div key={i} style={{
        position: 'absolute', top: c.y, left: c.align === 'right' ? undefined : c.x, right: c.align === 'right' ? 1920 - c.x : undefined,
        background: c.color, color: '#fff', fontWeight: 800, fontSize: c.size ?? 40, padding: '10px 24px', borderRadius: 14, whiteSpace: 'nowrap',
        opacity: p, transform: `translateY(${(1 - p) * 16}px) scale(${0.9 + 0.1 * p})`, transformOrigin: c.align === 'right' ? 'right center' : 'left center',
        boxShadow: '0 12px 28px rgba(13,13,13,0.16)',
      }}>{c.text}</div>
    );
  })}</>
);

// row geometry measured from the page (points): label box and bar extents
const ROW = {
  PR: { cy: 356.75, lx: 76.2, bx: 241.4 },
  Digital: { cy: 407.75, lx: 50.7, bx: 231.8 },
  Project: { cy: 518.25, lx: 100.4, bx: 227.0 },
  Product: { cy: 662.75, lx: 98.3, bx: 222.8 },
};
const ring = (r: { cy: number; lx: number; bx: number }, at: number, color = GREEN): Mark =>
  ({ x0: r.lx - 6, x1: r.bx + 7, y0: r.cy - 5.4, y1: r.cy + 5.4, at, color });

const Dots: React.FC<{ fr: number; a: number }> = ({ fr, a }) => {
  const out = io(fr, f(51.55), f(51.85));
  const inn = io(fr, f(51.9), f(52.25));
  return (
    <div style={{ position: 'absolute', left: 330, top: 560, display: 'flex', gap: 40 }}>
      {Array.from({ length: 10 }).map((_, i) => {
        const p = io(fr, a + i * 1.2, a + i * 1.2 + 8);
        const last = i === 9;
        return (
          <div key={i} style={{ position: 'relative', width: 90, height: 90, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: 45, background: last ? RED : INK, opacity: last ? 1 - out : 1, transform: last ? `translateY(${out * 60}px)` : 'none' }} />
            {last && <div style={{ position: 'absolute', inset: 0, borderRadius: 45, background: GREEN, opacity: inn, transform: `translateY(${(1 - inn) * -60}px)` }} />}
          </div>
        );
      })}
    </div>
  );
};

type B = { t0: number; t1: number; render: (fr: number, a: number, b: number) => React.ReactNode };

export const BROLL_V3: B[] = [
  // 5a: marketing stays flat: the proof row on Figure 2.2
  { t0: 46.2, t1: 49.35, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Figure 2.2 · job growth and decline, 2027 to 2032" fr={fr} a={a} color={INK} />
      <Fig fr={fr} a={a} b={b} crop={[296, 452, 566, 584]} box={{ x: 210, y: 170, w: 1500 }}
        marks={[{ x0: 349, x1: 492, y0: 512.6, y1: 523.9, at: 46.5, color: INK }]} />
      <Chips fr={fr} chips={[{ text: 'Net change ≈ 0%', at: 47.43, color: INK, x: 1320, y: 500, size: 44 }]} />
      <Source fr={fr} a={a} />
    </Ground>
  ) },
  // 5a: 1 in 10 replaced by a new kind of marketing job
  { t0: 51.4, t1: 54.3, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Marketing professionals · 2027 to 2032" fr={fr} a={a} />
      <Fig fr={fr} a={a} b={b} crop={[338, 512.4, 566, 524.1]} box={{ x: 120, y: 170, w: 1680 }} zoom={1.0} tilt={0}
        marks={[
          { kind: 'box', x0: 457, x1: 471.3, y0: 515.2, y1: 521.3, at: 51.5, color: RED },
          { kind: 'box', x0: 471.3, x1: 486.7, y0: 515.2, y1: 521.3, at: 51.89, color: GREEN },
        ]} />
      <Chips fr={fr} chips={[
        { text: '≈10% replaced', at: 51.5, color: RED, x: 1050, y: 340, align: 'right' },
        { text: '≈10% new roles', at: 51.89, color: GREEN, x: 1110, y: 340 },
      ]} />
      <Dots fr={fr} a={a} />
      <div style={{ position: 'absolute', left: 330, top: 720, width: 1260, fontSize: 56, fontWeight: 700, letterSpacing: -1, lineHeight: 1.15, opacity: io(fr, f(52.3), f(52.6)) }}>
        1 in 10 gets swapped for a <span style={{ color: GREEN }}>new kind of marketing job</span>.
      </div>
      <Source fr={fr} a={a} />
    </Ground>
  ) },
  // 5b: the growing side, the real rows lifted off the figure
  { t0: 54.3, t1: 56.6, render: (fr, a) => {
    const strips: [keyof typeof ROW, number, string][] = [['Digital', 54.33, 'Digital marketing'], ['Product', 54.8, 'Product managers'], ['Project', 55.82, 'Project managers']];
    return (
      <Ground fr={fr} a={a}>
        <div style={{ position: 'absolute', left: 210, top: 90, background: GREEN, color: '#fff', borderRadius: 18, padding: '16px 34px', fontSize: 44, fontWeight: 800, letterSpacing: 4, opacity: io(fr, a, a + 10) }}>GROWING SIDE</div>
        {strips.map(([k, at], i) => {
          const r = ROW[k];
          return (
            <Fig key={k} fr={fr} a={a} b={a + 1} crop={[28, r.cy - 5.9, 300, r.cy + 5.9]} box={{ x: 210, y: 250 + i * 200, w: 1500 }}
              card={false} tilt={0} zoom={1} enterAt={i === 0 ? a : f(at) - 6} marks={[ring(r, at)]} />
          );
        })}
        <Source fr={fr} a={a} />
      </Ground>
    );
  } },
  // 5b: proof plate, left column, all four circled green
  { t0: 56.6, t1: 59.9, render: (fr, a, b) => {
    const items: [string, number][] = [['Digital marketing', 56.66], ['Product managers', 56.76], ['Project managers', 56.86], ['Public relations', 57.02]];
    return (
      <Ground fr={fr} a={a}>
        <Kicker text="Figure 2.2 · net growth to 2032" fr={fr} a={a} color={GREEN} top={60} />
        <Fig fr={fr} a={a} b={b} crop={[28, 340, 300, 678]} box={{ x: 150, y: 130, w: 700 }} tilt={-1.2}
          marks={[ring(ROW.Digital, 56.66), ring(ROW.Product, 56.76), ring(ROW.Project, 56.86), ring(ROW.PR, 57.02)]} />
        <div style={{ position: 'absolute', left: 1000, top: 230 }}>
          {items.map(([t, at], i) => {
            const p = io(fr, f(at), f(at) + 10);
            return (
              <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: i ? 30 : 0, opacity: p, transform: `translateX(${(1 - p) * 60}px)` }}>
                <div style={{ width: 52, height: 52, borderRadius: 26, background: GREEN, color: '#fff', fontSize: 34, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>↑</div>
                <div style={{ fontSize: 58, fontWeight: 700, letterSpacing: -1 }}>{t}</div>
              </div>
            );
          })}
          <div style={{
            marginTop: 60, display: 'inline-block', background: GREEN, color: '#fff', borderRadius: 18, padding: '16px 34px', fontSize: 50, fontWeight: 800,
            opacity: io(fr, f(59.12), f(59.4)), transform: `scale(${0.85 + 0.15 * io(fr, f(59.12), f(59.5))})`, transformOrigin: 'left center',
          }}>All on the growing side</div>
        </div>
      </Ground>
    );
  } },
  // 5b: graphic designers circled red
  { t0: 59.9, t1: 62.167, render: (fr, a, b) => (
    <Ground fr={fr} a={a}>
      <Kicker text="Figure 2.2 · the shrinking side" fr={fr} a={a} top={60} />
      <Fig fr={fr} a={a} b={b} crop={[296, 560, 566, 692]} box={{ x: 210, y: 150, w: 1500 }} tilt={1}
        marks={[{ x0: 360, x1: 486, y0: 623.1, y1: 634.4, at: 60.38, color: RED }]} />
      <Chips fr={fr} chips={[{ text: 'Graphic designers ↓', at: 61.38, color: RED, x: 1240, y: 560, size: 46 }]} />
      <Source fr={fr} a={a} />
    </Ground>
  ) },
  // 5c: Writers and UX designers: biggest shake ups
  { t0: 64.5, t1: 66.95, render: (fr, a, b) => {
    const rows: [number, number, number, number][] = [[390.75, 443.2, 504.2, 64.85], [424.75, 450.9, 495.9, 65.15]];
    return (
      <Ground fr={fr} a={a}>
        <div style={{ position: 'absolute', left: 210, top: 90, opacity: io(fr, a, a + 12), transform: `translateY(${(1 - io(fr, a, a + 12)) * 30}px)` }}>
          <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>Writers and UX designers</div>
          <div style={{ fontSize: 92, fontWeight: 300, letterSpacing: -3, lineHeight: 1.1, color: RED }}>biggest shake ups</div>
        </div>
        {rows.map(([cy, l, r, at], i) => (
          <Fig key={i} fr={fr} a={a} b={b} crop={[352, cy - 5.9, 566, cy + 5.9]} box={{ x: 210, y: 420 + i * 220, w: 1500 }}
            card={false} tilt={0} zoom={1} enterAt={a + 4 + i * 4}
            marks={[
              { kind: 'box', x0: l, x1: 471.3, y0: cy - 3.1, y1: cy + 3.1, at, color: RED },
              { kind: 'box', x0: 471.3, x1: r, y0: cy - 3.1, y1: cy + 3.1, at: at + 0.15, color: GREEN },
            ]} />
        ))}
        <div style={{ position: 'absolute', left: 210, top: 880, display: 'flex', gap: 28, opacity: io(fr, f(65.3), f(65.6)) }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 14, padding: '10px 24px', fontSize: 38, fontWeight: 800 }}>roles closing</div>
          <div style={{ background: GREEN, color: '#fff', borderRadius: 14, padding: '10px 24px', fontSize: 38, fontWeight: 800 }}>roles opening</div>
        </div>
        <Source fr={fr} a={a} left={1180} top={900} />
      </Ground>
    );
  } },
  // 5c: Old roles close, new ones open.
  { t0: 66.95, t1: 70.3, render: (fr, a) => {
    const close = io(fr, f(67.35), f(67.75));
    const open = io(fr, f(68.5), f(69.0));
    const tile = (x: number, enterAt: number, children: React.ReactNode) => {
      const p = io(fr, f(enterAt), f(enterAt) + 12);
      return (
        <div style={{
          position: 'absolute', left: x, top: 200, width: 700, height: 560, borderRadius: 28, overflow: 'hidden', background: '#fff',
          boxShadow: '0 40px 90px rgba(13,13,13,0.14)', opacity: p, transform: `translateY(${(1 - p) * 50}px)`,
        }}>{children}</div>
      );
    };
    return (
      <Ground fr={fr} a={a}>
        {tile(200, 66.95, <>
          <div style={{ position: 'absolute', left: 60, top: 60, fontSize: 34, fontWeight: 800, letterSpacing: 6, color: '#888' }}>OLD ROLES</div>
          <div style={{ position: 'absolute', left: 60, top: 130, fontSize: 96, fontWeight: 800, letterSpacing: -3 }}>Close</div>
          <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: `${close * 100}%`, background: RED, display: 'flex', alignItems: 'flex-end', padding: 60 }}>
            <div style={{ color: '#fff', fontSize: 120, fontWeight: 800, letterSpacing: -4, opacity: close }}>✕ Closed</div>
          </div>
        </>)}
        {tile(1020, 67.9, <>
          <div style={{ position: 'absolute', inset: 0, background: GREEN, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 60 }}>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 34, fontWeight: 800, letterSpacing: 6 }}>NEW ONES</div>
            <div style={{ color: '#fff', fontSize: 120, fontWeight: 800, letterSpacing: -4 }}>✓ Open</div>
          </div>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%', background: '#E9E6E1', transform: `translateX(${-open * 100}%)`, borderRight: '2px solid #d6d2cc' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%', background: '#E9E6E1', transform: `translateX(${open * 100}%)`, borderLeft: '2px solid #d6d2cc' }} />
        </>)}
        <div style={{ position: 'absolute', left: 200, top: 830, fontSize: 64, fontWeight: 700, letterSpacing: -1, opacity: io(fr, f(68.7), f(69.0)) }}>
          Old roles close, <span style={{ color: GREEN }}>new ones open.</span>
        </div>
      </Ground>
    );
  } },
];

// talk segments of the new section that get the punch-in (alternating, as in V2)
export const PUNCH_V3: [number, number][] = [[49.35, 51.4], [62.167, 64.5]];
