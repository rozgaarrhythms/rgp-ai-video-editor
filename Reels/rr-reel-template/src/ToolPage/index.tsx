import React from 'react';
import { C, EASE, FONT } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, Eyebrow, Pill, Strike, mono, ramp } from '../Type7/primitives';
import { Reel, Ring, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import { Cover, EY, L, Pop, R } from '../Thirty/parts';

/*
 * 051 This Isn't a Tool Page Anymore. Type 7 dark on the AI-clone seated studio
 * (kept, no matte). Beat sheet: Main Files- RR/This Isn't a Tool Page
 * Anymore/tools/scenes.py. Headline is Manvendra's wording, held over him in the hook.
 */
export const TOOLPAGE_FRAMES = reelFrames(TOTAL_SECONDS);

const W = (id: string) => wordAt(WORDS, BEATS.find((b) => b.id === id)?.start ?? 0);
const HUES = ['#2BD9C4', '#FFB020', '#8B7CFF', '#3DDC84', '#FF6FB5', '#5AB0FF', '#FFFFFF'];

/** The AI logo every tool ships with: a four-point sparkle. */
const Sparkle: React.FC<{ size: number; color: string; rot?: number }> = ({ size, color, rot = 0 }) => (
  <svg width={size} height={size} viewBox="-12 -12 24 24" style={{ transform: `rotate(${rot}deg)` }}>
    <path d="M0 -11 C1.2 -3 3 -1.2 11 0 C3 1.2 1.2 3 0 11 C-1.2 3 -3 1.2 -11 0 C-3 -1.2 -1.2 -3 0 -11 Z" fill={color} />
  </svg>
);

/* ═══════════════ HOOK (wide): the headline over him, nothing else */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const under = ramp(f, w('unfollow'), 0.35);
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 290, width: R - L }}>
        <div style={{ ...big(66), lineHeight: 1.04 }}>If you want a new AI tool every day</div>
        <div style={{ ...big(134), marginTop: 26, display: 'inline-block', position: 'relative' }}>
          unfollow me
          <div style={{ position: 'absolute', left: 0, bottom: -12, height: 9, width: `${under * 100}%`, background: C.red, borderRadius: 5 }} />
        </div>
      </div>
    </S>
  );
};

/* ═══════════════ LOGOS (off): a wall of the same tool */
const Logos: React.FC<SceneProps> = ({ f }) => {
  const w = W('logos');
  const same = ramp(f, w('last'), 0.3);
  const relogo = ramp(f, w('logo'), 0.3);
  const n = 16, size = 182, step = 202;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="A NEW AI TOOL, EVERY DAY" />
      {Array.from({ length: n }, (_, i) => {
        const c = i % 4, r = Math.floor(i / 4);
        const t = ramp(f, 0.1 + i * 0.11, 0.25, EASE.back);
        const marked = (i === 0 || i === 1) && same > 0;
        const hue = relogo > 0.5 ? HUES[(i * 3) % HUES.length] : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: L + c * step, top: 320 + r * step, width: size, height: size, borderRadius: 38, boxSizing: 'border-box',
            border: `${marked ? 3 : 1.5}px solid ${marked ? C.red : C.hair}`, background: C.panel, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            opacity: Math.min(1, t) * (relogo > 0.5 || same === 0 || i < 2 ? 1 : 1 - 0.55 * same), transform: `scale(${0.7 + 0.3 * t})` }}>
            <Sparkle size={86} color={hue} rot={relogo > 0.5 ? (i * 37) % 90 : 0} />
            <div style={{ ...mono(20, C.dim, '0.14em'), marginTop: 12 }}>DAY {i + 1}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: L + size + 2, top: 320 + size / 2 - 30, width: 16, opacity: same * (1 - relogo), ...mono(46, C.red, '0'), fontWeight: 800 }}>=</div>
      <Pop f={f} at={w('last')} x={L} y={1150} out={w('logo') - 0.1}><Chip size={28} bg={C.ink} style={{ fontWeight: 800 }}>SAME AS LAST WEEK'S</Chip></Pop>
      <Pop f={f} at={w('logo')} x={L} y={1150}><Chip size={28} style={{ fontWeight: 800 }}>SAME TOOL, NEW LOGO</Chip></Pop>
    </S>
  );
};

/* ═══════════════ CASES (wide): every new phone case */
const Cases: React.FC<SceneProps> = ({ f }) => {
  const w = W('cases');
  const phone = ramp(f, w('phone') - 0.1, 0.3);
  const dead = ramp(f, w('useless'), 0.35);
  const tints = ['#2BD9C4', '#FFB020', '#8B7CFF', '#FF6FB5', '#3DDC84', '#5AB0FF'];
  return (
    <S>
      <Eyebrow f={f} y={EY} text="LIKE REVIEWING PHONE CASES" />
      {tints.map((tint, i) => {
        const t = ramp(f, i * 0.08, 0.25, EASE.back);
        const x = L + i * 152;
        return (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: x, top: 380, width: 124, height: 124, borderRadius: 28, border: `1.5px solid ${C.hair}`, background: C.panel,
              display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(1, t) * (1 - phone) }}>
              <Sparkle size={60} color={C.ink} />
            </div>
            <div style={{ position: 'absolute', left: x, top: 320 + (1 - phone) * 30, width: 124, height: 250, borderRadius: 26, boxSizing: 'border-box',
              background: dead > 0 ? `color-mix(in srgb, ${tint} ${Math.round(80 - 65 * dead)}%, #2A2A2E)` : tint, opacity: phone,
              transform: `rotate(${(i % 2 ? 3 : -3) * (1 - dead)}deg)` }}>
              <div style={{ position: 'absolute', left: 12, top: 12, width: 52, height: 62, borderRadius: 14, background: 'rgba(0,0,0,0.35)' }} />
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: L, top: 560, ...mono(26, C.muted, '0.14em'), opacity: ramp(f, w('Reviewing'), 0.3) * (1 - phone) }}>REVIEW · REVIEW · REVIEW · REVIEW</div>
      <Pop f={f} at={w('Fun')} x={L} y={640} out={w('useless') - 0.1}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>FUN TO WATCH</Chip></Pop>
      <Pop f={f} at={w('useless')} x={L} y={640}><Chip size={30} style={{ fontWeight: 800 }}>USELESS A MONTH LATER</Chip></Pop>
    </S>
  );
};

/* ═══════════════ BEST (wide): the checklist reel, 4,600 saves */
const Best: React.FC<SceneProps> = ({ f }) => {
  const w = W('best');
  const n = w('4600');
  const struck = ramp(f, w('no'), 0.3);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MY BEST REEL SO FAR" />
      <Cover id="N033" x={L} y={300} w={270} t={ramp(f, -0.1, 0.35)} />
      <Ring f={f} at={w('checklist')} x={L - 8} y={292} w={286} h={496} r={14} />
      <Pop f={f} at={n} x={L + 22} y={720}><Chip size={26} style={{ fontWeight: 800 }}>4.6K SAVES</Chip></Pop>
      <div style={{ position: 'absolute', left: 400, top: 330, opacity: ramp(f, w('tool') - 0.2, 0.3) }}>
        <Pill size={30} color={struck > 0.5 ? C.dim : C.ink}>TOOL REVIEW</Pill>
      </div>
      <Strike x={392} y={354} w={260} t={struck} sw={6} />
      <Pop f={f} at={w('checklist')} x={400} y={420}><Chip size={32} bg={C.ink} style={{ fontWeight: 800 }}>A CHECKLIST</Chip></Pop>
      <div style={{ position: 'absolute', left: 400, top: 530, ...rise(ramp(f, n - 0.3, 0.3), 14) }}>
        <Counter t={ramp(f, n - 0.2, 0.7)} to={4600} size={130} />
        <div style={{ ...mono(28, C.muted, '0.16em'), marginTop: 6, fontWeight: 700, opacity: ramp(f, w('saved'), 0.3) }}>PEOPLE SAVED IT</div>
      </div>
    </S>
  );
};

/* ═══════════════ PAGE (off): what RR posts now */
const SERIES = ['Reddit is what AI quotes', 'Build a free tool instead of an ad', 'One template, thousands of pages'];
const Page: React.FC<SceneProps> = ({ f }) => {
  const w = W('page');
  const a = ramp(f, w('apps') - 0.2, 0.4);
  const b = ramp(f, w('check') - 0.2, 0.4);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="THE PAGE NOW" />
      <div style={{ position: 'absolute', left: L, top: 320, width: 380, height: 676, borderRadius: 12, boxSizing: 'border-box', border: `1.5px solid ${C.hair}`,
        background: 'linear-gradient(180deg, #16161B, #0E0E11)', padding: '40px 32px', ...rise(a, 24) }}>
        <div style={{ ...mono(22, C.amber, '0.18em'), fontWeight: 700 }}>SERIES</div>
        <div style={{ ...big(64), marginTop: 18 }}>How apps get users</div>
        <div style={{ marginTop: 40, display: 'grid', gap: 22 }}>
          {SERIES.map((s, i) => (
            <div key={s} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', opacity: ramp(f, w('apps') + 0.2 + i * 0.25, 0.3) }}>
              <div style={{ width: 12, height: 12, borderRadius: 6, background: C.red, marginTop: 12, flex: 'none' }} />
              <span style={{ fontFamily: FONT.sans, fontWeight: 600, fontSize: 28, color: C.muted, lineHeight: 1.3 }}>{s}</span>
            </div>
          ))}
        </div>
      </div>
      <Cover id="N032" x={500} y={320} w={380} t={b} style={{ transform: `translateY(${(1 - b) * 24}px)` }} />
      <Pop f={f} at={w('users')} x={L} y={1030}><Chip size={26} bg={C.ink} style={{ fontWeight: 800 }}>GET USERS</Chip></Pop>
      <Pop f={f} at={w('ship')} x={500} y={1030}><Chip size={26} style={{ fontWeight: 800 }}>CHECK BEFORE YOU SHIP</Chip></Pop>
    </S>
  );
};

/* ═══════════════ CLOSE (square): the soft goodbye */
const Close: React.FC<SceneProps> = ({ f }) => {
  const w = W('close');
  return (
    <S>
      <Pop f={f} at={w('miss')} x={L} y={300} out={w('explain') - 0.15}><Pill size={30} color={C.ink}>I'LL MISS YOU A LITTLE</Pill></Pop>
      <Pop f={f} at={w('explain')} x={L} y={300} out={w('Follow') - 0.1}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>WHAT SHOULD I EXPLAIN FIRST?</Chip></Pop>
      <Slam f={f} at={w('Follow')} x={L + 10} y={296} size={46} rot={-4}>FOLLOW RR</Slam>
    </S>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = { hook: Hook, logos: Logos, cases: Cases, best: Best, page: Page, close: Close };

export const ToolPage: React.FC = () => (
  <Reel pub="toolpage" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
