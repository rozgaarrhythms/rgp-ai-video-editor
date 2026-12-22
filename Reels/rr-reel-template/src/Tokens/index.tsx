import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, Node, Packets, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { poly } from '../Type7/geometry';
import { Reel, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import { EY, GREEN, L, Mark, Pop, R } from '../Thirty/parts';

/*
 * 063 Token Minimising. Type 7 dark on the AI clone, seated side angle in the dark studio.
 * Beat sheet: Main Files- RR/Token Minimising (063)/tools/scenes.py. One proof (the Amazon memo via
 * Gizmodo and The Next Web), everything else a mechanism. Band graphics end above y 800; off-beat
 * graphics below y 860 stay left of x 887.
 */
export const TOKENS_FRAMES = reelFrames(TOTAL_SECONDS);

const W = (id: string) => wordAt(WORDS, BEATS.find((b) => b.id === id)?.start ?? 0);
const at = (f: number) => f / FPS;

const Eye: React.FC<{ f: number; text: string; y?: number; color?: string }> = ({ f, text, y = EY, color = C.red }) => {
  const t = ramp(f, 0, 0.35);
  return (
    <div style={{ position: 'absolute', left: L, top: y, opacity: t, transform: `translateX(${(1 - t) * -14}px)`, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 26 * t, height: 2, background: color }} />
      <span style={mono(24, C.dim, '0.24em')}>{text}</span>
    </div>
  );
};

/** A token: a small rounded chunk of text, lit red while it is being paid for. */
const Tok: React.FC<{ text: string; t: number; hot?: number; teal?: boolean }> = ({ text, t, hot = 0, teal }) => (
  <span style={{
    display: 'inline-block', padding: '8px 14px', borderRadius: 8, marginRight: 8, marginBottom: 10,
    border: `2px solid ${hot > 0.5 ? C.red : teal ? C.teal : C.hair}`, background: hot > 0.5 ? 'rgba(240,49,61,0.16)' : 'rgba(255,255,255,0.04)',
    fontFamily: FONT.sans, fontWeight: 700, fontSize: 36, color: C.ink, opacity: t, transform: `translateY(${(1 - t) * 12}px)`,
  }}>{text}</span>
);

/** A coin with a dollar sign. */
const Coin: React.FC<{ t: number; size?: number; color?: string }> = ({ t, size = 46, color = C.amber }) => (
  <div style={{
    width: size, height: size, borderRadius: size, border: `3px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: FONT.sans, fontWeight: 800, fontSize: size * 0.52, color, opacity: t, transform: `scale(${0.6 + 0.4 * t})`, flex: 'none',
  }}>$</div>
);

/** A key, drawn: bow, shaft, three teeth. */
const Key: React.FC<{ x: number; y: number; t: number; s?: number; color?: string }> = ({ x, y, t, s = 1, color = C.teal }) => (
  <svg width={260 * s} height={110 * s} viewBox="0 0 260 110" style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
    <circle cx="48" cy="55" r="36" fill="none" stroke={color} strokeWidth="8" strokeDasharray="230" strokeDashoffset={230 * (1 - t)} />
    <circle cx="48" cy="55" r="11" fill={color} opacity={t} />
    <path d="M84 55 H246" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray="170" strokeDashoffset={170 * (1 - Math.max(0, Math.min(1, (t - 0.35) / 0.4)))} />
    {[150, 182, 214].map((x2, i) => (
      <path key={x2} d={`M${x2} 55 V${78 + (i % 2) * 12}`} stroke={color} strokeWidth="9" strokeLinecap="round" opacity={t > 0.7 + i * 0.08 ? 1 : 0} />
    ))}
  </svg>
);

/* ═══════════════ HOOK (wide): the meter that everyone maxed, struck */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const t = ramp(f, -0.3, 0.3);
  const dead = w('dead'), mini = w('minimising');
  const climb = Math.min(1, at(f) / Math.max(0.5, dead)) ** 1.6;
  const after = ramp(f, mini, 0.6, EASE.inOut);
  const value = Math.round(1284903 * climb * (1 - after) + 41 * after);
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 296, width: R - L, textAlign: 'center', ...rise(t, 14) }}>
        <div style={{ ...big(64), lineHeight: 1.04, display: 'inline-block', position: 'relative' }}>
          Token maxxing is dead
          <div style={{ position: 'absolute', left: -6, right: -6, top: '54%', height: 8, background: C.red, borderRadius: 4, transform: `scaleX(${ramp(f, dead, 0.3)})`, transformOrigin: 'left' }} />
        </div>
        <div style={{ ...big(64), lineHeight: 1.04, marginTop: 8, color: C.teal, opacity: ramp(f, mini - 0.2, 0.35) }}>do this instead</div>
      </div>
      <div style={{ position: 'absolute', left: 200, top: 520, width: 680, height: 230, borderRadius: 14, border: `1.5px solid ${C.hair}`, background: 'rgba(8,8,10,0.82)', opacity: ramp(f, 0, 0.3) }}>
        <div style={{ ...mono(24, C.dim, '0.2em'), position: 'absolute', left: 30, top: 24 }}>TOKENS USED TODAY</div>
        <div style={{ position: 'absolute', left: 30, top: 70 }}>
          <Counter t={1} to={value} size={110} color={after > 0.5 ? C.teal : C.ink} />
        </div>
      </div>
      <Slam f={f} at={dead} x={560} y={480} size={34} rot={6}>MAXXING</Slam>
      <Slam f={f} at={mini} x={240} y={716} size={34} rot={-4} bg={C.teal}>MINIMISING</Slam>
    </S>
  );
};

/* ═══════════════ AMAZON (off): the memo, through Gizmodo's headline and TNW's quote */
const Amazon: React.FC<SceneProps> = ({ f }) => {
  const w = W('amazon');
  const k = (R - L) / 1200;
  const q = ramp(f, w('frugality') - 0.15, 0.4);
  return (
    <S>
      <Eye f={f} text="AMAZON'S OWN MEMO · 27 OCT 2026" />
      <Window f={f} x={L} y={300} w={R - L} h={Math.round(520 * k) + 48} label="GIZMODO.COM · AMAZON TO EMPLOYEES">
        <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF' }} />
        <Img src={staticFile('tokens/gizmodo-head.png')} style={{ position: 'absolute', left: -100 * k, top: -380 * k, width: 1600 * k }} />
      </Window>
      <Pop f={f} at={w('burning')} x={L} y={812}><Chip size={30} style={{ fontWeight: 800 }}>BURNING TOKENS TO LOOK BUSY</Chip></Pop>
      <div style={{ position: 'absolute', left: L, top: 900, width: 800, ...rise(q, 16) }}>
        <div style={{ display: 'flex', gap: 22 }}>
          <div style={{ width: 6, background: C.red, borderRadius: 3, transform: `scaleY(${q})`, transformOrigin: 'top' }} />
          <div>
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 64, lineHeight: 1.05, color: C.ink, letterSpacing: '-0.02em' }}>
              “Tokenmaxxing is at odds with <span style={{ color: C.red }}>frugality</span>”
            </div>
            <div style={{ ...mono(22, C.dim, '0.14em'), marginTop: 18 }}>AMAZON'S ENGINEERING MEMO · VIA THE NEXT WEB</div>
          </div>
        </div>
      </div>
    </S>
  );
};

/* ═══════════════ TOKENS (off): chunks in, chunks out, each one paid for */
const Tokens: React.FC<SceneProps> = ({ f }) => {
  const w = W('tokens');
  const chunks = w('chunks'), reads = w('reads'), writes = w('writes'), pay = w('pay'), every = w('every');
  const inp = ['Sum', 'mar', 'ize', ' this', ' email'];
  const out = ['Sure', '!', ' Here', "'s", ' the', ' gist', '...'];
  const all = inp.length + out.length;
  const lit = Math.floor(Math.max(0, at(f) - every) / 0.08);
  const billed = Math.min(all, Math.max(0, lit));
  return (
    <S>
      <Eye f={f} text="WHAT A TOKEN IS" />
      <div style={{ position: 'absolute', left: L, top: 310, ...mono(24, C.muted, '0.18em'), opacity: ramp(f, chunks - 0.2, 0.3) }}>YOU SEND</div>
      <div style={{ position: 'absolute', left: L, top: 356, width: 880 }}>
        {inp.map((s, i) => <Tok key={i} text={s.trim()} t={ramp(f, chunks + i * 0.07, 0.25)} hot={i < billed ? 1 : 0} />)}
      </div>
      <Node x={L} y={500} w={800} h={110} label="THE MODEL" sub="READS EVERY CHUNK · WRITES EVERY CHUNK" strong accent={C.ink} t={ramp(f, reads - 0.2, 0.35)} size={32} />
      <Wire path={poly([{ x: 480, y: 440 }, { x: 480, y: 500 }])} t={ramp(f, reads, 0.3)} color={C.ink} sw={2} arrow />
      <Wire path={poly([{ x: 480, y: 610 }, { x: 480, y: 670 }])} t={ramp(f, writes, 0.3)} color={C.ink} sw={2} arrow />
      <div style={{ position: 'absolute', left: L, top: 680, ...mono(24, C.muted, '0.18em'), opacity: ramp(f, writes, 0.3) }}>IT SENDS BACK</div>
      <div style={{ position: 'absolute', left: L, top: 726, width: 880 }}>
        {out.map((s, i) => <Tok key={i} text={s.trim()} t={ramp(f, writes + 0.1 + i * 0.06, 0.25)} hot={i + inp.length < billed ? 1 : 0} />)}
      </div>
      <div style={{ position: 'absolute', left: L, top: 900, display: 'flex', alignItems: 'center', gap: 22, ...rise(ramp(f, pay - 0.1, 0.3), 14) }}>
        <Coin t={ramp(f, pay, 0.3)} size={70} />
        <div>
          <div style={{ ...mono(24, C.muted, '0.18em') }}>YOU PAY PER TOKEN</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 6 }}>
            <Counter t={1} to={billed} size={96} color={billed ? C.red : C.ink} group={false} />
            <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 40, color: C.muted }}>tokens billed</span>
          </div>
        </div>
      </div>
    </S>
  );
};

/* ═══════════════ DAILY (off): the same AI call every day, then one script */
const Daily: React.FC<SceneProps> = ({ f }) => {
  const w = W('daily');
  const same = w('same'), ask = w('Ask'), once = w('once'), program = w('program');
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const wire = poly([{ x: 440, y: 900 }, { x: 560, y: 900 }]);
  return (
    <S>
      <Eye f={f} text="THE SAME JOB, EVERY DAY" />
      <div style={{ position: 'absolute', left: L, top: 310, display: 'flex', gap: 12 }}>
        {days.map((d, i) => {
          const t = ramp(f, same - 0.5 + i * 0.16, 0.25);
          return (
            <div key={d} style={{ width: 120, height: 210, borderRadius: 10, border: `1.5px solid ${C.hair}`, background: C.panel, opacity: t, transform: `translateY(${(1 - t) * 18}px)`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '18px 0' }}>
              <span style={mono(22, C.dim, '0.16em')}>{d}</span>
              <Chip size={22} bg={C.red}>AI</Chip>
              <Coin t={ramp(f, same - 0.3 + i * 0.16, 0.25)} size={40} />
            </div>
          );
        })}
      </div>
      <div style={{ position: 'absolute', left: L, top: 556, display: 'flex', alignItems: 'baseline', gap: 18, ...rise(ramp(f, same + 0.6, 0.3), 12) }}>
        <span style={{ ...big(60) }}>7 calls.</span>
        <span style={{ ...big(60), color: C.red }}>7 bills.</span>
        <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 40, color: C.muted }}>every week</span>
      </div>
      <div style={{ position: 'absolute', left: L, top: 700, ...mono(24, C.muted, '0.18em'), opacity: ramp(f, ask - 0.1, 0.3) }}>INSTEAD</div>
      <Node x={L} y={840} w={360} h={120} label="STRONG MODEL" sub="ASKED ONE TIME" strong accent={C.red} t={ramp(f, ask, 0.35)} size={30} />
      <Wire path={wire} t={ramp(f, program - 0.2, 0.35)} color={C.ink} sw={2} arrow />
      <Packets path={wire} f={f} t={ramp(f, program, 0.3)} n={3} />
      <Node x={560} y={840} w={320} h={120} label="daily.py" sub="A SMALL PROGRAM" strong accent={C.teal} t={ramp(f, program, 0.35)} size={32} />
      <Pop f={f} at={once} x={L} y={1000}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>ONCE</Chip></Pop>
    </S>
  );
};

/* ═══════════════ PLAIN (wide): the program runs, the token meter stays at zero */
const Plain: React.FC<SceneProps> = ({ f }) => {
  const w = W('plain');
  const code = ['def run():', '    rows = load("orders.csv")', '    report = summarise(rows)', '    send(report, to="team")'];
  const runs = Math.floor(Math.max(0, at(f) - w('runs')) / 0.45);
  return (
    <S>
      <Window f={f} x={130} y={300} w={500} h={300} label="daily.py · EVERY MORNING" at={-0.3} accent={C.teal}>
        <div style={{ padding: '22px 24px', fontFamily: FONT.sans, fontSize: 25, lineHeight: 1.6, color: C.ink }}>
          {code.map((l, i) => (
            <div key={i} style={{ whiteSpace: 'pre' }}><Typed text={l} t={ramp(f, -0.2 + i * 0.32, 0.35)} caret={false} /></div>
          ))}
        </div>
      </Window>
      <div style={{ position: 'absolute', left: 660, top: 300, width: 290 }}>
        <div style={mono(22, C.dim, '0.16em')}>RUNS</div>
        <Counter t={1} to={Math.min(30, runs)} size={84} color={C.ink} group={false} />
        <div style={{ ...mono(22, C.dim, '0.16em'), marginTop: 14 }}>TOKENS</div>
        <Counter t={1} to={0} size={84} color={C.teal} group={false} />
      </div>
      <Slam f={f} at={w('tokens')} x={150} y={640} size={34} rot={-4} bg={C.teal}>0 TOKENS</Slam>
      <Slam f={f} at={w('bill')} x={520} y={660} size={34} rot={4} bg={C.teal}>$0 BILL</Slam>
      <div style={{ position: 'absolute', left: 130, top: 612, ...mono(22, C.muted, '0.16em'), opacity: ramp(f, w('plain'), 0.3) }}>PLAIN CODE</div>
    </S>
  );
};

/* ═══════════════ LOCKSMITH (off): pay every morning, or cut a key once */
const Locksmith: React.FC<SceneProps> = ({ f }) => {
  const w = W('locksmith');
  const morning = w('morning'), keyAt = w('instead'), cut = w('cut');
  const days = 7;
  const row = (y: number, label: string, sub: string, color: string, paid: (i: number) => number, total: number) => (
    <div style={{ position: 'absolute', left: L, top: y }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 46, color }}>{label}</span>
        <span style={mono(22, C.dim, '0.16em')}>{sub}</span>
      </div>
      <div style={{ display: 'flex', gap: 14, marginTop: 18, alignItems: 'center' }}>
        {Array.from({ length: days }, (_, i) => (
          <div key={i} style={{ width: 70, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <Coin t={paid(i)} size={52} color={color === C.teal ? C.teal : C.amber} />
            <span style={mono(18, C.dim, '0.1em')}>DAY {i + 1}</span>
          </div>
        ))}
        <div style={{ marginLeft: 10 }}>
          <Counter t={1} to={total} size={64} color={color} group={false} prefix="$" />
        </div>
      </div>
    </div>
  );
  const lockPaid = (i: number) => ramp(f, morning - 0.3 + i * 0.2, 0.2);
  const lockTotal = Array.from({ length: days }, (_, i): number => (lockPaid(i) > 0.5 ? 40 : 0)).reduce((a: number, b: number) => a + b, 0);
  const keyPaid = (i: number) => (i === 0 ? ramp(f, cut, 0.25) : 0);
  return (
    <S>
      <Eye f={f} text="THE LOCKSMITH AND THE KEY" />
      {row(310, 'Locksmith', 'EVERY MORNING', C.red, lockPaid, lockTotal)}
      <Pop f={f} at={morning} x={L} y={520}><Chip size={24} bg={C.ink}>= ASKING AI EVERY DAY</Chip></Pop>
      <Key x={L} y={640} t={ramp(f, keyAt - 0.1, 0.6)} s={1.1} />
      <div style={{ position: 'absolute', left: L + 320, top: 668, ...rise(ramp(f, keyAt, 0.3), 12) }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 56, color: C.teal }}>Cut a key once</div>
      </div>
      {row(820, 'Key', 'CUT ONE TIME', C.teal, keyPaid, keyPaid(0) > 0.5 ? 40 : 0)}
      <Pop f={f} at={cut + 0.2} x={L} y={1030}><Chip size={24} bg={C.teal}>= THE SCRIPT</Chip></Pop>
    </S>
  );
};

/* ═══════════════ TESTS (off): green, one breaks, the big model comes back, green */
const Tests: React.FC<SceneProps> = ({ f }) => {
  const w = W('tests');
  const works = w('works'), breaks = w('breaks'), bring = w('bring'), fix = w('fix');
  const names = ['test_runs_every_morning', 'test_report_totals', 'test_empty_file', 'test_new_date_format'];
  return (
    <S>
      <Eye f={f} text="ADD TESTS, KEEP A FIXER" />
      <Node x={L} y={300} w={360} h={110} label="daily.py" sub="THE SCRIPT" strong accent={C.teal} t={ramp(f, 0, 0.35)} size={32} />
      {names.map((n, i) => {
        const t = ramp(f, w('tests') + i * 0.12, 0.25);
        const ok0 = ramp(f, works - 0.3 + i * 0.12, 0.12);
        const broken = i === 3 && at(f) >= breaks && at(f) < fix + 0.1;
        const ok = broken ? 0 : ok0;
        return (
          <div key={n} style={{ position: 'absolute', left: L, top: 460 + i * 76, display: 'flex', alignItems: 'center', gap: 18, opacity: t, transform: `translateX(${(1 - t) * 14}px)` }}>
            <Mark ok={ok} size={40} />
            <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 34, color: ok > 0.5 ? C.ink : broken ? C.red : C.muted }}>{n}</span>
          </div>
        );
      })}
      <Pop f={f} at={breaks} x={L} y={790} out={fix + 0.1}><Chip size={28} style={{ fontWeight: 800 }}>SOMETHING BROKE</Chip></Pop>
      <Node x={L} y={940} w={480} h={120} label="BIG MODEL" sub="CALLED BACK ONLY TO FIX" strong accent={C.red} t={ramp(f, bring, 0.35)} size={32} />
      <Wire path={poly([{ x: 560, y: 1000 }, { x: 660, y: 1000 }, { x: 660, y: 760 }, { x: 600, y: 760 }])} t={ramp(f, bring + 0.2, 0.4)} color={C.ink} sw={2} arrow />
      <Packets path={poly([{ x: 560, y: 1000 }, { x: 660, y: 1000 }, { x: 660, y: 760 }, { x: 600, y: 760 }])} f={f} t={ramp(f, bring + 0.4, 0.3) * (1 - ramp(f, fix + 0.4, 0.3))} n={2} />
      <Pop f={f} at={fix + 0.15} x={L} y={790}><Chip size={28} bg={GREEN} style={{ fontWeight: 800 }}>FIXED · BACK TO PLAIN CODE</Chip></Pop>
    </S>
  );
};

/* ═══════════════ AGENT (off): eight steps, almost all ordinary code, AI only where it thinks */
const Agent: React.FC<SceneProps> = ({ f }) => {
  const w = W('agent');
  const auto = w('automation'), step = w('stepping'), think = w('think');
  const steps = ['FETCH', 'CLEAN', 'SORT', 'DECIDE', 'FORMAT', 'CHECK', 'WRITE', 'SEND'];
  const ai = (i: number) => (i === 3 ? step : i === 6 ? think : null);
  const pos = (i: number) => ({ x: L + (i % 4) * 230, y: 380 + Math.floor(i / 4) * 230 });
  return (
    <S>
      <Eye f={f} text="INSIDE AN AI AGENT" />
      {steps.map((s, i) => {
        const p = pos(i);
        const lit = ai(i);
        const isAi = lit !== null && at(f) >= lit;
        return (
          <React.Fragment key={s}>
            <Node x={p.x} y={p.y} w={200} h={150} label={s} sub={isAi ? 'AI · THINKS' : at(f) >= auto ? 'PLAIN CODE' : ''} strong
              accent={isAi ? C.red : at(f) >= auto ? C.teal : C.hair} fill={isAi ? 'rgba(240,49,61,0.14)' : C.panel} t={ramp(f, w('Most') + i * 0.1, 0.3)} size={28} />
            {i % 4 !== 3 ? <Wire path={poly([{ x: p.x + 200, y: p.y + 75 }, { x: p.x + 230, y: p.y + 75 }])} t={ramp(f, w('agent') + i * 0.08, 0.3)} color={C.hair} sw={2} /> : null}
          </React.Fragment>
        );
      })}
      <Wire path={poly([{ x: L + 790, y: 530 }, { x: L + 790, y: 570 }, { x: L + 100, y: 570 }, { x: L + 100, y: 610 }])} t={ramp(f, w('agent') + 0.4, 0.4)} color={C.hair} sw={2} />
      <div style={{ position: 'absolute', left: L, top: 880, display: 'flex', gap: 40, ...rise(ramp(f, step + 0.2, 0.3), 12) }}>
        <div><Counter t={1} to={at(f) >= think ? 6 : 7} size={96} color={C.teal} group={false} /><div style={{ ...mono(22, C.muted, '0.16em'), marginTop: 6 }}>STEPS: PLAIN CODE</div></div>
        <div><Counter t={1} to={at(f) >= think ? 2 : 1} size={96} color={C.red} group={false} /><div style={{ ...mono(22, C.muted, '0.16em'), marginTop: 6 }}>STEPS: AI</div></div>
      </div>
    </S>
  );
};

/* ═══════════════ CATCH (wide): the honest part */
const Catch: React.FC<SceneProps> = ({ f }) => {
  const w = W('catch');
  const rows: [string, string, number][] = [
    ['1', 'The first program still costs tokens', w('first')],
    ['2', 'Some jobs really do need AI every time', w('some')],
  ];
  return (
    <S>
      <Eye f={f} text="THE CATCH" y={300} color={C.amber} />
      {rows.map(([n, text, t0], i) => (
        <div key={n} style={{ position: 'absolute', left: L, top: 380 + i * 180, width: R - L, display: 'flex', gap: 26, alignItems: 'flex-start', ...rise(ramp(f, Number(t0) - 0.1, 0.35), 14) }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 80, lineHeight: 0.9, color: C.amber }}>{n}</span>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 54, lineHeight: 1.08, color: C.ink, letterSpacing: '-0.02em', maxWidth: 760 }}>{text}</span>
        </div>
      ))}
    </S>
  );
};

/* ═══════════════ CTA (wide): comment TOKENS */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const w = W('cta');
  const sent = ramp(f, w('send'), 0.25, EASE.back);
  const items: [string, number][] = [['THE PROMPT', w('prompt')], ['YOUR DAILY AI TASK', w('daily')], ['TURNED INTO A SCRIPT', w('script')]];
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 314, ...mono(28, C.muted, '0.16em'), opacity: ramp(f, 0, 0.3) }}>COMMENT</div>
      <div style={{ position: 'absolute', left: L, top: 364, width: R - L, height: 140, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 70,
        background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 20px 0 46px', opacity: ramp(f, 0, 0.3) }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 66, fontWeight: 800, color: C.ink, letterSpacing: '0.04em' }}>
          <Typed text="TOKENS" t={ramp(f, w('TOKENS') - 0.1, 0.4)} /></span>
        <Chip t={Math.max(0.35, sent)} size={32} pad="18px 34px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
      </div>
      {items.map(([text, t0], i) => (
        <div key={text} style={{ position: 'absolute', left: L + 10, top: 548 + i * 66, display: 'flex', alignItems: 'center', gap: 16, ...rise(ramp(f, t0, 0.3), 10) }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.red }} />
          <span style={{ ...mono(32, C.ink, '0.12em'), fontWeight: 700 }}>{text}</span>
        </div>
      ))}
    </S>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook, amazon: Amazon, tokens: Tokens, daily: Daily, plain: Plain, locksmith: Locksmith, tests: Tests, agent: Agent, catch: Catch, cta: Cta,
};

export const TokensReel: React.FC = () => (
  <Reel pub="tokens" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
