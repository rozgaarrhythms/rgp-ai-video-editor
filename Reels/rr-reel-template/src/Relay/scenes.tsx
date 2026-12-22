import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Clip, Eyebrow, Pill, Window, mono, ramp } from '../Type7/primitives';
import { BAND, Lower, S, SQ_TOP, Slam, TALL_TOP, rise, tint, wordAt } from '../Type7/reel';

/*
 * 071 AI RELAY. Manvendra's own recording in his pink room, the 011 Apple Design build: Type 5 lineage on the
 * Type 7 dark stage. His 16:9 take is the band (wide / square / tall); the motion carries the relay:
 * Claude's five-hour limit runs out, Antigravity picks up the same files and carries on, Claude comes
 * back and both run in parallel, and his real session is the proof.
 *
 * Safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860. Eyebrows at y 262.
 * Logos are the companies' own files (visual-research/MANIFEST.md).
 */
const M = (p: string) => staticFile(`relay/${p}`);
const EY = 262;
type Words = [string, number][];
type Beat = { id: string; start: number };

const Mark: React.FC<{ src: string; size: number; grey?: number; style?: React.CSSProperties }> = ({ src, size, grey = 0, style }) => (
  <Img src={M(src)} style={{ width: size, height: size, objectFit: 'contain', filter: grey > 0 ? `grayscale(${grey}) brightness(${1 - 0.45 * grey})` : undefined, ...style }} />
);

const FileChip: React.FC<{ name: string; t: number; lit?: number; size?: number }> = ({ name, t, lit = 1, size = 30 }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center', gap: 12, padding: '12px 20px', borderRadius: 12,
    border: `2px solid ${lit > 0.5 ? C.red : C.hair}`, background: lit > 0.5 ? tint(14) : 'rgba(8,8,10,0.9)',
    opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 18}px) scale(${0.85 + 0.15 * t})`,
  }}>
    <svg width={size * 0.8} height={size} viewBox="0 0 24 30"><path d="M3 1h12l6 6v22H3z" fill="none" stroke={C.ink} strokeWidth="2" /><path d="M15 1v6h6" fill="none" stroke={C.ink} strokeWidth="2" /></svg>
    <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: size, color: C.ink, letterSpacing: '0.01em' }}>{name}</span>
  </div>
);

const FILES = ['CLAUDE.md', 'AGENTS.md', 'current-handoff.md'];

/** A countdown ring around a mark. `k` 1 -> 0. */
const Ring: React.FC<{ cx: number; cy: number; r: number; k: number; color: string }> = ({ cx, cy, r, k, color }) => {
  const c = 2 * Math.PI * r;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.faint} strokeWidth={14} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - k)} transform={`rotate(-90 ${cx} ${cy})`} />
    </svg>
  );
};

/** A live lane: mark, name, a status dot and packets running along it. */
const Lane: React.FC<{ f: number; y: number; x?: number; w?: number; logo: string; name: string; t: number; live: number; seed?: number }> = ({
  f, y, x = 0, w = 880, logo, name, t, live, seed = 0,
}) => {
  const s = f / FPS;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 86, ...rise(t, 14) }}>
      <div style={{ position: 'absolute', left: 0, top: 3, width: 80, height: 80, borderRadius: 18, background: '#121216', border: `2px solid ${C.faint}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Mark src={logo} size={54} grey={1 - live} />
      </div>
      <div style={{ position: 'absolute', left: 102, top: 8, ...mono(30, C.ink, '0.08em'), fontWeight: 800 }}>{name}</div>
      <div style={{ position: 'absolute', left: 102, top: 50, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: live > 0.5 ? C.teal : C.dead, boxShadow: live > 0.5 ? `0 0 12px ${C.teal}` : 'none' }} />
        <span style={{ ...mono(22, live > 0.5 ? C.teal : C.dim, '0.14em') }}>{live > 0.5 ? 'WORKING' : 'PAUSED'}</span>
      </div>
      <div style={{ position: 'absolute', left: 380, right: 0, top: 41, height: 4, borderRadius: 2, background: C.faint }}>
        {live > 0.5 ? [0, 1, 2].map((i) => {
          const p = ((s * 0.55 + i / 3 + seed) % 1);
          return <span key={i} style={{ position: 'absolute', left: `${p * 100}%`, top: -7, width: 18, height: 18, borderRadius: 9, background: C.red, boxShadow: `0 0 14px ${tint(70)}` }} />;
        }) : null}
      </div>
    </div>
  );
};

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const B = Object.fromEntries(beats.map((b) => [b.id, b.start]));
  const at = (id: string) => wordAt(words, B[id]);

  /* ═══ HOOK (wide) Manvendra's headline in the band */
  const Hook: React.FC<SceneProps> = ({ f }) => {
    const a = ramp(f, 0.0, 0.35, EASE.back), b = ramp(f, 0.35, 0.35, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="AI RELAY" y={EY} at={-0.2} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 40 }}>
          <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: '-0.045em', color: C.ink, ...rise(a, 26) }}>Claude hit its limit</div>
          <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, lineHeight: 1.02, letterSpacing: '-0.045em', color: C.red, marginTop: 18, ...rise(b, 26) }}>Another AI finished the job</div>
        </div>
      </S>
    );
  };

  /* ═══ MEM (wide) the memory box and its files */
  const Mem: React.FC<SceneProps> = ({ f }) => {
    const w = at('mem');
    const box = ramp(f, w('Claude-Mem') - 0.1, 0.4, EASE.back);
    const fs = [w('simple') - 0.15, w('files') - 0.05, w('files') + 0.3];
    return (
      <S>
        <Eyebrow f={f} text="MY SETUP" y={EY} at={-0.1} />
        <div style={{
          position: 'absolute', left: 80, top: BAND.top + 10, width: 920, height: 470, borderRadius: 22, boxSizing: 'border-box',
          border: `2px solid ${C.hair}`, background: 'rgba(14,14,17,0.92)', padding: '30px 36px', ...rise(box, 20),
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Mark src="logos/claude.svg" size={58} />
            <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 54, color: C.ink, letterSpacing: '-0.03em' }}>Claude-Mem</span>
            <span style={{ marginLeft: 'auto' }}><Pill t={box} size={22} color={C.muted}>MEMORY ON DISK</Pill></span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 34 }}>
            {FILES.map((n, i) => <div key={n}><FileChip name={n} t={ramp(f, fs[i], 0.3, EASE.back)} lit={0} /></div>)}
          </div>
        </div>
      </S>
    );
  };

  /* ═══ LIMIT (off) five-hour ring runs out on 'expired' */
  const Limit: React.FC<SceneProps> = ({ f }) => {
    const w = at('limit');
    const zero = w('expired');
    const s = f / FPS;
    const k = Math.max(0, 1 - s / Math.max(0.1, zero));
    const secs = Math.max(0, Math.ceil(k * 12));
    const grey = ramp(f, zero + 0.05, 0.4);
    const t = ramp(f, 0, 0.4, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="CLAUDE CODE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: 380, textAlign: 'center', ...mono(34, C.muted, '0.2em'), fontWeight: 700, opacity: t }}>5-HOUR LIMIT</div>
        <Ring cx={540} cy={820} r={250} k={k} color={grey > 0.5 ? C.dead : C.red} />
        <div style={{ position: 'absolute', left: 540 - 170, top: 820 - 170, width: 340, height: 340, transform: `scale(${0.8 + 0.2 * t})`, opacity: t }}>
          <Mark src="logos/claude.svg" size={340} grey={grey} />
        </div>
        <div style={{ position: 'absolute', left: 80, width: 920, top: 1110, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 120, letterSpacing: '-0.03em', color: grey > 0.5 ? C.red : C.ink, fontVariantNumeric: 'tabular-nums', opacity: t }}>
          0:{String(secs).padStart(2, '0')}
        </div>
        <Slam f={f} at={zero + 0.08} x={250} y={1300} size={60} rot={-5}>LIMIT REACHED</Slam>
      </S>
    );
  };

  /* ═══ RELAY (off) the baton passes to Antigravity with the files */
  const Relay: React.FC<SceneProps> = ({ f }) => {
    const w = at('relay');
    const ag = w('Antigravity');
    const ctx = w('context');
    const cont = w('continuing');
    const left = w('left');
    const s = f / FPS;
    const agT = ramp(f, ag - 0.1, 0.4, EASE.back);
    const fly = ramp(f, ctx - 0.1, 0.9, EASE.inOut);
    const stop = 0.58;
    const prog = s < cont ? stop : Math.min(0.9, stop + (s - cont) * 0.16);
    const L = { x: 250, y: 720 }, R = { x: 830, y: 720 };
    return (
      <S>
        <Eyebrow f={f} text="THE HANDOFF" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330 }}>
          <Chip t={ramp(f, w('work') - 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">THE WORK KEEPS GOING</Chip>
        </div>
        {/* the two agents */}
        <div style={{ position: 'absolute', left: L.x - 120, top: L.y - 120, width: 240, height: 240, borderRadius: 40, background: '#121216', border: `2px solid ${C.faint}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Mark src="logos/claude.svg" size={150} grey={1} />
        </div>
        <div style={{ position: 'absolute', left: L.x - 120, top: L.y + 140, width: 240, textAlign: 'center', ...mono(26, C.dim, '0.14em') }}>CLAUDE · PAUSED</div>
        <div style={{ position: 'absolute', left: R.x - 120, top: R.y - 120, width: 240, height: 240, borderRadius: 40, background: '#121216', border: `2px solid ${agT > 0.5 ? C.red : C.faint}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.max(0.25, agT), transform: `scale(${0.8 + 0.2 * agT})`, boxShadow: agT > 0.5 ? `0 0 50px ${tint(35)}` : 'none' }}>
          <Mark src="logos/antigravity.png" size={150} />
        </div>
        <div style={{ position: 'absolute', left: R.x - 150, top: R.y + 140, width: 300, textAlign: 'center', ...mono(26, agT > 0.5 ? C.ink : C.dim, '0.14em'), fontWeight: 700 }}>ANTIGRAVITY</div>
        {/* the files travel across */}
        {FILES.map((n, i) => {
          const p = Math.min(1, Math.max(0, fly * 1.25 - i * 0.12));
          const x = L.x + (R.x - L.x) * p, y = 392 + i * 62 - Math.sin(p * Math.PI) * 50;
          return (
            <div key={n} style={{ position: 'absolute', left: x - 150, top: y, width: 300, display: 'flex', justifyContent: 'center', opacity: ramp(f, ctx - 0.3, 0.2) }}>
              <FileChip name={n} t={1} lit={p > 0.98 ? 1 : 0} size={24} />
            </div>
          );
        })}
        {/* the task resumes at the same mark */}
        <div style={{ position: 'absolute', left: 80, width: 807, top: 1150, ...rise(ramp(f, 0.2, 0.4), 14) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...mono(24, C.muted, '0.14em') }}><span>THE TASK</span><span>{Math.round(prog * 100)}%</span></div>
          <div style={{ position: 'relative', marginTop: 14, height: 22, borderRadius: 11, background: C.faint }}>
            <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${stop * 100}%`, borderRadius: 11, background: C.dead }} />
            <div style={{ position: 'absolute', left: `${stop * 100}%`, top: 0, bottom: 0, width: `${(prog - stop) * 100}%`, background: C.red, borderRadius: '0 11px 11px 0' }} />
            <div style={{ position: 'absolute', left: `calc(${stop * 100}% - 2px)`, top: -14, width: 4, height: 50, background: C.ink }} />
          </div>
          <div style={{ position: 'absolute', left: `calc(${stop * 100}% - 160px)`, top: 96, width: 320, textAlign: 'center', ...mono(22, C.ink, '0.12em'), opacity: ramp(f, cont - 0.1, 0.3) }}>CLAUDE STOPPED HERE</div>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1330 }}>
          <Chip t={ramp(f, left - 0.15, 0.3, EASE.back)} size={30} pad="9px 20px">RIGHT WHERE CLAUDE LEFT</Chip>
        </div>
      </S>
    );
  };

  /* ═══ BACK (square) Claude returns, both lanes live */
  const Back: React.FC<SceneProps> = ({ f }) => {
    const w = at('back');
    const back = w('back');
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, back - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px">CLAUDE IS BACK</Chip>
        </div>
        <Lower f={f} at={0.05}>
          <div style={{ position: 'relative', height: 250 }}>
            <Lane f={f} y={10} logo="logos/claude.svg" name="CLAUDE" t={ramp(f, back - 0.2, 0.3)} live={ramp(f, back, 0.2)} w={840} />
            <Lane f={f} y={130} logo="logos/antigravity.png" name="ANTIGRAVITY" t={ramp(f, 0.1, 0.3)} live={1} seed={0.4} w={840} />
          </div>
        </Lower>
      </S>
    );
  };

  /* ═══ PROOF (off) his real session, zoomed onto the agent's own words */
  const Proof: React.FC<SceneProps> = ({ f }) => {
    const w = at('proof');
    const q = ramp(f, w('another') - 0.1, 0.4, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="PROOF · MY REAL SESSION" y={EY} at={-0.1} />
        <Window f={f} x={80} y={322} w={920} h={520} label="Claude Code · the agent's own words" at={-0.1}>
          <Clip src="relay/proof.mp4" f={f} />
        </Window>
        <div style={{
          position: 'absolute', left: 80, width: 807, top: 940, boxSizing: 'border-box', borderRadius: 16, padding: '26px 30px',
          border: `2px solid ${C.red}`, background: 'rgba(8,8,10,0.92)', boxShadow: `0 0 40px ${tint(25)}`, ...rise(q, 18),
        }}>
          <div style={{ ...mono(22, C.red, '0.16em'), fontWeight: 700 }}>THE AGENT NOTICED</div>
          <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 44, lineHeight: 1.18, color: C.ink, marginTop: 12, letterSpacing: '-0.02em' }}>
            “…likely from another agent working in parallel. I'm pausing my own edits to avoid a clash.”
          </div>
        </div>
      </S>
    );
  };

  /* ═══ LLMS (wide) one project, many models */
  const Llms: React.FC<SceneProps> = ({ f }) => {
    const w = at('llms');
    const tiles = [
      { logo: 'logos/claude.svg', name: 'Claude', at: 0.1 },
      { logo: 'logos/antigravity.png', name: 'Antigravity', at: 0.3 },
      { logo: 'logos/openrouter.png', name: 'OpenRouter', at: w('OpenRouter') - 0.1 },
    ];
    return (
      <S>
        <Eyebrow f={f} text="ACROSS LLMs" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: BAND.top + 6 }}>
          <Chip t={ramp(f, w('parallel') - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px">ONE PROJECT · MANY LLMs</Chip>
        </div>
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 110, display: 'flex', gap: 22 }}>
          {tiles.map((x) => {
            const t = ramp(f, x.at, 0.35, EASE.back);
            return (
              <div key={x.name} style={{ flex: 1, height: 300, borderRadius: 24, background: '#121216', border: `2px solid ${C.faint}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, opacity: Math.min(1, t * 2), transform: `scale(${0.8 + 0.2 * t})` }}>
                <Mark src={x.logo} size={140} />
                <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 36, color: C.ink, letterSpacing: '-0.02em' }}>{x.name}</span>
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', right: 80, top: BAND.top + 430 }}>
          <Pill t={ramp(f, w('etc') - 0.1, 0.3)} size={26} color={C.muted}>+ ETC.</Pill>
        </div>
      </S>
    );
  };

  /* ═══ WHY (square) the setup is the trick */
  const Why: React.FC<SceneProps> = ({ f }) => {
    const w = at('why');
    const no = ramp(f, w('without') - 0.1, 0.35, EASE.back);
    const yes = ramp(f, w('settings') - 0.05, 0.35, EASE.back);
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, w('helps') - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px">THE SETUP IS THE TRICK</Chip>
        </div>
        <Lower f={f} at={0.1}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...rise(no, 14) }}>
              <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 56, color: C.red, width: 60 }}>✕</span>
              <span style={{ ...mono(32, C.muted, '0.06em'), fontWeight: 700 }}>WITHOUT IT · STARTS FROM ZERO</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18, ...rise(yes, 14) }}>
              <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 56, color: C.teal, width: 60 }}>✓</span>
              <span style={{ ...mono(32, C.ink, '0.06em'), fontWeight: 800 }}>WITH IT · PICKS UP THE HANDOFF</span>
            </div>
          </div>
        </Lower>
      </S>
    );
  };

  /* ═══ CTA (tall) comment anything */
  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = at('cta');
    const send = ramp(f, w('DM') - 0.05, 0.25, EASE.back);
    const word = 'anything';
    const n = Math.round(word.length * ramp(f, w('anything') - 0.05, 0.4));
    return (
      <S>
        <Lower f={f}>
          <div style={{
            marginTop: 40, height: 112, boxSizing: 'border-box', border: `2px solid ${send > 0.5 ? C.red : C.hair}`, borderRadius: 56,
            background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
          }}>
            <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: n > 0 ? C.ink : C.dim }}>{n > 0 ? word.slice(0, n) : 'Add a comment...'}</span>
            <Chip t={Math.max(0.35, send)} size={28} pad="16px 28px" bg={send > 0.5 ? C.red : C.dead}>SEND</Chip>
          </div>
          <div style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 700, color: C.ink, marginTop: 20, textAlign: 'center', opacity: ramp(f, 0.2, 0.3) }}>
            Comment anything 👇 I'll DM you the kit
          </div>
        </Lower>
      </S>
    );
  };

  return { hook: Hook, mem: Mem, limit: Limit, relay: Relay, back: Back, proof: Proof, llms: Llms, why: Why, cta: Cta };
};
