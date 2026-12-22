import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS, TL, ramp, pulse } from './theme';
import { Hero } from './act1';
import { Cutout, Paper, PaperDefs, Pin, RedString, Stamp, Strip, WorldMap, useProject } from './vox';

const M = TL.marks;
const SPK = TL.speaker;
const at = (i: number) => SPK[i].start;   // layout boundaries double as scene boundaries

export const Eyebrow: React.FC<{ s: number; t: number; text: string; x: number; y: number; out?: number }> = ({ s, t, text, x, y, out }) => {
  const k = out ? pulse(s, t, out) : ramp(s, t, 0.4);
  if (k <= 0) return null;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, opacity: k, transform: `translateY(${(1 - k) * 14}px)`,
      fontFamily: FONT.sans, fontWeight: 500, fontSize: 26, letterSpacing: '0.34em', color: C.muted,
    }}>{text}</div>
  );
};

/** Scrim so type over the full-frame speaker always has a floor. */
export const Scrim: React.FC<{ k: number; side?: 'left' | 'bottom' | 'center' }> = ({ k, side = 'left' }) => (
  <AbsoluteFill style={{
    opacity: k,
    background: side === 'left' ? 'linear-gradient(90deg, rgba(5,4,5,0.82) 0%, rgba(5,4,5,0.4) 45%, transparent 70%)'
      : side === 'bottom' ? 'linear-gradient(0deg, rgba(5,4,5,0.85) 0%, transparent 55%)'
      : 'radial-gradient(ellipse at 50% 55%, rgba(5,4,5,0.7) 0%, rgba(5,4,5,0.35) 60%, transparent 100%)',
  }} />
);

// 1 ─ move faster / slow down  (speaker left)
const FastSlow: React.FC<{ s: number }> = ({ s }) => {
  const end = at(1);
  if (s < at(0) || s > end + 0.4) return null;
  const out = EASE.in(Math.min(1, Math.max(0, (s - end + 0.2) / 0.4)));
  const fastK = EASE.out(Math.min(1, Math.max(0, (s - M.move + 0.12) / 0.35)));
  const strike = ramp(s, M.now - 0.1, 0.35, EASE.inOut);
  const slowK = Math.min(1, Math.max(0, (s - M.slow + 0.06) / 0.9));
  const spacing = 0.7 * (1 - EASE.out(slowK)) - 0.03;
  const x0 = 900;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateX(${out * -80}px)` }}>
      <Eyebrow s={s} t={M.companies - 0.1} text="THE COMPANIES" x={x0} y={250} />
      <div style={{ position: 'absolute', left: x0, top: 300, transform: `translateX(${(1 - fastK) * 700}px) skewX(${-12 * (1 - fastK) - 4}deg)`, opacity: fastK }}>
        {[0.12, 0.25, 0.4].map((o, i) => fastK < 1 && (
          <div key={i} style={{ position: 'absolute', left: -120 - i * 60, top: 40 + i * 42, width: 160 + i * 80, height: 3, background: `rgba(255,255,255,${o * (1 - fastK)})` }} />
        ))}
        <div style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 150, letterSpacing: '-0.05em', color: strike > 0 ? 'rgba(255,255,255,0.45)' : C.ink, lineHeight: 1 }}>
          MOVE<br />FASTER
        </div>
        <div style={{ position: 'absolute', left: -10, top: 132, width: 640 * strike, height: 12, background: C.red, boxShadow: `0 0 24px ${C.red}`, transform: 'rotate(-3deg)' }} />
      </div>
      {s >= M.slow - 0.06 && (
        <div style={{ position: 'absolute', left: x0, top: 640, opacity: Math.min(1, slowK * 3) }}>
          <div style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 150, letterSpacing: `${spacing}em`, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap', filter: `blur(${(1 - EASE.out(slowK)) * 6}px)` }}>
            SLOW <Hero size={170}>down.</Hero>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// 2 ─ OpenAI, Anthropic, "We must pace the frontier"  (speaker right; paper board left)
const Players: React.FC<{ s: number }> = ({ s }) => {
  const a = at(1), b = at(2);
  if (s < a - 0.2 || s > b + 0.5) return null;
  return (
    <AbsoluteFill>
      <Paper s={s} at={a + 0.32} out={b - 0.15} x={70} y={90} w={980} h={900} rot={-1.2} seed={3} from="left">
        <div style={{ position: 'absolute', left: 36, top: 30, fontFamily: FONT.type, fontSize: 22, color: '#5b5140', letterSpacing: '0.08em' }}>FIG. 1  THE FRONTIER LABS</div>
        <Cutout s={s} at={M.openai - 0.05} src="coldopen/cut_altman.png" x={-10} y={120} h={520} rot={-3} />
        <Cutout s={s} at={M.anthropic - 0.05} src="coldopen/cut_dario.png" x={430} y={96} h={540} rot={2.5} />
        <Strip s={s} at={M.openai + 0.1} text="OPENAI" x={90} y={600} size={34} rot={-2} />
        <Strip s={s} at={M.anthropic + 0.1} text="ANTHROPIC" x={560} y={606} size={34} rot={1.5} />
      </Paper>
      {s >= M.pacing - 0.2 && (
        <Paper s={s} at={M.pacing - 0.2} out={b - 0.15} x={90} y={700} w={990} h={230} rot={1.2} seed={11} tone="#E9E0CB" from="down">
          <div style={{ position: 'absolute', left: 40, top: 34, fontFamily: FONT.sans, fontWeight: 900, fontSize: 60, letterSpacing: '-0.02em', color: C.paperInk, transform: 'scaleX(0.88)', transformOrigin: 'left', whiteSpace: 'nowrap' }}>
            WE MUST <span style={{ position: 'relative', display: 'inline-block' }}>PACE
              <span style={{ position: 'absolute', left: -4, right: -4, bottom: -6, height: 11, background: C.paperRed, borderRadius: 3, transformOrigin: 'left', transform: `scaleX(${ramp(s, M.pacing + 0.05, 0.35)}) rotate(-0.8deg)` }} />
            </span> THE FRONTIER
          </div>
          <div style={{ position: 'absolute', left: 44, top: 150, fontFamily: FONT.type, fontSize: 26, color: '#4d4436' }}>Dario Amodei, CEO of Anthropic</div>
        </Paper>
      )}
    </AbsoluteFill>
  );
};

// 3 ─ full frame: things get interesting, better safety
const Interesting: React.FC<{ s: number }> = ({ s }) => {
  const a = at(2), b = at(3);
  if (s < a || s > b + 0.3) return null;
  const k = pulse(s, M.biggest - 0.2, b + 0.1, 0.5, 0.4);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="left" />
      <Eyebrow s={s} t={M.biggest - 0.1} out={b + 0.1} text="THE BIGGEST AI COMPANIES" x={120} y={560} />
      <div style={{ position: 'absolute', left: 116, top: 610, opacity: pulse(s, M.safety - 0.35, b + 0.1, 0.4), transform: `translateY(${(1 - ramp(s, M.safety - 0.35, 0.5)) * 30}px)` }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 84, color: C.ink, letterSpacing: '-0.02em' }}>need better </span>
        <Hero size={150}>safety.</Hero>
      </div>
    </AbsoluteFill>
  );
};

// 4 ─ card: another argument, at the exact same time
const SameTime: React.FC<{ s: number }> = ({ s }) => {
  const a = at(3), b = at(4);
  if (s < a || s > b + 0.2) return null;
  const k = pulse(s, M.another, b, 0.35, 0.25);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', opacity: k }}>
      <div style={{ padding: '14px 30px', borderRadius: 40, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(20px)' }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 28, letterSpacing: '0.3em', color: C.ink }}>AT THE EXACT SAME TIME</span>
      </div>
    </div>
  );
};

// 5 ─ the map: China, and what if America slows down  (speaker pip)
const MAPW = 1780, MAPH = 950;
const ChinaMap: React.FC<{ s: number }> = ({ s }) => {
  const a = at(4), b = at(5);
  const { proj } = useProject(MAPW, MAPH);
  if (s < a - 0.2 || s > b + 0.5) return null;
  const cn = proj([104, 34]), us = proj([-98, 39]);
  const drift = (s - a) * 6;
  return (
    <AbsoluteFill>
      <Paper s={s} at={a - 0.1} out={b - 0.2} x={70} y={65} w={MAPW} h={MAPH} rot={0.4} seed={21} from="up">
        <div style={{ position: 'absolute', inset: 0, transform: `scale(${1.02 + (s - a) * 0.008}) translateX(${-drift}px)` }}>
          <WorldMap w={MAPW} h={MAPH} s={s} lit={[{ id: '156', at: M.china1 }]} />
          <Pin s={s} at={M.china1 + 0.05} x={cn[0]} y={cn[1]} />
          <Pin s={s} at={M.america} x={us[0]} y={us[1]} />
          <RedString s={s} at={M.america + 0.25} a={[us[0], us[1] - 50]} b={[cn[0], cn[1] - 50]} sag={-220} dur={0.8} />
          <Stamp s={s} at={M.china1 + 0.3} text="CHINA" x={cn[0] + 40} y={cn[1] + 130} size={72} rot={-7} />
          <Strip s={s} at={M.slows - 0.05} text="SLOWS DOWN?" x={us[0] - 150} y={us[1] + 40} size={34} rot={-2} />
          <Stamp s={s} at={M.doesnt} text="DOESN'T" x={cn[0] + 60} y={cn[1] + 240} size={56} rot={5} color={C.paperInk} />
        </div>
        <div style={{ position: 'absolute', left: 40, top: 30, fontFamily: FONT.type, fontSize: 24, color: '#5b5140', letterSpacing: '0.08em' }}>FIG. 2  THE OTHER ARGUMENT</div>
      </Paper>
    </AbsoluteFill>
  );
};

// 6 ─ calls to slow AI rejected; the lead  (speaker left)
const Rejected: React.FC<{ s: number }> = ({ s }) => {
  const a = at(5), b = at(6);
  if (s < a - 0.1 || s > b + 0.4) return null;
  const out = EASE.in(Math.min(1, Math.max(0, (s - b + 0.2) / 0.4)));
  const race = ramp(s, M.arguing, 0.6);
  const lead = ramp(s, M.lead - 0.15, 0.7, EASE.inOut);
  const usW = 520 + 180 * lead, cnW = 520 + 40 * lead;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Paper s={s} at={a} x={900} y={120} w={900} h={250} rot={-1.4} seed={31} tone="#E9E0CB" from="right">
        <Strip s={s} at={M.he + 0.05} text="CALLS TO SLOW AI DEVELOPMENT" x={40} y={40} size={38} cps={24} bg="transparent" rot={0} />
        <div style={{ position: 'absolute', left: 44, top: 120, fontFamily: FONT.type, fontSize: 24, color: '#5b5140' }}>FILED UNDER: THE AI RACE</div>
        <Stamp s={s} at={M.development + 0.15} text="REJECTED" x={610} y={150} size={80} rot={-9} />
      </Paper>
      <div style={{ position: 'absolute', left: 930, top: 520, width: 860, opacity: race, transform: `translateY(${(1 - race) * 30}px)` }}>
        {[['UNITED STATES', usW, C.red], ['CHINA', cnW, 'rgba(255,255,255,0.55)']].map(([name, w, col], i) => (
          <div key={i} style={{ marginBottom: 46 }}>
            <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 24, letterSpacing: '0.3em', color: C.muted, marginBottom: 14 }}>{name}</div>
            <div style={{ height: 22, width: 780, borderRadius: 11, background: 'rgba(255,255,255,0.07)', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: (w as number) * race, borderRadius: 11, background: col as string, boxShadow: i === 0 ? `0 0 30px ${C.red}` : 'none' }} />
            </div>
          </div>
        ))}
        {lead > 0.05 && (
          <div style={{ position: 'absolute', left: cnW, top: 222, width: (usW - cnW), opacity: lead }}>
            <div style={{ borderTop: '2px solid rgba(255,255,255,0.7)', height: 12, borderLeft: '2px solid rgba(255,255,255,0.7)', borderRight: '2px solid rgba(255,255,255,0.7)' }} />
            <div style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, letterSpacing: '0.3em', color: C.ink, marginTop: 10, textAlign: 'center', marginLeft: -40, marginRight: -40 }}>LEAD</div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// 7 ─ full frame: bizarre
const Bizarre: React.FC<{ s: number }> = ({ s }) => {
  const a = at(6), b = at(7);
  if (s < a || s > b + 0.2) return null;
  const k = pulse(s, M.bizarre - 0.25, b, 0.4, 0.25);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="bottom" />
      <div style={{ position: 'absolute', left: 120, bottom: 110, opacity: k, transform: `translateY(${(1 - ramp(s, M.bizarre - 0.25, 0.5)) * 40}px)` }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 30, letterSpacing: '0.34em', color: C.muted, marginBottom: 6 }}>THIS IS A</div>
        <Hero size={210}>bizarre</Hero>
        <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 120, color: C.ink, letterSpacing: '-0.04em', marginLeft: 30 }}>situation.</span>
      </div>
    </AbsoluteFill>
  );
};

// 8 ─ three positions, one red string  (speaker pip)
const CARDS = [
  { x: 110, y: 110, head: 'THE PEOPLE BUILDING IT', quote: '"we need to be careful"', at: 'building', q: 'careful', n: '01', rot: -2 },
  { x: 1000, y: 150, head: 'THE PEOPLE RUNNING COUNTRIES', quote: '"we can\'t afford to lose the race"', at: 'running', q: 'lose', n: '02', rot: 1.6 },
  { x: 480, y: 590, head: 'CHINA', quote: '"its own interests"', at: 'china4', q: 'interests', n: '03', rot: -1 },
] as const;
const Triangle: React.FC<{ s: number }> = ({ s }) => {
  const a = at(7), b = at(8);
  if (s < a - 0.1 || s > b + 0.5) return null;
  const out = EASE.in(Math.min(1, Math.max(0, (s - b + 0.15) / 0.45)));
  const pin = (c: (typeof CARDS)[number]): [number, number] => [c.x + 400, c.y + 22];
  const t = (k: keyof typeof M) => M[k] as number;
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.06})` }}>
      {CARDS.map((c, i) => (
        <Paper key={i} s={s} at={t(c.at as keyof typeof M) - 0.25} x={c.x} y={c.y} w={800} h={330} rot={c.rot} seed={40 + i} tone={i === 2 ? '#E3D6BA' : C.paper} from={i === 1 ? 'right' : i === 2 ? 'down' : 'left'}>
          <div style={{ position: 'absolute', left: 40, top: 60, fontFamily: FONT.type, fontSize: 24, color: '#5b5140' }}>{c.n}</div>
          <div style={{ position: 'absolute', left: 40, top: 100, fontFamily: FONT.sans, fontWeight: 900, fontSize: i === 2 ? 96 : 52, letterSpacing: '-0.02em', color: C.paperInk, transform: 'scaleX(0.92)', transformOrigin: 'left', lineHeight: 1 }}>{c.head}</div>
          <Strip s={s} at={t(c.q as keyof typeof M) - 0.3} text={c.quote} x={40} y={i === 2 ? 220 : 200} size={32} cps={34} />
        </Paper>
      ))}
      <RedString s={s} at={M.running + 0.15} a={pin(CARDS[0])} b={pin(CARDS[1])} sag={70} />
      <RedString s={s} at={M.china4 + 0.15} a={pin(CARDS[1])} b={pin(CARDS[2])} sag={50} />
      <RedString s={s} at={M.china4 + 0.4} a={pin(CARDS[2])} b={pin(CARDS[0])} sag={50} />
      {CARDS.map((c, i) => <Pin key={i} s={s} at={t(c.at as keyof typeof M) + 0.2} x={pin(c)[0]} y={pin(c)[1]} />)}
    </AbsoluteFill>
  );
};

// 9 ─ so what happens next?
const Next: React.FC<{ s: number }> = ({ s }) => {
  const a = at(8), b = at(9);
  if (s < a || s > b + 0.3) return null;
  const k = pulse(s, M.what - 0.15, b + 0.15, 0.3, 0.3);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Scrim k={k} side="center" />
      <div style={{ opacity: k, textAlign: 'center', transform: `scale(${0.96 + 0.04 * ramp(s, M.what - 0.15, 0.6)})` }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 130, letterSpacing: '-0.045em', color: C.ink }}>What happens </span>
        <span style={{ opacity: ramp(s, M.next - 0.08, 0.3) }}><Hero size={190}>next?</Hero></span>
      </div>
    </AbsoluteFill>
  );
};

// 10 ─ governance, then the title
const Governance: React.FC<{ s: number }> = ({ s }) => {
  const a = at(9);
  if (s < a || s > TL.talk.end + 0.2) return null;
  const k = pulse(s, M.governance - 0.2, TL.talk.end + 0.1, 0.4, 0.3);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 952, textAlign: 'center', opacity: k }}>
      <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 30, letterSpacing: '0.4em', color: C.ink }}>AI GOVERNANCE</span>
    </div>
  );
};

export const EndTitle: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const t0 = TL.talk.end;
  const body = (TL as any).body;
  if (s < t0 - 0.05 || (body && s > TL.total + 0.1)) return null;
  const leave = body ? EASE.in(Math.min(1, Math.max(0, (s - (TL.total - 0.6)) / 0.6))) : 0;
  const words = ['Why', 'AI', 'governance'];
  const sheen = ((s - t0 - 0.8) / 1.6) * 2400 - 600;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center', opacity: 1 - leave, filter: leave > 0 ? `blur(${leave * 14}px)` : undefined, transform: `scale(${(1.04 - 0.04 * EASE.out(Math.min(1, (s - t0) / 3.5))) * (1 + leave * 0.25)})` }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 26, letterSpacing: '0.6em', color: C.muted, marginBottom: 26, opacity: ramp(s, t0 + 0.05, 0.6), marginRight: '-0.6em' }}>EPISODE 01</div>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          {words.map((w, i) => {
            const k = ramp(s, t0 + 0.02 + i * 0.09, 0.7);
            return (
              <span key={w} style={{
                display: 'inline-block', margin: '0 0.12em', fontFamily: FONT.sans, fontWeight: 900, fontSize: 170, letterSpacing: '-0.05em',
                color: C.ink, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, filter: k < 1 ? `blur(${(1 - k) * 16}px)` : undefined, lineHeight: 1,
              }}>{w}</span>
            );
          })}
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'overlay',
            background: `linear-gradient(100deg, transparent ${sheen - 200}px, rgba(255,255,255,0.9) ${sheen}px, transparent ${sheen + 200}px)`,
          }} />
        </div>
        <div style={{ marginTop: 6, opacity: ramp(s, t0 + 0.35, 0.6), transform: `translateY(${(1 - ramp(s, t0 + 0.35, 0.8)) * 30}px)` }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 96, color: 'rgba(255,255,255,0.86)', letterSpacing: '-0.02em' }}>is </span>
          <Hero size={200}>necessary.</Hero>
        </div>
        <div style={{ marginTop: 70, fontFamily: FONT.sans, fontWeight: 500, fontSize: 22, letterSpacing: '0.5em', color: C.dim, opacity: ramp(s, t0 + 1.0, 0.8), marginRight: '-0.5em' }}>ROZGAAR RHYTHMS</div>
      </div>
    </AbsoluteFill>
  );
};

export const Talk: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  if (s < TL.talk.start - 0.1) return null;
  return (
    <AbsoluteFill>
      <PaperDefs />
      <FastSlow s={s} />
      <Players s={s} />
      <Rejected s={s} />
      <SameTime s={s} />
      <Triangle s={s} />
    </AbsoluteFill>
  );
};

/** Layers that sit on top of the speaker (type over the full frame, the map under the pip). */
export const TalkOver: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  if (s < TL.talk.start - 0.1) return null;
  return (
    <AbsoluteFill>
      <Interesting s={s} />
      <Bizarre s={s} />
      <Next s={s} />
      <Governance s={s} />
    </AbsoluteFill>
  );
};

/** The map covers the stage, so it sits between the glow and the pip speaker. */
export const TalkUnder: React.FC = () => {
  const f = useCurrentFrame();
  const s = f / FPS;
  if (s < TL.talk.start - 0.1) return null;
  return <AbsoluteFill><PaperDefs /><ChinaMap s={s} /></AbsoluteFill>;
};
