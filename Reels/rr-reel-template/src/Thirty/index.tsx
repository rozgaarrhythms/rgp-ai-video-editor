import React from 'react';
import { C, EASE, FONT } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, Eyebrow, Phone, Pill, Window, mono, ramp } from '../Type7/primitives';
import { Reel, Ring, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import { Cover, EY, GREEN, L, Mark, Pop, R, Rows } from './parts';

/*
 * 050 Thirty Tool Videos vs One Checklist. Type 7 dark on the AI-clone seated
 * studio (kept, no matte). Beat sheet: Main Files- RR/Thirty Tool Videos vs One
 * Checklist/tools/scenes.py. Proof is RR's own covers; everything else is drawn.
 * The clone voices "19" twice; no graphic states a count, so a re-voice is free.
 */
export const THIRTY_FRAMES = reelFrames(TOTAL_SECONDS);

const TOOLS = ['R002', 'R003', 'R004', 'R005', 'R006', 'R007', 'R008', 'R009', 'R010', 'R011', 'R012', 'R013', 'R014', 'R015', 'R016',
  'R017', 'R018', 'R019', 'R020', 'R021', 'R022', 'R023', 'R024', 'R025', 'N026', 'N027', 'N028', 'N036', 'N039', 'N040'];
const ONE_SCREEN_ROWS = 19;

const W = (id: string) => wordAt(WORDS, BEATS.find((b) => b.id === id)?.start ?? 0);

/* ═══════════════ HOOK (wide): 30 tool covers, hard stop on the checklist */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const stop = w('checklist');
  const cw = 196, step = cw + 18, box = R - L;
  const all = [...TOOLS, 'N033'];
  const end = TOOLS.length * step - (box / 2 - cw / 2);
  const off = end * ramp(f, 0, stop, EASE.out);
  const landed = ramp(f, stop, 0.3, EASE.back);
  const passed = Math.min(30, Math.round(off / step + 4));
  const under = ramp(f, stop, 0.35);
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 262, width: box }}>
        <div style={big(70)}>30 tool videos vs</div>
        <div style={{ ...big(70), marginTop: 8, display: 'inline-block', position: 'relative' }}>
          1 checklist
          <div style={{ position: 'absolute', left: 0, bottom: -10, height: 7, width: `${under * 100}%`, background: C.red, borderRadius: 4 }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: L, top: 440, width: box, height: 372, overflow: 'hidden' }}>
        {all.map((id, i) => {
          const x = i * step - off;
          if (x < -cw - 20 || x > box + 20) return null;
          const last = i === TOOLS.length;
          return <Cover key={id} id={id} x={x} y={8} w={cw} grey={last ? 0 : landed * 0.85}
            style={last ? { transform: `scale(${1 + 0.04 * landed})`, border: `${landed > 0.5 ? 4 : 1.5}px solid ${landed > 0.5 ? C.red : C.hair}` } : undefined} />;
        })}
      </div>
      <div style={{ position: 'absolute', left: L, top: 772, opacity: 1 - landed }}>
        <Pill size={24} color={C.ink}>TOOL VIDEO {String(passed).padStart(2, '0')} / 30</Pill>
      </div>
      <Slam f={f} at={w('beat') - 0.05} x={590} y={700} size={50} rot={-6}>85K VIEWS</Slam>
    </S>
  );
};

/* ═══════════════ NUMBERS (off): the checklist, then the three numbers */
const Numbers: React.FC<SceneProps> = ({ f }) => {
  const w = W('numbers');
  const row = (to: number, at: number, label: string, y: number, suffix = '') => {
    const t = ramp(f, at - 0.25, 0.7);
    return (
      <div style={{ position: 'absolute', left: L, top: y, display: 'flex', alignItems: 'baseline', gap: 26, ...rise(ramp(f, at - 0.3, 0.3), 16) }}>
        <Counter t={t} to={to} size={122} suffix={suffix} />
        <span style={{ ...mono(30, C.muted, '0.14em'), fontWeight: 700 }}>{label}</span>
      </div>
    );
  };
  return (
    <S>
      <Eyebrow f={f} y={EY} text="CHECKLIST #2 · POSTED 14 OCT" />
      <Window f={f} x={L} y={300} w={807} h={470} label="RR · Prerequisite Checklist #2" at={0}>
        <Rows f={f} x={36} y={30} w={720} n={8} gap={48} showAt={0.15} greenAt={w('vibe-coded') - 0.6} span={2.2} />
      </Window>
      {row(85000, w('85000'), 'VIEWS', 830)}
      {row(4600, w('4600'), 'SAVES', 1000)}
      {row(300, w('300'), 'NEW FOLLOWERS', 1170, '+')}
      <div style={{ position: 'absolute', left: L, top: 1335, ...mono(21, C.amber, '0.1em'), opacity: ramp(f, w('300'), 0.3) }}>
        INSTAGRAM INSIGHTS · CHECKLIST #2</div>
    </S>
  );
};

/* ═══════════════ WHAT (wide): so what changed? three things */
const What: React.FC<SceneProps> = ({ f }) => {
  const w = W('what');
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 300, ...big(104), ...rise(ramp(f, -0.2, 0.35), 20) }}>So what<br />changed?</div>
      {[1, 2, 3].map((n, i) => {
        const t = ramp(f, w('Three') + i * 0.12, 0.3, EASE.back);
        return (
          <div key={n} style={{ position: 'absolute', left: L + i * 150, top: 560, width: 120, height: 120, borderRadius: 60, border: `3px solid ${i === 0 ? C.red : C.hair}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, t), transform: `scale(${0.6 + 0.4 * t})` }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 60, color: C.ink }}>{n}</span>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: L + 470, top: 600, ...mono(30, C.muted, '0.16em'), opacity: ramp(f, w('things'), 0.3) }}>THREE THINGS</div>
    </S>
  );
};

/* ═══════════════ FIRST (wide): exists vs fix tonight, and the save */
const First: React.FC<SceneProps> = ({ f }) => {
  const w = W('first');
  const tool = ramp(f, w('tool') - 0.15, 0.35);
  const saved = ramp(f, w('save'), 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="1 · WHAT IT TELLS YOU" />
      <Cover id="R020" x={L} y={310} w={250} t={tool} style={{ transform: `translateY(${(1 - tool) * 20}px)` }} />
      <Pop f={f} at={w('exists')} x={L} y={762}><Chip size={24} bg={C.ink} style={{ fontWeight: 800 }}>SOMETHING EXISTS</Chip></Pop>
      <div style={{ position: 'absolute', left: 352, top: 500, ...mono(30, C.dim, '0.1em'), opacity: ramp(f, w('checklist') - 0.2, 0.3) }}>VS</div>
      <Window f={f} x={420} y={310} w={580} h={444} label="RR · Prerequisite Checklist" at={w('checklist') - 0.2}>
        <Rows f={f} x={30} y={28} w={500} n={7} gap={52} showAt={w('checklist')} greenAt={w('fix')} span={1.4} />
      </Window>
      <Pop f={f} at={w('fix')} x={420} y={762}><Chip size={24} style={{ fontWeight: 800 }}>WHAT TO FIX TONIGHT</Chip></Pop>
      {saved > 0 ? (
        <div style={{ position: 'absolute', left: 900, top: 372, opacity: Math.min(1, saved), transform: `scale(${0.5 + 0.5 * saved})` }}>
          <svg width="74" height="90" viewBox="0 0 24 30"><path d="M3 2h18v26l-9-6-9 6z" fill={C.red} /></svg>
        </div>
      ) : null}
      <Slam f={f} at={w('save') + 0.1} x={640} y={640} size={44} rot={-5} bg={C.ink}>SAVED</Slam>
    </S>
  );
};

/* ═══════════════ NEXT (off): one screen, red to green, pause */
const Next: React.FC<SceneProps> = ({ f }) => {
  const w = W('next');
  const ph = ramp(f, 0, 0.4);
  const paused = ramp(f, w('pause'), 0.25, EASE.back);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="2 · IT FITS ON ONE SCREEN" />
      <Phone x={200} y={300} w={520} h={1060} t={ph}>
        <div style={{ position: 'absolute', left: 40, top: 66, ...mono(22, C.muted, '0.16em'), opacity: ramp(f, w('one'), 0.3) }}>PREREQUISITE CHECKLIST</div>
        <Rows f={f} x={40} y={112} w={440} n={ONE_SCREEN_ROWS} gap={46} size={28} showAt={w('one')} stagger={0.06} greenAt={w('red')} span={1.3} />
        {paused > 0 ? (
          <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.45 * Math.min(1, paused)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 170, height: 170, borderRadius: 85, background: 'rgba(255,255,255,0.92)', display: 'flex', gap: 24, alignItems: 'center', justifyContent: 'center',
              transform: `scale(${0.6 + 0.4 * paused})`, opacity: Math.min(1, paused) }}>
              <div style={{ width: 22, height: 70, borderRadius: 4, background: '#0A0A0A' }} /><div style={{ width: 22, height: 70, borderRadius: 4, background: '#0A0A0A' }} />
            </div>
          </div>
        ) : null}
      </Phone>
      <Pop f={f} at={w('check')} x={200} y={1300}><Chip size={26} bg={C.ink} style={{ fontWeight: 800 }}>CHECK YOUR OWN APP</Chip></Pop>
    </S>
  );
};

/* ═══════════════ FINALLY (wide): the review goes stale, the hole stays open */
const Finally: React.FC<SceneProps> = ({ f }) => {
  const w = W('finally');
  const stale = ramp(f, w('stale'), 0.4);
  const slide = ramp(f, w('next'), 0.5, EASE.out);
  const hole = ramp(f, w('hole'), 0.3);
  const closed = ramp(f, w('close'), 0.2);
  const days = ramp(f, w('stays'), Math.max(0.3, w('close') - w('stays')));
  return (
    <S>
      <Eyebrow f={f} y={EY} text="3 · SHELF LIFE" />
      <Cover id="R011" x={L} y={310} w={240} t={ramp(f, -0.1, 0.3)} grey={stale} />
      <Slam f={f} at={w('stale')} x={110} y={480} size={44} rot={-8} bg={C.amber}>STALE</Slam>
      {slide > 0 ? <Cover id="R021" x={L + (1 - slide) * 700} y={310} w={240} t={Math.min(1, slide * 2)} style={{ transform: 'rotate(2deg)' }} /> : null}
      <Pop f={f} at={w('next') + 0.3} x={L} y={760}><Pill size={22} color={C.ink}>THE NEXT TOOL</Pill></Pop>
      <div style={{ position: 'absolute', left: 390, top: 360, width: 610, height: 120, boxSizing: 'border-box', borderRadius: 16, padding: '0 26px',
        border: `2px solid ${closed > 0.5 ? GREEN : C.red}`, background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', gap: 20, ...rise(hole, 14) }}>
        <Mark ok={closed} size={44} />
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 38, color: C.ink, flex: 1 }}>A hole in your app</span>
        <Chip size={24} bg={closed > 0.5 ? GREEN : C.red} style={{ fontWeight: 800 }}>{closed > 0.5 ? 'CLOSED' : 'OPEN'}</Chip>
      </div>
      <div style={{ position: 'absolute', left: 390, top: 520, display: 'flex', alignItems: 'baseline', gap: 20, opacity: ramp(f, w('stays'), 0.3) }}>
        <span style={{ ...mono(30, C.muted, '0.16em') }}>DAY</span>
        <Counter t={Math.max(0.033, days)} to={30} size={110} color={closed > 0.5 ? C.muted : C.ink} />
        <span style={{ ...mono(26, closed > 0.5 ? GREEN : C.red, '0.14em'), fontWeight: 700 }}>{closed > 0.5 ? 'FIXED' : 'STILL OPEN'}</span>
      </div>
    </S>
  );
};

/* ═══════════════ COOK (off): the blender is fun once, the recipe card stays */
const Cook: React.FC<SceneProps> = ({ f }) => {
  const w = W('cook');
  const box = ramp(f, w('blender') - 0.6, 0.35);
  const open = ramp(f, w('unbox'), 0.45, EASE.out);
  const rise2 = ramp(f, w('unbox') + 0.2, 0.5, EASE.back);
  const dim = ramp(f, w('recipe'), 0.4);
  const fridge = ramp(f, 0.1, 0.4);
  const card = ramp(f, w('recipe'), 0.45, EASE.back);
  const bx = L + 38, by = 820, bw = 320, bh = 300;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="THINK OF A COOKING CHANNEL" />
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: (1 - 0.6 * dim) * box }}>
        <svg width={1080} height={1400} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <g transform={`translate(${bx + bw / 2}, ${by - 30 - 170 * rise2})`} opacity={Math.min(1, rise2)}>
            <path d="M-70 0 L-90 -190 L90 -190 L70 0 Z" fill="none" stroke={C.ink} strokeWidth="4" strokeLinejoin="round" />
            <rect x="-100" y="-215" width="200" height="28" rx="8" fill="none" stroke={C.ink} strokeWidth="4" />
            <path d="M-30 -60 L30 -110 M-30 -110 L30 -60" stroke={C.muted} strokeWidth="4" strokeLinecap="round" />
            <rect x="-85" y="0" width="170" height="90" rx="14" fill="none" stroke={C.ink} strokeWidth="4" />
            <circle cx="0" cy="45" r="16" fill="none" stroke={C.red} strokeWidth="4" />
          </g>
          <rect x={bx} y={by} width={bw} height={bh} rx="10" fill="#141418" stroke={C.hair} strokeWidth="3" />
          <path d={`M${bx} ${by} l${-36 * open} ${-80 * open}`} stroke={C.hair} strokeWidth="3" />
          <path d={`M${bx + bw} ${by} l${36 * open} ${-80 * open}`} stroke={C.hair} strokeWidth="3" />
          <rect x={bx} y={by - 8} width={bw / 2} height="10" fill={C.hair} opacity={1 - open} />
          <rect x={bx + bw / 2} y={by - 8} width={bw / 2} height="10" fill={C.hair} opacity={1 - open} />
        </svg>
        <div style={{ position: 'absolute', left: bx + 24, top: by + 120, ...mono(30, C.ink, '0.14em'), fontWeight: 800 }}>NEW BLENDER</div>
      </div>
      <Pop f={f} at={w('once')} x={bx} y={by + bh + 30} out={w('recipe') + 0.4}><Chip size={28} bg={C.amber} style={{ fontWeight: 800 }}>FUN ONCE</Chip></Pop>
      <Pop f={f} at={w('fridge') + 0.25} x={bx} y={by + bh + 30}><Pill size={24} color={C.muted}>= A TOOL VIDEO</Pill></Pop>
      <div style={{ position: 'absolute', left: 500, top: 330, width: 380, height: 960, borderRadius: 34, boxSizing: 'border-box',
        border: `3px solid ${C.hair}`, background: 'linear-gradient(180deg, #1A1A1F, #111114)', opacity: fridge }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, height: 3, background: C.hair }} />
        <div style={{ position: 'absolute', left: 30, top: 120, width: 12, height: 120, borderRadius: 6, background: C.hair }} />
        <div style={{ position: 'absolute', left: 30, top: 360, width: 12, height: 220, borderRadius: 6, background: C.hair }} />
      </div>
      {card > 0 ? (
        <div style={{ position: 'absolute', left: 600, top: 440 + (1 - Math.min(1, card)) * -120, width: 240, height: 300, borderRadius: 8, background: '#F5F0E8',
          transform: `rotate(-4deg) scale(${0.9 + 0.1 * card})`, opacity: Math.min(1, card), boxShadow: '0 16px 40px rgba(0,0,0,0.6)', padding: '40px 22px', boxSizing: 'border-box' }}>
          <div style={{ position: 'absolute', left: 104, top: -14, width: 34, height: 34, borderRadius: 17, background: C.red, boxShadow: '0 4px 10px rgba(0,0,0,0.5)' }} />
          <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, color: '#0D0D0D', letterSpacing: '0.06em' }}>RECIPE</div>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: i ? 12 : 18 }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, border: '2px solid #0D0D0D' }} />
              <div style={{ height: 8, borderRadius: 4, background: 'rgba(13,13,13,0.35)', width: `${55 + ((i * 29) % 35)}%` }} />
            </div>
          ))}
        </div>
      ) : null}
      <Pop f={f} at={w('fridge')} x={500} y={1310}><Chip size={26} bg={C.ink} style={{ fontWeight: 800 }}>STAYS ON THE FRIDGE</Chip></Pop>
      <Pop f={f} at={w('fridge') + 0.25} x={600} y={760}><Pill size={24} color={C.ink}>= A CHECKLIST</Pill></Pop>
    </S>
  );
};

/* ═══════════════ STINGS (square): him, one chip */
const Stings: React.FC<SceneProps> = ({ f }) => {
  const w = W('stings');
  return (
    <S>
      <Eyebrow f={f} y={EY} text="HONESTLY" />
      <Pop f={f} at={w('liked')} x={L} y={310} out={w('told') - 0.1}><Chip size={28} bg={C.ink} style={{ fontWeight: 800 }}>I LIKED MAKING THEM</Chip></Pop>
      <Pop f={f} at={w('told')} x={L} y={310}><Chip size={28} style={{ fontWeight: 800 }}>YOU TOLD ME WHAT YOU CAME FOR</Chip></Pop>
    </S>
  );
};

/* ═══════════════ CLOSE (wide): the checklists so far, then the blank row */
const SHIPPED = ['Client handover', 'Before you vibe code', 'AI side effects', 'SaaS app security', 'API key leaks'];
const Close: React.FC<SceneProps> = ({ f }) => {
  const w = W('close');
  const q = ramp(f, w('next'), 0.3, EASE.back);
  const pulse = 0.85 + 0.15 * Math.sin((f / 30) * 6);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="THE PAGE IS CHANGING" />
      <Window f={f} x={L} y={300} w={R - L} h={490} label="RR · checklists so far" at={-0.1}>
        <Rows f={f} x={34} y={24} w={840} n={SHIPPED.length} gap={56} size={32} labels={SHIPPED} showAt={0.05} stagger={0.08} greenAt={0.3} span={1.2} />
        <div style={{ position: 'absolute', left: 30, top: 24 + SHIPPED.length * 56 - 4, width: 600, height: 50, borderRadius: 10, border: `2px dashed ${q > 0.5 ? C.red : C.faint}`,
          display: 'flex', alignItems: 'center', padding: '0 18px', boxSizing: 'border-box', opacity: ramp(f, w('next') - 0.4, 0.3) }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, color: C.red, transform: `scale(${q * pulse})`, display: 'inline-block' }}>?</span>
          <span style={{ ...mono(24, C.muted, '0.14em'), marginLeft: 18, opacity: q }}>NEXT CHECKLIST</span>
        </div>
      </Window>
      <Ring f={f} at={w('next')} x={L + 20} y={300 + 48 + 24 + SHIPPED.length * 56 - 14} w={620} h={70} />
      <Slam f={f} at={w('Follow')} x={600} y={690} size={46} rot={-5}>FOLLOW RR</Slam>
    </S>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = { hook: Hook, numbers: Numbers, what: What, first: First, next: Next, finally: Finally, cook: Cook, stings: Stings, close: Close };

export const Thirty: React.FC = () => (
  <Reel pub="thirty" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
