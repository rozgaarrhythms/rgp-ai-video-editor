// The demo preset library. Each preset draws ONE panel (395 x 408) and is rendered twice, side 'before' and
// side 'after', on the same clock. The difference between the two IS the principle. Authored for a 1.2 s beat
// (kit.demoClock rescales). Register new presets in DEMOS at the bottom; motion.json names them by key.
import React from 'react';
import type { Demo } from './types';
import { APP, Abs, C, Cursor, FONT, GRADS, Icon, Txt, clamp01, eIn, eInOut, eOut, lerp, seg, spring, tap } from './kit';

const W = 395, H = 408, CX = W / 2;
const card = (extra: React.CSSProperties = {}): React.CSSProperties => ({ position: 'absolute', background: C.surf, borderRadius: 16, ...extra });
const decay = (t: number, f: number, k: number) => (t <= 0 ? 0 : Math.exp(-k * t) * Math.sin(2 * Math.PI * f * t));

/* 1 Exaggeration: wrong passcode. Before only the dots twitch; after the whole keypad shakes. */
const keypadShake: Demo = ({ T, side }) => {
  const presses = [0.06, 0.15, 0.24, 0.33];
  const filled = presses.filter((a) => T >= a).length;
  const st = T - 0.42;
  const wrong = st >= 0;
  const big = side === 'after';
  const dx = wrong ? decay(st, 7, 4.2) * (big ? 26 : 5) : 0;
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', ''];
  const hit = ['1', '9', '8', '2'];
  return (
    <Abs w={W} h={H} style={{ transform: big ? `translateX(${dx}px)` : undefined }}>
      <Txt y={16} size={22} weight={700}>Enter passcode</Txt>
      <Abs x={CX - 74} y={56} style={{ display: 'flex', gap: 28, transform: big ? undefined : `translateX(${dx}px)` }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ width: 17, height: 17, borderRadius: 9, border: `2px solid ${wrong ? C.red : C.ink}`, background: wrong ? C.red : i < filled ? C.ink : 'transparent' }} />
        ))}
      </Abs>
      <Txt y={84} size={19} weight={600} color={C.red} style={{ opacity: wrong ? 1 : 0 }}>Wrong passcode</Txt>
      {keys.map((k, i) => {
        if (!k) return null;
        const col = i % 3, row = Math.floor(i / 3);
        const pi = hit.indexOf(k);
        const flash = pi >= 0 ? 1 - seg(T, presses[pi], presses[pi] + 0.12) : 0;
        const on = pi >= 0 && T >= presses[pi] && flash > 0;
        return (
          <div key={k} style={{ position: 'absolute', left: CX - 31 + (col - 1) * 84, top: 122 + row * 70, width: 62, height: 62, borderRadius: 31, background: on ? `rgba(255,255,255,${0.2 + 0.6 * flash})` : C.surf2, color: C.ink, fontFamily: FONT, fontSize: 27, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{k}</div>
        );
      })}
    </Abs>
  );
};

/* 2 Origin awareness: the menu grows out of the + it came from. */
const originMenu: Demo = ({ T, side }) => {
  const btn = { x: 333, y: 350 };
  const cp = eInOut(seg(T, 0, 0.26));
  const cx = lerp(210, btn.x + 4, cp), cy = lerp(230, btn.y + 6, cp);
  const at = 0.3;
  const after = side === 'after';
  const p = after ? spring(T - at, 2.6, 0.55) : eOut(seg(T, at, at + 0.22));
  const menu = { x: 36, y: 92, w: 300, h: 236 };
  const origin = after ? `${btn.x + 18 - menu.x}px ${btn.y + 18 - menu.y}px` : '50% 50%';
  const items = [['Notion', '#fff', 'N'], ['Figma', '#A259FF', 'F'], ['Linear', '#5E6AD2', 'L'], ['Google Docs', '#3D8BFD', 'G']];
  return (
    <Abs w={W} h={H}>
      <div style={card({ left: menu.x, top: menu.y, width: menu.w, height: menu.h, padding: '12px 0', background: C.surf2, transformOrigin: origin, transform: `scale(${after ? Math.max(0, p) : 0.55 + 0.45 * p})`, opacity: after ? clamp01(p * 3) : p, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' })}>
        {items.map(([n, c, g], i) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 53, padding: '0 18px', fontFamily: FONT, fontSize: 21, fontWeight: 600, color: C.ink }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: c, color: i === 0 ? '#111' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800 }}>{g}</div>{n}
          </div>
        ))}
      </div>
      <div style={card({ left: 22, top: btn.y, width: 296, height: 44, borderRadius: 22, display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: FONT, fontSize: 18, color: C.dim })}>Ask anything</div>
      <div style={{ position: 'absolute', left: btn.x, top: btn.y, width: 44, height: 44, borderRadius: 22, background: C.ink, color: '#111', fontFamily: FONT, fontWeight: 700, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${45 * clamp01(p)}deg)` }}>+</div>
      <Cursor x={cx} y={cy} press={tap(T, at - 0.06)} />
    </Abs>
  );
};

/* 3 Staggering: a list cascades in instead of landing as one block. */
const staggerList: Demo = ({ T, side }) => {
  const rows = [['Spotify', 'Now playing: Midnight City'], ['Discord', '12 new messages'], ['Figma', 'Ana commented on Home'], ['Linear', 'ENG-412 assigned to you'], ['Notion', 'Roadmap was updated']];
  return (
    <Abs w={W} h={H}>
      {rows.map(([a, b], i) => {
        const p = side === 'after' ? eOut(seg(T, 0.06 + i * 0.085, 0.36 + i * 0.085)) : eOut(seg(T, 0.12, 0.4));
        return (
          <div key={a} style={card({ left: 20, top: 18 + i * 77, width: 355, height: 66, opacity: p, transform: `translateY(${(1 - p) * 34}px)` })}>
            <Icon x={13} y={13} s={40} c={APP[i]} g={a[0]} />
            <Txt x={68} y={12} w={280} size={20} weight={700} align="left">{a}</Txt>
            <Txt x={68} y={38} w={280} size={16} weight={500} color={C.mid} align="left">{b}</Txt>
          </div>
        );
      })}
    </Abs>
  );
};

/* 4 Squash and stretch: the toggle knob stretches as it travels and squashes when it lands. */
const squashToggle: Demo = ({ T, side }) => {
  const tr = { x: CX - 125, y: 168, w: 250, h: 124 };
  const d = 100, off = tr.x + 12, on = tr.x + tr.w - 12 - d;
  const a = 0.3, b = 0.62;
  const p = eInOut(seg(T, a, b));
  const after = side === 'after';
  let sx = 1, sy = 1, origin = '50% 50%';
  if (after) {
    if (T > a && T < b) { const v = Math.sin(Math.PI * seg(T, a, b)); sx = 1 + 0.42 * v; sy = 1 - 0.2 * v; }
    if (T >= b) { const s = T - b; const k = Math.exp(-s * 9) * Math.cos(s * 26); sx = 1 - 0.2 * k; sy = 1 + 0.16 * k; origin = '100% 50%'; }
  }
  const col = p > 0.5 ? C.red : C.surf2;
  return (
    <Abs w={W} h={H}>
      <Txt y={70} size={24} weight={700}>Dark mode</Txt>
      <Txt y={104} size={18} weight={600} color={p > 0.5 ? C.red : C.mid}>{p > 0.5 ? 'On' : 'Off'}</Txt>
      <div style={{ position: 'absolute', left: tr.x, top: tr.y, width: tr.w, height: tr.h, borderRadius: tr.h / 2, background: col, transition: 'none' }} />
      <div style={{ position: 'absolute', left: lerp(off, on, p), top: tr.y + 12, width: d, height: d, borderRadius: d / 2, background: '#fff', transformOrigin: origin, transform: `scale(${sx}, ${sy})`, boxShadow: '0 6px 14px rgba(0,0,0,0.35)' }} />
      <Cursor x={lerp(off, on, p) + 52} y={tr.y + 74} press={tap(T, a - 0.08)} o={1 - seg(T, 0.75, 0.9)} />
    </Abs>
  );
};

/* 5 Rubber banding: pull past the top. Before: dead stop. After: stretches with resistance, springs home. */
const rubberBand: Demo = ({ T, side }) => {
  const pull = eInOut(seg(T, 0.08, 0.5)) * 150;
  const rel = T - 0.5;
  const after = side === 'after';
  const off = !after ? 0 : rel < 0 ? pull * 0.5 : 75 * (1 + 9 * rel) * Math.exp(-9 * rel);
  const cy = rel < 0 ? 120 + pull : 270 - 40 * seg(T, 0.5, 0.7);
  return (
    <Abs w={W} h={H} style={{ overflow: 'hidden' }}>
      <Abs y={off}>
        <Txt x={20} y={14} w={200} size={26} weight={800} align="left">Library</Txt>
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} style={{ position: 'absolute', left: 20 + (i % 3) * 120, top: 60 + Math.floor(i / 3) * 120, width: 112, height: 112, borderRadius: 12, background: GRADS[(i * 5) % GRADS.length], opacity: 0.92 }} />
        ))}
      </Abs>
      {!after && rel < 0 && T > 0.15 ? <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 4, background: C.red, opacity: 0.8 }} /> : null}
      <Cursor x={250} y={cy} press={T > 0.08 && T < 0.5 ? 0.5 : 0} o={1 - seg(T, 0.6, 0.75)} />
    </Abs>
  );
};

/* 6 Doherty threshold: results as you type vs results after a wait. */
const dohertySearch: Demo = ({ T, side }) => {
  const q = 'trips';
  const typed = q.slice(0, Math.floor(seg(T, 0, 0.28) * q.length + 0.001));
  const limit = side === 'after' ? 300 : 1200;
  const ms = Math.max(0, Math.min(limit, (T - 0.28) * 1000));
  const ready = T - 0.28 >= limit / 1000;
  const names = ['Kyoto', 'Yosemite', 'Lake Bled', 'Beach day'];
  return (
    <Abs w={W} h={H}>
      <div style={card({ left: 20, top: 16, width: 355, height: 54, borderRadius: 14, display: 'flex', alignItems: 'center', padding: '0 16px', gap: 10, fontFamily: FONT, fontSize: 21, color: C.ink, fontWeight: 600 })}>
        <svg width={20} height={20} viewBox="0 0 20 20"><circle cx={8.5} cy={8.5} r={6.5} stroke={C.mid} strokeWidth={2.2} fill="none" /><path d="M13.5 13.5 L18 18" stroke={C.mid} strokeWidth={2.2} strokeLinecap="round" /></svg>
        <span>{typed}<span style={{ opacity: Math.floor(T * 5) % 2 ? 0 : 1, color: C.red }}>|</span></span>
        <span style={{ marginLeft: 'auto', fontSize: 18, fontWeight: 700, color: ready ? (side === 'after' ? C.green : C.red) : C.mid, fontVariantNumeric: 'tabular-nums' }}>{T > 0.28 ? `${Math.round(ms)} ms` : ''}</span>
      </div>
      {names.map((n, i) => {
        const p = ready ? eOut(seg(T, 0.28 + limit / 1000 + i * 0.05, 0.28 + limit / 1000 + i * 0.05 + 0.2)) : 0;
        const shimmer = 0.5 + 0.5 * Math.sin(T * 9 - i);
        return (
          <div key={n} style={{ position: 'absolute', left: 20 + (i % 2) * 182, top: 88 + Math.floor(i / 2) * 158, width: 173, height: 148, borderRadius: 14, overflow: 'hidden', background: T > 0.28 ? `rgba(255,255,255,${0.05 + 0.05 * shimmer})` : C.surf }}>
            <div style={{ position: 'absolute', inset: 0, background: GRADS[(i + 1) % GRADS.length], opacity: p, transform: `scale(${0.94 + 0.06 * p})` }} />
            <Txt x={12} y={116} w={150} size={17} weight={700} align="left" style={{ opacity: p }}>{n}</Txt>
          </div>
        );
      })}
    </Abs>
  );
};

/* 7 Anticipation: the plane dips back before it launches. */
const Plane: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24"><path d="M2 11.5 L21.5 3 L15 21 L11 13.5 Z" fill="#fff" /><path d="M11 13.5 L21.5 3" stroke="#E5303B" strokeWidth={1.4} /></svg>
);
const anticipationLaunch: Demo = ({ T, side }) => {
  const at = 0.26;
  const after = side === 'after';
  let px = 0, py = 0, sc = 1, bs = 1;
  if (!after) {
    const f = eIn(seg(T, at + 0.04, at + 0.36));
    px = 300 * f; py = -300 * f;
  } else {
    const w = eInOut(seg(T, at + 0.02, at + 0.22));
    const f = eIn(seg(T, at + 0.22, at + 0.46));
    px = -22 * w * (1 - f) + 300 * f; py = 22 * w * (1 - f) - 300 * f; sc = 1 - 0.18 * w * (1 - f); bs = 1 - 0.07 * w * (1 - f);
  }
  const sent = seg(T, after ? at + 0.5 : at + 0.4, after ? at + 0.65 : at + 0.55);
  return (
    <Abs w={W} h={H} style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: CX - 70, top: 130, width: 140, height: 140, borderRadius: 70, background: C.red, transform: `scale(${bs})`, boxShadow: '0 14px 30px rgba(229,48,59,0.35)' }} />
      <div style={{ position: 'absolute', left: CX - 30, top: 170, transform: `translate(${px}px, ${py}px) scale(${sc})` }}><Plane s={60} /></div>
      <Txt y={300} size={22} weight={700} style={{ opacity: sent }}>Sent</Txt>
      <Cursor x={CX + 30} y={230} press={tap(T, at - 0.1)} o={1 - seg(T, 0.8, 0.95)} />
    </Abs>
  );
};

/* 8 Fitts's law: small far target vs big near one. The time to hit is the readout. */
const fittsTarget: Demo = ({ T, side }) => {
  const after = side === 'after';
  const start = { x: 52, y: 352 };
  const tgt = after ? { x: 38, y: 236, w: 320, h: 72 } : { x: 330, y: 34, w: 38, h: 38 };
  const arrive = after ? 0.36 : 0.86;
  const p = eInOut(seg(T, 0.06, arrive));
  const over = after ? 0 : decay(T - arrive + 0.12, 3, 8) * 14;
  const end = { x: tgt.x + tgt.w / 2, y: tgt.y + tgt.h / 2 };
  const cx = lerp(start.x, end.x, p) + over, cy = lerp(start.y, end.y, p) - over;
  const hit = T >= arrive + 0.05;
  return (
    <Abs w={W} h={H}>
      <svg width={W} height={H} style={{ position: 'absolute' }}><line x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" /></svg>
      <div style={{ position: 'absolute', left: tgt.x, top: tgt.y, width: tgt.w, height: tgt.h, borderRadius: after ? 18 : 10, background: hit ? C.red : C.ink, color: hit ? '#fff' : '#111', fontFamily: FONT, fontWeight: 700, fontSize: after ? 24 : 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{after ? 'Continue' : '›'}</div>
      <Txt y={after ? 120 : 200} size={46} weight={800} color={hit ? (after ? C.green : C.red) : C.dim}>{hit ? (after ? '0.21 s' : '0.57 s') : '…'}</Txt>
      <Cursor x={cx} y={cy} press={tap(T, arrive)} />
    </Abs>
  );
};

/* 9 Slow in, slow out: same trip, linear vs eased. Ghost marks show the spacing. */
const easeSlider: Demo = ({ T, side }) => {
  const f = side === 'after' ? eInOut : (x: number) => clamp01(x);
  const p = f(seg(T, 0.08, 0.86));
  const x0 = 40, x1 = 355 - 52;
  const g = { x: 50, y: 206, w: 295, h: 170 };
  const curve = Array.from({ length: 41 }, (_, i) => `${g.x + (g.w * i) / 40},${g.y + g.h - g.h * f(i / 40)}`).join(' ');
  const ghosts = Array.from({ length: 9 }, (_, i) => f(i / 8));
  return (
    <Abs w={W} h={H}>
      <div style={{ position: 'absolute', left: x0, top: 96, width: x1 - x0 + 52, height: 10, borderRadius: 5, background: C.surf2 }} />
      {ghosts.map((gp, i) => (seg(T, 0.08, 0.86) >= i / 8 ? <div key={i} style={{ position: 'absolute', left: x0 + gp * (x1 - x0) + 22, top: 128, width: 8, height: 8, borderRadius: 4, background: C.mid }} /> : null))}
      <div style={{ position: 'absolute', left: x0 + p * (x1 - x0), top: 75, width: 52, height: 52, borderRadius: 26, background: C.red, boxShadow: '0 6px 14px rgba(0,0,0,0.4)' }} />
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        <path d={`M${g.x} ${g.y} V${g.y + g.h} H${g.x + g.w}`} stroke={C.line} strokeWidth={2} fill="none" />
        <polyline points={curve} stroke={C.mid} strokeWidth={3} fill="none" />
        <circle cx={g.x + g.w * seg(T, 0.08, 0.86)} cy={g.y + g.h - g.h * p} r={8} fill={C.red} />
      </svg>
      <Txt x={g.x} y={g.y + g.h + 6} w={g.w} size={15} weight={600} color={C.dim} align="left">time →</Txt>
    </Abs>
  );
};

/* 10 Hick's law: twelve options make the cursor wander; three make it decide. */
const hickChoices: Demo = ({ T, side }) => {
  const after = side === 'after';
  const n = after ? 3 : 12;
  const cols = after ? 3 : 4;
  const s = after ? 104 : 70, gap = after ? 18 : 16;
  const gx = (W - (cols * s + (cols - 1) * gap)) / 2, gy = after ? 140 : 86;
  const pos = (i: number) => ({ x: gx + (i % cols) * (s + gap) + s / 2, y: gy + Math.floor(i / cols) * (s + gap + 22) + s / 2 });
  const path = after ? [[0.08, 1], [0.34, 1]] : [[0.08, 5], [0.3, 2], [0.5, 9], [0.68, 6], [0.88, 10]];
  let cx = W / 2, cy = 380;
  for (let k = 0; k < path.length; k++) {
    const [t0, i] = path[k];
    const p = eInOut(seg(T, t0 - 0.16, t0));
    const prev = k === 0 ? { x: W / 2, y: 380 } : pos(path[k - 1][1]);
    if (T >= t0 - 0.16) { const q = pos(i); cx = lerp(prev.x, q.x, p) + 8; cy = lerp(prev.y, q.y, p) + 8; }
  }
  const pickAt = path[path.length - 1][0] + 0.05;
  const picked = T >= pickAt ? path[path.length - 1][1] : -1;
  const names = ['Mail', 'Messages', 'Slack', 'Notes', 'Drive', 'Photos', 'X', 'Reddit', 'Discord', 'WhatsApp', 'Signal', 'LinkedIn'];
  const short = ['Mail', 'Messages', 'Slack'];
  return (
    <Abs w={W} h={H}>
      <Txt x={20} y={18} w={200} size={22} weight={800} align="left">Share</Txt>
      <Txt x={175} y={20} w={200} size={20} weight={700} align="right" color={picked >= 0 ? (after ? C.green : C.red) : C.dim}>{picked >= 0 ? (after ? '0.3 s' : '1.1 s') : ''}</Txt>
      {Array.from({ length: n }).map((_, i) => {
        const q = pos(i);
        const on = picked === i ? spring(T - pickAt, 3, 0.5) : 0;
        return (
          <React.Fragment key={i}>
            <Icon x={q.x - s / 2} y={q.y - s / 2} s={s} r={after ? 24 : 16} c={APP[(i * 7) % APP.length]} g={(after ? short : names)[i][0]} style={{ transform: `scale(${1 + 0.1 * on})`, boxShadow: on > 0 ? `0 0 0 4px ${C.ink}` : undefined }} />
            <Txt x={q.x - 60} y={q.y + s / 2 + 4} w={120} size={after ? 17 : 13} weight={600} color={C.mid}>{(after ? short : names)[i]}</Txt>
          </React.Fragment>
        );
      })}
      <Cursor x={cx} y={cy} press={tap(T, pickAt - 0.05)} />
    </Abs>
  );
};

/* 11 Follow through: the card stops, its badge keeps going a beat and settles. */
const followThrough: Demo = ({ T, side }) => {
  const a = 0.08, b = 0.5;
  const p = eOut(seg(T, a, b));
  const x = lerp(-340, 30, p);
  const after = side === 'after';
  const v = T > a && T < b ? 1 - seg(T, a, b) : 0;
  const lag = after ? (T < b ? -40 * v : 0) + decay(T - b, 2.6, 4.5) * 30 : 0;
  const rot = after ? (T < b ? -14 * v : 0) + decay(T - b, 2.6, 4.5) * 16 : 0;
  const tlag = after ? decay(T - b, 3, 7) * 10 : 0;
  return (
    <Abs w={W} h={H} style={{ overflow: 'hidden' }}>
      <div style={card({ left: x, top: 98, width: 335, height: 212, borderRadius: 22, background: 'linear-gradient(160deg,#2A2A30,#1A1A1E)' })}>
        <div style={{ position: 'absolute', left: 20, top: 20, width: 96, height: 96, borderRadius: 14, background: GRADS[4] }} />
        <Txt x={132 + tlag} y={30} w={190} size={22} weight={800} align="left">Midnight City</Txt>
        <Txt x={132 + tlag * 0.6} y={62} w={190} size={17} weight={600} color={C.mid} align="left">M83</Txt>
        <div style={{ position: 'absolute', left: 20, top: 150, width: 295, height: 6, borderRadius: 3, background: C.surf2 }}><div style={{ width: '42%', height: 6, borderRadius: 3, background: C.ink }} /></div>
        <div style={{ position: 'absolute', left: 271 + lag, top: -14, width: 48, height: 48, borderRadius: 24, background: C.red, border: `4px solid ${C.panel}`, transform: `rotate(${rot}deg)`, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</div>
      </div>
    </Abs>
  );
};

/* 12 Arcs: icons fly out on curves, not on rulers. */
const arcsFly: Demo = ({ T, side }) => {
  const o = { x: CX, y: 338 };
  const tg = [{ x: 64, y: 96 }, { x: 160, y: 40 }, { x: 268, y: 64 }, { x: 330, y: 196 }];
  const after = side === 'after';
  const ctrl = (q: { x: number; y: number }) => { const mx = (o.x + q.x) / 2, my = (o.y + q.y) / 2; const dx = q.x - o.x, dy = q.y - o.y; const L = Math.hypot(dx, dy); return { x: mx - (dy / L) * 90 * (q.x < o.x ? -1 : 1), y: my + (dx / L) * 90 * (q.x < o.x ? -1 : 1) }; };
  const at = (q: { x: number; y: number }, p: number) => {
    if (!after) return { x: lerp(o.x, q.x, p), y: lerp(o.y, q.y, p) };
    const c = ctrl(q), u = 1 - p;
    return { x: u * u * o.x + 2 * u * p * c.x + p * p * q.x, y: u * u * o.y + 2 * u * p * c.y + p * p * q.y };
  };
  return (
    <Abs w={W} h={H}>
      <svg width={W} height={H} style={{ position: 'absolute' }}>
        {tg.map((q, i) => { const c = ctrl(q); return <path key={i} d={after ? `M${o.x} ${o.y} Q${c.x} ${c.y} ${q.x} ${q.y}` : `M${o.x} ${o.y} L${q.x} ${q.y}`} stroke={C.dim} strokeWidth={2} strokeDasharray="6 8" fill="none" opacity={seg(T, 0.05, 0.2)} />; })}
      </svg>
      <div style={{ position: 'absolute', left: o.x - 30, top: o.y - 30, width: 60, height: 60, borderRadius: 30, background: C.red, color: '#fff', fontFamily: FONT, fontSize: 34, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</div>
      {tg.map((q, i) => {
        const p = eInOut(seg(T, 0.14 + i * 0.06, 0.6 + i * 0.06));
        const pt = at(q, p);
        return <Icon key={i} x={pt.x - 23} y={pt.y - 23} s={46} r={12} c={APP[i + 1]} g={['D', 'M', 'P', 'S'][i]} style={{ opacity: seg(T, 0.12 + i * 0.06, 0.2 + i * 0.06), transform: `scale(${0.6 + 0.4 * p})` }} />;
      })}
    </Abs>
  );
};

/* 13 Von Restorff effect: one plan breaks the pattern and gets the look. */
const restorffPlans: Demo = ({ T, side }) => {
  const plans = [['Individual', '1 account', '$11.99'], ['Duo', '2 accounts', '$16.99'], ['Family', '6 accounts', '$19.99']];
  const p = side === 'after' ? spring(T - 0.22, 2.4, 0.5) : 0;
  return (
    <Abs w={W} h={H}>
      <Txt x={22} y={16} w={300} size={24} weight={800} align="left">Premium</Txt>
      {plans.map(([a, b, c], i) => {
        const hi = i === 1 ? p : 0;
        return (
          <div key={a} style={card({ left: 20, top: 66 + i * 110, width: 355, height: 94, background: hi > 0.02 ? `rgba(229,48,59,${clamp01(hi)})` : C.surf, transform: `scale(${1 + 0.05 * hi})`, boxShadow: hi > 0.02 ? `0 14px 30px rgba(229,48,59,${0.35 * clamp01(hi)})` : undefined })}>
            <Txt x={20} y={18} w={200} size={23} weight={800} align="left">{a}</Txt>
            <Txt x={20} y={52} w={200} size={16} weight={600} color={hi > 0.5 ? '#FFE1E3' : C.mid} align="left">{b}</Txt>
            <Txt x={175} y={30} w={160} size={25} weight={800} align="right">{c}</Txt>
            {i === 1 && hi > 0.02 ? <div style={{ position: 'absolute', left: 110, top: -14, padding: '4px 12px', borderRadius: 12, background: C.ink, color: C.red, fontFamily: FONT, fontSize: 14, fontWeight: 800, transform: `scale(${clamp01(hi)})` }}>MOST POPULAR</div> : null}
          </div>
        );
      })}
    </Abs>
  );
};

/* 14 Timing: the same count-up at 900 ms and at 250 ms. The bar marks the 300 ms line. */
const timingCounter: Demo = ({ T, side }) => {
  const d = side === 'after' ? 0.25 : 0.9;
  const s0 = 0.14;
  const p = eOut(seg(T, s0, s0 + d));
  const v = 2.9e6 * p;
  const txt = v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : `${Math.round(v / 1000)}K`;
  const bar = { x: 36, y: 300, w: 323 };
  const scale = 1.0;
  return (
    <Abs w={W} h={H}>
      <Txt y={70} size={18} weight={700} color={C.mid} style={{ letterSpacing: '0.14em' }}>STEPS</Txt>
      <Txt y={100} size={88} weight={800}>{txt}</Txt>
      <div style={{ position: 'absolute', left: bar.x, top: bar.y, width: bar.w, height: 12, borderRadius: 6, background: C.surf2 }}>
        <div style={{ width: `${(100 * Math.min(scale, seg(T, s0, s0 + d) * d)) / scale}%`, height: 12, borderRadius: 6, background: side === 'after' ? C.ink : C.red }} />
      </div>
      <div style={{ position: 'absolute', left: bar.x + bar.w * 0.3, top: bar.y - 10, width: 3, height: 32, background: C.green }} />
      <Txt x={bar.x + bar.w * 0.3 - 60} y={bar.y + 30} w={120} size={15} weight={700} color={C.green}>300 ms</Txt>
      <Txt x={bar.x} y={bar.y - 44} w={bar.w} size={22} weight={800} align="right" color={side === 'after' ? C.green : C.red} style={{ opacity: seg(T, s0 + d, s0 + d + 0.05) }}>{side === 'after' ? '250 ms' : '900 ms'}</Txt>
    </Abs>
  );
};

/* 15 Interruptible motion: a tap mid-open. Before finishes, then closes. After reverses on the spot. */
const interruptSheet: Demo = ({ T, side }) => {
  const a = 0.1, d = 0.6, tapAt = 0.38;
  const open = (t: number) => eInOut(seg(t, a, a + d));
  let p: number;
  if (side === 'before') p = T < a + d ? open(T) : 1 - eInOut(seg(T, a + d + 0.05, a + d + 0.45));
  else { const p0 = open(tapAt); p = T < tapAt ? open(T) : p0 * (1 - spring(T - tapAt, 2.6, 0.75)); }
  const top = lerp(H, 150, p);
  return (
    <Abs w={W} h={H} style={{ overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 20, top: 16, width: 355, height: 376, borderRadius: 20, background: GRADS[1], opacity: 0.85 }} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: H, background: `rgba(0,0,0,${0.45 * p})` }} />
      <div style={{ position: 'absolute', left: 20, top, width: 355, height: 260, borderRadius: '22px 22px 0 0', background: C.surf2 }}>
        <div style={{ margin: '10px auto 0', width: 46, height: 5, borderRadius: 3, background: C.dim }} />
        <Txt y={28} w={355} size={22} weight={800}>Share</Txt>
        {[0, 1, 2, 3].map((i) => <Icon key={i} x={30 + i * 78} y={78} s={56} r={28} c={APP[i + 3]} g={['M', 'S', 'X', 'L'][i]} />)}
      </div>
      <Cursor x={250} y={96} press={tap(T, tapAt - 0.08)} o={seg(T, 0.15, 0.25) * (1 - seg(T, 0.8, 0.95))} />
    </Abs>
  );
};

/* 16 Secondary action: the like is the action, the burst is the flourish that sells it. */
const likeBurst: Demo = ({ T, side }) => {
  const at = 0.32;
  const liked = T >= at;
  const after = side === 'after';
  const pop = after ? (liked ? spring(T - at, 3.2, 0.35) : 0) : liked ? 1 : 0;
  const hx = 50, hy = 330;
  const ring = seg(T, at, at + 0.35);
  const roll = after ? eOut(seg(T, at + 0.04, at + 0.24)) : liked ? 1 : 0;
  return (
    <Abs w={W} h={H}>
      <div style={{ position: 'absolute', left: 20, top: 18, width: 40, height: 40, borderRadius: 20, background: GRADS[5] }} />
      <Txt x={72} y={20} w={200} size={18} weight={800} align="left">Maya Lindqvist</Txt>
      <Txt x={72} y={42} w={200} size={14} weight={600} color={C.mid} align="left">Lago di Braies, 7am</Txt>
      <div style={{ position: 'absolute', left: 20, top: 74, width: 355, height: 210, borderRadius: 16, background: 'linear-gradient(170deg,#7DD3FC,#0E7490 70%,#134E4A)' }} />
      {after && liked && ring < 1 ? <div style={{ position: 'absolute', left: hx - 40 * ring - 4, top: hy - 40 * ring - 4, width: 80 * ring + 8, height: 80 * ring + 8, borderRadius: '50%', border: `${4 * (1 - ring)}px solid ${C.red}` }} /> : null}
      {after && liked ? Array.from({ length: 8 }).map((_, i) => {
        const ang = (i / 8) * Math.PI * 2, r = 22 + 40 * eOut(ring);
        return <div key={i} style={{ position: 'absolute', left: hx + Math.cos(ang) * r - 4, top: hy + Math.sin(ang) * r - 4, width: 8, height: 8, borderRadius: 4, background: i % 2 ? C.red : '#FFB4B9', opacity: 1 - ring }} />;
      }) : null}
      <svg width={40} height={40} viewBox="0 0 24 24" style={{ position: 'absolute', left: hx - 20, top: hy - 20, transform: `scale(${liked ? (after ? 0.5 + 0.5 * pop : 1) : 1})` }}>
        <path d="M12 21 C 4 15, 1.5 11, 2.5 7.5 C 3.5 4, 8 3, 12 7 C 16 3, 20.5 4, 21.5 7.5 C 22.5 11, 20 15, 12 21 Z" fill={liked ? C.red : 'none'} stroke={liked ? C.red : C.ink} strokeWidth={2} />
      </svg>
      <div style={{ position: 'absolute', left: hx + 32, top: hy - 15, height: 30, overflow: 'hidden', fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.ink, fontVariantNumeric: 'tabular-nums' }}>
        <div style={{ transform: `translateY(${-30 * roll}px)` }}><div style={{ height: 30 }}>2,481</div><div style={{ height: 30, color: liked ? C.red : C.ink }}>2,482</div></div>
      </div>
      <Cursor x={hx + 6} y={hy + 6} press={tap(T, at - 0.08)} o={seg(T, 0, 0.1) * (1 - seg(T, 0.75, 0.9))} />
    </Abs>
  );
};

/* 17 Solid drawing: the flat card gains depth, tilting toward the cursor. */
const tiltCard: Demo = ({ T, side }) => {
  const k = seg(T, 0.05, 1.1);
  const cx = CX + 120 * Math.sin(k * Math.PI * 2.2), cy = 206 + 80 * Math.sin(k * Math.PI * 4.4 + 0.6);
  const after = side === 'after';
  const nx = (cx - CX) / 120, ny = (cy - 206) / 80;
  const ry = after ? nx * 20 : 0, rx = after ? -ny * 16 : 0;
  return (
    <Abs w={W} h={H} style={{ perspective: 700 }}>
      <div style={{ position: 'absolute', left: CX - 120, top: 56, width: 240, height: 300, borderRadius: 22, background: 'linear-gradient(150deg,#F472B6,#7C3AED 55%,#1E1B4B)', transform: `rotateX(${rx}deg) rotateY(${ry}deg)`, boxShadow: after ? `${-nx * 22}px ${24 - ny * 14}px 40px rgba(0,0,0,0.55)` : '0 6px 12px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
        {after ? <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at ${50 + nx * 45}% ${50 + ny * 45}%, rgba(255,255,255,0.45), transparent 55%)` }} /> : null}
        <Txt x={20} y={232} w={200} size={22} weight={800} align="left">LIVE AT 2AM</Txt>
        <Txt x={20} y={262} w={200} size={15} weight={600} color="rgba(255,255,255,0.75)" align="left">Night set, 2026</Txt>
      </div>
      <Cursor x={cx} y={cy} />
    </Abs>
  );
};

/* 18 Frequency of use: a button you press fifty times a day should not perform every time. */
const frequencyButton: Demo = ({ T, side }) => {
  const taps = [0.12, 0.46, 0.8];
  const after = side === 'after';
  let sc = 1, rot = 0;
  for (const a of taps) {
    if (T < a) continue;
    if (after) sc *= 1 - 0.05 * Math.sin(Math.PI * seg(T, a, a + 0.1));
    else { const s = T - a; sc *= 1 + 0.28 * decay(s, 3.4, 5) + 0.12 * Math.sin(Math.PI * seg(s, 0, 0.12)); rot += 7 * decay(s, 4, 5); }
  }
  const n = taps.filter((a) => T >= a).length;
  return (
    <Abs w={W} h={H}>
      <Txt y={60} size={18} weight={700} color={C.mid} style={{ letterSpacing: '0.12em' }}>USED 50 TIMES A DAY</Txt>
      <div style={{ position: 'absolute', left: CX - 115, top: 160, width: 230, height: 84, borderRadius: 42, background: C.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sc}) rotate(${rot}deg)` }}>Send</div>
      <Txt y={290} size={20} weight={700} color={C.mid}>{n ? `Sent ×${n}` : ' '}</Txt>
      <Cursor x={CX + 40} y={214} press={Math.max(...taps.map((a) => tap(T, a - 0.08)))} />
    </Abs>
  );
};

/* 19 Peak end rule: the same upload, but one ends on a win. */
const peakEndUpload: Demo = ({ T, side }) => {
  const p = eInOut(seg(T, 0.05, 0.56));
  const done = T >= 0.6;
  const after = side === 'after';
  const ck = after && done ? spring(T - 0.6, 2.8, 0.4) : 0;
  const burst = seg(T, 0.6, 1.05);
  return (
    <Abs w={W} h={H}>
      <div style={card({ left: 28, top: 40, width: 339, height: 150, borderRadius: 20, background: GRADS[4] })}>
        <Txt x={20} y={104} w={300} size={19} weight={800} align="left">portfolio-final.zip</Txt>
      </div>
      {!after || !done ? (
        <>
          <div style={{ position: 'absolute', left: 48, top: 250, width: 299, height: 14, borderRadius: 7, background: C.surf2 }}><div style={{ width: `${p * 100}%`, height: 14, borderRadius: 7, background: C.ink }} /></div>
          <Txt y={282} size={20} weight={700} color={C.mid}>{done ? 'Done' : `Uploading ${Math.round(p * 100)}%`}</Txt>
        </>
      ) : (
        <>
          {Array.from({ length: 14 }).map((_, i) => {
            const ang = (i / 14) * Math.PI * 2 + 0.3, r = 30 + 110 * eOut(burst);
            return <div key={i} style={{ position: 'absolute', left: CX + Math.cos(ang) * r - 5, top: 262 + Math.sin(ang) * r * 0.8 - 5, width: 10, height: i % 3 ? 10 : 16, borderRadius: 3, background: [C.red, '#fff', '#FBBF24'][i % 3], opacity: 1 - burst * 0.9, transform: `rotate(${ang * 90}deg)` }} />;
          })}
          <div style={{ position: 'absolute', left: CX - 38, top: 224, width: 76, height: 76, borderRadius: 38, background: C.green, transform: `scale(${ck})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width={40} height={40} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7" stroke="#fff" strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - seg(T, 0.66, 0.85))} /></svg>
          </div>
          <Txt y={318} size={24} weight={800}>Uploaded!</Txt>
        </>
      )}
    </Abs>
  );
};

export const DEMOS: Record<string, Demo> = {
  keypadShake, originMenu, staggerList, squashToggle, rubberBand, dohertySearch, anticipationLaunch, fittsTarget,
  easeSlider, hickChoices, followThrough, arcsFly, restorffPlans, timingCounter, interruptSheet, likeBurst,
  tiltCard, frequencyButton, peakEndUpload,
};
export const DEMO_W = W, DEMO_H = H;
