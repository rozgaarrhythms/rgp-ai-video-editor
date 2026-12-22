import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS, TL, hash, pulse, ramp } from './theme';
import { Hero } from './act1';
import { Eyebrow, Scrim } from './talk';
import { Speaker, Spk } from './speaker';
import { Paper, PaperDefs, Pin, RedString, Stamp, Strip, WorldMap, useProject } from './vox';

/**
 * EP1 body: everything after the approved cold open, in its vocabulary.
 * Scene windows and layouts come from timeline.body.scenes; every entrance is a
 * word mark from his own whisper timings (timeline.body.marks).
 */
const B = (TL as any).body as {
  start: number; talkEnd: number; end: number; endScreen: number; cuts: number[];
  marks: Record<string, number>; scenes: { id: string; start: number; end: number; spk: Spk }[];
  face: [number, number, number][];
};
const M = B.marks;
const W_ = (id: string) => B.scenes.find((x) => x.id === id)!;
const inScene = (s: number, id: string, pre = 0.2, post = 0.5) => {
  const w = W_(id);
  return s >= w.start - pre && s <= w.end + post;
};
const leaving = (s: number, id: string, d = 0.4) => EASE.in(Math.min(1, Math.max(0, (s - (W_(id).end - d * 0.5)) / d)));

const Glass: React.FC<{ x: number; y: number; w: number; h: number; k: number; children?: React.ReactNode; hot?: boolean; r?: number }> = ({
  x, y, w, h, k, children, hot, r = 26,
}) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: r, overflow: 'hidden',
    opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 40}px) scale(${0.94 + 0.06 * k})`,
    background: hot ? 'rgba(240,49,61,0.16)' : 'rgba(255,255,255,0.055)', backdropFilter: 'blur(24px)',
    border: `1.5px solid ${hot ? 'rgba(240,49,61,0.7)' : 'rgba(255,255,255,0.14)'}`,
    boxShadow: hot ? '0 0 60px rgba(240,49,61,0.35), inset 0 1px 0 rgba(255,255,255,0.2)' : '0 30px 80px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.14)',
  }}>{children}</div>
);

const label = (size: number, color = C.ink, weight = 700, ls = '0.02em'): React.CSSProperties => ({
  fontFamily: FONT.sans, fontWeight: weight, fontSize: size, color, letterSpacing: ls, lineHeight: 1.05,
});

const Strike: React.FC<{ k: number; color?: string; top?: string }> = ({ k, color = C.red, top = '52%' }) => (
  <div style={{ position: 'absolute', left: -8, top, height: 10, width: `calc(${k * 100}% + 16px)`, background: color, boxShadow: `0 0 20px ${color}`, transform: 'rotate(-2deg)', borderRadius: 4 }} />
);

// 1 ─ not banning, not stopping: who gets to decide?  (speaker left)
const Decide: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'decide', 0)) return null;
  const out = leaving(s, 'decide');
  const up = ramp(s, M.bigger - 0.2, 0.6, EASE.inOut);
  const row = (t: number, text: string, size: number, y: number) => {
    const k = ramp(s, t - 0.15, 0.45);
    return (
      <div style={{ position: 'absolute', left: 900, top: y - up * 120, opacity: k * (1 - up * 0.65), transform: `translateX(${(1 - k) * 60}px)` }}>
        <div style={{ position: 'relative', display: 'inline-block', ...label(size, C.ink, 900, '-0.04em') }}>
          {text}<Strike k={ramp(s, t + 0.35, 0.3, EASE.inOut)} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Eyebrow s={s} t={B.start + 0.5} text="AI GOVERNANCE IS NOT ABOUT" x={904} y={230 - up * 120} />
      {row(M.banning, 'BANNING AI', 116, 290)}
      {row(M.stopping, 'STOPPING INNOVATION', 80, 430)}
      <div style={{ position: 'absolute', left: 900, top: 560, opacity: ramp(s, M.decide - 0.55, 0.5), transform: `translateY(${(1 - ramp(s, M.decide - 0.55, 0.6)) * 40}px)` }}>
        <div style={label(96, C.ink, 900, '-0.04em')}>Who gets to</div>
        <div style={{ opacity: ramp(s, M.decide - 0.08, 0.35) }}><Hero size={200}>decide?</Hero></div>
      </div>
    </AbsoluteFill>
  );
};

// 2 ─ what AI can do now  (speaker right)
const CAPS = [
  { k: 'software', t: 'WRITE SOFTWARE' }, { k: 'browsers', t: 'OPERATE BROWSERS' },
  { k: 'analyze', t: 'ANALYZE INFORMATION' }, { k: 'databases', t: 'USE DATABASES' },
];
const CapArt: React.FC<{ i: number; s: number; t: number }> = ({ i, s, t }) => {
  const e = Math.max(0, s - t);
  if (i === 0) return (
    <div style={{ position: 'absolute', left: 30, top: 30 }}>
      {[0.8, 0.55, 0.7, 0.4, 0.62].map((w, j) => (
        <div key={j} style={{ display: 'flex', gap: 10, marginBottom: 14, marginLeft: j % 2 ? 36 : 0 }}>
          <div style={{ height: 12, width: 60 * w * Math.min(1, Math.max(0, e * 3 - j * 0.4)), background: C.red, borderRadius: 6, opacity: 0.85 }} />
          <div style={{ height: 12, width: 220 * w * Math.min(1, Math.max(0, e * 3 - j * 0.4 - 0.2)), background: 'rgba(255,255,255,0.5)', borderRadius: 6 }} />
        </div>
      ))}
    </div>
  );
  if (i === 1) {
    const cx = 60 + Math.min(1, e / 0.8) * 230, cy = 120 - Math.min(1, e / 0.8) * 40;
    const clickK = e > 0.85 ? Math.min(1, (e - 0.85) / 0.4) : 0;
    return (
      <div style={{ position: 'absolute', left: 30, top: 26, width: 380, height: 150, borderRadius: 12, border: '1.5px solid rgba(255,255,255,0.25)', overflow: 'hidden' }}>
        <div style={{ height: 26, background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 10 }}>
          {[0, 1, 2].map((j) => <div key={j} style={{ width: 8, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.4)' }} />)}
          <div style={{ marginLeft: 14, height: 10, width: 200, borderRadius: 5, background: 'rgba(255,255,255,0.2)' }} />
        </div>
        <div style={{ position: 'absolute', left: 250, top: 70, width: 100, height: 34, borderRadius: 8, background: clickK > 0 ? C.red : 'rgba(255,255,255,0.18)' }} />
        {clickK > 0 && <div style={{ position: 'absolute', left: cx - 30 * clickK, top: cy - 30 * clickK, width: 60 * clickK, height: 60 * clickK, borderRadius: '50%', border: `2px solid rgba(255,255,255,${1 - clickK})` }} />}
        <svg style={{ position: 'absolute', left: cx, top: cy }} width={22} height={28}><path d="M2 2 L2 22 L8 16 L12 26 L16 24 L12 14 L20 14 Z" fill="#fff" stroke="#000" strokeWidth={1.5} /></svg>
      </div>
    );
  }
  if (i === 2) return (
    <div style={{ position: 'absolute', left: 36, bottom: 70, display: 'flex', gap: 14, alignItems: 'flex-end', height: 120 }}>
      {[0.4, 0.75, 0.55, 1, 0.68, 0.85].map((h, j) => (
        <div key={j} style={{ width: 34, height: 120 * h * EASE.out(Math.min(1, Math.max(0, (e - j * 0.07) / 0.5))), borderRadius: 6, background: j === 3 ? C.red : 'rgba(255,255,255,0.45)' }} />
      ))}
    </div>
  );
  const scan = Math.floor(e * 6) % 5;
  return (
    <div style={{ position: 'absolute', left: 30, top: 30, width: 380 }}>
      {[0, 1, 2, 3, 4].map((j) => (
        <div key={j} style={{ display: 'flex', gap: 8, marginBottom: 8, opacity: Math.min(1, Math.max(0, e * 4 - j * 0.5)) }}>
          {[70, 140, 100].map((w, c) => <div key={c} style={{ height: 18, width: w, borderRadius: 4, background: j === scan && e > 0.3 ? 'rgba(240,49,61,0.8)' : 'rgba(255,255,255,0.16)' }} />)}
        </div>
      ))}
    </div>
  );
};
const Capable: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'capable')) return null;
  const out = leaving(s, 'capable');
  const shrink = ramp(s, M.agents - 0.3, 0.6, EASE.inOut);
  const toggle = ramp(s, M.do - 0.1, 0.45, EASE.inOut);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Eyebrow s={s} t={M.think} text="WHAT AI CAN DO NOW" x={100} y={110} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1060, height: 1080, transform: `translateY(${-shrink * 40}px) scale(${1 - shrink * 0.12})`, transformOrigin: '50% 20%', opacity: 1 - shrink * 0.35 }}>
        {CAPS.map((c, i) => {
          const t = M[c.k] - 0.2;
          const k = EASE.spring(Math.min(1, Math.max(0, (s - t) / 0.5)));
          if (s < t) return null;
          return (
            <Glass key={c.k} x={100 + (i % 2) * 470} y={170 + Math.floor(i / 2) * 330} w={440} h={300} k={k} hot={i === 3 && false}>
              <CapArt i={i} s={s} t={t} />
              <div style={{ position: 'absolute', left: 30, bottom: 26, ...label(28, C.ink, 700, '0.12em') }}>{c.t}</div>
            </Glass>
          );
        })}
      </div>
      {s >= M.agents - 0.3 && (
        <div style={{ position: 'absolute', left: 100, top: 870, opacity: ramp(s, M.agents - 0.3, 0.4), display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ ...label(34, toggle > 0.5 ? C.dim : C.ink, 700, '0.14em') }}>ANSWERS</span>
          <div style={{ position: 'relative', width: 150, height: 70, borderRadius: 35, background: toggle > 0.5 ? C.red : 'rgba(255,255,255,0.14)', boxShadow: toggle > 0.5 ? `0 0 40px ${C.red}` : 'none' }}>
            <div style={{ position: 'absolute', top: 7, left: 7 + toggle * 80, width: 56, height: 56, borderRadius: 28, background: '#fff' }} />
          </div>
          <span style={{ ...label(34, toggle > 0.5 ? C.ink : C.dim, 900, '0.14em') }}>ACTS</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// 3 ─ the incident file  (speaker pip; full-stage paper)
const Incident: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'incident', 0.3)) return null;
  const w = W_('incident');
  const n = Math.round(1200 * EASE.out(Math.min(1, Math.max(0, (s - (M.openai + 0.6)) / 1.4))));
  const around = ramp(s, M.restrictions + 0.1, 0.9, EASE.inOut);
  return (
    <AbsoluteFill>
      <Paper s={s} at={w.start + 0.3} out={w.end - 0.2} x={80} y={70} w={1320} h={940} rot={-0.6} seed={51} from="up">
        <div style={{ position: 'absolute', left: 44, top: 34, fontFamily: FONT.type, fontSize: 24, color: '#5b5140', letterSpacing: '0.08em' }}>FIG. 3  INCIDENT FILE</div>
        <Strip s={s} at={M.already} text="AI SYSTEMS FOUND WAYS AROUND RESTRICTIONS" x={44} y={90} size={32} cps={40} bg="transparent" rot={0} />
        {/* the barrier and the path that goes around it */}
        <svg style={{ position: 'absolute', left: 60, top: 170 }} width={560} height={300}>
          <rect x={260} y={20} width={22} height={240} fill={C.paperInk} opacity={ramp(s, M.restrictions - 0.2, 0.3)} />
          <path d="M20 150 L200 150 Q240 150 240 300 L300 300 Q330 300 330 150 L540 150" fill="none" stroke={C.paperRed} strokeWidth={6}
            strokeLinecap="round" pathLength={1} strokeDasharray={`${around} 1`} />
          {around > 0.98 && <path d="M520 136 L545 150 L520 164" fill="none" stroke={C.paperRed} strokeWidth={6} strokeLinecap="round" />}
        </svg>
        <Stamp s={s} at={M.expect} text="UNEXPECTED" x={440} y={500} size={60} rot={-6} />
        {/* the proof: a clipping from the CNN broadcast */}
        {s >= M.openai - 0.2 && (
          <div style={{
            position: 'absolute', left: 700, top: 150, width: 560, background: '#F4EFE3', padding: 14, paddingBottom: 54,
            transform: `rotate(2.2deg) translateY(${(1 - EASE.spring(Math.min(1, (s - M.openai + 0.2) / 0.5))) * 80}px)`,
            boxShadow: '0 16px 30px rgba(0,0,0,0.35)',
          }}>
            <Img src={staticFile('coldopen/cnn_still.jpg')} style={{ width: '100%', filter: 'grayscale(0.85) contrast(1.1) sepia(0.2)' }} />
            <div style={{ position: 'absolute', left: 16, bottom: 14, fontFamily: FONT.type, fontSize: 22, color: '#4d4436' }}>CNN, SEPT 2026</div>
            <div style={{ position: 'absolute', left: 220, top: -16, width: 130, height: 34, background: 'rgba(230,220,170,0.75)', transform: 'rotate(-4deg)' }} />
          </div>
        )}
        <Strip s={s} at={M.openai + 0.1} text="OPENAI × HUGGING FACE" x={720} y={560} size={36} rot={-1.5} />
        {[['COMMUNICATE', M.communicate], ['ACCESS EXTERNAL SYSTEMS', M.external], ['DURING CYBER EVALUATIONS', M.cyber]].map(([t, at], i) => (
          <div key={i} style={{ position: 'absolute', left: 60, top: 640 + i * 78, display: 'flex', alignItems: 'center', gap: 20, opacity: ramp(s, (at as number) - 0.1, 0.3) }}>
            <div style={{ width: 44, height: 44, border: `4px solid ${C.paperInk}`, position: 'relative' }}>
              <svg width={60} height={60} style={{ position: 'absolute', left: -2, top: -14 }}>
                <path d="M6 30 L22 46 L54 6" fill="none" stroke={C.paperRed} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={`${ramp(s, (at as number) + 0.1, 0.3)} 1`} />
              </svg>
            </div>
            <span style={{ fontFamily: FONT.type, fontSize: 34, color: C.paperInk }}>{t}</span>
          </div>
        ))}
        {s >= M.openai + 0.5 && (
          <div style={{ position: 'absolute', left: 820, top: 660, transform: 'rotate(-1.5deg)', opacity: ramp(s, M.openai + 0.5, 0.3) }}>
            <div style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, color: C.paperRed, letterSpacing: '-0.04em', lineHeight: 1 }}>{n.toLocaleString('en-US')}</div>
            <div style={{ fontFamily: FONT.type, fontSize: 26, color: C.paperInk, marginTop: 8 }}>AI agents in the "collective", per CNN</div>
          </div>
        )}
      </Paper>
    </AbsoluteFill>
  );
};

// 4 ─ not a weird answer: a system acting on a goal  (full)
const Goal: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'goal', 0, 0.3)) return null;
  const w = W_('goal');
  const k = pulse(s, M.chatbot - 0.3, w.end + 0.1, 0.45, 0.35);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="left" />
      <div style={{ position: 'absolute', left: 120, top: 380, opacity: k }}>
        <div style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.5 * ramp(s, M.system - 0.2, 0.3) }}>
          <span style={label(64, C.muted, 500, '-0.01em')}>Not a chatbot giving a </span>
          <span style={{ ...label(64, C.ink, 700, '-0.01em'), opacity: ramp(s, M.weird - 0.1, 0.3) }}>weird answer.</span>
          <Strike k={ramp(s, M.system - 0.25, 0.35, EASE.inOut)} />
        </div>
        <div style={{ marginTop: 40, opacity: ramp(s, M.system - 0.15, 0.4), transform: `translateY(${(1 - ramp(s, M.system - 0.15, 0.5)) * 30}px)` }}>
          <span style={label(96, C.ink, 900, '-0.04em')}>A system acting on a </span>
          <span style={{ opacity: ramp(s, M.goal - 0.1, 0.3) }}><Hero size={170}>goal.</Hero></span>
        </div>
      </div>
      {/* the reticle locks on the word */}
      {s > M.goal && (
        <svg style={{ position: 'absolute', left: 1225, top: 505, overflow: 'visible' }} width={10} height={10}>
          {[0, 90, 180, 270].map((a) => {
            const r = 150 - 60 * ramp(s, M.goal, 0.4);
            return <g key={a} transform={`rotate(${a + 45 * (1 - ramp(s, M.goal, 0.4))})`}><path d={`M${r} -24 L${r} -${r} L24 -${r}`} fill="none" stroke={C.red} strokeWidth={4} opacity={k} /></g>;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// 5 ─ six questions  (speaker left)
const QS = [
  ['q_access', 'What can it access?'], ['q_change', 'What can it change?'], ['q_buy', 'What can it buy?'],
  ['q_connect', 'What systems can it connect to?'], ['q_stop', 'Who can stop it?'], ['q_accountable', 'Who is accountable?'],
] as const;
const Questions: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'questions')) return null;
  const out = leaving(s, 'questions');
  const active = QS.filter(([m]) => s >= M[m] - 0.15).length - 1;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Eyebrow s={s} t={M.act - 0.2} text="WHEN AI CAN ACT, ASK" x={904} y={120} />
      {QS.map(([m, q], i) => {
        const k = ramp(s, M[m] - 0.15, 0.35);
        if (k <= 0) return null;
        const hot = i >= 4;
        const on = i === active;
        return (
          <div key={m} style={{ position: 'absolute', left: 900, top: 180 + i * 128, display: 'flex', alignItems: 'baseline', gap: 26, opacity: k * (on ? 1 : 0.42), transform: `translateX(${(1 - k) * 50}px)` }}>
            <span style={{ ...label(40, hot ? C.red : C.dim, 700, '0') }}>{String(i + 1).padStart(2, '0')}</span>
            <span style={label(i === 3 ? 50 : 60, C.ink, on ? 900 : 700, '-0.02em')}>{q}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 6 ─ bring it back to India  (pip; map)
const MAPW = 1780, MAPH = 950;
const India: React.FC<{ s: number }> = ({ s }) => {
  const { proj } = useProject(MAPW, MAPH);
  if (!inScene(s, 'india', 0.3)) return null;
  const w = W_('india');
  const ind = proj([79, 22]), sv = proj([-122, 37.4]);
  const push = ramp(s, M.affected - 0.3, 1.4, EASE.inOut);
  return (
    <AbsoluteFill>
      <Paper s={s} at={w.start + 0.3} out={w.end - 0.2} x={70} y={65} w={MAPW} h={MAPH} rot={-0.4} seed={61} from="up">
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${ind[0]}px ${ind[1]}px`, transform: `scale(${1.02 + push * 1.25})` }}>
          <WorldMap w={MAPW} h={MAPH} s={s} lit={[{ id: '356', at: M.india1 - 0.1 }]} />
          <Pin s={s} at={M.india1} x={ind[0]} y={ind[1]} />
          <Pin s={s} at={M.valley - 0.1} x={sv[0]} y={sv[1]} />
          <RedString s={s} at={M.valley + 0.15} a={[sv[0], sv[1] - 50]} b={[ind[0], ind[1] - 50]} sag={-260} dur={0.8} />
          {s < M.affected && <Strip s={s} at={M.valley - 0.05} text="SILICON VALLEY" x={sv[0] - 120} y={sv[1] + 30} size={30} rot={-2} />}
        </div>
        <Stamp s={s} at={M.india1 + 0.25} text="INDIA" x={ind[0] + (push > 0 ? 0 : 90)} y={ind[1] + 150 + push * 120} size={70 + push * 20} rot={-6} />
        <Strip s={s} at={M.affected} text="DEEPLY AFFECTED BY WHAT HAPPENS NEXT" x={120} y={820} size={36} rot={-1} />
        <div style={{ position: 'absolute', left: 40, top: 30, fontFamily: FONT.type, fontSize: 24, color: '#5b5140', letterSpacing: '0.08em' }}>FIG. 4  BACK TO INDIA</div>
      </Paper>
    </AbsoluteFill>
  );
};

// 7 ─ India's framework, stated as the record states it  (speaker right)
const Framework: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'framework')) return null;
  const w = W_('framework');
  return (
    <AbsoluteFill>
      <Paper s={s} at={w.start} out={w.end - 0.15} x={90} y={90} w={960} h={900} rot={-1} seed={71} tone="#E9E0CB" from="left">
        <div style={{ position: 'absolute', left: 50, top: 44, fontFamily: FONT.type, fontSize: 24, color: '#5b5140', letterSpacing: '0.08em' }}>GOVERNMENT OF INDIA</div>
        <div style={{ position: 'absolute', left: 50, top: 90, fontFamily: FONT.sans, fontWeight: 900, fontSize: 64, color: C.paperInk, lineHeight: 1, transform: 'scaleX(0.92)', transformOrigin: 'left', letterSpacing: '-0.02em' }}>
          INDIA AI<br />GOVERNANCE<br />GUIDELINES
        </div>
        <Stamp s={s} at={M.february} text="FEB 2026" x={700} y={180} size={62} rot={8} />
        <div style={{ position: 'absolute', left: 50, top: 350, width: 860, height: 3, background: C.paperInk, opacity: 0.6 }} />
        {[['TECHNOLOGY & POLICY EXPERT COMMITTEE', M.committee - 1.4, 'recommended in Feb 2026, constituted Apr 2026'], ['AI SAFETY INSTITUTE', M.institute - 0.3, 'recommended in the guidelines']].map(([t, at, note], i) => (
          <div key={i} style={{ position: 'absolute', left: 50, top: 390 + i * 190 }}>
            <Strip s={s} at={at as number} text={t as string} x={0} y={0} size={i === 0 ? 30 : 38} cps={46} rot={0} />
            <div style={{ position: 'absolute', left: 6, top: 76, fontFamily: FONT.type, fontSize: 24, color: C.paperRed, whiteSpace: 'nowrap', opacity: ramp(s, (at as number) + 0.8, 0.4) }}>{note}</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 50, bottom: 40, fontFamily: FONT.type, fontSize: 22, color: '#5b5140', opacity: ramp(s, M.institute + 0.3, 0.5) }}>Source: Press Information Bureau, 15 Feb and 18 Apr 2026</div>
      </Paper>
    </AbsoluteFill>
  );
};

// 8 ─ the summit  (card)
const Summit: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'summit', 0, 0.2)) return null;
  const w = W_('summit');
  const a = pulse(s, M.summit - 0.4, w.end, 0.4, 0.3);
  const b = pulse(s, M.trusted - 0.2, w.end, 0.4, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', justifyContent: 'center', opacity: a }}>
        <div style={{ padding: '14px 34px', borderRadius: 40, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
          <span style={label(30, C.ink, 500, '0.3em')}>INDIA AI IMPACT SUMMIT</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 952, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 18, opacity: b }}>
        <span style={label(40, C.muted, 500, '0.02em')}>ideas around</span><Hero size={84}>trusted data</Hero>
      </div>
    </AbsoluteFill>
  );
};

// 9 ─ three different positions  (pip; paper columns)
const COLS = [
  { x: 90, head: 'UNITED STATES', at: 'america', items: [['america', 'Companies building frontier models']] },
  { x: 540, head: 'CHINA', at: 'china', items: [['china', 'Building its own AI ecosystem']] },
  { x: 990, head: 'INDIA', at: 'population', items: [['population', 'Massive population'], ['workforces', 'One of the largest tech workforces'], ['data1', 'Enormous amounts of data'], ['people1', 'Huge numbers affected by AI']] },
] as const;
const Compare: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'compare', 0.3)) return null;
  const w = W_('compare');
  return (
    <AbsoluteFill>
      {COLS.map((c, i) => (
        <Paper key={i} s={s} at={M[c.at] - (i === 2 ? 1.0 : 0.35)} out={w.end - 0.2} x={c.x} y={i === 2 ? 70 : 110} w={i === 2 ? 440 : 410} h={i === 2 ? 900 : 560}
          rot={[-1.5, 1.2, -0.6][i]} seed={80 + i} tone={i === 2 ? '#E9E0CB' : C.paper} from={i === 2 ? 'up' : 'down'}>
          <div style={{ position: 'absolute', left: 30, top: 40, fontFamily: FONT.type, fontSize: 22, color: '#5b5140' }}>{String(i + 1).padStart(2, '0')}</div>
          <div style={{ position: 'absolute', left: 30, top: 76, fontFamily: FONT.sans, fontWeight: 900, fontSize: i === 2 ? 84 : 52, color: i === 2 ? C.paperRed : C.paperInk, letterSpacing: '-0.02em', lineHeight: 1, transform: 'scaleX(0.92)', transformOrigin: 'left' }}>{c.head}</div>
          {c.items.map(([m, t], j) => (
            <div key={j} style={{ position: 'absolute', left: 30, right: 30, top: (i === 2 ? 200 : 170) + j * 160, opacity: ramp(s, M[m] - 0.2, 0.3), transform: `translateX(${(1 - ramp(s, M[m] - 0.2, 0.3)) * -20}px)` }}>
              <div style={{ width: 40, height: 5, background: C.paperRed, marginBottom: 14 }} />
              <div style={{ fontFamily: FONT.type, fontSize: 32, color: C.paperInk, lineHeight: 1.25 }}>{t}</div>
            </div>
          ))}
        </Paper>
      ))}
    </AbsoluteFill>
  );
};

// 10 ─ consumers or rule-makers  (full)
const Choice: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'choice', 0, 0.3)) return null;
  const w = W_('choice');
  const k = pulse(s, M.choice - 0.3, w.end + 0.1, 0.4, 0.35);
  const pick = ramp(s, M.rules1 - 0.2, 0.5, EASE.inOut);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="bottom" />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center', opacity: k }}>
        <div style={label(28, C.muted, 500, '0.34em')}>INDIA HAS A CHOICE</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 720, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 60, opacity: k }}>
        <div style={{ opacity: ramp(s, M.consumers - 0.25, 0.35) * (1 - pick * 0.6), transform: `scale(${1 - pick * 0.08})` }}>
          <span style={label(70, C.ink, 700, '-0.02em')}>Consumers of AI</span>
        </div>
        <div style={{ position: 'relative', width: 180, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.25)', opacity: ramp(s, M.consumers, 0.3) }}>
          <div style={{ position: 'absolute', top: -17, left: -20 + pick * 180, width: 40, height: 40, borderRadius: 20, background: pick > 0.5 ? C.red : '#fff', boxShadow: pick > 0.5 ? `0 0 30px ${C.red}` : 'none' }} />
        </div>
        <div style={{ opacity: ramp(s, M.rules1 - 0.4, 0.35), display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <span style={label(70, C.ink, 900, '-0.03em')}>Define the</span><Hero size={130}>rules</Hero>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 11 ─ safety, and also power  (speaker right)
const TILES = [['compute', 'COMPUTE'], ['data2', 'DATA'], ['information', 'INFORMATION'], ['build', 'BUILDING ON TOP'], ['protected', 'PROTECTION'], ['responsible', 'RESPONSIBILITY']] as const;
const Power: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'power')) return null;
  const out = leaving(s, 'power');
  const flip = ramp(s, M.power1 - 0.1, 0.45, EASE.inOut);
  const act = TILES.filter(([m]) => s >= M[m] - 0.15).length - 1;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 100, top: 110, perspective: 1200, opacity: ramp(s, M.safety2 - 0.3, 0.3) }}>
        <div style={{ position: 'relative', height: 170, transformStyle: 'preserve-3d', transform: `rotateX(${flip * 180}deg)` }}>
          <div style={{ position: 'absolute', backfaceVisibility: 'hidden', ...label(170, C.dim, 900, '-0.05em') }}>SAFETY</div>
          <div style={{ position: 'absolute', backfaceVisibility: 'hidden', transform: 'rotateX(180deg)', ...label(170, C.ink, 900, '-0.05em'), textShadow: `0 0 60px rgba(240,49,61,0.8)` }}>POWER</div>
        </div>
      </div>
      <Eyebrow s={s} t={M.compute - 0.4} text="WHO CONTROLS" x={104} y={330} />
      {TILES.map(([m, t], i) => {
        const k = EASE.spring(Math.min(1, Math.max(0, (s - M[m] + 0.15) / 0.45)));
        if (s < M[m] - 0.15) return null;
        return (
          <Glass key={m} x={100 + (i % 3) * 310} y={390 + Math.floor(i / 3) * 250} w={290} h={220} k={k} hot={i === act} r={22}>
            <div style={{ position: 'absolute', left: 24, top: 22, ...label(30, i === act ? C.red : C.dim, 700, '0') }}>{String(i + 1).padStart(2, '0')}</div>
            <div style={{ position: 'absolute', left: 24, bottom: 24, right: 20, ...label(t.length > 12 ? 26 : 32, C.ink, 800, '0.06em') }}>{t}</div>
          </Glass>
        );
      })}
    </AbsoluteFill>
  );
};

// 12 ─ who benefits  (card)
const Benefits: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'benefits', 0, 0.3)) return null;
  const w = W_('benefits');
  const k = pulse(s, M.slow - 0.4, w.end, 0.4, 0.3);
  const b = pulse(s, M.benefits - 0.3, w.end, 0.35, 0.3);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', justifyContent: 'center', opacity: k }}>
        <div style={{ padding: '14px 34px', borderRadius: 40, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
          <span style={label(28, C.ink, 500, '0.28em')}>AI COMPANIES ASK GOVERNMENTS TO SLOW DOWN</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 260, width: 1400, top: 700, height: 238, borderRadius: '0 0 34px 34px', overflow: 'hidden', opacity: b }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(5,4,5,0.9), transparent)' }} />
        <div style={{ position: 'absolute', left: 60, bottom: 40, display: 'flex', alignItems: 'baseline', gap: 20 }}>
          <span style={label(80, C.ink, 900, '-0.03em')}>Who</span><Hero size={130}>benefits?</Hero>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 13 ─ the compliance wall  (speaker left)
const RUNNERS = [['BIG LABS', null], ['SMALLER COMPANIES', 'smaller'], ['OPEN SOURCE', 'opensource']] as const;
const Barrier: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'barrier')) return null;
  const out = leaving(s, 'barrier');
  const wall = ramp(s, M.expensive + 0.2, 0.6, EASE.out);
  const t0 = W_('barrier').start;
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Paper s={s} at={t0 + 0.1} x={900} y={90} w={900} h={130} rot={-1} seed={91} tone="#E9E0CB" from="right">
        <Strip s={s} at={M.expensive - 0.3} text="EXPENSIVE SAFETY REQUIREMENTS" x={30} y={30} size={38} cps={40} bg="transparent" rot={0} />
      </Paper>
      <div style={{ position: 'absolute', left: 1540, top: 490 + (1 - wall) * 380, width: 26, height: 380 * wall, background: C.red, borderRadius: 6, boxShadow: `0 0 50px ${C.red}` }} />
      {RUNNERS.map(([name, m], i) => {
        const go = (m ? M[m] : M.expensive) - 0.3;
        const appear = ramp(s, go, 0.4);
        const run = Math.max(0, s - go);
        const free = i === 0;
        let x = 900 + run * (free ? 150 : 200);
        const stop = 1540 - (i === 1 ? 440 : 300) - 14;
        const blocked = !free && x >= stop;
        if (!free) x = Math.min(x, stop);
        const shake = blocked ? Math.sin(s * 60) * 6 * Math.max(0, 1 - (s - M.compete) * 1.5) * (s > M.compete - 0.3 ? 1 : 0.3) : 0;
        return (
          <div key={name} style={{ position: 'absolute', left: Math.min(x, 1860) + shake, top: 330 + i * 190, opacity: appear }}>
            <div style={{ padding: '18px 26px', borderRadius: 40, background: free ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.08)', border: `1.5px solid ${blocked ? C.red : 'rgba(255,255,255,0.2)'}`, whiteSpace: 'nowrap' }}>
              <span style={label(28, C.ink, 700, '0.12em')}>{name}</span>
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 900, top: 900, opacity: ramp(s, M.compete - 0.3, 0.4) }}>
        <span style={label(56, C.ink, 900, '-0.02em')}>harder to </span><Hero size={96}>compete.</Hero>
      </div>
    </AbsoluteFill>
  );
};

// 14 ─ Europe  (pip; map)
const Europe: React.FC<{ s: number }> = ({ s }) => {
  const { proj } = useProject(MAPW, MAPH);
  if (!inScene(s, 'europe', 0.3)) return null;
  const w = W_('europe');
  const eu = proj([4.35, 50.85]);
  const push = ramp(s, w.start, 1.6, EASE.inOut);
  return (
    <AbsoluteFill>
      <Paper s={s} at={w.start + 0.3} out={w.end - 0.2} x={70} y={65} w={MAPW} h={MAPH} rot={0.5} seed={101} from="up">
        <div style={{ position: 'absolute', inset: 0, transformOrigin: `${eu[0]}px ${eu[1]}px`, transform: `translate(${(MAPW * 0.42 - eu[0]) * push}px, ${(MAPH * 0.45 - eu[1]) * push}px) scale(${1.02 + push * 1.6})` }}>
          <WorldMap w={MAPW} h={MAPH} s={s} lit={[]} />
          <Pin s={s} at={M.european + 0.2} x={eu[0]} y={eu[1]} />
        </div>
        <Stamp s={s} at={M.concerns} text="CONCERNS RAISED" x={MAPW * 0.42 + 80} y={MAPH * 0.45 + 170} size={66} rot={-6} />
        <Strip s={s} at={M.european - 0.1} text="EUROPEAN COMPANIES AND POLICYMAKERS" x={100} y={120} size={32} rot={-1} />
        {s >= M.itself - 0.6 && (
          <div style={{ position: 'absolute', left: 120, top: 730, transform: 'rotate(-1deg)', background: '#EFE7D4', padding: '20px 30px', boxShadow: '0 6px 14px rgba(0,0,0,0.25)', opacity: ramp(s, M.itself - 0.6, 0.3) }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 48, color: C.paperInk, letterSpacing: '-0.02em' }}>AI GOVERNANCE ITSELF </span>
            <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 48, color: C.paperRed, letterSpacing: '-0.02em', opacity: ramp(s, M.needs - 0.1, 0.3) }}>NEEDS GOVERNANCE</span>
          </div>
        )}
        <div style={{ position: 'absolute', left: 40, top: 30, fontFamily: FONT.type, fontSize: 24, color: '#5b5140', letterSpacing: '0.08em' }}>FIG. 5  EUROPE</div>
      </Paper>
    </AbsoluteFill>
  );
};

// 15 ─ who writes, enforces, sits at the table  (full)
const Who: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'who', 0, 0.3)) return null;
  const w = W_('who');
  const k = pulse(s, M.writes - 0.4, w.end + 0.1, 0.35, 0.3);
  const lines: [string, string, string, number][] = [['Who', 'writes', 'the rules?', M.writes], ['Who', 'enforces', 'them?', M.enforces], ['Who gets a', 'seat', 'at the table?', M.seat]];
  return (
    <AbsoluteFill>
      <Scrim k={k} side="left" />
      {lines.map(([a, h, b, t], i) => {
        const on = ramp(s, t - 0.2, 0.3);
        const next = i < 2 ? ramp(s, lines[i + 1][3] - 0.25, 0.25) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: 300 + i * 170, opacity: k * on * (1 - next * 0.6), transform: `translateY(${(1 - on) * 30}px)`, display: 'flex', alignItems: 'baseline', gap: 22 }}>
            <span style={label(86, C.ink, 900, '-0.03em')}>{a}</span><Hero size={130}>{h}</Hero><span style={label(86, C.ink, 900, '-0.03em')}>{b}</span>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 16 ─ the race, lane by lane  (speaker left)
const LANES = [['models', 'MODELS'], ['companies', 'COMPANIES'], ['countries', 'COUNTRIES'], ['compute2', 'COMPUTE'], ['talent', 'TALENT'], ['rules2', 'THE RULES']] as const;
const Race: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'race')) return null;
  const out = leaving(s, 'race');
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Eyebrow s={s} t={W_('race').start + 0.4} text="THE AI RACE, BETWEEN" x={904} y={110} />
      {LANES.map(([m, t], i) => {
        const k = ramp(s, M[m] - 0.25, 0.35);
        if (k <= 0) return null;
        const last = i === LANES.length - 1;
        const run = EASE.out(Math.min(1, Math.max(0, (s - M[m]) / (last ? 1.6 : 1.1))));
        const len = (last ? 880 : 460 + hash(i) * 180) * run;
        const dim = i === 0 ? 1 - 0.55 * ramp(s, M.companies - 0.2, 0.3) : 1;
        return (
          <div key={m} style={{ position: 'absolute', left: 900, top: 170 + i * 135, opacity: k * dim }}>
            <div style={label(last ? 34 : 26, last ? C.red : C.muted, 700, '0.28em')}>{t}</div>
            <div style={{ marginTop: 14, height: last ? 20 : 12, width: 900, borderRadius: 10, background: 'rgba(255,255,255,0.07)' }}>
              <div style={{ height: '100%', width: len, borderRadius: 10, background: last ? C.red : 'rgba(255,255,255,0.55)', boxShadow: last ? `0 0 40px ${C.red}` : 'none' }} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 17 ─ it's already here  (full)
const Here: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'here', 0, 0.3)) return null;
  const w = W_('here');
  const k = pulse(s, M.bigger2 - 0.4, w.end + 0.1, 0.4, 0.3);
  const q = ramp(s, M.coming - 0.9, 0.4);
  const h = ramp(s, M.here - 0.45, 0.4);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="bottom" />
      <Eyebrow s={s} t={M.bigger2 - 0.3} out={w.end} text="OVER THE NEXT FEW YEARS" x={120} y={620} />
      <div style={{ position: 'absolute', left: 120, top: 680, opacity: k * q * (1 - h * 0.55) }}>
        <span style={label(58, C.ink, 500, '-0.01em')}>The question isn't whether AI is coming.</span>
      </div>
      <div style={{ position: 'absolute', left: 116, top: 770, opacity: k * h, transform: `translateY(${(1 - h) * 30}px)` }}>
        <span style={label(110, C.ink, 900, '-0.04em')}>It's </span><Hero size={170}>already here.</Hero>
      </div>
    </AbsoluteFill>
  );
};

// 18 ─ power, control, and where the line should be  (card)
const Line: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'line', 0, 0.3)) return null;
  const w = W_('line');
  const top = s < M.control - 0.2 ? 'HOW MUCH POWER?' : 'WHO CONTROLS IT?';
  const tk = pulse(s, M.power2 - 0.3, M.building - 0.3, 0.3, 0.25);
  const line = ramp(s, M.line - 0.15, 0.55, EASE.inOut);
  const lineOut = 1 - ramp(s, w.end - 0.4, 0.4);
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 58, display: 'flex', justifyContent: 'center', opacity: tk }}>
        <div style={{ padding: '14px 34px', borderRadius: 40, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.18)' }}>
          <span style={label(30, C.ink, 700, '0.3em')}>{top}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 958, display: 'flex', justifyContent: 'center', gap: 22 }}>
        {[['building', 'BUILDING IT'], ['regulating', 'REGULATING IT'], ['using', 'USING IT']].map(([m, t]) => (
          <div key={m} style={{ padding: '12px 26px', borderRadius: 30, background: 'rgba(255,255,255,0.08)', border: '1.5px solid rgba(255,255,255,0.2)', opacity: ramp(s, M[m] - 0.2, 0.3) * lineOut }}>
            <span style={label(24, C.ink, 700, '0.2em')}>{t}</span>
          </div>
        ))}
      </div>
      {line > 0 && (
        <>
          <div style={{ position: 'absolute', left: 0, top: 538, width: 1920 * line, height: 5, background: C.red, boxShadow: `0 0 30px ${C.red}, 0 0 80px ${C.red}`, opacity: lineOut }} />
          <div style={{ position: 'absolute', left: 1480, top: 480, ...label(30, C.ink, 700, '0.3em'), opacity: ramp(s, M.line + 0.3, 0.3) * lineOut, textShadow: '0 4px 20px rgba(0,0,0,0.8)' }}>THE LINE</div>
        </>
      )}
    </AbsoluteFill>
  );
};

// 19 ─ someone, somewhere, is deciding  (speaker right)
const Someone: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'someone')) return null;
  const out = leaving(s, 'someone');
  const cel = ramp(s, M.celebrating - 0.2, 0.45);
  const back = ramp(s, M.somewhere - 0.1, 0.5, EASE.inOut);
  const bil = ramp(s, M.billions - 0.25, 0.45);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <Eyebrow s={s} t={M.conversation - 0.2} text="THE CONVERSATION WE NEED TO START" x={104} y={110} />
      <div style={{ position: 'absolute', left: 100, top: 190, transform: `scale(${1 - back * 0.25}) translate(${-back * 60}px, ${-back * 40}px)`, transformOrigin: 'left top', opacity: cel * (1 - back * 0.6) }}>
        <Glass x={0} y={0} w={620} h={220} k={cel}>
          <div style={{ position: 'absolute', left: 36, top: 36, ...label(26, C.muted, 500, '0.3em') }}>CELEBRATING</div>
          <div style={{ position: 'absolute', left: 36, top: 90, ...label(72, C.ink, 900, '-0.03em') }}>The next AI model</div>
        </Glass>
        {Array.from({ length: 26 }).map((_, i) => {
          const t = Math.max(0, s - M.celebrating);
          const a = hash(i) * Math.PI, sp = 180 + Math.abs(hash(i + 50)) * 260;
          return <div key={i} style={{ position: 'absolute', left: 310 + Math.cos(a) * sp * Math.min(1, t * 1.4), top: 110 - Math.abs(Math.sin(a)) * sp * Math.min(1, t * 1.4) + t * t * 60, width: 10, height: 10, borderRadius: i % 3 ? 5 : 1, background: i % 4 ? '#fff' : C.red, opacity: Math.max(0, 1 - t * 0.9) }} />;
        })}
      </div>
      <Paper s={s} at={M.somewhere - 0.2} x={120} y={500} w={860} h={140} rot={-1.2} seed={121} tone="#E9E0CB" from="left">
        <Strip s={s} at={M.somewhere} text="Somewhere else, someone is deciding." x={30} y={36} size={38} cps={30} bg="transparent" rot={0} />
      </Paper>
      <div style={{ position: 'absolute', left: 104, top: 700, opacity: bil, transform: `translateY(${(1 - bil) * 30}px)` }}>
        <span style={label(150, C.ink, 900, '-0.05em')}>Billions</span>
        <span style={{ ...label(60, C.muted, 500, '-0.01em'), marginLeft: 24 }}>of people.</span>
      </div>
      {bil > 0 && (
        <svg style={{ position: 'absolute', left: 100, top: 880 }} width={900} height={120}>
          {Array.from({ length: 180 }).map((_, i) => {
            const on = Math.min(1, Math.max(0, (s - M.billions) * 3 - (i % 60) * 0.02));
            return <circle key={i} cx={8 + (i % 60) * 15} cy={10 + Math.floor(i / 60) * 18} r={4} fill={i % 23 === 0 ? C.red : '#fff'} opacity={on * 0.6} />;
          })}
        </svg>
      )}
    </AbsoluteFill>
  );
};

// 20 ─ episode one  (full)
const Episode: React.FC<{ s: number }> = ({ s }) => {
  if (!inScene(s, 'episode', 0, 0.2)) return null;
  const k = pulse(s, M.episode - 0.3, B.talkEnd + 0.2, 0.4, 0.3);
  return (
    <AbsoluteFill>
      <Scrim k={k} side="left" />
      <div style={{ position: 'absolute', left: 120, top: 400, opacity: k }}>
        <div style={label(28, C.muted, 500, '0.5em')}>EPISODE 01</div>
        <div style={{ ...label(110, C.ink, 900, '-0.045em'), marginTop: 22 }}>Why AI governance</div>
        <div style={{ opacity: ramp(s, M.necessary - 0.35, 0.35) }}><span style={label(70, C.muted, 500)}>is </span><Hero size={150}>necessary.</Hero></div>
      </div>
    </AbsoluteFill>
  );
};

const EndScreen: React.FC<{ s: number }> = ({ s }) => {
  if (s < B.endScreen - 0.3) return null;
  const k = ramp(s, B.endScreen - 0.3, 0.3);
  return (
    <AbsoluteFill style={{ opacity: k }}>
      <Sequence from={Math.round(B.endScreen * FPS)} layout="none">
        <OffthreadVideo src={staticFile('coldopen/endscreen.mp4')} muted style={{ width: 1920, height: 1080 }} />
      </Sequence>
    </AbsoluteFill>
  );
};

const CFG = {
  beats: B.scenes.map((x) => ({ start: x.start, end: x.end, spk: x.spk })),
  face: B.face, file: 'coldopen/speaker_body.mp4', start: B.start, cuts: B.cuts,
};

export const Body: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  if (s < B.start - 0.1) return null;
  return (
    <AbsoluteFill>
      <PaperDefs />
      <Incident s={s} /><India s={s} /><Compare s={s} /><Europe s={s} />
      <Speaker cfg={CFG} />
      <Decide s={s} /><Capable s={s} /><Questions s={s} /><Framework s={s} /><Power s={s} />
      <Barrier s={s} /><Race s={s} /><Someone s={s} />
      <Goal s={s} /><Summit s={s} /><Choice s={s} /><Benefits s={s} /><Who s={s} /><Here s={s} /><Line s={s} /><Episode s={s} />
      <EndScreen s={s} />
    </AbsoluteFill>
  );
};

export const BODY_END = B.end;
