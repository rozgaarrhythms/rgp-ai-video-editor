import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS, W } from '../Type7/theme';
import { elbow, poly } from '../Type7/geometry';
import {
  Chip, Clip, Counter, DrawRect, Eyebrow, Logo, Node, Pill, Port, Reticle, Strike,
  Typed, Window, Wire, mono, portAt, ramp,
} from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';
import { Beads, DOT, Dot, KINDS, Trip } from './cast';

/*
 * Timings inside a scene are seconds from the beat's start: WORD time from
 * visual-research/transcript.json minus that start, so a mark lands on the
 * syllable that names it (CLOUD PC at 'computer' 7.20 - 5.26 = 1.94).
 *
 * /brag's laws, applied per beat: the product shown in use (official film,
 * DevDay stage), things arriving one at a time, readable holds, and a frozen
 * frame from any beat should be worth posting.
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const D = (p: string) => `dots/${p}`;
const sec = (f: number) => f / FPS;

/** A clip that starts `at` seconds into the beat instead of at its start. */
const LateClip: React.FC<{ src: string; f: number; at: number; srcIn?: number }> = ({ src, f, at, srcIn = 0 }) => {
  const k = Math.round(at * FPS);
  return f >= k ? <Clip src={src} f={f - k} srcIn={srcIn} /> : null;
};

/* ═════════════════════════════════════════ LAUNCH 0.00-1.58  (wide) */
/* The receipt first: OpenAI's own launch post lands above him and its reach
   counts up. Band above the wide card is 250-798. */
export const Launch: React.FC<SceneProps> = ({ f }) => {
  const punch = ramp(f, 0, 0.35, EASE.out);
  const views = ramp(f, 0, 1.1, EASE.out);
  return (
    <S>
      <Eyebrow f={f} text="JUST LAUNCHED" at={-0.35} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${1.06 - 0.06 * punch})`, transformOrigin: '30% 30%' }}>
        <Window f={f} x={60} y={252} w={500} h={540} label="x.com/OpenAI" at={-0.42}>
          <Img src={staticFile(D('launch-post.png'))} style={{
            position: 'absolute', left: 0, top: -6, width: 500, transform: `scale(${1 + 0.03 * sec(f)})`, transformOrigin: '50% 0%',
          }} />
        </Window>
      </div>
      <Logo src={D('logos/openai.svg')} x={652} y={318} size={84} white />
      <div style={{ position: 'absolute', left: 612, top: 388, ...mono(24, C.dim, '0.2em') }}>DEVDAY 2026</div>
      <div style={{ position: 'absolute', left: 606, top: 452 }}>
        <Counter t={views} to={13.8} decimals={1} suffix="M" size={112} color={views > 0.99 ? C.ink : C.muted} />
      </div>
      <div style={{ position: 'absolute', left: 612, top: 580, ...mono(26, C.muted, '0.16em'), opacity: ramp(f, 0.5, 0.3) }}>VIEWS ON THE POST</div>
      <div style={{ position: 'absolute', left: 612, top: 650 }}>
        <Chip t={ramp(f, 0.7, 0.3, EASE.back)} size={30} pad="9px 20px">NEW AGENTS</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ LAPTOP 1.58-3.70  (off) */
/* The hook as a mechanism. A dot works on screen; the lid shuts on 'close'
   (1.00); the dot hops onto the closed lid and the work carries on while
   the clock runs through the night. */
const LID = { x: 270, y: 590, w: 540, h: 400 };
export const Laptop: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const tIn = ramp(f, 0, 0.35, EASE.out);
  const fold = ramp(f, 1.0, 0.18, (t) => t * t);          // screen face folds to the hinge
  const back = ramp(f, 1.18, 0.12, EASE.out);             // lid back lands over the deck
  const hinge = LID.y + LID.h;
  const hop = ramp(f, 1.05, 0.42, EASE.inOut);
  const closed = back > 0.99;
  // dot path: from the screen, up and over, onto the closed lid
  const x0 = 395, y0 = 900, x1 = 540, y1 = 905;
  const dx = x0 + (x1 - x0) * hop;
  const dy = y0 + (y1 - y0) * hop - Math.sin(hop * Math.PI) * 160;
  const dsize = 130 + 60 * hop;
  const land = ramp(f, 1.47, 0.12) - ramp(f, 1.59, 0.16);
  const clock = ramp(f, 1.3, 0.8, EASE.inOut);
  const mins = 18 * 60 + 42 + Math.round(clock * (8 * 60 + 35));
  const hh = String(Math.floor(mins / 60) % 24).padStart(2, '0');
  const mm = String(mins % 60).padStart(2, '0');
  const rows = [0, 1, 2, 3];
  return (
    <S>
      <Eyebrow f={f} text="ALWAYS ON" />
      {/* clock */}
      <div style={{ position: 'absolute', left: 0, width: W, top: 300, textAlign: 'center', opacity: ramp(f, 0.1, 0.3) }}>
        <span style={{ ...mono(26, C.dim, '0.2em') }}>LOCAL TIME</span>
        <div style={{ marginTop: 8 }}>
          <span style={{ fontFamily: FONT.mono, fontSize: 96, color: clock > 0 ? C.ink : C.muted, fontVariantNumeric: 'tabular-nums' }}>{`${hh}:${mm}`}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: tIn, transform: `translateY(${(1 - tIn) * 30}px)` }}>
        {/* deck */}
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <path d={`M${LID.x - 20} ${hinge} L${LID.x + LID.w + 20} ${hinge} L${LID.x + LID.w + 70} ${hinge + 56} L${LID.x - 70} ${hinge + 56} Z`}
            fill="#0E0E11" stroke={C.hair} strokeWidth={1.5} />
          {Array.from({ length: 5 }, (_, r) => (
            <path key={r} d={`M${LID.x + 6 - r * 9} ${hinge + 9 + r * 9} L${LID.x + LID.w - 6 + r * 9} ${hinge + 9 + r * 9}`}
              stroke={C.faint} strokeWidth={1} strokeDasharray="14 6" />
          ))}
        </svg>
        {/* screen face, folding down to the hinge */}
        {fold < 1 ? (
          <div style={{
            position: 'absolute', left: LID.x, top: LID.y, width: LID.w, height: LID.h, boxSizing: 'border-box',
            border: `2px solid ${C.hair}`, borderRadius: 18, background: '#0B0B0E', overflow: 'hidden',
            transform: `perspective(1600px) rotateX(${-fold * 82}deg)`, transformOrigin: '50% 100%',
          }}>
            <div style={{ position: 'absolute', inset: 16, borderRadius: 8, background: 'linear-gradient(160deg,#16243f 0%,#0d1322 70%)', border: `1px solid ${C.faint}` }}>
              <div style={{ position: 'absolute', left: 22, top: 18, ...mono(20, 'rgba(255,255,255,0.7)', '0.16em') }}>YOUR DOT · WORKING</div>
              {rows.map((r) => {
                const k = ramp(f, 0.1 + r * 0.22, 0.5, EASE.inOut);
                return (
                  <div key={r} style={{ position: 'absolute', left: 210, top: 80 + r * 62, width: 270, height: 12, background: 'rgba(255,255,255,0.08)', borderRadius: 6 }}>
                    <div style={{ width: `${k * 100}%`, height: '100%', borderRadius: 6, background: r === 3 ? C.red : 'rgba(255,255,255,0.75)' }} />
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        {/* lid back, closed over the deck */}
        {back > 0 ? (
          <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
            <g transform={`translate(0 ${hinge - 6}) scale(1 ${back}) translate(0 ${-(hinge - 6)})`}>
              <path d={`M${LID.x - 14} ${hinge - 6} L${LID.x + LID.w + 14} ${hinge - 6} L${LID.x + LID.w + 60} ${hinge + 46} L${LID.x - 60} ${hinge + 46} Z`}
                fill="#1B1B21" stroke="rgba(255,255,255,0.42)" strokeWidth={2} />
              <path d={`M${LID.x - 8} ${hinge - 2} L${LID.x + LID.w + 8} ${hinge - 2}`} stroke="rgba(255,255,255,0.18)" strokeWidth={2} />
              <ellipse cx={540} cy={hinge + 20} rx={16} ry={7} fill={DOT.blue.base} opacity={0.35 + 0.35 * Math.abs(Math.sin(s * 3))} />
            </g>
          </svg>
        ) : null}
      </div>
      {/* the dot */}
      {fold < 0.9 || hop > 0 ? (
        <Dot kind="blue" x={dx} y={dy} size={dsize} f={f} t={ramp(f, 0.15, 0.35)} squash={land} />
      ) : null}
      {/* it keeps going: a progress ring over its head once it has landed */}
      {closed ? (
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={ramp(f, 1.35, 0.25)}>
          <circle cx={540} cy={812} r={138} fill="none" stroke={C.faint} strokeWidth={3} />
          <circle cx={540} cy={812} r={138} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round"
            strokeDasharray={`${190} ${2 * Math.PI * 138}`} transform={`rotate(${s * 300} 540 812)`} />
        </svg>
      ) : null}
      <div style={{ position: 'absolute', left: 0, width: W, top: hinge + 110, display: 'flex', justifyContent: 'center', gap: 18 }}>
        <Pill t={ramp(f, 1.22, 0.25)} size={26}>LID CLOSED</Pill>
        <Chip t={ramp(f, 1.32, 0.3, EASE.back)} size={28}>{`STILL WORKING`}</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ NAME 3.70-5.26  (off) */
/* The name, from OpenAI's own film, then the agents themselves on 'AI
   agents' (0.82): the cast pops up under the title one at a time. */
export const Name: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="INTRODUCING" />
    <Window f={f} x={60} y={250} w={960} h={600} label="youtube.com/@OpenAI · Introducing dots" at={0}>
      <Clip src={D('title.mp4')} f={f} />
    </Window>
    {KINDS.map((k, i) => (
      <Dot key={k} kind={k} x={225 + i * 210} y={1150} size={190} f={f} t={ramp(f, 0.8 + i * 0.1, 0.4)} />
    ))}
    <div style={{ position: 'absolute', left: 0, width: W, top: 1190, textAlign: 'center' }}>
      <Chip t={ramp(f, 0.85, 0.3, EASE.back)} size={30} pad="9px 22px">AI AGENTS</Chip>
    </div>
  </S>
);

/* ═════════════════════════════════════════ INSIDE 5.26-7.62  (pip) */
/* Where it lives, shown not said: the ChatGPT sidebar with 'Your dot'
   (reticle on 'ChatGPT', 0.40), then the dot's own computer on 'own' (1.64). */
export const Inside: React.FC<SceneProps> = ({ f }) => {
  const cut = 1.64;
  const a = { x: 60, y: 1000, w: 250, h: 84 };
  const b = { x: 420, y: 1000, w: 250, h: 84 };
  const wire = elbow(portAt(a, 'r'), portAt(b, 'l'), 'hv');
  const onA = ramp(f, 0.4, 0.25);
  const onB = ramp(f, 1.94, 0.25);
  return (
    <S>
      <Eyebrow f={f} text="WHERE IT LIVES" />
      <Window f={f} x={60} y={250} w={960} h={700} at={0}
        label={sec(f) < cut ? 'OpenAI · Introducing dots · ChatGPT' : "OpenAI · Introducing dots · Jojo's Computer"}>
        {sec(f) < cut ? <Clip src={D('chatgpt.mp4')} f={f} /> : <LateClip src={D('jojo.mp4')} f={f} at={cut} />}
      </Window>
      {sec(f) < cut ? <Reticle x={222} y={452} w={480} h={104} f={f} t={ramp(f, 0.4, 0.25)} /> : null}
      <Node {...a} t={ramp(f, 0.2, 0.3)} label="CHATGPT" size={26} accent={onA > 0.5 ? C.red : C.hair} strong={onA > 0.5} />
      <Wire path={wire} t={ramp(f, 1.24, 0.3)} color={onB > 0.5 ? C.red : C.hair} />
      <Beads path={wire} f={f} n={2} speed={0.9} r={11} t={ramp(f, 1.4, 0.2)} />
      <Node {...b} t={ramp(f, 1.3, 0.3)} label="CLOUD PC" sub="its own computer" size={26} accent={onB > 0.5 ? C.red : C.hair} strong={onB > 0.5} />
    </S>
  );
};

/* ═════════════════════════════════════════ ALWAYS 7.62-10.04  (wide) */
/* 24/7 as a machine: a dot laps a 24-hour dial and fills the day by '24'
   (0.60), the week lights on '7' (0.92), and the wire from YOU is struck
   dead on 'without' (1.22): nobody is prompting it. */
export const Always: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const cx = 290, cy = 525, r = 205;
  const fill = ramp(f, 0.12, 0.8, EASE.inOut);
  const lap = s > 0.92 ? (s - 0.92) / 1.3 : 0;
  const ang = (fill + lap) * 360 - 90;
  const rad = (ang * Math.PI) / 180;
  const arcLen = 2 * Math.PI * r;
  const you = { x: 820, y: 560, w: 200, h: 84 };
  const wire = poly([portAt(you, 'l'), { x: cx + r + 26, y: 600 }]);
  const struck = ramp(f, 1.22, 0.25);
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  return (
    <S>
      <Eyebrow f={f} text="24 / 7" />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={ramp(f, 0, 0.3)}>
        <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.025)" stroke={C.faint} strokeWidth={2} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
          const big = i % 6 === 0;
          const r1 = r - (big ? 26 : 14);
          return <path key={i} d={`M${cx + Math.cos(a) * r1} ${cy + Math.sin(a) * r1} L${cx + Math.cos(a) * (r - 4)} ${cy + Math.sin(a) * (r - 4)}`}
            stroke={big ? C.hair : C.faint} strokeWidth={big ? 2.5 : 1.5} />;
        })}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.red} strokeWidth={7} strokeLinecap="round"
          strokeDasharray={`${arcLen * Math.min(1, fill)} ${arcLen}`} transform={`rotate(-90 ${cx} ${cy})`} />
      </svg>
      {['00', '06', '12', '18'].map((t, i) => {
        const a = (i / 4) * Math.PI * 2 - Math.PI / 2;
        return <div key={t} style={{ position: 'absolute', left: cx + Math.cos(a) * (r - 58) - 20, top: cy + Math.sin(a) * (r - 58) - 14, width: 40, textAlign: 'center', ...mono(22, C.dim, '0.04em'), opacity: ramp(f, 0.1, 0.3) }}>{t}</div>;
      })}
      <div style={{ position: 'absolute', left: cx - 110, width: 220, top: cy - 52, textAlign: 'center', opacity: ramp(f, 0.2, 0.3) }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 92, color: C.ink, letterSpacing: '-0.03em' }}>{fill > 0.99 ? '24' : String(Math.round(fill * 24)).padStart(2, '0')}</span>
        <span style={{ ...mono(26, C.dim), marginLeft: 4 }}>H</span>
      </div>
      <Dot kind="green" x={cx + Math.cos(rad) * r} y={cy + Math.sin(rad) * r + 26} size={58} f={f} t={ramp(f, 0.08, 0.3)} shadow={false} />
      {/* the week */}
      <div style={{ position: 'absolute', left: 590, top: 286, ...mono(22, C.dim, '0.2em'), opacity: ramp(f, 0.3, 0.3) }}>EVERY DAY</div>
      <div style={{ position: 'absolute', left: 590, top: 326, display: 'flex', gap: 8 }}>
        {days.map((d, i) => {
          const on = ramp(f, 0.92 + i * 0.045, 0.12);
          return (
            <div key={i} style={{
              width: 54, height: 60, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `1.5px solid ${on > 0.5 ? C.red : C.faint}`, background: on > 0.5 ? C.red : 'transparent',
              ...mono(26, on > 0.5 ? '#0A0A0A' : C.dim, '0'), opacity: ramp(f, 0.3 + i * 0.03, 0.2),
            }}>{d}</div>
          );
        })}
      </div>
      {/* nobody prompting */}
      <Node {...you} t={ramp(f, 0.5, 0.3)} label="YOU" size={30} accent={struck > 0.5 ? C.dead : C.hair} />
      <Wire path={wire} t={ramp(f, 0.6, 0.3)} color={struck > 0.5 ? C.dead : C.hair} dashed={struck > 0.5} />
      <Strike x={640} y={600} w={130} t={struck} />
      <div style={{ position: 'absolute', left: 590, top: 690, display: 'flex', gap: 12, alignItems: 'center' }}>
        <Pill t={ramp(f, 1.5, 0.3)} size={26} color={C.ink}>PROMPTS NEEDED: 0</Pill>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ MUSE 10.04-12.56  (off) */
/* The other system, in teal. CBS's App Store shot: Muse at No. 1 under a
   teal reticle on 'Muse' (0.84); EVERYDAY USERS on 'everyday' (1.34). */
export const Muse: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="META · MUSE" color={C.teal} />
    <Window f={f} x={60} y={250} w={960} h={880} label="CBS News · App Store, Top Downloaded" at={0}>
      <Clip src={D('cbs.mp4')} f={f} />
    </Window>
    <Reticle x={86} y={586} w={908} h={144} f={f} t={ramp(f, 0.84, 0.25)} color={C.teal} />
    <div style={{ position: 'absolute', left: 60, top: 1170, display: 'flex', gap: 14, alignItems: 'center' }}>
      <Chip t={ramp(f, 1.34, 0.3, EASE.back)} size={30} bg={C.teal} pad="9px 20px">EVERYDAY USERS</Chip>
      <Pill t={ramp(f, 1.6, 0.3)} size={24}>PERSONAL AGENT</Pill>
    </div>
  </S>
);

/* ═════════════════════════════════════════ WORK 12.56-15.80  (off) */
/* The comparison resolves. Teal lane: Muse making a shopping list. Red
   lane: three moments from OpenAI's film, each stacking in on its word,
   projects (1.88), code (2.40), deals (2.72). */
const TILES = [
  { at: 1.88, src: 'work-site.png', label: 'OpenAI film · Alfred', tag: 'PROJECTS' },
  { at: 2.40, src: 'work-code.mp4', label: 'OpenAI film · Jojo', tag: 'CODE' },
  { at: 2.72, src: 'work-deck.mp4', label: 'OpenAI film · Felipe', tag: 'DEALS' },
];
export const Work: React.FC<SceneProps> = ({ f }) => {
  const dim = 1 - 0.5 * ramp(f, 1.06, 0.5);
  const tR = ramp(f, 0.6, 0.3);
  return (
    <S>
      <Eyebrow f={f} text="EVERYDAY  VS  WORK" />
      {/* teal lane */}
      <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
        <div style={{ position: 'absolute', left: 60, top: 254, display: 'flex', alignItems: 'center', gap: 12, ...mono(24, C.teal, '0.16em') }}>
          <div style={{ width: 12, height: 12, background: C.teal }} />META MUSE
        </div>
        <Window f={f} x={60} y={300} w={440} h={582} label="Reuters · Muse" at={0}>
          <Clip src={D('muse-ui.mp4')} f={f} />
        </Window>
        <div style={{ position: 'absolute', left: 60, top: 910 }}>
          <Pill t={ramp(f, 0.2, 0.3)} size={26} color={C.teal}>SHOPPING LISTS</Pill>
        </div>
      </div>
      {/* red lane */}
      <div style={{ position: 'absolute', left: 540, top: 254, display: 'flex', alignItems: 'center', gap: 12, ...mono(24, C.ink, '0.16em'), opacity: tR }}>
        <div style={{ width: 12, height: 12, background: C.red }} />OPENAI DOTS
      </div>
      {TILES.map((t, i) => {
        const y = 300 + i * 324;
        const on = ramp(f, t.at, 0.3);
        return (
          <React.Fragment key={t.tag}>
            {on < 1 ? <DrawRect x={540} y={y} w={480} h={308} t={tR} r={10} color={C.faint} /> : null}
            {on > 0 ? (
              <Window f={f} x={540} y={y} w={480} h={308} label={t.label} at={t.at}>
                {t.src.endsWith('.png')
                  ? <Img src={staticFile(D(t.src))} style={{ width: 480, transform: `scale(${1 + 0.05 * Math.max(0, sec(f) - t.at)})`, transformOrigin: '30% 50%' }} />
                  : <LateClip src={D(t.src)} f={f} at={t.at} />}
              </Window>
            ) : null}
            <div style={{ position: 'absolute', left: 540 + 480 - 12, top: y + 308 - 18, transform: 'translate(-100%, -100%)' }}>
              <Chip t={ramp(f, t.at + 0.05, 0.25, EASE.back)} size={26}>{t.tag}</Chip>
            </div>
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═════════════════════════════════════════ IDENTITY 15.80-17.80  (wide) */
/* A dot is issued its own login on 'login' (0.82) and its own browser on
   'browser' (1.40), the browser playing OpenAI's demo of exactly that. */
export const Identity: React.FC<SceneProps> = ({ f }) => {
  const badge = { x: 400, y: 262, w: 620, h: 108 };
  const win = { x: 400, y: 404, w: 620, h: 386 };
  const src = { x: 238, y: 520 };
  const w1 = elbow(src, portAt(badge, 'l'), 'hv');
  const w2 = elbow({ x: src.x, y: src.y + 40 }, { x: win.x, y: 600 }, 'hv');
  const tB = ramp(f, 0.82, 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="EACH DOT GETS ITS OWN" />
      <Dot kind="blue" x={160} y={640} size={150} f={f} t={ramp(f, 0.05, 0.35)} />
      <Wire path={w1} t={ramp(f, 0.62, 0.25)} color={tB > 0.5 ? C.red : C.hair} />
      <Beads path={w1} f={f} n={1} speed={1.2} r={9} t={ramp(f, 0.85, 0.1)} kinds={['blue']} />
      <div style={{
        position: 'absolute', left: badge.x, top: badge.y, width: badge.w, height: badge.h, boxSizing: 'border-box',
        border: `2px solid ${tB > 0.5 ? C.red : C.hair}`, borderRadius: 10, background: C.panel,
        display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', opacity: Math.min(1, tB * 2),
        transform: `scale(${0.9 + 0.1 * tB})`, transformOrigin: 'left center',
      }}>
        <svg width={54} height={54} viewBox="0 0 54 54">
          <circle cx="18" cy="27" r="11" fill="none" stroke={C.red} strokeWidth="4" />
          <path d="M29 27 L50 27 M42 27 L42 36 M49 27 L49 34" stroke={C.red} strokeWidth="4" strokeLinecap="round" />
        </svg>
        <span style={{ ...mono(34, C.ink, '0.14em') }}>LOGIN</span>
        <span style={{ ...mono(34, C.muted, '0.3em'), marginLeft: 'auto' }}>{'••••••'.slice(0, Math.round(6 * ramp(f, 0.9, 0.4)))}</span>
      </div>
      <Wire path={w2} t={ramp(f, 1.2, 0.25)} color={C.red} />
      <Window f={f} {...win} label="OpenAI · the dots demo, take two" at={1.4}>
        <LateClip src={D('browser.mp4')} f={f} at={1.4} />
      </Window>
      <div style={{ position: 'absolute', left: win.x + 16, top: win.y + win.h - 54, opacity: ramp(f, 1.55, 0.25) }}>
        <Chip size={24}>ITS OWN BROWSER</Chip>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ APPS 17.80-20.04  (off) */
/* 4,000 is shown as 4,000: a lattice of 4,018 cells lights outward from a
   hub dot while the counter races from 'over' (0.52) and stops hard on
   'apps' (1.20). DevDay's own 4K+ slide is the receipt. */
const LAT = { x: 90, y: 430, cols: 82, rows: 49, pitch: 11, cell: 8 };
export const Apps: React.FC<SceneProps> = ({ f }) => {
  const hub = { x: 540, y: 386 };
  const grow = ramp(f, 0.52, 0.68, EASE.out);
  const R = 760 * grow;
  const n = ramp(f, 0.52, 0.68, EASE.out);
  const done = n >= 0.9999;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < LAT.rows; r++) {
    for (let c = 0; c < LAT.cols; c++) {
      const x = LAT.x + c * LAT.pitch, y = LAT.y + r * LAT.pitch;
      const d = Math.hypot(x - hub.x, y - hub.y);
      const lit = d < R;
      const h = ((r * 131 + c * 71) % 97) / 97;
      const col = lit ? (h < 0.06 ? DOT[KINDS[(r + c) % 4]].base : `rgba(255,255,255,${0.32 + 0.3 * h})`) : 'rgba(255,255,255,0.06)';
      cells.push(<rect key={r * 1000 + c} x={x} y={y} width={LAT.cell} height={LAT.cell} rx={1.5} fill={col} />);
    }
  }
  return (
    <S>
      <Eyebrow f={f} text="CONNECTED APPS" />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={ramp(f, 0.05, 0.3)}>
        {cells}
      </svg>
      <Dot kind="yellow" x={hub.x} y={hub.y + 30} size={104} f={f} t={ramp(f, 0, 0.35)} />
      <div style={{
        position: 'absolute', left: 250, top: 600, width: 580, height: 210, boxSizing: 'border-box',
        background: 'rgba(8,8,10,0.9)', border: `1.5px solid ${done ? C.red : C.hair}`, borderRadius: 12,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: ramp(f, 0.4, 0.2),
      }}>
        <div>
          <Counter t={n} to={4000} size={128} />
          <span style={{ fontFamily: FONT.mono, fontSize: 128, color: C.red, opacity: done ? 1 : 0 }}>+</span>
        </div>
        <span style={{ ...mono(28, done ? C.ink : C.dim, '0.24em') }}>APPS</span>
      </div>
      <Window f={f} x={120} y={1010} w={840} h={380} label="OpenAI DevDay 2026 · keynote" at={1.2}>
        <LateClip src={D('apps.mp4')} f={f} at={1.2} />
      </Window>
    </S>
  );
};

/* ═════════════════════════════════════════ GOAL 20.04-22.40  (wide) */
/* Tell it a goal: the goal types on 'clear' (0.98); the backlog is six
   tickets, and a dot walks down them checking each off. */
export const Goal: React.FC<SceneProps> = ({ f }) => {
  const rows = 6;
  const doneAt = (i: number) => 1.55 + i * 0.12;
  const s = sec(f);
  const cur = Math.max(0, Math.min(rows - 1, Math.floor((s - 1.45) / 0.12)));
  const walk = ramp(f, 1.45, 0.1);
  const dy = 392 + cur * 62 + 50;
  return (
    <S>
      <Eyebrow f={f} text="GIVE IT A GOAL" />
      <div style={{
        position: 'absolute', left: 60, top: 252, width: 960, height: 100, boxSizing: 'border-box',
        border: `1.5px solid ${C.hair}`, borderRadius: 12, display: 'flex', alignItems: 'center', padding: '0 28px',
        background: C.panel, opacity: ramp(f, 0.3, 0.25),
      }}>
        <span style={{ ...mono(34, C.red), marginRight: 16 }}>&gt;</span>
        {s < 0.98
          ? <span style={{ ...mono(32, C.dim, '0.02em') }}>Give your dot a goal<span style={{ color: C.red }}>{Math.floor(s * 3) % 2 ? '▌' : ''}</span></span>
          : <Typed text="Clear the support backlog" t={ramp(f, 0.98, 0.6)} style={mono(34, C.ink, '0.02em')} />}
        <span style={{ marginLeft: 'auto' }}><Chip t={ramp(f, 1.6, 0.25, EASE.back)} size={24}>GO</Chip></span>
      </div>
      {Array.from({ length: rows }, (_, i) => {
        const y = 392 + i * 62;
        const done = ramp(f, doneAt(i), 0.15);
        return (
          <div key={i} style={{
            position: 'absolute', left: 170, top: y, width: 850, height: 50, boxSizing: 'border-box',
            border: `1.5px solid ${done > 0.5 ? C.faint : C.hair}`, borderRadius: 8, display: 'flex', alignItems: 'center', gap: 18, padding: '0 18px',
            opacity: ramp(f, 0.15 + i * 0.05, 0.25) * (1 - 0.5 * done),
          }}>
            <span style={{ ...mono(22, C.dim, '0.1em') }}>TICKET</span>
            <div style={{ width: 220 - (i % 3) * 40, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.22)' }} />
            <div style={{ width: 120 + (i % 2) * 60, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.12)' }} />
            <span style={{ marginLeft: 'auto', ...mono(22, done > 0.5 ? C.red : C.dim, '0.14em') }}>{done > 0.5 ? '✓ DONE' : 'OPEN'}</span>
          </div>
        );
      })}
      <Dot kind="pink" x={110} y={walk > 0 ? dy : 450} size={62} f={f} t={ramp(f, 1.2, 0.3)} />
    </S>
  );
};

/* ═════════════════════════════════════════ TASKS 22.40-24.54  (pip) */
/* DevDay's task-card slide, and the two goals he names completing on their
   words: proposal (0.46), bug fix (1.66). A third queues in: it keeps going. */
const Task: React.FC<{ f: number; y: number; label: string; kind: 'yellow' | 'green' | 'blue'; a: number; b: number; enter: number }> = ({
  f, y, label, kind, a, b, enter,
}) => {
  const t = ramp(f, enter, 0.3);
  const k = ramp(f, a, Math.max(0.05, b - a), EASE.inOut);
  const done = sec(f) >= b;
  return (
    <div style={{
      position: 'absolute', left: 60, top: y, width: 600, height: 96, boxSizing: 'border-box',
      border: `1.5px solid ${done ? C.red : C.hair}`, borderRadius: 10, background: C.panel,
      opacity: t, transform: `translateX(${(1 - t) * -30}px)`,
    }}>
      <div style={{ position: 'absolute', left: 84, top: 18, ...mono(28, C.ink, '0.1em') }}>{label}</div>
      <div style={{ position: 'absolute', left: 84, top: 64, width: 360, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.1)' }}>
        <div style={{ width: `${k * 100}%`, height: '100%', borderRadius: 4, background: done ? C.red : 'rgba(255,255,255,0.7)' }} />
      </div>
      <div style={{ position: 'absolute', right: 18, top: 28 }}>
        {done ? <Chip size={24}>✓ DONE</Chip> : <span style={mono(22, C.dim, '0.12em')}>{k > 0 ? 'WORKING' : 'QUEUED'}</span>}
      </div>
      <Dot kind={kind} x={42} y={84} size={54} f={f} t={t} shadow={false} />
    </div>
  );
};
export const Tasks: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="ANY GOAL" />
    <Window f={f} x={60} y={250} w={960} h={650} label="OpenAI DevDay 2026 · keynote" at={0}>
      <Clip src={D('tasks.mp4')} f={f} />
    </Window>
    <Task f={f} y={930} label="SALES PROPOSAL" kind="yellow" a={0.05} b={0.46} enter={0} />
    <Task f={f} y={1040} label="BUG FIX" kind="green" a={0.6} b={1.66} enter={0.5} />
    <Task f={f} y={1150} label="NEXT GOAL" kind="blue" a={1.9} b={9} enter={1.75} />
  </S>
);

/* ═════════════════════════════════════════ KEEPS 24.54-25.42  (square) */
/* His close-up, and a dot lapping the card's edge. It does not stop. */
const sq = { x: CARD.x, y: CARD.bottom - 1008, w: CARD.w, h: 1008 };
const RIM = poly([
  { x: sq.x, y: sq.y }, { x: sq.x + sq.w, y: sq.y }, { x: sq.x + sq.w, y: sq.y + sq.h },
  { x: sq.x, y: sq.y + sq.h }, { x: sq.x, y: sq.y },
], CARD.radius);
export const Keeps: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const u = (s * 0.9) % 1;
  const p = RIM.at(u);
  const tail = Math.min(0.22, s * 0.5);
  return (
    <S>
      <Eyebrow f={f} text="AND IT KEEPS GOING" y={300} />
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={ramp(f, 0.3, 0.15)}>
        <path d={RIM.d} fill="none" stroke={C.red} strokeWidth={5} strokeLinecap="round"
          strokeDasharray={`${RIM.len * tail} ${RIM.len}`} strokeDashoffset={-RIM.len * (u - tail)} />
      </svg>
      {s > 0.3 ? <Dot kind="green" x={p.x} y={p.y + 24} size={56} f={f} t={ramp(f, 0.3, 0.2)} shadow={false} /> : null}
    </S>
  );
};

/* ═══════════════════════════════════ FEEDBACK + PR 25.42-30.04  (off, off) */
/* One pipeline across two beats, so it reads as one job: FEEDBACK (1.12)
   and FIX (1.84) light in the first, PULL REQUEST (0.88) and VIDEO (1.58)
   in the second, with a dot carrying the work node to node. */
const PIPE = [
  { id: 'FEEDBACK', x: 60, w: 230 },
  { id: 'FIX', x: 330, w: 150 },
  { id: 'PULL REQUEST', x: 520, w: 300 },
  { id: 'VIDEO', x: 860, w: 160 },
];
const PY = 962, PH = 84;
const box = (i: number) => ({ x: PIPE[i].x, y: PY, w: PIPE[i].w, h: PH });
const PWIRES = [0, 1, 2].map((i) => elbow(portAt(box(i), 'r'), portAt(box(i + 1), 'l'), 'hv'));
const Pipeline: React.FC<{ f: number; lit: number[]; enter: boolean; trips: [number, number, number][] }> = ({ f, lit, enter, trips }) => (
  <>
    {PIPE.map((p, i) => {
      const on = ramp(f, lit[i], 0.2);
      return (
        <Node key={p.id} {...box(i)} t={enter ? ramp(f, 0.1 + i * 0.08, 0.3) : 1} label={p.id} size={24}
          accent={on > 0.5 ? C.red : C.hair} strong={on > 0.5} fill={on > 0.5 ? 'rgba(240,49,61,0.08)' : C.panel} />
      );
    })}
    {PWIRES.map((w, i) => {
      const on = ramp(f, lit[i + 1], 0.2);
      return <Wire key={i} path={w} t={enter ? ramp(f, 0.3 + i * 0.08, 0.3) : 1} color={on > 0.5 ? C.red : C.hair} />;
    })}
    {trips.map(([i, a, b]) => <Trip key={`${i}-${a}`} path={PWIRES[i]} f={f} a={a} b={b} kind="blue" r={13} />)}
  </>
);
export const Feedback: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="A REAL EXAMPLE" />
    <Window f={f} x={60} y={250} w={960} h={640} label="OpenAI DevDay 2026 · live demo" at={0}>
      <Clip src={D('demo.mp4')} f={f} />
    </Window>
    <Pipeline f={f} lit={[1.12, 1.84, 99, 99]} enter trips={[[0, 1.3, 1.8]]} />
  </S>
);

export const Pr: React.FC<SceneProps> = ({ f }) => {
  const card = ramp(f, 0.62, 0.32, EASE.out);
  const vid = ramp(f, 1.58, 0.3);
  return (
    <S>
      <Eyebrow f={f} text="A REAL EXAMPLE" at={-1} />
      <Window f={f} x={60} y={250} w={960} h={640} label="OpenAI DevDay 2026 · live demo" at={-1}>
        <Clip src={D('demo.mp4')} f={f} srcIn={1.98} />
      </Window>
      {/* the pull request, handed back */}
      <div style={{
        position: 'absolute', left: 60, top: 250, width: 960, height: 640, boxSizing: 'border-box',
        border: `2px solid ${C.red}`, borderRadius: 12, background: '#0E0E11', overflow: 'hidden',
        opacity: Math.min(1, card * 5), zIndex: 5, transform: `translateY(${(1 - card) * 64}px)`,
        boxShadow: '0 30px 90px rgba(0,0,0,0.7)',
      }}>
        <div style={{ position: 'absolute', left: 32, top: 28, display: 'flex', alignItems: 'center', gap: 16 }}>
          <svg width={40} height={40} viewBox="0 0 40 40">
            <circle cx="10" cy="8" r="5" fill="none" stroke={C.ink} strokeWidth="3" />
            <circle cx="10" cy="32" r="5" fill="none" stroke={C.ink} strokeWidth="3" />
            <circle cx="30" cy="32" r="5" fill="none" stroke={C.ink} strokeWidth="3" />
            <path d="M10 13 L10 27 M30 27 L30 16 Q30 10 24 10 L18 10" stroke={C.ink} strokeWidth="3" fill="none" />
          </svg>
          <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 40, color: C.ink }}>Pull request</span>
          <Chip t={ramp(f, 0.75, 0.25, EASE.back)} size={24}>FINISHED</Chip>
        </div>
        <div style={{ position: 'absolute', left: 32, top: 96, display: 'flex', alignItems: 'center', gap: 12, ...mono(24, C.muted, '0.06em') }}>
          <Bead1 />opened by your dot
        </div>
        <div style={{ position: 'absolute', left: 32, top: 160, width: 520, height: 330, boxSizing: 'border-box', borderRadius: 10, overflow: 'hidden', border: `1.5px solid ${C.hair}`, opacity: vid > 0 ? 1 : 0.35 }}>
          {vid > 0 ? <LateClip src={D('pr-video.mp4')} f={f} at={1.58} /> : <div style={{ width: '100%', height: '100%', background: '#111' }} />}
          <div style={{ position: 'absolute', left: 12, top: 12 }}><Chip t={Math.max(0.4, vid)} size={22} bg={vid > 0.5 ? C.red : C.dead}>▶ VIDEO · WHAT CHANGED</Chip></div>
        </div>
        <div style={{ position: 'absolute', left: 590, top: 170 }}>
          {['FEEDBACK READ', 'FIX BUILT', 'FIX TESTED'].map((r, i) => (
            <div key={r} style={{ ...mono(26, C.ink, '0.08em'), marginBottom: 22, opacity: ramp(f, 0.95 + i * 0.16, 0.25) }}>
              <span style={{ color: C.red, marginRight: 12 }}>✓</span>{r}
            </div>
          ))}
          <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 10, opacity: ramp(f, 1.3, 0.3) }}>
            {[0.9, 0.55, 0.75].map((w, i) => (
              <div key={i} style={{ display: 'flex', gap: 6 }}>
                <div style={{ width: 300 * w * ramp(f, 1.3 + i * 0.1, 0.4), height: 9, borderRadius: 4, background: '#3FB950' }} />
                <div style={{ width: 300 * (1 - w) * 0.6 * ramp(f, 1.35 + i * 0.1, 0.4), height: 9, borderRadius: 4, background: '#F85149' }} />
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 32, bottom: 26, ...mono(22, C.amber, '0.12em'), opacity: ramp(f, 1.8, 0.3) }}>
          VIDEO WITH THE PR · SOURCE: VENTUREBEAT
        </div>
      </div>
      <Pipeline f={f} lit={[-1, -1, 0.88, 1.58]} enter={false} trips={[[1, 0.5, 0.88], [2, 1.2, 1.58]]} />
    </S>
  );
};
const Bead1: React.FC = () => (
  <svg width={30} height={30} viewBox="-15 -15 30 30">
    <circle r="13" fill={DOT.blue.base} />
    <ellipse cx="-4" cy="1" rx="1.7" ry="2.9" fill="#111" />
    <ellipse cx="4" cy="1" rx="1.7" ry="2.9" fill="#111" />
  </svg>
);

/* ═════════════════════════════════════════ LIVE 30.04-32.24  (hero) */
/* He takes the frame. Above him only the status: LIVE on 'live' (0.44)
   and where, on 'ChatGPT' (1.34). */
export const Live: React.FC<SceneProps> = ({ f }) => {
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(sec(f) * Math.PI * 1.6));
  return (
    <S>
      <div style={{ position: 'absolute', left: 0, width: W, top: 262, display: 'flex', justifyContent: 'center' }}>
        <Chip t={ramp(f, 0.44, 0.3, EASE.back)} size={44} pad="14px 30px">
          <span style={{ display: 'inline-block', width: 20, height: 20, borderRadius: 10, background: '#0A0A0A', marginRight: 16, opacity: pulse, verticalAlign: 'middle' }} />
          LIVE NOW
        </Chip>
      </div>
      <div style={{ position: 'absolute', left: 0, width: W, top: 380, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: ramp(f, 1.34, 0.3) }}>
        <div style={{ position: 'relative', width: 56, height: 56 }}><Logo src={D('logos/openai.svg')} x={28} y={28} size={54} white /></div>
        <span style={{ ...mono(34, C.ink, '0.16em') }}>INSIDE CHATGPT</span>
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ PLANS 32.24-34.70  (pip) */
/* DevDay's plans slide, and the two plans he names plugging in on their
   words: Pro (0.22), Business Premium (0.86). What he leaves out goes in
   amber, the caveat colour: Enterprise and eligible markets only. */
export const Plans: React.FC<SceneProps> = ({ f }) => {
  const hub = { x: 60, y: 750, w: 250, h: 92 };
  const P = [
    { label: 'PRO', y: 640, at: 0.22, amber: false },
    { label: 'BUSINESS PREMIUM', y: 750, at: 0.86, amber: false },
    { label: 'ENTERPRISE', y: 860, at: 1.5, amber: true },
  ];
  return (
    <S>
      <Eyebrow f={f} text="AVAILABLE ON" />
      <Window f={f} x={60} y={250} w={960} h={330} label="OpenAI DevDay 2026 · keynote" at={0}>
        <Clip src={D('plans.mp4')} f={f} />
      </Window>
      <Node {...hub} t={ramp(f, 0.05, 0.3)} label="CHATGPT" size={28} strong />
      {P.map((p) => {
        const b = { x: 420, y: p.y, w: 600, h: 84 };
        const w = elbow(portAt(hub, 'r'), portAt(b, 'l'), 'hvh');
        const on = ramp(f, p.at, 0.25);
        const col = p.amber ? C.amber : C.red;
        return (
          <React.Fragment key={p.label}>
            <Wire path={w} t={ramp(f, p.at - 0.15, 0.25)} color={on > 0.5 ? col : C.hair} dashed={p.amber} />
            {!p.amber ? <Beads path={w} f={f} n={2} speed={1} r={9} t={on} /> : null}
            <Node {...b} t={ramp(f, p.at - 0.1, 0.3)} label={p.label} sub={p.amber ? 'with admin approval' : undefined}
              size={28} accent={on > 0.5 ? col : C.hair} strong={on > 0.5 && !p.amber} />
            <Port p={portAt(b, 'l')} side="l" t={on} color={col} live={on > 0.5} />
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 990, ...mono(26, C.amber, '0.14em'), opacity: ramp(f, 1.75, 0.3) }}>
        ELIGIBLE MARKETS ONLY
      </div>
    </S>
  );
};

/* ═════════════════════════════════════════ INCLUDED 34.70-37.06  (wide) */
/* OpenAI's availability post as the receipt; your first dot drops into the
   plan on 'dot' (0.38) and INCLUDED locks on 'included' (1.18). */
export const Included: React.FC<SceneProps> = ({ f }) => {
  const drop = ramp(f, 0.3, 0.32, (t) => t * t);
  const land = ramp(f, 0.62, 0.1) - ramp(f, 0.72, 0.2);
  const slot = { cx: 840, cy: 520 };
  return (
    <S>
      <Eyebrow f={f} text="YOUR PLAN" />
      <Window f={f} x={60} y={250} w={560} h={420} label="x.com/OpenAI" at={0}>
        <Img src={staticFile(D('avail-post.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 560 }} />
      </Window>
      <div style={{
        position: 'absolute', left: 660, top: 262, width: 360, height: 380, boxSizing: 'border-box',
        border: `1.5px solid ${C.hair}`, borderRadius: 12, background: C.panel, opacity: ramp(f, 0.05, 0.3),
      }}>
        <div style={{ position: 'absolute', left: 24, top: 20, ...mono(24, C.muted, '0.18em') }}>YOUR PLAN</div>
        <div style={{ position: 'absolute', left: 24, top: 56, width: 312, height: 1.5, background: C.faint }} />
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={ramp(f, 0.1, 0.3)}>
        <ellipse cx={slot.cx} cy={slot.cy + 74} rx={92} ry={18} fill="none" stroke={C.hair} strokeWidth={2} strokeDasharray="8 7" />
      </svg>
      {drop > 0 ? <Dot kind="pink" x={slot.cx} y={slot.cy - 360 * (1 - drop) + 80} size={150} f={f} t={1} squash={land} /> : null}
      <div style={{ position: 'absolute', left: 660, width: 360, top: 664, display: 'flex', justifyContent: 'center' }}>
        <Chip t={ramp(f, 1.18, 0.3, EASE.back)} size={34} pad="10px 24px">✓ INCLUDED</Chip>
      </div>
      <div style={{ position: 'absolute', left: 684, top: 334, ...mono(22, C.dim, '0.16em'), opacity: ramp(f, 0.8, 0.3) }}>DOT NO. 1</div>
    </S>
  );
};

/* ═════════════════════════════════════════ CTA 37.06-40.04  (hero) */
/* The trigger word typed on 'dots' (0.40), send on 'send' (1.14), and the
   cast sitting on his frame's top edge to see him out. */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const sent = ramp(f, 1.14, 0.25, EASE.back);
  return (
    <S>
      <div style={{
        position: 'absolute', left: 60, top: 226, width: 960, height: 116, boxSizing: 'border-box',
        border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 58, background: 'rgba(8,8,10,0.88)',
        display: 'flex', alignItems: 'center', padding: '0 20px 0 40px', opacity: ramp(f, 0, 0.25),
      }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 50, fontWeight: 700, color: s < 0.4 ? C.dim : C.ink, letterSpacing: s < 0.4 ? 0 : '0.04em' }}>
          {s < 0.4 ? 'Add a comment...' : <Typed text="DOTS" t={ramp(f, 0.4, 0.25)} />}
        </span>
        <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
      </div>
      {KINDS.map((k, i) => (
        <Dot key={k} kind={k} x={300 + i * 160} y={574} size={150} f={f} t={ramp(f, 0.62 + i * 0.08, 0.4)} />
      ))}
    </S>
  );
};
