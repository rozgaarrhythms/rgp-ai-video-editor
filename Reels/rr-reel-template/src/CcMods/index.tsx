import React from 'react';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { elbow, poly } from '../Type7/geometry';
import { Chip, Clip, Counter, DimLine, Eyebrow, Leader, Node, PageScroll, Packets, Pill, Strike, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { Lower, Reel, Ring, S, Slam, big, reelFrames, rise, tint, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import type { BeatId } from './beats';

/*
 * 038 Claude Code Mods. Type 7 dark, AI-clone home-office render (the pink room
 * stays; no matte). Mods are mechanisms; the auto handoff proof is the repo's
 * own page and demo panel (public/ccmods/repo.png, panel.mp4).
 *
 * Safe zone (CLAUDE.md hard rule, after the shared kit was written): every word
 * and graphic in x 80-1000, y 250-1500, nothing right of 887 below y 860. The
 * eyebrow therefore sits at y 262, not the kit's 190, and the CTA is drawn in
 * the band, not in CommentCta's lower third (its SEND sits under IG's buttons).
 */
export const CCMODS_FRAMES = reelFrames(TOTAL_SECONDS);
const M = (p: string) => `ccmods/${p}`;
const B = (id: BeatId) => BEATS.find((b) => b.id === id)!;
const W = (id: BeatId) => wordAt(WORDS, B(id).start);
const EY = 262;
const L = 80, R = 1000;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const Toggle: React.FC<{ on: number; w?: number }> = ({ on, w = 100 }) => {
  const h = w * 0.52, k = h - 12;
  return (
    <div style={{
      position: 'relative', width: w, height: h, borderRadius: h, boxSizing: 'border-box',
      border: `2px solid ${on > 0.5 ? C.red : C.hair}`, background: on > 0.5 ? tint(18) : 'rgba(255,255,255,0.04)',
    }}>
      <div style={{
        position: 'absolute', top: 4, left: 4 + (w - k - 12) * on, width: k, height: k, borderRadius: k,
        background: on > 0.5 ? C.red : C.dim, boxShadow: on > 0.5 ? `0 0 18px ${tint(60)}` : undefined,
      }} />
    </div>
  );
};

/* ═══════════════════════════ HOOK (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const core = { x: 540, y: 600, w: 460, h: 150 };
  return (
    <S>
      <Eyebrow f={f} y={EY} text="NEW IN CLAUDE CODE" />
      <div style={{ position: 'absolute', left: L, top: 330 }}>
        <div style={{ ...big(84), color: C.muted, ...rise(ramp(f, w('claude') - 0.1, 0.3, EASE.back)) }}>CLAUDE</div>
        <div style={{ ...big(150), color: C.red, marginTop: 8, ...rise(ramp(f, w('mods') - 0.08, 0.3, EASE.back)) }}>MODS</div>
      </div>
      <Node {...core} label="CLAUDE CODE" sub="the app itself" strong size={30} t={ramp(f, 0, 0.3, EASE.back)} />
      {[0, 1, 2].map((i) => {
        const b = { x: 540 + i * 160, y: 340, w: 140, h: 100 };
        const t = ramp(f, w('mods') + i * 0.14, 0.32, EASE.back);
        const p = poly([{ x: b.x + b.w / 2, y: b.y + b.h }, { x: b.x + b.w / 2, y: core.y }]);
        return (
          <React.Fragment key={i}>
            <div style={{
              position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', borderRadius: 8,
              border: `2px solid ${i === 0 ? C.red : C.hair}`, background: '#0E0E11', opacity: t,
              transform: `translateY(${(1 - t) * -40}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              ...mono(26, C.ink, '0.14em'), fontWeight: 800,
            }}>MOD</div>
            <Wire path={p} t={ramp(f, w('mods') + 0.2 + i * 0.14, 0.25)} />
            <Packets path={p} f={f} n={2} t={ramp(f, w('mods') + 0.4 + i * 0.14, 0.3)} />
          </React.Fragment>
        );
      })}
      <Slam f={f} at={w('launched') - 0.06} x={L + 10} y={660} size={40} rot={-5}>JUST LAUNCHED</Slam>
      <div style={{ position: 'absolute', left: L + 10, top: 750, opacity: ramp(f, w('launched') + 0.15, 0.3) }}>
        <Pill size={24} color={C.ink}>v2.1.287 · 1 OCT 2026</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ BET (square) */
const Bet: React.FC<SceneProps> = ({ f }) => {
  const w = W('bet');
  return (
    <S>
      <Lower f={f}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 40, width: 790 }}>
          {[0, 1].map((i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, ...rise(ramp(f, 0.1 + i * 0.15, 0.3)) }}>
              <Toggle on={0} />
              <div>
                <div style={{ ...mono(26, C.ink, '0.12em'), fontWeight: 800 }}>MOD {i + 1}</div>
                <div style={{ ...mono(22, C.dim, '0.14em') }}>OFF</div>
              </div>
            </div>
          ))}
          <div style={{ marginLeft: 'auto', textAlign: 'right', opacity: ramp(f, w('right') - 0.1, 0.3) }}>
            <Counter t={1} to={0} size={64} color={C.red} suffix=" / 2" />
            <div style={{ ...mono(22, C.muted, '0.14em') }}>SWITCHED ON</div>
          </div>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ PROBLEM + COMPACT (off): one board, two beats */
const ASKS = ['Use Postgres, not SQLite', 'Never touch /auth', 'Tests live in /e2e', 'Free plan stays at 3 seats', 'Ship it by Friday'];
const KEPT = [0, 4];
const rowY = (i: number) => 590 + i * 96;

const Board: React.FC<{ f: number; phase: 'fill' | 'compact' }> = ({ f, phase }) => {
  const fill = phase === 'fill';
  const w = fill ? W('problem') : W('compact');
  const shown = (i: number) => (fill ? ramp(f, 0.1 + i * 0.42, 0.3, EASE.back) : 1);
  const full = fill ? ramp(f, w('fills') - 0.05, w('up') - 0.1 - w('fills'), EASE.inOut) : 1;
  const crush = fill ? 0 : ramp(f, w('compacts') - 0.05, 0.45, EASE.inOut);
  const rows = fill ? ASKS.reduce((n, _, i) => n + shown(i), 0) : 5;
  const level = fill ? Math.min(1, rows * 0.13 + full * (1 - 0.65)) : lerp(1, 0.28, crush);
  const red = level > 0.985;
  const lost = fill ? 0 : ramp(f, w('details') - 0.1, 0.35);
  const gone = fill ? 0 : ramp(f, w('lost') - 0.05, 0.5);
  return (
    <>
      <DimLine x1={L} x2={R} y={340} label="LONG SESSION · 3 H" t={fill ? ramp(f, w('long') - 0.1, 0.45) : 1} />
      <div style={{ position: 'absolute', left: L, top: 392, width: R - L, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <span style={{ ...mono(26, C.ink, '0.16em'), fontWeight: 800, }}>CONTEXT WINDOW</span>
        <span><Counter t={1} to={Math.round(level * 200)} size={40} color={red ? C.red : C.ink} suffix="K" /><span style={mono(26, C.dim, '0.06em')}> / 200K</span></span>
      </div>
      <div style={{
        position: 'absolute', left: L, top: 446, width: R - L, height: 70, boxSizing: 'border-box', borderRadius: 6, overflow: 'hidden',
        border: `2px solid ${red ? C.red : C.hair}`, boxShadow: red ? `0 0 30px ${tint(45)}` : undefined,
      }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${level * 100}%`, background: red ? tint(55) : 'rgba(255,255,255,0.16)' }} />
        {Array.from({ length: 19 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: `${(i + 1) * 5}%`, top: 0, bottom: 0, width: 2, background: C.stage }} />
        ))}
        {red && fill ? (
          <div style={{ position: 'absolute', right: 18, top: 14 }}><Chip size={26} style={{ fontWeight: 800 }}>FULL</Chip></div>
        ) : null}
      </div>
      {ASKS.map((a, i) => {
        const t = shown(i);
        const y = lerp(rowY(i), rowY(0), crush);
        return (
          <div key={a} style={{
            position: 'absolute', left: L, top: y, width: R - L, height: 78, boxSizing: 'border-box', borderRadius: 8,
            border: `1.5px solid ${C.hair}`, background: '#0E0E11', display: 'flex', alignItems: 'center', gap: 18, padding: '0 20px',
            opacity: t * (1 - crush), transform: `translateX(${(1 - t) * -30}px) scaleY(${1 - 0.6 * crush})`,
          }}>
            <Chip size={20} pad="4px 10px" bg={C.ink} style={{ fontWeight: 800 }}>YOU</Chip>
            <span style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 600, color: C.ink, letterSpacing: '-0.01em' }}>{a}</span>
          </div>
        );
      })}
      {!fill ? (
        <>
          <div style={{
            position: 'absolute', left: L, top: rowY(0), width: R - L, height: 110, boxSizing: 'border-box', borderRadius: 8,
            border: `2px solid ${C.ink}`, background: '#121216', padding: '16px 22px', opacity: ramp(f, w('compacts') + 0.25, 0.3),
          }}>
            <div style={{ ...mono(24, C.ink, '0.16em'), fontWeight: 800 }}>SUMMARY</div>
            <div style={{ fontFamily: FONT.sans, fontSize: 30, color: C.muted, marginTop: 8 }}>
              {KEPT.map((k) => ASKS[k]).join('  ·  ')}
            </div>
          </div>
          {ASKS.map((a, i) => i).filter((i) => !KEPT.includes(i)).map((i, j) => {
            const y = 760 + j * 96 + gone * (60 + j * 30);
            const width = 26 + ASKS[i].length * 17.5;
            return (
              <React.Fragment key={i}>
                <div style={{
                  position: 'absolute', left: L + 20, top: y, opacity: lost * (1 - 0.45 * gone),
                  transform: `rotate(${gone * (j - 1) * 3}deg)`, fontFamily: FONT.sans, fontSize: 34, fontWeight: 600, color: C.dim,
                }}>{ASKS[i]}</div>
                <Strike x={L + 16} y={y + 24 + gone * 0} w={width} t={ramp(f, w('lost') - 0.1 + j * 0.06, 0.25)} />
              </React.Fragment>
            );
          })}
          <Slam f={f} at={w('lost') - 0.05} x={560} y={1120} size={56} rot={-6}>LOST</Slam>
        </>
      ) : null}
    </>
  );
};

const Problem: React.FC<SceneProps> = ({ f }) => (
  <S><Eyebrow f={f} y={EY} text="THE PROBLEM" /><Board f={f} phase="fill" /></S>
);
const Compact: React.FC<SceneProps> = ({ f }) => (
  <S><Eyebrow f={f} y={EY} text="AUTO-COMPACT" /><Board f={f} phase="compact" /></S>
);

/* ═══════════════════════════ TWO (wide) */
const Two: React.FC<SceneProps> = ({ f }) => {
  const w = W('two');
  const at = [w('two') - 0.05, w('mods') + 0.05];
  return (
    <S>
      <Eyebrow f={f} y={EY} text="THE FIX" />
      {[0, 1].map((i) => {
        const on = ramp(f, at[i], 0.22, EASE.inOut);
        const x = i ? 560 : L;
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: 360, width: 440, height: 360, boxSizing: 'border-box', borderRadius: 14,
            border: `2px solid ${on > 0.5 ? C.red : C.hair}`, background: on > 0.5 ? tint(6) : C.panel,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 26,
            ...rise(ramp(f, i * 0.1, 0.3)),
          }}>
            <div style={{ ...mono(30, C.ink, '0.16em'), fontWeight: 800 }}>MOD {i + 1}</div>
            <Toggle on={on} w={200} />
            <div style={{ ...big(64), color: on > 0.5 ? C.red : C.dim }}>{on > 0.5 ? 'ON' : 'OFF'}</div>
          </div>
        );
      })}
    </S>
  );
};

/* ═══════════════════════════ YSK (off) */
const Ysk: React.FC<SceneProps> = ({ f }) => {
  const w = W('ysk');
  const cmd = '/plugin enable cc-plugin-you-should-know@builtin';
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MOD 1 · BUILT IN" />
      <div style={{ position: 'absolute', left: L, top: 330 }}>
        {['YOU', 'SHOULD', 'KNOW'].map((x, i) => (
          <div key={x} style={{ ...big(136), marginTop: i ? 6 : 0, ...rise(ramp(f, w(x.toLowerCase()) - 0.1, 0.28, EASE.back)) }}>{x}</div>
        ))}
      </div>
      <Slam f={f} at={w('built') - 0.08} x={680} y={520} size={46} rot={-6}>BUILT IN</Slam>
      <Window f={f} x={L} y={820} w={R - L} h={250} label="claude code · terminal" at={0.25}>
        <div style={{ padding: '30px 30px', ...mono(29, C.ink, '0.01em'), lineHeight: 1.7 }}>
          <span style={{ color: C.red }}>&gt; </span>
          <Typed text={cmd} t={ramp(f, 0.45, 0.85, (x) => x)} />
          <div style={{ color: '#3DDC84', opacity: ramp(f, 1.4, 0.2) }}>✓ you-should-know enabled</div>
        </div>
      </Window>
      <div style={{ position: 'absolute', left: L, top: 1110 }}>
        <Chip t={ramp(f, 1.1, 0.3, EASE.back)} size={26} bg={C.amber} pad="9px 18px" style={{ fontWeight: 800 }}>OFF BY DEFAULT · TURN IT ON</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ SIDE (wide) */
const FLAGS = ['⚑ TESTS NEVER RAN', '⚑ MOBILE NOT DONE', '⚑ KEY IN A COMMIT'];
const Side: React.FC<SceneProps> = ({ f }) => {
  const w = W('side');
  const you = { x: L, y: 330, w: 190, h: 110 }, cl = { x: 445, y: 330, w: 190, h: 110 }, out = { x: 810, y: 330, w: 190, h: 110 };
  const ag = { x: 445, y: 600, w: 190, h: 120 };
  const p1 = elbow({ x: you.x + you.w, y: 385 }, { x: cl.x, y: 385 }, 'hv');
  const p2 = elbow({ x: cl.x + cl.w, y: 385 }, { x: out.x, y: 385 }, 'hv');
  const tap = poly([{ x: 540, y: cl.y + cl.h }, { x: 540, y: ag.y }]);
  const flagAt = [w('flags'), w('flags') + 0.4, w('missed') - 0.05];
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MOD 1 · YOU SHOULD KNOW" />
      <Node {...you} label="YOU" size={28} strong t={ramp(f, 0, 0.3)} />
      <Node {...cl} label="CLAUDE" size={28} strong accent={C.red} t={ramp(f, 0.05, 0.3)} />
      <Node {...out} label="OUTPUT" size={28} t={ramp(f, 0.1, 0.3)} />
      <Wire path={p1} t={ramp(f, 0.05, 0.3)} arrow />
      <Wire path={p2} t={ramp(f, 0.15, 0.3)} arrow />
      <Packets path={p1} f={f} n={2} t={ramp(f, 0.3, 0.3)} />
      <Packets path={p2} f={f} n={2} t={ramp(f, 0.4, 0.3)} />
      <Wire path={tap} t={ramp(f, w('second') - 0.05, 0.3)} color={C.teal} dashed />
      <Packets path={tap} f={f} n={2} color={C.teal} t={ramp(f, w('ai'), 0.3)} />
      <Node {...ag} label="SIDE AGENT" sub="second AI" size={26} strong accent={C.teal} t={ramp(f, w('second') - 0.1, 0.3, EASE.back)} />
      {FLAGS.map((x, i) => {
        const y = 560 + i * 80;
        return (
          <React.Fragment key={x}>
            <Leader from={{ x: ag.x + ag.w, y: ag.y + ag.h / 2 }} to={{ x: 676, y: y + 24 }} t={ramp(f, flagAt[i] - 0.1, 0.25)} color={C.teal} />
            <div style={{ position: 'absolute', left: 686, top: y, zIndex: 5 }}>
              <Chip t={ramp(f, flagAt[i], 0.28, EASE.back)} size={22} pad="9px 14px" style={{ fontWeight: 800 }}>{x}</Chip>
            </div>
          </React.Fragment>
        );
      })}
      <Ring f={f} at={w('you') - 0.05} x={you.x - 8} y={you.y - 8} w={you.w + 16} h={you.h + 16} />
      <Ring f={f} at={w('claude') - 0.05} x={cl.x - 8} y={cl.y - 8} w={cl.w + 16} h={cl.h + 16} />
    </S>
  );
};

/* ═══════════════════════════ REPO (off) */
const Repo: React.FC<SceneProps> = ({ f }) => {
  const w = W('repo');
  const t = ramp(f, 0, 0.35);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MOD 2 · FREE ON GITHUB" />
      <div style={{ position: 'absolute', left: L, top: 306, width: R - L, display: 'flex', alignItems: 'center', ...rise(t, 16) }}>
        <div style={{ flex: 1, whiteSpace: 'nowrap' }}>
          <span style={mono(30, C.muted, '0.02em')}>alexknowshtml / </span>
          <span style={{ ...mono(34, C.ink, '0.02em'), fontWeight: 700 }}>claude-auto-handoff</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: `1.5px solid ${C.hair}`, borderRadius: 8, padding: '8px 14px' }}>
          <span style={{ color: C.amber, fontSize: 28 }}>&#9733;</span>
          <Counter t={ramp(f, 0.2, 0.9)} to={98} size={30} />
        </div>
      </div>
      <Window f={f} x={L} y={390} w={R - L} h={700} label="github.com/alexknowshtml/claude-auto-handoff" at={0.1}>
        <PageScroll src={M('repo.png')} f={f} w={R - L} from={150} to={520} a={0.6} b={1.9} />
      </Window>
      <Slam f={f} at={w('free') - 0.08} x={440} y={1120} size={52} rot={-5}>FREE · MIT</Slam>
    </S>
  );
};

/* ═══════════════════════════ BRIEF (pip) */
const SECTIONS = ['Work in progress', 'Decisions', 'Assumptions to verify', 'Dead ends', 'Your last request', 'Next step'];
const Brief: React.FC<SceneProps> = ({ f }) => {
  const w = W('brief');
  const th = 0.8;
  const level = lerp(0.56, th, ramp(f, w('before') - 0.05, w('compacting') + 0.15 - w('before'), EASE.out));
  const hit = level >= th - 0.002;
  const tx = L + (R - L) * th;
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MOD 2 · AUTO HANDOFF" />
      <div style={{ position: 'absolute', left: L, top: 312, width: R - L, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <span style={{ ...mono(26, C.ink, '0.16em'), fontWeight: 800 }}>CONTEXT</span>
        <span><Counter t={1} to={Math.round(level * 200)} size={40} color={hit ? C.amber : C.ink} suffix="K" /><span style={mono(26, C.dim, '0.06em')}> / 200K</span></span>
      </div>
      <div style={{ position: 'absolute', left: L, top: 366, width: R - L, height: 56, boxSizing: 'border-box', borderRadius: 6, overflow: 'hidden', border: `2px solid ${C.hair}` }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${level * 100}%`, background: 'rgba(255,255,255,0.18)' }} />
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <path d={`M${tx} 352 L${tx} 436`} stroke={C.amber} strokeWidth={3} strokeDasharray="7 6" />
      </svg>
      <div style={{ position: 'absolute', left: tx - 210, top: 440, width: 210, textAlign: 'right', ...mono(22, C.amber, '0.12em'), opacity: hit ? 1 : 0.5 }}>THRESHOLD 160K</div>
      <Window f={f} x={L} y={490} w={R - L} h={336} label="claude-auto-handoff · the repo's own demo (threshold 80k)" at={0.2}>
        <Clip src={M('panel.mp4')} f={f} srcIn={3.4} />
      </Window>
      <div style={{
        position: 'absolute', left: L, top: 870, width: 580, height: 440, boxSizing: 'border-box', borderRadius: 10,
        border: `2px solid ${C.red}`, background: '#0E0E11', padding: '20px 24px', opacity: ramp(f, w('writes') - 0.15, 0.3),
        transform: `translateY(${(1 - ramp(f, w('writes') - 0.15, 0.3)) * 20}px)`,
      }}>
        <Chip size={22} pad="5px 12px" style={{ fontWeight: 800 }}>BRIEF.md</Chip>
        {SECTIONS.map((s, i) => (
          <div key={s} style={{ ...mono(27, C.ink, '0.01em'), marginTop: i ? 12 : 18, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.red }}>## </span>
            <Typed text={s} t={ramp(f, w('writes') + i * 0.11, 0.3, (x) => x)} caret={false} />
          </div>
        ))}
      </div>
    </S>
  );
};

/* ═══════════════════════════ FRESH (off) */
const Fresh: React.FC<SceneProps> = ({ f }) => {
  const w = W('fresh');
  const old = { x: L, y: 330, w: 330, h: 220 }, nu = { x: 670, y: 330, w: 330, h: 220 };
  const path = elbow({ x: old.x + old.w, y: 440 }, { x: nu.x, y: 440 }, 'hv');
  const k = ramp(f, w('hands') - 0.05, w('fresh') - w('hands') + 0.1, EASE.inOut);
  const doc = path.at(k);
  const done = ramp(f, w('fresh') + 0.05, 0.35);
  const box = (b: typeof old, label: string, live: boolean, n: number, t: number) => (
    <div style={{
      position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', borderRadius: 10,
      border: `2px solid ${live ? C.red : C.hair}`, background: live ? tint(6) : C.panel, opacity: t,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
    }}>
      <div style={{ ...mono(24, live ? C.ink : C.muted, '0.16em'), fontWeight: 800 }}>{label}</div>
      <Counter t={1} to={n} size={92} color={live ? C.ink : C.dim} suffix="K" />
    </div>
  );
  return (
    <S>
      <Eyebrow f={f} y={EY} text="/CLEAR · FRESH SESSION" />
      {box(old, 'OLD SESSION', false, 71, 1 - 0.4 * done)}
      {box(nu, 'FRESH SESSION', true, Math.round(31 * done), ramp(f, w('fresh') - 0.2, 0.3, EASE.back))}
      <Wire path={path} t={ramp(f, 0, 0.3)} arrow />
      <div style={{
        position: 'absolute', left: doc.x - 32, top: doc.y - 40, width: 64, height: 80, boxSizing: 'border-box', borderRadius: 6,
        border: `2px solid ${C.red}`, background: '#121216', padding: '12px 10px', opacity: k > 0 && k < 1 ? 1 : 0, zIndex: 5,
      }}>
        {[1, 0.7, 0.9, 0.6].map((x, i) => <div key={i} style={{ height: 5, width: `${x * 100}%`, marginTop: i ? 8 : 0, background: C.muted, borderRadius: 3 }} />)}
      </div>
      <div style={{ position: 'absolute', left: 430, top: 480, width: 220, textAlign: 'center', ...mono(22, C.muted, '0.14em'), opacity: ramp(f, w('hands'), 0.3) }}>THE BRIEF</div>
      <Window f={f} x={L} y={620} w={R - L} h={336} label="claude-auto-handoff · the repo's own demo" at={0.15}>
        <Clip src={M('panel.mp4')} f={f} srcIn={8.4} />
      </Window>
      <div style={{ position: 'absolute', left: L, top: 990, opacity: ramp(f, 0.5, 0.3) }}>
        <Pill size={23}>brief saved to ~/.claude/state/auto-handoff/</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ SHARP (wide) */
const Sharp: React.FC<SceneProps> = ({ f }) => {
  const w = W('sharp');
  const x0 = 120, x1 = 980, top = 400, base = 730;
  const steps = [x0, 335, 550, 765, x1];
  const ys = [top, 480, 560, 640];
  const saw = poly(steps.slice(0, 4).flatMap((x, i) => [{ x, y: ys[i] }, { x: steps[i + 1], y: ys[i] }]).concat([{ x: x1, y: ys[3] }]), 2);
  const flat = poly([{ x: x0, y: top }, { x: x1, y: top }]);
  const tSaw = ramp(f, w('hour') - 0.15, 0.7, (x) => x);
  const tFlat = ramp(f, w('sharp') - 0.2, 0.45, EASE.out);
  return (
    <S>
      <Eyebrow f={f} y={EY} text="MIN 1 VS HOUR 3" />
      <div style={{ position: 'absolute', left: L, top: 318, ...mono(22, C.muted, '0.16em') }}>DETAIL KEPT</div>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        <path d={`M${x0} 350 L${x0} ${base} L${x1} ${base}`} stroke={C.hair} strokeWidth={1.5} fill="none" />
      </svg>
      <Wire path={saw} t={tSaw} color={C.dim} sw={3} />
      {steps.slice(1, 4).map((x, i) => (
        <div key={x} style={{ position: 'absolute', left: x - 70, top: ys[i + 1] + 10, width: 140, textAlign: 'center', ...mono(20, C.dim, '0.1em'), opacity: tSaw > (x - x0) / (x1 - x0) ? 1 : 0 }}>COMPACT</div>
      ))}
      <Wire path={flat} t={tFlat} color={C.red} sw={5} />
      {steps.slice(1, 4).map((x) => (
        <div key={x} style={{ position: 'absolute', left: x - 7, top: top - 7, width: 14, height: 14, borderRadius: 7, background: C.red, opacity: tFlat > (x - x0) / (x1 - x0) ? 1 : 0, boxShadow: `0 0 14px ${tint(70)}` }} />
      ))}
      <div style={{ position: 'absolute', left: 800, top: 596, ...mono(22, C.muted, '0.12em'), fontWeight: 700, opacity: tSaw }}>AUTO-COMPACT</div>
      <div style={{ position: 'absolute', left: 760, top: 344 }}>
        <Chip t={tFlat} size={24} style={{ fontWeight: 800 }}>AUTO HANDOFF</Chip>
      </div>
      <div style={{ position: 'absolute', left: x0 - 20, top: base + 14, ...mono(22, C.ink, '0.12em'), fontWeight: 700, opacity: ramp(f, w('minute') - 0.1, 0.3) }}>MIN 1</div>
      <div style={{ position: 'absolute', left: x1 - 110, top: base + 14, width: 130, textAlign: 'right', ...mono(22, C.ink, '0.12em'), fontWeight: 700, opacity: ramp(f, w('hour') - 0.1, 0.3) }}>HOUR 3</div>
      <div style={{ position: 'absolute', left: 430, top: base + 16, ...mono(18, C.amber, '0.14em'), opacity: tSaw }}>ILLUSTRATION · NOT TO SCALE</div>
      <Ring f={f} at={w('minute') - 0.08} x={x0 - 18} y={top - 18} w={36} h={36} r={18} />
      <Ring f={f} at={w('three') - 0.08} x={x1 - 18} y={top - 18} w={36} h={36} r={18} />
    </S>
  );
};

/* ═══════════════════════════ CTA (wide) */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const w = W('cta');
  const sent = ramp(f, w('send') - 0.05, 0.25, EASE.back);
  const typing = f / FPS >= w('mods') - 0.15;
  const both = ramp(f, w('both') - 0.15, 0.3, EASE.back);
  return (
    <S>
      <div style={{
        position: 'absolute', left: L, top: 400, width: R - L, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`,
        borderRadius: 56, background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px', ...rise(ramp(f, 0, 0.3)),
      }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 52, fontWeight: 800, color: typing ? C.ink : C.dim, letterSpacing: typing ? '0.06em' : 0 }}>
          {typing ? <Typed text="MODS" t={ramp(f, w('mods') - 0.15, 0.35)} /> : 'Add a comment...'}
        </span>
        <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead} style={{ fontWeight: 800 }}>SEND</Chip>
      </div>
      <div style={{ position: 'absolute', left: L, top: 570, width: R - L, display: 'flex', gap: 20, alignItems: 'center' }}>
        {['YOU SHOULD KNOW', 'AUTO HANDOFF'].map((x, i) => (
          <div key={x} style={{ opacity: ramp(f, w('send') + i * 0.1, 0.25), transform: `translateY(${(1 - ramp(f, w('send') + i * 0.1, 0.25)) * 16}px)` }}>
            <Pill size={26} color={C.ink}>{x}</Pill>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', opacity: both, transform: `scale(${1.3 - 0.3 * both})` }}>
          <Chip size={26} style={{ fontWeight: 800 }}>→ YOUR DMS</Chip>
        </div>
      </div>
    </S>
  );
};

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, bet: Bet, problem: Problem, compact: Compact, two: Two, ysk: Ysk,
  side: Side, repo: Repo, brief: Brief, fresh: Fresh, sharp: Sharp, cta: Cta,
};

/** 038 CLAUDE CODE MODS: Type 7 dark, home-office clone render, auto handoff's own repo + demo as proof. */
export const CcMods: React.FC = () => (
  <Reel pub="ccmods" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
