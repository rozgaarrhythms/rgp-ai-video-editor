import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, FONT, FPS, W, SAFE, EASE } from './theme';
import { elbow, poly, rnd } from './geometry';
import {
  Chip, Counter, CropMarks, DimLine, DrawRect, Gauge, Grid, Hatch, Leader,
  Node, Packets, Pill, Port, Reticle, Strike, Titlebar, Tree, Typed, Wire,
  breathe, portAt, pulse, ramp, scatter,
} from './primitives';

export type SceneProps = { f: number; dur: number };

/* Shorthand used by every scene below. */
const mono = (size: number, color = C.muted, ls = '0.1em'): React.CSSProperties => ({
  fontFamily: FONT.mono, fontSize: size, color, letterSpacing: ls,
});
const S = (props: { children: React.ReactNode }) => (
  <AbsoluteFill>{props.children}</AbsoluteFill>
);

/** Section eyebrow. The only fixed piece of type any scene is allowed. */
const Eyebrow: React.FC<{ f: number; text: string; y?: number; at?: number }> = ({
  f, text, y = SAFE.top, at = 0,
}) => {
  const t = ramp(f, at, 0.35);
  return (
    <div style={{
      position: 'absolute', left: 60, top: y, opacity: t,
      transform: `translateX(${(1 - t) * -14}px)`, display: 'flex',
      alignItems: 'center', gap: 12,
    }}>
      <div style={{ width: 22 * t, height: 2, background: C.red }} />
      <span style={mono(19, C.dim, '0.24em')}>{text}</span>
    </div>
  );
};

/* ═══════════════════════════════════════════════════ 1  LINEAGE  0.00-2.76 */
/* A researcher leaves a lab and starts something empty. Drawn as a node
   losing one of its dots, the wire snapping, and the dot flying out to open a
   new node - not as the sentence "a researcher left OpenAI". */
export const Lineage: React.FC<SceneProps> = ({ f }) => {
  const lab = { x: 96, y: 500, w: 400, h: 300 };
  const neo = { x: 620, y: 880, w: 364, h: 260 };
  const dots = Array.from({ length: 9 }, (_, i) => ({
    x: lab.x + 76 + (i % 3) * 124, y: lab.y + 104 + Math.floor(i / 3) * 74,
  }));
  const hero = dots[4];

  const tLab = ramp(f, 0.05, 0.5, EASE.back);
  const tDots = ramp(f, 0.35, 0.5);
  const tPick = ramp(f, 0.85, 0.3);
  const tFly = ramp(f, 1.25, 0.8, EASE.inOut);
  const tNeo = ramp(f, 1.85, 0.6, EASE.back);

  const flight = poly([hero, { x: hero.x + 210, y: hero.y + 40 },
                       { x: neo.x + neo.w / 2, y: neo.y + neo.h / 2 }], 60);
  const p = flight.at(tFly);

  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="LINEAGE" />
      <Node {...lab} label="OPENAI" t={tLab} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {dots.map((d, i) => {
          const on = ramp(f, 0.35 + i * 0.035, 0.25);
          const isHero = i === 4;
          return (
            <circle key={i} cx={d.x} cy={d.y} r={7}
              fill={isHero && tPick > 0 ? C.red : 'rgba(255,255,255,0.38)'}
              opacity={on * tDots * (isHero ? 1 - tFly : 1)} />
          );
        })}
        {/* the tie to the lab, drawn then cut */}
        {tPick > 0 ? (
          <path d={`M${hero.x} ${hero.y} L${lab.x + lab.w} ${hero.y}`}
            stroke={C.red} strokeWidth={2}
            strokeDasharray={lab.x + lab.w - hero.x}
            strokeDashoffset={(lab.x + lab.w - hero.x) * (1 - tPick * (1 - tFly * 1.4))}
            opacity={1 - tFly * 1.6} />
        ) : null}
        {tFly > 0.01 ? (
          <>
            <path d={flight.d} fill="none" stroke={C.faint} strokeWidth={1.5}
              strokeDasharray="5 8" opacity={tFly} />
            <circle cx={p.x} cy={p.y} r={9} fill={C.red} />
            <circle cx={p.x} cy={p.y} r={9 + 16 * (1 - tFly)} fill="none"
              stroke={C.red} strokeWidth={1.5} opacity={(1 - tFly) * 0.7} />
          </>
        ) : null}
      </svg>
      <div style={{ position: 'absolute', left: lab.x, top: lab.y + lab.h + 18, ...mono(18, C.dim) }}>
        <Typed text="RESEARCHERS / 2015-2024" t={ramp(f, 0.6, 0.5)} caret={false} />
      </div>
      <Node {...neo} label="&#8212;" t={tNeo} accent={C.red} strong />
      <CropMarks {...neo} t={tNeo} color={C.red} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 2  FOUNDER  2.76-4.76 */
/* The source plate carries its own label card, so this beat adds only what
   frames it as a quotation: crop marks, a titlebar, and one leader. */
export const Founder: React.FC<SceneProps> = ({ f }) => {
  const card = { x: 36, y: 700, w: 1008, h: 568 };
  const t = ramp(f, 0.12, 0.4);
  return (
    <S>
      <Grid f={f} op={0.5} />
      <Eyebrow f={f} text="SOURCE" />
      <div style={{ position: 'absolute', left: card.x, top: card.y - 44, width: card.w }}>
        <Titlebar label="TYPESAFE AI / LAUNCH FILM" w={card.w} t={t} />
      </div>
      <CropMarks {...card} t={t} gap={18} arm={34} />
      <div style={{ position: 'absolute', left: 60, top: 1330, ...mono(23, C.muted) }}>
        <Typed text="DIOGO ALMEIDA" t={ramp(f, 0.5, 0.45)} caret={false} />
      </div>
      <Leader from={{ x: 300, y: 1322 }} to={{ x: 470, y: 1268 }} t={ramp(f, 0.95, 0.35)} color={C.red} />
      <Tree x={60} y={1372} f={f} at={0.85} rows={['founder of TypeSafe AI']} size={20} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 3  NOTTHAT  4.76-7.08 */
/* Two capabilities are named as PORTS on a module and then killed at the
   port. The negation happens to the wire, not to a word. */
export const NotThat: React.FC<SceneProps> = ({ f }) => {
  const m = { x: 70, y: 380, w: 300, h: 210 };
  const outs = [
    { y: 400, label: 'WRITE CODE' },
    { y: 560, label: 'GENERATE ANSWER' },
  ];
  const tM = ramp(f, 0.05, 0.4, EASE.back);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="NOT THIS" />
      <Node {...m} label="LLM" t={tM} sub="generative" />
      {outs.map((o, i) => {
        const a = portAt(m, 'r', 0.3 + i * 0.45);
        const b = { x: 690, y: o.y + 34 };
        const w = elbow(a, b, 'hvh');
        const tw = ramp(f, 0.35 + i * 0.22, 0.45);
        const tx = ramp(f, 1.25 + i * 0.26, 0.3);
        return (
          <React.Fragment key={o.label}>
            <Wire path={w} t={tw} color={tx > 0.5 ? C.dead : C.hair} arrow />
            <Packets path={w} f={f} n={2} t={tw > 0.98 ? 1 - tx * 2 : 0} color={C.ink} r={4} />
            <Port p={a} side="r" t={tw} />
            <div style={{
              position: 'absolute', left: b.x, top: o.y, padding: '14px 20px',
              border: `1.5px solid ${tx > 0.5 ? C.dead : C.hair}`, borderRadius: 5,
              opacity: tw, ...mono(21, tx > 0.5 ? C.dead : C.muted),
            }}>{o.label}</div>
            <Strike x={b.x - 6} y={o.y + 34} w={250} t={tx} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ══════════════════════════════════════════════════ 4  DECIDER  7.08-9.22 */
/* The port that DOES exist opens, and something travels down it and lands.
   The whole beat is one packet completing one journey. */
export const Decider: React.FC<SceneProps> = ({ f }) => {
  const m = { x: 340, y: 430, w: 400, h: 250 };
  const out = { x: 355, y: 1030, w: 370, h: 130 };
  const a = portAt(m, 'b');
  const b = { x: out.x + out.w / 2, y: out.y };
  const w = elbow(a, b, 'vh');
  const tM = ramp(f, 0, 0.35, EASE.back);
  const tPort = ramp(f, 0.4, 0.25);
  const tW = ramp(f, 0.6, 0.5);
  const tOut = ramp(f, 1.2, 0.4, EASE.back);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="SEMANTIC DECISION" />
      <Node {...m} label="JEV" t={tM} accent={C.red} strong sub="system one" size={38} />
      <Port p={a} side="b" t={tPort} color={C.red} live />
      <Wire path={w} t={tW} color={C.red} arrow />
      <Packets path={w} f={f} n={2} t={tW > 0.9 ? 1 : 0} />
      <div style={{ position: 'absolute', left: a.x + 26, top: a.y + 28, ...mono(19, C.red) }}>DECIDE</div>
      <Node {...out} label="CHOICE B" t={tOut} accent={C.hair} strong size={30} />
      <CropMarks {...out} t={tOut} />
      <div style={{ position: 'absolute', left: out.x, top: out.y + out.h + 22, width: out.w, textAlign: 'center', ...mono(21, C.red) }}>
        <Typed text="p = 0.90" t={ramp(f, 1.6, 0.4)} caret={false} />
      </div>
    </S>
  );
};

/* ═══════════════════════════════════════════════════ 5  INPUTS  9.22-11.84 */
/* Four sources fan into one input edge along routed wires. The shape of the
   fan-in IS the sentence. */
export const Inputs: React.FC<SceneProps> = ({ f }) => {
  const m = { x: 700, y: 360, w: 260, h: 290 };
  const src = [
    { label: 'CONTEXT', y: 250, accent: C.ink },
    { label: 'CHOICE A', y: 390, accent: C.hair },
    { label: 'CHOICE B', y: 500, accent: C.hair },
    { label: 'CHOICE C', y: 610, accent: C.hair },
  ];
  const tM = ramp(f, 0.7, 0.4, EASE.back);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="INPUT" />
      {src.map((s, i) => {
        const box = { x: 70, y: s.y, w: 250, h: i ? 74 : 96 };
        const a = portAt(box, 'r');
        const b = portAt(m, 'l', 0.2 + i * 0.2);
        const w = elbow(a, b, 'hvh');
        const tB = ramp(f, 0.1 + i * 0.16, 0.34, EASE.back);
        const tW = ramp(f, 0.42 + i * 0.16, 0.42);
        return (
          <React.Fragment key={s.label}>
            <Node {...box} label={s.label} t={tB} accent={s.accent} size={i ? 20 : 23} />
            <Wire path={w} t={tW} arrow />
            <Packets path={w} f={f} n={2} speed={0.5} t={tW > 0.95 ? 1 : 0} color={i ? C.dim : C.ink} r={4} />
            <Port p={a} side="r" t={tB} />
          </React.Fragment>
        );
      })}
      <Node {...m} label="JEV" t={tM} accent={C.red} strong size={34} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 6  PROBS  11.84-14.92 */
/* The output is a ranking with numbers on it, so the beat is three gauges
   racing and one bracket closing on the winner. */
export const Probs: React.FC<SceneProps> = ({ f }) => {
  const rows = [
    { label: 'CHOICE A', pct: 72, win: false },
    { label: 'CHOICE B', pct: 9, win: false },
    { label: 'CHOICE C', pct: 90, win: true },
  ];
  const tLock = ramp(f, 1.75, 0.45, EASE.back);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="OUTPUT / PROBABILITY" />
      {rows.map((r, i) => (
        <Gauge key={r.label} x={90} y={470 + i * 190} w={900} label={r.label} pct={r.pct}
          t={ramp(f, 0.25 + i * 0.2, 0.75, EASE.out)}
          color={r.win ? C.red : C.ink} win={r.win && tLock > 0.15} h={18} />
      ))}
      {/* the bracket that closes on the winner */}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={tLock}>
        <path d={`M${64 + 14 * (1 - tLock)} 820 L64 820 L64 940 L${64 + 14 * (1 - tLock)} 940`}
          stroke={C.red} strokeWidth={2.5} fill="none" />
      </svg>
      <div style={{ position: 'absolute', left: 90, top: 1060, opacity: tLock }}>
        <Chip t={tLock}>SELECTED</Chip>
      </div>
    </S>
  );
};

/* ══════════════════════════════════════════════════ 7  LAUNCH  14.92-17.10 */
/* The thing now has a name and a date. Quoted as a document under crop marks,
   with the name stamped on as a chip. */
export const Launch: React.FC<SceneProps> = ({ f }) => {
  const card = { x: 96, y: 430, w: 888, h: 678 };
  const t = ramp(f, 0.05, 0.42, EASE.back);
  const tChip = ramp(f, 1.0, 0.3, EASE.back);
  return (
    <S>
      <Grid f={f} op={0.5} />
      <Eyebrow f={f} text="SEP 15 2026 / COMPANY NEWS" />
      <div style={{
        position: 'absolute', left: card.x, top: card.y, width: card.w, height: card.h,
        overflow: 'hidden', opacity: t, transform: `scale(${0.96 + 0.04 * t})`,
        border: `1.5px solid ${C.hair}`,
      }}>
        <Img src={staticFile('jev2/typesafe-blog.png')}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 62%' }} />
      </div>
      <CropMarks {...card} t={t} gap={20} arm={36} />
      <div style={{ position: 'absolute', left: card.x, top: card.y + card.h + 34 }}>
        <Chip t={tChip} size={30} pad="10px 22px">JEV</Chip>
      </div>
      <Leader from={{ x: card.x + 190, y: card.y + card.h + 52 }}
        to={{ x: card.x + 500, y: card.y + card.h - 60 }} t={ramp(f, 1.35, 0.35)} color={C.red} />
    </S>
  );
};

/* ═══════════════════════════════════════════════════ 8  FLIGHT  17.10-19.70 */
/* An agent picking a row out of a list. Browser chrome, real-shaped rows, a
   reticle that hunts and settles. No sentence anywhere. */
export const Flight: React.FC<SceneProps> = ({ f }) => {
  const win = { x: 70, y: 330, w: 700, h: 560 };
  const rows = [
    ['06:10', 'DEL-BOM', '₹4,210'],
    ['09:35', 'DEL-BOM', '₹3,890'],
    ['13:20', 'DEL-BOM', '₹3,140'],
    ['18:45', 'DEL-BOM', '₹5,020'],
  ];
  const pick = 2;
  const tWin = ramp(f, 0, 0.35, EASE.back);
  const hunt = ramp(f, 0.75, 0.85, EASE.inOut);
  const ry = win.y + 128 + (hunt * pick) * 96;
  const locked = ramp(f, 1.7, 0.3);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="USE / BROWSER" />
      <div style={{ position: 'absolute', left: win.x, top: win.y - 42, width: win.w }}>
        <Titlebar label="flights.search" w={win.w} t={tWin} />
      </div>
      <DrawRect {...win} t={tWin} color={C.hair} />
      {rows.map((r, i) => {
        const t = ramp(f, 0.25 + i * 0.09, 0.3);
        const on = locked > 0.4 && i === pick;
        return (
          <div key={i} style={{
            position: 'absolute', left: win.x + 26, top: win.y + 100 + i * 96,
            width: win.w - 52, height: 76, display: 'flex', alignItems: 'center',
            justifyContent: 'space-between', padding: '0 22px', boxSizing: 'border-box',
            border: `1.5px solid ${on ? C.red : C.faint}`,
            background: on ? 'rgba(240,49,61,0.10)' : 'rgba(255,255,255,0.025)',
            opacity: t, ...mono(22, on ? C.ink : C.dim),
          }}>
            {r.map((cell, j) => <span key={j} style={{ opacity: j === 1 ? 0.55 : 1 }}>{cell}</span>)}
          </div>
        );
      })}
      <Reticle x={win.x + 14} y={ry} w={win.w - 28} h={76} f={f} t={ramp(f, 0.7, 0.25)} />
      {locked > 0.3 ? (
        <div style={{ position: 'absolute', left: win.x + win.w + 40, top: ry + 18 }}>
          <Chip t={locked}>BOOK</Chip>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════════════════════════════ 9  FEED  19.70-22.28 */
/* A filter applied to a moving stream. Cards scroll THROUGH a line and take a
   verdict as they cross it; the verdict is the mechanism. */
export const Feed: React.FC<SceneProps> = ({ f }) => {
  const col = { x: 96, w: 560 };
  const line = 720;
  const scroll = (f / FPS) * 235;
  const verdicts = [1, 0, 1, 1, 0, 1, 0, 1];
  const r = rnd(7);
  const heights = verdicts.map(() => 128 + Math.round(r() * 60));
  let acc = 0;
  const tops = heights.map((h) => { const y = acc; acc += h + 24; return y; });
  const tIn = ramp(f, 0, 0.3);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="USE / FEED FILTER" />
      <div style={{
        position: 'absolute', left: col.x, top: 300, width: col.w, height: 900,
        overflow: 'hidden', opacity: tIn,
      }}>
        {tops.map((y, i) => {
          const py = y - (scroll % acc) + 900;
          const yy = ((py % acc) + acc) % acc - 120;
          const crossed = yy + 300 < line;
          const pass = verdicts[i] === 1;
          return (
            <div key={i} style={{
              position: 'absolute', left: 0, top: yy, width: col.w, height: heights[i],
              border: `1.5px solid ${crossed ? (pass ? C.faint : 'rgba(240,49,61,0.4)') : C.faint}`,
              background: 'rgba(255,255,255,0.03)', borderRadius: 5,
              opacity: crossed && !pass ? 0.3 : 1,
              display: 'flex', alignItems: 'center', padding: '0 20px', gap: 14,
            }}>
              <div style={{ width: 40, height: 40, borderRadius: 40, background: 'rgba(255,255,255,0.1)' }} />
              <div style={{ flex: 1 }}>
                <div style={{ height: 9, width: '72%', background: 'rgba(255,255,255,0.16)', marginBottom: 9 }} />
                <div style={{ height: 9, width: '45%', background: 'rgba(255,255,255,0.09)' }} />
              </div>
              {crossed ? (
                <span style={mono(16, pass ? C.dim : C.red, '0.14em')}>{pass ? 'PASS' : 'BLOCK'}</span>
              ) : null}
            </div>
          );
        })}
      </div>
      {/* the filter itself */}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <path d={`M${col.x - 34} ${line} L${col.x + col.w + 34} ${line}`}
          stroke={C.red} strokeWidth={2.5} opacity={tIn} />
      </svg>
      <div style={{ position: 'absolute', left: col.x + col.w + 52, top: line - 16, ...mono(20, C.red) }}>JEV</div>
      <div style={{ position: 'absolute', left: col.x + col.w + 52, top: line + 14, ...mono(16, C.dim) }}>50ms / post</div>
    </S>
  );
};

/* ═════════════════════════════ 10-13  THE BERMAN STRETCH  22.28-34.42 ═════
   The 15s agent-grind plate runs underneath these four beats, whole and
   uncut. Everything here is drawn ABOVE (y<540) and BELOW (y>1190) it, so
   the plate is never covered by the thing describing it. */

/* ══════════════════════════════════════════════════ 10  EMAILS  22.28-25.40 */
export const Emails: React.FC<SceneProps> = ({ f }) => {
  const dots = React.useMemo(() => scatter(11, 150, 1000, 240), []);
  const t = ramp(f, 0, 0.4);
  const flow = (f / FPS) * 520;
  return (
    <S>
      <Eyebrow f={f} text="USE / BULK CLASSIFY" />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={t}>
        {dots.map((d, i) => {
          const x = ((d.x + flow * (0.6 + d.k * 0.7)) % 1100) - 50;
          return <rect key={i} x={x} y={250 + d.y * 0.92} width={9} height={6}
            fill="rgba(255,255,255,0.5)" opacity={0.25 + d.k * 0.65} />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 1215, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <Counter t={ramp(f, 0.3, 1.5)} to={1700} size={116} color={C.ink} />
        <span style={mono(26, C.dim)}>EMAILS IN</span>
      </div>
      <DrawRect x={60} y={1200} w={960} h={4} t={ramp(f, 0.2, 0.6)} color={C.red} sw={3} r={0} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 11  CLASSES  25.40-27.40 */
export const Classes: React.FC<SceneProps> = ({ f }) => {
  const bins = [
    { k: 'SPAM', n: 412 }, { k: 'IMPORTANCE', n: 268 },
    { k: 'REPLIES', n: 631 }, { k: 'CATEGORIES', n: 389 },
  ];
  return (
    <S>
      <Eyebrow f={f} text="USE / BULK CLASSIFY" />
      <div style={{ position: 'absolute', left: 60, top: 250, width: 960, display: 'flex', gap: 16 }}>
        {bins.map((b, i) => {
          const t = ramp(f, 0.1 + i * 0.13, 0.4, EASE.back);
          const fill = ramp(f, 0.3 + i * 0.13, 0.85);
          return (
            <div key={b.k} style={{
              flex: 1, height: 218, border: `1.5px solid ${C.hair}`, opacity: t,
              position: 'relative', overflow: 'hidden', borderRadius: 4,
              transform: `translateY(${(1 - t) * 20}px)`,
            }}>
              <div style={{
                position: 'absolute', left: 0, right: 0, bottom: 0,
                height: `${fill * (48 + b.n / 16)}%`, background: 'rgba(240,49,61,0.24)',
                borderTop: `2px solid ${C.red}`,
              }} />
              <div style={{ position: 'absolute', left: 10, top: 12, ...mono(15, C.muted, '0.1em') }}>{b.k}</div>
              <div style={{ position: 'absolute', left: 10, bottom: 12, ...mono(30, C.ink) }}>
                <Counter t={fill} to={b.n} size={30} />
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1215, ...mono(26, C.dim) }}>
        <Typed text="4 LABELS / 1 PASS" t={ramp(f, 0.7, 0.5)} caret={false} />
      </div>
    </S>
  );
};

/* ══════════════════════════════════════════════════ 12  TOKENS  27.40-30.18 */
export const Tokens: React.FC<SceneProps> = ({ f }) => {
  const COLS = 40, ROWS = 7;
  const fill = ramp(f, 0.15, 1.7);
  const n = Math.round(COLS * ROWS * fill);
  return (
    <S>
      <Eyebrow f={f} text="SCALE" />
      <div style={{
        position: 'absolute', left: 60, top: 250, width: 960,
        display: 'grid', gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 4,
      }}>
        {Array.from({ length: COLS * ROWS }, (_, i) => (
          <div key={i} style={{
            height: 22, background: i < n ? 'rgba(240,49,61,0.72)' : 'rgba(255,255,255,0.07)',
          }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1210, display: 'flex', alignItems: 'baseline', gap: 18 }}>
        <Counter t={fill} to={4200000} size={104} color={C.ink} />
        <span style={mono(24, C.dim)}>INPUT TOKENS</span>
      </div>
    </S>
  );
};

/* ═══════════════════════════════════════════════════ 13  COST  30.18-32.82 */
export const Cost: React.FC<SceneProps> = ({ f }) => {
  const collapse = ramp(f, 0.3, 1.1, EASE.inOut);
  const w = 960 * (1 - collapse * 0.978);
  return (
    <S>
      <Eyebrow f={f} text="COST" />
      <div style={{ position: 'absolute', left: 60, top: 268, width: 960 }}>
        <div style={{ ...mono(18, C.dim), marginBottom: 14 }}>WHAT AN LLM WOULD COST</div>
        <div style={{ position: 'relative', height: 44, border: `1.5px solid ${C.faint}` }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.08)' }} />
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0, width: Math.max(6, w),
            background: C.red,
          }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1180, display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <Counter t={collapse} to={0.18} decimals={2} prefix="$" size={148} color={C.red} group={false} />
      </div>
      <div style={{ position: 'absolute', left: 64, top: 1350, ...mono(24, C.dim) }}>
        <Typed text="TOTAL / ALL 1,700" t={ramp(f, 1.3, 0.5)} caret={false} />
      </div>
    </S>
  );
};

/* ═══════════════════════════════════════════════════ 14  WHY  32.82-34.42 */
/* A hinge beat. The reticle punches in and a cross-section opens, which is
   the visual promise that the next beats explain the inside. */
export const Why: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0, 0.5, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="WHY IT WORKS" />
      <Reticle x={300} y={300} w={480} h={300} f={f} t={t} />
      <DimLine x1={300} x2={780} y={646} label="CROSS SECTION" t={ramp(f, 0.4, 0.5)} color={C.dim} up={false} />
    </S>
  );
};

/* ═══════════════════════ 15-17  THE COMPARISON  34.42-42.38 ══════════════
   Two pipelines occupying the same stage at different times. The left one is
   allowed to overrun its own frame; the right one lands inside it. That
   containment difference is the argument, made geometrically. */

const LANE_L = { x: 60, w: 470 };
const LANE_R = { x: 560, w: 460 };

/* ══════════════════════════════════════════════════ 15  VERBOSE  34.42-37.52 */
export const Verbose: React.FC<SceneProps> = ({ f }) => {
  const head = { x: LANE_L.x, y: 300, w: LANE_L.w, h: 130 };
  const pour = ramp(f, 0.45, 2.3);
  const toks = Math.round(pour * 96);
  return (
    <S>
      <Grid f={f} op={0.6} />
      <Eyebrow f={f} text="GENERATIVE PATH" />
      <Node {...head} label="LLM" t={ramp(f, 0, 0.35, EASE.back)} sub="thinks out loud" />
      <Port p={portAt(head, 'b')} side="b" t={ramp(f, 0.35, 0.25)} live />
      <div style={{
        position: 'absolute', left: LANE_L.x, top: 490, width: LANE_L.w,
        display: 'flex', flexWrap: 'wrap', gap: 5, alignContent: 'flex-start',
      }}>
        {Array.from({ length: 96 }, (_, i) => (
          <div key={i} style={{
            width: 34 + (i % 4) * 11, height: 17,
            background: i < toks ? 'rgba(255,255,255,0.30)' : 'transparent',
          }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: LANE_L.x, top: 1090, display: 'flex', alignItems: 'baseline', gap: 12 }}>
        <Counter t={pour} to={1840} size={62} color={C.ink} />
        <span style={mono(19, C.dim)}>TOKENS</span>
      </div>
      {/* the latency bar deliberately runs past the lane it belongs to */}
      <div style={{ position: 'absolute', left: LANE_L.x, top: 1180, ...mono(17, C.dim) }}>LATENCY</div>
      <div style={{
        position: 'absolute', left: LANE_L.x, top: 1212, height: 26,
        width: pour * 900, background: 'rgba(255,255,255,0.22)',
        borderRight: `2px solid ${C.ink}`,
      }} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 16  SENTENCE  37.52-39.10 */
export const Sentence: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0, 0.35, EASE.back);
  return (
    <S>
      <Grid f={f} op={0.6} />
      <Eyebrow f={f} text="GENERATIVE PATH" />
      <div style={{
        position: 'absolute', left: LANE_L.x, top: 460, width: 700,
        border: `1.5px solid ${C.faint}`, padding: 26, boxSizing: 'border-box',
        opacity: t, transform: `scale(${0.96 + 0.04 * t})`, borderRadius: 5,
        background: 'rgba(255,255,255,0.03)',
      }}>
        <span style={{ ...mono(29, 'rgba(255,255,255,0.46)'), lineHeight: 1.5 }}>
          <Typed text={`"I think you should\nclick this button\nbecause it is the\nprimary action here."`}
            t={ramp(f, 0.15, 0.95)} />
        </span>
      </div>
      <DimLine x1={LANE_L.x} x2={LANE_L.x + 700} y={790} label="1,840 TOKENS"
        t={ramp(f, 0.85, 0.4)} color={C.dim} up={false} />
      <CropMarks x={LANE_L.x} y={460} w={700} h={280} t={t} color={C.faint} />
    </S>
  );
};

/* ══════════════════════════════════════════════════ 17  TERSE  39.10-42.38 */
export const Terse: React.FC<SceneProps> = ({ f }) => {
  const head = { x: LANE_R.x, y: 250, w: LANE_R.w, h: 120 };
  const out = { x: LANE_R.x, y: 470, w: 300, h: 92 };
  const w = elbow(portAt(head, 'b'), portAt(out, 't'), 'vh');
  const tW = ramp(f, 0.3, 0.3);
  const tOut = ramp(f, 0.62, 0.26, EASE.back);
  const tBars = ramp(f, 1.15, 0.7);
  return (
    <S>
      <Grid f={f} op={0.6} />
      <Eyebrow f={f} text="DECISION PATH" />
      <Node {...head} label="JEV" t={ramp(f, 0, 0.3, EASE.back)} accent={C.red} strong size={30} />
      <Wire path={w} t={tW} color={C.red} arrow />
      <Packets path={w} f={f} n={1} speed={1.5} t={tW > 0.9 ? 1 : 0} r={6} />
      <Node {...out} label="click_this" t={tOut} accent={C.red} strong size={26} />
      <div style={{ position: 'absolute', left: LANE_R.x, top: 596, ...mono(19, C.dim) }}>1 TOKEN</div>

      {/* the two latencies, finally set against each other */}
      <div style={{ position: 'absolute', left: 60, top: 700, width: 960, opacity: tBars }}>
        {[
          { k: 'LLM', v: 1.0, c: 'rgba(255,255,255,0.24)', n: '1,840 tok' },
          { k: 'JEV', v: 0.05, c: C.red, n: '1 tok' },
        ].map((b, i) => (
          <div key={b.k} style={{ marginTop: i ? 26 : 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={mono(20, i ? C.ink : C.dim)}>{b.k}</span>
              <span style={mono(18, C.dim)}>{b.n}</span>
            </div>
            <div style={{ height: 30, width: `${b.v * 100 * tBars}%`, background: b.c, minWidth: 8 }} />
          </div>
        ))}
      </div>
    </S>
  );
};

/* ══════════════════════════════════════════════════ 18  MESSY  42.38-44.60 */
/* Unaligned, un-gridded, drifting. The absence of a lattice is the point, so
   this is the one beat in the film with no Grid behind it. */
export const Messy: React.FC<SceneProps> = ({ f }) => {
  const bits = React.useMemo(() => scatter(23, 34, 880, 740), []);
  const t = ramp(f, 0, 0.5);
  return (
    <S>
      <Eyebrow f={f} text="INPUT / UNSTRUCTURED" />
      {bits.map((b, i) => {
        const dx = breathe(f + i * 9, 0.14 + b.k * 0.1, 9);
        const dy = breathe(f + i * 17, 0.1 + b.k * 0.08, 7);
        return (
          <div key={i} style={{
            position: 'absolute', left: 100 + b.x + dx, top: 360 + b.y + dy,
            width: 44 + b.k * 132, height: 13,
            background: `rgba(255,255,255,${0.09 + b.k * 0.2})`,
            transform: `rotate(${(b.a - 180) * 0.06}deg)`,
            opacity: t * ramp(f, i * 0.012, 0.3),
          }} />
        );
      })}
    </S>
  );
};

/* ══════════════════════════════════════════════════ 19  STRUCTURED  44.60-47.50 */
/* The same material, now keyed, aligned and typed. Rows snap in from where
   the scatter was. This is the payoff of the previous beat and the reason the
   two are separate beats at all. */
export const Structured: React.FC<SceneProps> = ({ f }) => {
  const rows = [
    ['intent', 'string', 'book_flight'],
    ['confidence', 'float', '0.90'],
    ['action', 'enum', 'EXECUTE'],
    ['target', 'ref', 'row#3'],
  ];
  const box = { x: 90, y: 420, w: 900, h: 470 };
  const t = ramp(f, 0.1, 0.4, EASE.back);
  const tExec = ramp(f, 1.55, 0.35, EASE.back);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="OUTPUT / TYPED" />
      <div style={{ position: 'absolute', left: box.x, top: box.y - 42, width: box.w }}>
        <Titlebar label="decision.schema" w={box.w} t={t} accent={C.red} />
      </div>
      <DrawRect {...box} t={t} />
      {rows.map((r, i) => {
        const rt = ramp(f, 0.35 + i * 0.15, 0.4, EASE.back);
        return (
          <div key={i} style={{
            position: 'absolute', left: box.x + 28, top: box.y + 34 + i * 104,
            width: box.w - 56, height: 78, display: 'flex', alignItems: 'center',
            borderBottom: `1px solid ${C.faint}`, opacity: rt,
            transform: `translateX(${(1 - rt) * 26}px)`,
          }}>
            <span style={{ ...mono(24, C.muted), width: 260 }}>{r[0]}</span>
            <span style={{ ...mono(20, C.dim), width: 160 }}>{r[1]}</span>
            <span style={mono(26, i === 2 ? C.red : C.ink)}>{r[2]}</span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: box.x, top: box.y + box.h + 40 }}>
        <Chip t={tExec} size={24} pad="9px 18px">SOFTWARE EXECUTES</Chip>
      </div>
      <Port p={portAt(box, 'b', 0.82)} side="b" t={tExec} color={C.red} live />
    </S>
  );
};

/* ═══════════════════════════════ 20-21  THE NUMBERS  47.50-52.36 ═════════
   Claims get measured, not shouted: dimension lines with real ticks, against
   a baseline that stays on screen. */

export const Faster: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0.2, 0.95, EASE.inOut);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="CLAIM / SPEED" />
      {/* Compacted into 300-680 on purpose: he is matted into the right-hand
          slot for this beat and that slot starts at y=740. */}
      <div style={{ position: 'absolute', left: 60, top: 320, ...mono(20, C.dim) }}>BASELINE</div>
      <div style={{ position: 'absolute', left: 60, top: 354, width: 46, height: 34, background: 'rgba(255,255,255,0.22)' }} />
      <div style={{ position: 'absolute', left: 60, top: 470, ...mono(20, C.red) }}>JEV</div>
      <div style={{ position: 'absolute', left: 60, top: 504, width: 46 + 874 * t, height: 34, background: C.red }} />
      <DimLine x1={60} x2={60 + 46 + 874} y={630} label="20&#215; FASTER" t={t} />
    </S>
  );
};

export const Cheaper: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0.15, 0.8, EASE.inOut);
  const slide = ramp(f, 1.0, 0.9, EASE.inOut);
  const lo = 200, hi = 200 + 760 * slide;
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="CLAIM / COST" />
      <div style={{ position: 'absolute', left: 60, top: 430, width: 960, height: 46, border: `1.5px solid ${C.faint}` }} />
      <div style={{
        position: 'absolute', left: lo, top: 430, width: Math.max(4, hi - lo), height: 46,
        background: 'rgba(240,49,61,0.24)', borderLeft: `2px solid ${C.red}`, borderRight: `2px solid ${C.red}`,
        opacity: t,
      }} />
      <DimLine x1={lo} x2={hi} y={560} label="40&#215; &#8211; 400&#215; CHEAPER" t={Math.min(1, slide + 0.05)} />
      <div style={{ position: 'absolute', left: 60, top: 700, display: 'flex', gap: 14 }}>
        <Pill t={ramp(f, 1.5, 0.3)}>ROUTING</Pill>
        <Pill t={ramp(f, 1.62, 0.3)}>RANKING</Pill>
        <Pill t={ramp(f, 1.74, 0.3)}>EXTRACTION</Pill>
        <Pill t={ramp(f, 1.86, 0.3)}>VERIFICATION</Pill>
      </div>
    </S>
  );
};

/* ══════════════════════════════════════════════════ 22  CAVEAT  52.36-54.96 */
/* Honesty rendered as a mechanism: the previous chart is still there and a
   hatched frame drops on top of it, tied on by an asterisk leader. */
export const Caveat: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0.1, 0.45, EASE.back);
  const box = { x: 60, y: 400, w: 960, h: 300 };
  return (
    <S>
      <Grid f={f} op={0.6} />
      <Eyebrow f={f} text="CAVEAT" />
      <DrawRect {...box} t={t} color={C.amber} />
      <Hatch {...box} t={t} gap={17} />
      <div style={{ position: 'absolute', left: box.x + 34, top: box.y + 54, ...mono(27, C.amber, '0.06em'), lineHeight: 1.5 }}>
        <Typed text={"VENDOR BENCHMARK\nNOT INDEPENDENT"} t={ramp(f, 0.45, 0.7)} />
      </div>
      <div style={{ position: 'absolute', left: box.x, top: box.y - 40, ...mono(46, C.amber) }}>*</div>
      <Leader from={{ x: box.x + 24, y: box.y - 22 }} to={{ x: 560, y: 340 }}
        t={ramp(f, 0.9, 0.4)} color={C.amber} />
      <div style={{ position: 'absolute', left: 60, top: 300, ...mono(20, C.dim) }}>TYPESAFE&#8217;S OWN FIGURES</div>
    </S>
  );
};

/* ══════════════════════════════════════════════════ 23  MONOLITH  54.96-57.80 */
/* One node asked to do everything, wired to eight things at once, straining -
   then the whole graph is struck. */
export const Monolith: React.FC<SceneProps> = ({ f }) => {
  const core = { x: 340, y: 560, w: 400, h: 400 };
  const cxm = core.x + core.w / 2, cym = core.y + core.h / 2;
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    return { x: cxm + Math.cos(a) * 430, y: cym + Math.sin(a) * 430 };
  });
  const tC = ramp(f, 0, 0.4, EASE.back);
  const tKill = ramp(f, 1.75, 0.5);
  const strain = breathe(f, 1.4, 4) * (1 - tKill);
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="THE OLD SHAPE" />
      {spokes.map((s, i) => {
        const w = poly([{ x: cxm, y: cym }, s], 0);
        return (
          <React.Fragment key={i}>
            <Wire path={w} t={ramp(f, 0.35 + i * 0.05, 0.3)}
              color={tKill > 0.4 ? C.dead : C.hair} op={1 - tKill * 0.75} />
            <Packets path={w} f={f} n={2} speed={0.9} r={4}
              t={tKill > 0.15 ? 0 : ramp(f, 0.7 + i * 0.05, 0.3)} color={C.ink} />
          </React.Fragment>
        );
      })}
      <div style={{ transform: `scale(${1 + strain * 0.012})`, transformOrigin: `${cxm}px ${cym}px` }}>
        <Node {...core} label="ONE GIANT AI" t={tC} strong size={30}
          accent={tKill > 0.4 ? C.dead : C.ink} />
      </div>
      {tKill > 0.02 ? (
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <path d={`M${core.x - 40} ${core.y - 40} L${core.x - 40 + 480 * tKill} ${core.y - 40 + 480 * tKill}`}
            stroke={C.red} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${core.x + 440} ${core.y - 40} L${core.x + 440 - 480 * tKill} ${core.y - 40 + 480 * tKill}`}
            stroke={C.red} strokeWidth={5} strokeLinecap="round" opacity={tKill > 0.35 ? 1 : 0} />
        </svg>
      ) : null}
    </S>
  );
};

/* ═══════════════════════ 24-25  THE NEW SHAPE  57.80-61.96 ═══════════════
   Three specialised stages in a row with traffic running the whole length.
   Built in two beats so the chain is seen ASSEMBLING, not presented. */

const STAGES = [
  { k: 'JEV', v: 'decides', c: C.red },
  { k: 'GPT / CLAUDE', v: 'thinks', c: C.teal },
  { k: 'SOFTWARE', v: 'executes', c: C.ink },
];
const stageBox = (i: number) => ({ x: 70, y: 400 + i * 260, w: 940, h: 190 });

const Chain: React.FC<{ f: number; upto: number; at: number[] }> = ({ f, upto, at }) => (
  <>
    {STAGES.slice(0, upto).map((s, i) => {
      const b = stageBox(i);
      const t = ramp(f, at[i], 0.4, EASE.back);
      const prev = i ? stageBox(i - 1) : null;
      const w = prev ? elbow(portAt(prev, 'b'), portAt(b, 't'), 'vh') : null;
      const tw = prev ? ramp(f, at[i] - 0.12, 0.34) : 0;
      return (
        <React.Fragment key={s.k}>
          {w ? (
            <>
              <Wire path={w} t={tw} color={C.hair} arrow />
              <Packets path={w} f={f} n={2} speed={1.1} t={tw > 0.9 ? 1 : 0} color={STAGES[i - 1].c} r={5} />
            </>
          ) : null}
          <div style={{
            position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h,
            border: `2px solid ${s.c}`, borderRadius: 6, opacity: t,
            transform: `scale(${0.96 + 0.04 * t})`,
            background: 'rgba(255,255,255,0.03)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 36px', boxSizing: 'border-box',
          }}>
            <span style={mono(34, C.ink, '0.06em')}>{s.k}</span>
            <span style={mono(28, s.c, '0.12em')}>{s.v}</span>
          </div>
          <Port p={portAt(b, 'b')} side="b" t={i < 2 ? t : 0} color={s.c} live />
        </React.Fragment>
      );
    })}
  </>
);

export const Decides: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Grid f={f} />
    <Eyebrow f={f} text="THE NEW SHAPE" />
    <Chain f={f} upto={1} at={[0.1]} />
  </S>
);

export const Executes: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Grid f={f} />
    <Eyebrow f={f} text="THE NEW SHAPE" />
    <Chain f={f} upto={3} at={[-0.4, 0.15, 0.85]} />
  </S>
);

/* ══════════════════════════════════════════════════ 26  ZOOMOUT  61.96-64.02 */
/* The chain we just built shrinks into one cell of a lattice of identical
   chains. Scale, drawn as scale. */
export const ZoomOut: React.FC<SceneProps> = ({ f }) => {
  const t = ramp(f, 0.05, 1.0, EASE.inOut);
  const cells = 12;
  return (
    <S>
      <Grid f={f} />
      <Eyebrow f={f} text="AT SCALE" />
      <div style={{
        position: 'absolute', left: 70, top: 260, width: 940, height: 500,
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16,
        opacity: t,
      }}>
        {Array.from({ length: cells }, (_, i) => {
          const lit = (f / FPS * 2.2 + i * 0.37) % 3 < 1;
          return (
            <div key={i} style={{
              border: `1.5px solid ${i === 5 ? C.red : C.faint}`, borderRadius: 4,
              padding: 11, display: 'flex', flexDirection: 'column', gap: 7,
              justifyContent: 'center', transform: `scale(${0.86 + 0.14 * t})`,
            }}>
              {STAGES.map((s, j) => (
                <div key={j} style={{
                  height: 17, borderRadius: 2,
                  background: lit ? s.c : 'rgba(255,255,255,0.12)',
                  opacity: lit ? 0.85 : 1,
                }} />
              ))}
            </div>
          );
        })}
      </div>
      <CropMarks x={70} y={260} w={940} h={500} t={t} />
    </S>
  );
};

/* ══════════════════════ 27-28  THE ARTIFACTS  64.02-68.50 ═══════════════
   Two things Manvendra is actually handing over, drawn as filed documents on
   leaders rather than announced in type. */

const Artifact: React.FC<{
  f: number; at: number; x: number; y: number; title: string;
  rows: number; accent: string; play?: boolean;
}> = ({ f, at, x, y, title, rows, accent, play }) => {
  const t = ramp(f, at, 0.45, EASE.back);
  const w = 470, h = 300;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y - 42, width: w }}>
        <Titlebar label={title} w={w} t={t} accent={accent} size={17} />
      </div>
      <div style={{
        position: 'absolute', left: x, top: y, width: w, height: h,
        border: `1.5px solid ${C.hair}`, background: 'rgba(255,255,255,0.03)',
        opacity: t, transform: `scale(${0.95 + 0.05 * t}) rotate(${(1 - t) * -1.4}deg)`,
        padding: 24, boxSizing: 'border-box',
      }}>
        {play ? (
          <svg width={w - 48} height={h - 48} viewBox="0 0 100 60">
            <path d="M42 22 L60 30 L42 38 Z" fill={accent}
              opacity={ramp(f, at + 0.35, 0.3)} />
            <circle cx="50" cy="30" r="20" fill="none" stroke={accent} strokeWidth="1.6"
              strokeDasharray={126} strokeDashoffset={126 * (1 - ramp(f, at + 0.2, 0.5))} />
          </svg>
        ) : (
          Array.from({ length: rows }, (_, i) => (
            <div key={i} style={{
              height: 13, marginBottom: 15,
              width: `${94 - (i % 3) * 21}%`,
              background: 'rgba(255,255,255,0.16)',
              opacity: ramp(f, at + 0.2 + i * 0.06, 0.25),
            }} />
          ))
        )}
      </div>
      <CropMarks x={x} y={y} w={w} h={h} t={t} />
    </>
  );
};

export const Pdf: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Grid f={f} op={0.5} />
    <Eyebrow f={f} text="WHAT YOU GET" />
    <Artifact f={f} at={0.1} x={70} y={330} title="use-cases.pdf" rows={6} accent={C.red} />
  </S>
);

export const YouTube: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Grid f={f} op={0.5} />
    <Eyebrow f={f} text="WHAT YOU GET" />
    <Artifact f={f} at={-0.6} x={70} y={330} title="use-cases.pdf" rows={6} accent={C.red} />
    <Artifact f={f} at={0.15} x={540} y={470} title="walkthrough.mp4" rows={0} accent={C.teal} play />
  </S>
);

/* ══════════════════════ 29-30  THE ASK  68.50-72.17 ══════════════════════
   He is full-bleed here, so the motion lives in the 190-540 band only. The
   trigger word is typed into a field and locked, because a word that must be
   TYPED by the viewer is better shown as a field than as a headline. */

export const Comment: React.FC<SceneProps> = ({ f }) => {
  const box = { x: 90, y: 300, w: 900, h: 116 };
  const t = ramp(f, 0, 0.3, EASE.back);
  const typed = ramp(f, 0.35, 0.6);
  const lock = ramp(f, 1.05, 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="COMMENT" y={210} />
      <div style={{
        position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h,
        border: `2px solid ${lock > 0.3 ? C.red : C.hair}`, borderRadius: 8,
        display: 'flex', alignItems: 'center', padding: '0 30px', boxSizing: 'border-box',
        opacity: t, background: 'rgba(8,8,10,0.72)',
        transform: `scale(${0.97 + 0.03 * t})`,
      }}>
        <span style={mono(46, C.ink, '0.1em')}>
          <Typed text="JEV" t={typed} />
        </span>
        <div style={{ marginLeft: 'auto' }}>
          <Chip t={lock} size={22}>SEND</Chip>
        </div>
      </div>
      <CropMarks {...box} t={t} color={C.red} />
    </S>
  );
};

export const Follow: React.FC<SceneProps> = ({ f }) => {
  const a = { x: 150, y: 330 };
  const b = { x: 840, y: 400 };
  const w = elbow(a, b, 'hvh');
  const tw = ramp(f, 0.15, 0.5);
  const tn = ramp(f, 0.72, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="AND" y={210} />
      <Wire path={w} t={tw} color={C.red} arrow />
      <Packets path={w} f={f} n={2} speed={1.2} t={tw > 0.9 ? 1 : 0} r={5} />
      <div style={{ position: 'absolute', left: 60, top: 300, opacity: ramp(f, 0, 0.3) }}>
        <Chip t={ramp(f, 0, 0.3)} size={24} pad="10px 18px">@ROZGAARRHYTHMS</Chip>
      </div>
      <div style={{
        position: 'absolute', left: b.x + 20, top: b.y - 34, padding: '14px 26px',
        border: `2px solid ${C.red}`, borderRadius: 6, opacity: tn,
        transform: `scale(${0.9 + 0.1 * tn})`, ...mono(26, C.ink),
      }}>FOLLOW</div>
    </S>
  );
};
