import React from 'react';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { poly } from '../Type7/geometry';
import { Chip, Counter, Eyebrow, Leader, Packets, Pill, Strike, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { Reel, S, Slam, big, reelFrames, rise, tint, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import type { BeatId } from './beats';

/*
 * 040 Learn Arduino 3D. Type 7 dark, AI-clone NYC street render (kept, no matte).
 * The tool is unnamed in the source reel, so nothing here pretends to be its
 * screen: the board, the lessons and the sketch are mechanisms drawn in code.
 *
 * Safe zone: every word and graphic in x 80-1000, y 250-1500, nothing right of
 * 887 below y 860. Eyebrow at y 262, CTA in the band. No pip.
 */
export const ARDUINO3D_FRAMES = reelFrames(TOTAL_SECONDS);
const B = (id: BeatId) => BEATS.find((b) => b.id === id)!;
const W = (id: BeatId) => wordAt(WORDS, B(id).start);
const EY = 262;
const L = 80, R = 1000, RL = 887; // RL: right limit below y 860 (IG buttons)
const GREEN = '#3DDC84';

/* ═══════════════════════════ THE UNO, drawn at 686 x 534 (the board's mm x 10) */
const UW = 686, UH = 534;
const DIG = Array.from({ length: 14 }, (_, i) => ({ x: 640 - i * 26 - (i > 7 ? 18 : 0), y: 22, n: i }));
const ANA = Array.from({ length: 6 }, (_, i) => ({ x: 498 + i * 26, y: 510 }));
const PWR = Array.from({ length: 8 }, (_, i) => ({ x: 262 + i * 26, y: 510 }));
const PIN13 = DIG[13];

type Part = 'usb' | 'jack' | 'chip' | 'dig' | 'ana' | 'pwr';
const Uno: React.FC<{ lit?: number; hi?: Part | null; led?: boolean; glow?: number }> = ({ lit = 0, hi = null, led = false, glow = 0 }) => {
  const pins = [...DIG, ...ANA, ...PWR];
  const on = (i: number) => i < lit * pins.length;
  const ring = (p: Part) => (hi === p ? C.red : C.hair);
  return (
    <svg viewBox={`0 0 ${UW} ${UH}`} width="100%" height="100%" style={{ overflow: 'visible' }}>
      <path d={`M14 0 H600 L630 30 V${UH - 60} L${UW} ${UH - 30} V${UH - 14} Q${UW} ${UH} ${UW - 14} ${UH} H14 Q0 ${UH} 0 ${UH - 14} V14 Q0 0 14 0 Z`}
        fill="#0B1418" stroke={C.teal} strokeWidth={3} />
      {[[60, 30], [60, 500], [620, 80], [620, 470]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={12} fill="none" stroke={C.dim} strokeWidth={2} />
      ))}
      <rect x={-34} y={86} width={150} height={120} rx={6} fill="#1A1E22" stroke={ring('usb')} strokeWidth={hi === 'usb' ? 4 : 2} />
      <rect x={-20} y={110} width={60} height={72} rx={4} fill="none" stroke={C.dim} strokeWidth={2} />
      <rect x={-20} y={380} width={140} height={110} rx={8} fill="#121416" stroke={ring('jack')} strokeWidth={hi === 'jack' ? 4 : 2} />
      <circle cx={50} cy={435} r={22} fill="none" stroke={C.dim} strokeWidth={2} />
      <rect x={300} y={300} width={330} height={84} rx={6} fill="#0A0A0C" stroke={ring('chip')} strokeWidth={hi === 'chip' ? 4 : 2} />
      {Array.from({ length: 14 }, (_, i) => (
        <React.Fragment key={i}>
          <rect x={312 + i * 22.5} y={290} width={10} height={10} fill={C.dim} />
          <rect x={312 + i * 22.5} y={384} width={10} height={10} fill={C.dim} />
        </React.Fragment>
      ))}
      <text x={465} y={350} textAnchor="middle" fontFamily={FONT.mono} fontSize={22} fill={C.muted} letterSpacing="0.08em">ATMEGA328P</text>
      <rect x={180} y={120} width={64} height={30} rx={14} fill="none" stroke={C.dim} strokeWidth={2} />
      <rect x={400} y={160} width={46} height={46} rx={4} fill="#1A1E22" stroke={C.dim} strokeWidth={2} />
      <circle cx={423} cy={183} r={12} fill={C.dead} />
      <rect x={520} y={70} width={22} height={14} rx={3} fill={led ? C.amber : '#2A2418'} style={led ? { filter: `drop-shadow(0 0 10px ${C.amber})` } : undefined} />
      <text x={550} y={83} fontFamily={FONT.mono} fontSize={16} fill={C.dim}>L</text>
      <rect x={560} y={112} width={22} height={14} rx={3} fill={GREEN} opacity={0.85} />
      <text x={590} y={125} fontFamily={FONT.mono} fontSize={16} fill={C.dim}>ON</text>
      <rect x={292} y={4} width={364} height={36} rx={4} fill="#050506" stroke={hi === 'dig' ? C.red : '#30343A'} strokeWidth={hi === 'dig' ? 4 : 2} />
      <rect x={250} y={492} width={216} height={36} rx={4} fill="#050506" stroke={hi === 'pwr' ? C.red : '#30343A'} strokeWidth={hi === 'pwr' ? 4 : 2} />
      <rect x={486} y={492} width={164} height={36} rx={4} fill="#050506" stroke={hi === 'ana' ? C.red : '#30343A'} strokeWidth={hi === 'ana' ? 4 : 2} />
      {pins.map((p, i) => (
        <rect key={i} x={p.x - 7} y={p.y - 7} width={14} height={14} rx={2}
          fill={on(i) ? C.red : '#3A3F46'} style={on(i) ? { filter: `drop-shadow(0 0 6px ${C.red})` } : undefined} />
      ))}
      {glow > 0 ? <circle cx={PIN13.x} cy={PIN13.y} r={22} fill="none" stroke={C.red} strokeWidth={3} opacity={glow} /> : null}
    </svg>
  );
};

/** The board in 3D: tilt 1 = laid back on a turntable, 0 = flat to camera. */
const Board3D: React.FC<{ x: number; y: number; w: number; tilt: number; spin: number; shrink?: number; children: React.ReactNode }> = ({ x, y, w, tilt, spin, shrink = 0, children }) => {
  const h = (w * UH) / UW;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, perspective: 1800 }}>
      <div style={{
        position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
        transform: `scale(${1 - shrink * tilt}) rotateX(${52 * tilt}deg) rotateZ(${spin}deg)`,
        boxShadow: tilt > 0.05 ? `0 ${60 * tilt}px ${90 * tilt}px rgba(0,0,0,0.7)` : undefined, borderRadius: 14,
      }}>
        <div style={{ position: 'absolute', inset: 0, transform: 'translateZ(0px)' }}>{children}</div>
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: -16, height: 16, background: '#06221F',
          transform: 'rotateX(-90deg)', transformOrigin: 'top', opacity: tilt,
        }} />
      </div>
    </div>
  );
};

/* ═══════════════════════════ HOOK (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const s = f / FPS;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="SOMEONE JUST BUILT THIS" />
      <div style={{ position: 'absolute', left: L, top: 330 }}>
        <div style={{ ...big(92), ...rise(ramp(f, w('hardware') - 0.12, 0.3, EASE.back)) }}>HARDWARE</div>
        <div style={{ position: 'relative', ...big(64), color: C.dim, marginTop: 18, ...rise(ramp(f, w('finally') - 0.1, 0.3)) }}>
          IS HARD
        </div>
        <Strike x={-6} y={136} w={290} t={ramp(f, w('makes') - 0.05, 0.25)} sw={6} />
        <div style={{ ...big(70), color: C.red, marginTop: 26, ...rise(ramp(f, w('easy') - 0.08, 0.3, EASE.back)) }}>EASY TO LEARN</div>
      </div>
      <Board3D x={690} y={330} w={290} tilt={1} spin={-28 + s * 38}>
        <div style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0.1, 0.4) }}><Uno /></div>
      </Board3D>
      <div style={{ position: 'absolute', left: 700, top: 640, opacity: ramp(f, 0.6, 0.3) }}>
        <Pill size={22}>ARDUINO UNO · 3D</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ BOARD (off) */
const CALL: { part: Part; label: string; tx: number; ty: number; px: number; py: number }[] = [
  { part: 'dig', label: 'DIGITAL PINS 0-13', tx: 500, ty: 352, px: 470, py: 22 },
  { part: 'usb', label: 'USB · CODE + POWER', tx: 80, ty: 352, px: 40, py: 146 },
  { part: 'chip', label: 'THE BRAIN', tx: 80, ty: 1170, px: 465, py: 342 },
  { part: 'ana', label: 'ANALOG IN A0-A5', tx: 540, ty: 1170, px: 568, py: 510 },
];
const Board: React.FC<SceneProps> = ({ f }) => {
  const w = W('board');
  const flat = ramp(f, w('every') - 0.35, 0.45, EASE.inOut);
  const spin0 = ramp(f, w('spin') - 0.1, w('around') + 0.6 - w('spin'), EASE.inOut);
  const spin = -20 + 360 * spin0;
  const lit = ramp(f, w('pin') - 0.15, 0.6, (x) => x);
  const bx = 130, by = 450, bw = 740, sc = bw / UW;
  const callAt = [w('each') - 0.05, w('each') + 0.15, w('part') + 0.05, w('actually') + 0.05];
  const cur = CALL.filter((c, i) => f / FPS >= callAt[i]).slice(-1)[0]?.part ?? null;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="A 3D ARDUINO BOARD" />
      <div style={{ position: 'absolute', left: L, top: 300, ...rise(ramp(f, w('3d') - 0.1, 0.3)) }}>
        <span style={{ ...mono(26, C.ink, '0.14em'), fontWeight: 800 }}>SPIN IT · SEE EVERY PIN</span>
      </div>
      <Board3D x={bx} y={by} w={bw} tilt={1 - flat} spin={spin * (1 - flat)} shrink={0.2}>
        <div style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 0.35) }}><Uno lit={lit} hi={cur} /></div>
      </Board3D>
      {flat > 0.98 ? CALL.map((c, i) => {
        const t = ramp(f, callAt[i], 0.3, EASE.back);
        const p = { x: bx + c.px * sc, y: by + c.py * sc };
        const below = c.ty > 900;
        return (
          <React.Fragment key={c.part}>
            <Leader from={{ x: c.tx + 20, y: below ? c.ty : c.ty + 46 }} to={p} t={ramp(f, callAt[i] - 0.05, 0.25)} color={C.red} />
            <div style={{ position: 'absolute', left: c.tx, top: c.ty, zIndex: 5 }}>
              <Chip t={t} size={24} pad="9px 14px" style={{ fontWeight: 800 }}>{c.label}</Chip>
            </div>
          </React.Fragment>
        );
      }) : null}
      <div style={{ position: 'absolute', left: L, top: 1250, width: RL - L, display: 'flex', justifyContent: 'space-between', opacity: ramp(f, w('pin') - 0.1, 0.3) }}>
        <span style={mono(24, C.muted, '0.14em')}>PINS LIT</span>
        <Counter t={lit} to={28} size={44} color={C.red} suffix=" / 28" />
      </div>
    </S>
  );
};

/* ═══════════════════════════ LESSONS (wide) */
const LESSONS = ['Meet the board', 'Blink an LED', 'Push a button', 'Turn a knob', 'Mix colours', 'Sense light',
  'Read a sensor', 'Make a sound', 'Control a motor', 'Sweep a servo', 'Build a project'];
const Lessons: React.FC<SceneProps> = ({ f, dur }) => {
  const w = W('lessons');
  const xs = LESSONS.map((_, i) => 110 + i * 86);
  const path = poly([{ x: xs[0], y: 470 }, { x: xs[10], y: 470 }], 0);
  const walk = ramp(f, w('walk') - 0.1, Math.max(0.4, dur - (w('walk') - 0.1) - 0.1), (x) => x);
  const at = path.at(walk);
  const idx = Math.min(10, Math.round(walk * 10));
  return (
    <S>
      <Eyebrow f={f} y={EY} text="THEN THE LESSONS" />
      <div style={{ position: 'absolute', left: L, top: 320, display: 'flex', alignItems: 'baseline', gap: 18, ...rise(ramp(f, 0.05, 0.3)) }}>
        <Counter t={ramp(f, 0.05, 0.5)} to={11} size={92} color={C.red} />
        <span style={{ ...mono(28, C.ink, '0.16em'), fontWeight: 800 }}>LESSONS · BOARD TO PROJECT</span>
      </div>
      <Wire path={path} t={ramp(f, 0.1, 0.4)} sw={2} />
      {xs.map((x, i) => {
        const done = walk * 10 >= i - 0.01;
        return (
          <div key={i} style={{
            position: 'absolute', left: x - 13, top: 457, width: 26, height: 26, borderRadius: 13, boxSizing: 'border-box',
            border: `2px solid ${done ? C.red : C.hair}`, background: done ? C.red : C.stage,
            opacity: ramp(f, 0.1 + i * 0.03, 0.2), boxShadow: done ? `0 0 14px ${tint(60)}` : undefined,
          }} />
        );
      })}
      <div style={{ position: 'absolute', left: at.x - 16, top: 454, width: 32, height: 32, borderRadius: 16, background: C.ink, opacity: walk > 0 ? 1 : 0, boxShadow: '0 0 20px rgba(255,255,255,0.6)' }} />
      <div style={{ position: 'absolute', left: L, top: 540, width: R - L, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={mono(24, C.dim, '0.12em')}>LESSON {String(idx + 1).padStart(2, '0')}</span>
        <span style={{ fontFamily: FONT.sans, fontSize: 44, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>{LESSONS[idx]}</span>
      </div>
      <div style={{ position: 'absolute', left: L, top: 640, display: 'flex', gap: 12, opacity: ramp(f, 0.3, 0.3) }}>
        <Pill size={22}>01 MEET THE BOARD</Pill><Pill size={22}>→</Pill><Pill size={22}>11 BUILD A PROJECT</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ FOUR (off): 2x2 bench */
const CW = 390, CH = 410;
const Cell: React.FC<{ f: number; x: number; y: number; at: number; title: string; children: React.ReactNode }> = ({ f, x, y, at, title, children }) => {
  const t = ramp(f, at - 0.12, 0.3, EASE.back);
  const live = f / FPS >= at;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', borderRadius: 14,
      border: `2px solid ${live ? C.red : C.hair}`, background: live ? tint(5) : C.panel, opacity: Math.max(0.25, t),
      transform: `scale(${0.94 + 0.06 * t})`,
    }}>
      <div style={{ position: 'absolute', left: 24, top: 20, ...mono(24, live ? C.ink : C.dim, '0.14em'), fontWeight: 800 }}>{title}</div>
      <svg viewBox="0 0 450 440" width={CW} height={CH} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
    </div>
  );
};
const Four: React.FC<SceneProps> = ({ f }) => {
  const w = W('four');
  const s = f / FPS;
  const at = [w('blink'), w('push'), w('read'), w('spin')];
  const blink = s >= at[0] && Math.floor((s - at[0]) * 3) % 2 === 0;
  const press = s >= at[1] ? 1 - Math.min(1, Math.abs(s - at[1] - 0.25) * 4) : 0;
  const high = s >= at[1] + 0.2;
  const tr = ramp(f, at[2], 1.4, (x) => x);
  const wave = Array.from({ length: 40 }, (_, i) => `${i ? 'L' : 'M'}${40 + i * 9.5} ${290 - Math.sin(i * 0.5) * 50 - i * 1.6}`).join(' ');
  const ang = s >= at[3] ? (s - at[3]) * 720 : 0;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="LESSON BY LESSON" />
      <Cell f={f} x={L} y={320} at={at[0]} title="BLINK AN LED">
        <circle cx={225} cy={230} r={60} fill={blink ? C.red : 'none'} stroke={C.red} strokeWidth={4}
          style={blink ? { filter: `drop-shadow(0 0 30px ${C.red})` } : undefined} />
        <path d="M205 290 V370 M245 290 V350" stroke={C.muted} strokeWidth={4} />
        <text x={225} y={410} textAnchor="middle" fontFamily={FONT.mono} fontSize={22} fill={C.dim}>PIN 13</text>
      </Cell>
      <Cell f={f} x={RL - CW} y={320} at={at[1]} title="PUSH A BUTTON">
        <rect x={150} y={190 + press * 18} width={150} height={60} rx={10} fill={C.ink} />
        <rect x={120} y={250} width={210} height={50} rx={6} fill="none" stroke={C.hair} strokeWidth={3} />
        <text x={225} y={380} textAnchor="middle" fontFamily={FONT.mono} fontSize={40} fontWeight={800} fill={high ? C.red : C.dim}>{high ? 'HIGH' : 'LOW'}</text>
      </Cell>
      <Cell f={f} x={L} y={760} at={at[2]} title="READ A SENSOR">
        <path d="M40 360 H420 M40 100 V360" stroke={C.hair} strokeWidth={2} fill="none" />
        <path d={wave} stroke={C.amber} strokeWidth={4} fill="none" strokeDasharray={420} strokeDashoffset={420 * (1 - tr)} />
        <text x={410} y={130} textAnchor="end" fontFamily={FONT.mono} fontSize={34} fill={C.amber}>{Math.round(512 + 380 * tr)}</text>
      </Cell>
      <Cell f={f} x={RL - CW} y={760} at={at[3]} title="SPIN A MOTOR">
        <circle cx={225} cy={240} r={110} fill="none" stroke={C.hair} strokeWidth={3} />
        <g transform={`rotate(${ang} 225 240)`}>
          {[0, 120, 240].map((a) => (
            <path key={a} d="M225 240 L225 150" stroke={C.red} strokeWidth={10} strokeLinecap="round" transform={`rotate(${a} 225 240)`} />
          ))}
        </g>
        <circle cx={225} cy={240} r={16} fill={C.ink} />
        <text x={225} y={410} textAnchor="middle" fontFamily={FONT.mono} fontSize={22} fill={C.dim}>{s >= at[3] ? 'PWM 200' : 'PWM 0'}</text>
      </Cell>
    </S>
  );
};

/* ═══════════════════════════ CODE (off) */
const SKETCH = `void setup() {
  pinMode(13, OUTPUT);
}
void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`;
const Code: React.FC<SceneProps> = ({ f }) => {
  const w = W('code');
  const s = f / FPS;
  const typed = ramp(f, w('write') - 0.1, w('board') - w('write') + 0.2, (x) => x);
  const react = w('react') - 0.05;
  const led = s >= react && Math.floor((s - react) * 2.4) % 2 === 0;
  const bx = 230, by = 850, bw = 620, sc = bw / UW;
  const pin = { x: bx + PIN13.x * sc, y: by + PIN13.y * sc };
  const path = poly([{ x: 700, y: 760 }, { x: 700, y: 810 }, { x: pin.x, y: 810 }, { x: pin.x, y: pin.y - 10 }]);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="CODE NEXT TO THE BOARD" />
      <Window f={f} x={L} y={310} w={R - L} h={450} label="sketch.ino" at={0}>
        <div style={{ padding: '20px 30px', ...mono(30, C.ink, '0.01em'), lineHeight: 1.36 }}>
          <Typed text={SKETCH} t={typed} />
        </div>
        <div style={{ position: 'absolute', right: 24, bottom: 18, opacity: ramp(f, w('watch') - 0.1, 0.3) }}>
          <Chip size={22} bg={GREEN} style={{ fontWeight: 800 }}>▶ RUNNING</Chip>
        </div>
      </Window>
      <Wire path={path} t={ramp(f, w('board') - 0.2, 0.35)} color={C.red} sw={3} arrow />
      <Packets path={path} f={f} n={2} t={ramp(f, w('watch') - 0.1, 0.3)} />
      <div style={{ position: 'absolute', left: bx, top: by, width: bw, height: (bw * UH) / UW, opacity: ramp(f, 0.15, 0.35) }}>
        <Uno led={led} glow={led ? 1 : 0.3 * ramp(f, w('board'), 0.3)} hi={null} />
      </div>
      <Slam f={f} at={react} x={600} y={400} size={44} rot={-5}>IT REACTS</Slam>
    </S>
  );
};

/* ═══════════════════════════ KIDS (square) */
const Kids: React.FC<SceneProps> = ({ f }) => {
  const w = W('kids');
  return (
    <S>
      <div style={{ position: 'absolute', left: 80, top: 1126 - 40, width: 840 }}>
        <div style={{
          position: 'absolute', left: -44, top: -70, width: 928, height: 330, borderRadius: 18,
          background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.85) 35%, rgba(8,8,10,0.94) 100%)', opacity: ramp(f, 0, 0.3),
        }} />
        <div style={{ position: 'relative', ...mono(26, C.muted, '0.14em'), ...rise(ramp(f, w('kids') - 0.1, 0.3)) }}>FOR KIDS WHO LOVE BUILDING THINGS</div>
        <div style={{ position: 'relative', ...big(78), color: C.red, marginTop: 18, ...rise(ramp(f, w('this') - 0.05, 0.3, EASE.back)) }}>THIS IS THE ONE</div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CTA (wide) */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const w = W('cta');
  const sent = ramp(f, w('send') - 0.05, 0.25, EASE.back);
  const typing = f / FPS >= w('circuit') - 0.15;
  const link = ramp(f, w('link') - 0.15, 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="WANT THE LINK?" />
      <div style={{
        position: 'absolute', left: L, top: 380, width: R - L, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`,
        borderRadius: 56, background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px', ...rise(ramp(f, 0, 0.3)),
      }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 52, fontWeight: 800, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.06em' : 0 }}>
          {typing ? <Typed text="CIRCUIT" t={ramp(f, w('circuit') - 0.15, 0.35)} /> : 'Add a comment...'}
        </span>
        <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead} style={{ fontWeight: 800 }}>SEND</Chip>
      </div>
      <div style={{ position: 'absolute', left: L, top: 560, width: R - L, display: 'flex', gap: 20, alignItems: 'center' }}>
        <div style={{ opacity: ramp(f, w('send'), 0.25) }}><Pill size={26} color={C.ink}>LEARN ARDUINO IN 3D · LINK</Pill></div>
        <div style={{ marginLeft: 'auto', opacity: link, transform: `scale(${1.3 - 0.3 * link})` }}>
          <Chip size={26} style={{ fontWeight: 800 }}>→ YOUR DMS</Chip>
        </div>
      </div>
    </S>
  );
};

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, board: Board, lessons: Lessons, four: Four, code: Code, kids: Kids, cta: Cta,
};

/** 040 LEARN ARDUINO 3D: Type 7 dark, NYC street clone render, the board and lessons drawn in code. */
export const Arduino3D: React.FC = () => (
  <Reel pub="arduino3d" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
