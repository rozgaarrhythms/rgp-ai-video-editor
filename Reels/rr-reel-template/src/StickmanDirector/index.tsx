import React from 'react';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { elbow } from '../Type7/geometry';
import { Chip, Clip, DimLine, Eyebrow, Node, Packets, Pill, RepoStamp, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { BAND, CommentCta, Reel, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { Img, staticFile } from 'remotion';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import type { BeatId } from './beats';

/*
 * 026 Stickman Video Director. Type 7 dark, NYC street AI-clone render.
 * Proof is the repo's own README demo clips (assets/readme/*.mp4). Marks land
 * on the word through wordAt(), read from the silence-trimmed transcript.
 */
export const STICKMAN_VD_FRAMES = reelFrames(TOTAL_SECONDS);
const M = (p: string) => `stickmandir/${p}`;
const B = (id: BeatId) => BEATS.find((b) => b.id === id)!;
const W = (id: BeatId) => wordAt(WORDS, B(id).start);

const DEMOS = [
  { src: 'light-theme-demo.mp4', label: 'Style 1A · light' },
  { src: 'dark-theme-demo.mp4', label: 'Style 1B · dark' },
  { src: 'style-2a-demo.mp4', label: 'Style 2A · Studio Tech' },
  { src: 'style-2b-demo.mp4', label: 'Style 2B · Cinematic' },
];

/* ═══════════════════════════ HOOK (off) */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  return (
    <S>
      <Eyebrow f={f} text="FROM THE REPO'S OWN DEMOS" />
      {DEMOS.map((d, i) => {
        const x = 60 + (i % 2) * 492, y = 262 + Math.floor(i / 2) * 340;
        return (
          <Window key={d.src} f={f} x={x} y={y} w={468} h={311} label={d.label} at={i * 0.12}>
            <Clip src={M(d.src)} f={f} srcIn={1 + i * 0.6} />
          </Window>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 990 }}>
        <div style={{ ...big(118), ...rise(ramp(f, w('stickman') - 0.1, 0.3, EASE.back)) }}>STICKMAN</div>
        <div style={{ ...big(118), ...rise(ramp(f, w('animations') - 0.05, 0.3, EASE.back)) }}>ANIMATIONS</div>
      </div>
      <Slam f={f} at={w('cool') - 0.1} x={600} y={1215} size={46} rot={-6}>SUPER COOL</Slam>
    </S>
  );
};

/* ═══════════════════════════ CLAUDE (wide) */
const Claude: React.FC<SceneProps> = ({ f }) => {
  const w = W('claude');
  return (
    <S>
      <Eyebrow f={f} text="NOW" />
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 70 }}>
        <div style={{ ...big(120), ...rise(ramp(f, w('make') - 0.1, 0.3, EASE.back)) }}>MAKE THEM</div>
        <div style={{ ...big(120), ...rise(ramp(f, w('claude') - 0.1, 0.3, EASE.back)) }}>WITH <span style={{ color: C.red }}>CLAUDE</span></div>
      </div>
      <Slam f={f} at={w('free') - 0.08} x={640} y={BAND.top + 330} size={72} rot={-7}>FREE</Slam>
    </S>
  );
};

/* ═══════════════════════════ REPO (off) */
const Repo: React.FC<SceneProps> = ({ f }) => {
  const w = W('repo');
  return (
    <S>
      <Eyebrow f={f} text="github.com/kaomei/stickman-video-director" />
      <RepoStamp f={f} x={60} y={262} owner="kaomei" repo="stickman-video-director" stars={1.7} at={0} />
      <Window f={f} x={60} y={360} w={960} h={640} label="README · English" at={0.1}>
        <Img src={staticFile(M('repo.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
      </Window>
      <Slam f={f} at={w('free') - 0.08} x={520} y={1030} size={52} rot={-5}>FREE SKILL</Slam>
      <div style={{ position: 'absolute', left: 60, top: 1050, display: 'flex', gap: 14 }}>
        <Pill t={ramp(f, w('github') - 0.1, 0.3)} size={26} color={C.ink}>MIT · open source</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ PLAN (wide) */
const Plan: React.FC<SceneProps> = ({ f }) => {
  const w = W('plan');
  const sc = { x: 60, y: 400, w: 230, h: 140 }, dir = { x: 350, y: 400, w: 260, h: 140 };
  const p0 = elbow({ x: sc.x + sc.w, y: sc.y + sc.h / 2 }, { x: dir.x, y: dir.y + dir.h / 2 }, 'hv');
  const plan = w('plans');
  return (
    <S>
      <Eyebrow f={f} text="1 · PASTE YOUR SCRIPT" />
      <div style={{
        position: 'absolute', left: sc.x, top: sc.y, width: sc.w, height: sc.h, boxSizing: 'border-box', borderRadius: 8,
        border: `1.5px solid ${C.hair}`, padding: '14px 16px', opacity: ramp(f, w('paste') - 0.1, 0.3), background: C.panel,
      }}>
        <div style={{ ...mono(22, C.ink, '0.12em'), fontWeight: 800 }}>YOUR SCRIPT</div>
        {[0.9, 0.7, 0.85].map((k, i) => (
          <div key={i} style={{ height: 6, marginTop: 14, width: `${k * 100 * ramp(f, w('script') + i * 0.08, 0.3)}%`, background: C.dim, borderRadius: 3 }} />
        ))}
      </div>
      <Wire path={p0} t={ramp(f, w('script'), 0.3)} arrow />
      <Packets path={p0} f={f} t={ramp(f, w('script') + 0.2, 0.3)} n={2} />
      <Node x={dir.x} y={dir.y} w={dir.w} h={dir.h} label="DIRECTOR" sub="the skill" strong accent={C.red} size={30} t={ramp(f, w('script') + 0.15, 0.3, EASE.back)} />
      {Array.from({ length: 6 }, (_, i) => {
        const b = { x: 680 + (i % 2) * 175, y: 320 + Math.floor(i / 2) * 105, w: 160, h: 88 };
        const t = ramp(f, plan + i * 0.07, 0.3, EASE.back);
        const p = elbow({ x: dir.x + dir.w, y: dir.y + dir.h / 2 }, { x: b.x, y: b.y + b.h / 2 }, 'hvh');
        return (
          <React.Fragment key={i}>
            <Wire path={p} t={ramp(f, plan - 0.1 + i * 0.07, 0.3)} color={C.faint} />
            <div style={{
              position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, boxSizing: 'border-box', borderRadius: 6,
              border: `1.5px solid ${i === 0 ? C.red : C.hair}`, background: '#0E0E11', opacity: t, transform: `scale(${0.8 + 0.2 * t})`,
              display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center',
            }}>
              <div style={{ ...mono(22, C.ink, '0.1em'), fontWeight: 800 }}>SCENE {i + 1}</div>
              <div style={{ ...mono(18, C.dim, '0.08em'), marginTop: 4 }}>10 s</div>
            </div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 620 }}>
        <Chip t={ramp(f, w('scene') - 0.1, 0.3, EASE.back)} size={34} pad="10px 22px" style={{ fontWeight: 800 }}>PLANS EVERY SCENE</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ PICK (wide) */
const Opt: React.FC<{ on: boolean; t: number; children: React.ReactNode }> = ({ on, t, children }) => (
  <span style={{
    display: 'inline-block', padding: '8px 18px', borderRadius: 8, marginRight: 12, opacity: t,
    border: `1.5px solid ${on ? C.red : C.faint}`, background: on ? C.red : 'transparent',
    fontFamily: FONT.sans, fontWeight: 800, fontSize: 28, color: on ? '#0A0A0A' : C.muted,
  }}>{children}</span>
);
const Pick: React.FC<SceneProps> = ({ f }) => {
  const w = W('pick');
  const rows = [
    { k: 'LENGTH', at: w('length'), opts: ['30 s', '60 s', '3 min', '5 min'], on: 1 },
    { k: 'STYLE', at: w('style'), opts: ['1A', '1B', '2A', '2B'], on: 1 },
  ];
  const wide = ramp(f, w('wide') - 0.15, 0.4, EASE.inOut);
  const fw = 112 + (300 - 112) * wide, fh = 200 + (169 - 200) * wide;
  const tf = ramp(f, w('format') - 0.1, 0.3);
  return (
    <S>
      <Eyebrow f={f} text="2 · PICK" />
      {rows.map((r, i) => {
        const t = ramp(f, r.at - 0.1, 0.3);
        return (
          <div key={r.k} style={{ position: 'absolute', left: 60, top: 330 + i * 120, display: 'flex', alignItems: 'center', opacity: Math.max(0.15, t) }}>
            <div style={{ ...mono(26, C.ink, '0.14em'), fontWeight: 800, width: 170 }}>{r.k}</div>
            {r.opts.map((o, j) => <Opt key={o} on={t > 0.5 && j === r.on} t={1}>{o}</Opt>)}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 600, display: 'flex', alignItems: 'center', opacity: Math.max(0.15, tf) }}>
        <div style={{ ...mono(26, C.ink, '0.14em'), fontWeight: 800, width: 170 }}>FORMAT</div>
        <Opt on={tf > 0.5 && wide < 0.5} t={1}>9:16 vertical</Opt>
        <Opt on={wide >= 0.5} t={1}>16:9 wide</Opt>
      </div>
      <div style={{
        position: 'absolute', left: 860 - fw / 2, top: 470 - fh / 2, width: fw, height: fh, boxSizing: 'border-box',
        border: `3px solid ${C.red}`, borderRadius: 10, opacity: tf, display: 'flex', alignItems: 'center', justifyContent: 'center',
        ...mono(26, C.ink, '0.06em'), fontWeight: 800,
      }}>{wide >= 0.5 ? '16:9' : '9:16'}</div>
    </S>
  );
};

/* ═══════════════════════════ WRITES (off) */
const Writes: React.FC<SceneProps> = ({ f }) => {
  const w = W('writes');
  const vo = w('voiceover'), pr = w('prompt'), ten = w('10-second');
  const col = (i: number) => 60 + i * 162;
  return (
    <S>
      <Eyebrow f={f} text="3 · IT WRITES EVERYTHING" />
      <div style={{ position: 'absolute', left: 60, top: 300, ...mono(24, C.muted, '0.14em') }}>A 60 S VIDEO = SIX 10 S SHOTS</div>
      {Array.from({ length: 6 }, (_, i) => {
        const t = ramp(f, i * 0.06, 0.3);
        return (
          <div key={i} style={{
            position: 'absolute', left: col(i), top: 350, width: 150, height: 56, boxSizing: 'border-box', borderRadius: 4,
            border: `1.5px solid ${i === 0 && ten < f / FPS ? C.amber : C.hair}`, opacity: t, display: 'flex', alignItems: 'center', justifyContent: 'center',
            ...mono(22, C.ink, '0.1em'), fontWeight: 800,
          }}>SHOT {i + 1}</div>
        );
      })}
      <DimLine x1={60} x2={210} y={440} label="10 s" t={ramp(f, ten - 0.1, 0.4)} up={false} />
      {Array.from({ length: 6 }, (_, i) => {
        const tv = ramp(f, vo + i * 0.06, 0.3, EASE.back), tp = ramp(f, pr + i * 0.06, 0.3, EASE.back);
        return (
          <React.Fragment key={i}>
            <div style={{
              position: 'absolute', left: col(i), top: 520, width: 150, height: 120, boxSizing: 'border-box', borderRadius: 6,
              border: `1.5px solid ${C.hair}`, background: C.panel, padding: 12, opacity: tv, transform: `translateY(${(1 - tv) * 16}px)`,
            }}>
              <Chip size={18} pad="3px 8px" bg={C.ink} style={{ fontWeight: 800 }}>VO</Chip>
              {[0.9, 0.6].map((k, j) => <div key={j} style={{ height: 5, marginTop: 14, width: `${k * 100}%`, background: C.dim, borderRadius: 3 }} />)}
            </div>
            <div style={{
              position: 'absolute', left: col(i), top: 660, width: 150, height: 210, boxSizing: 'border-box', borderRadius: 6,
              border: `1.5px solid ${i === 0 ? C.red : C.hair}`, background: C.panel, padding: 12, opacity: tp, transform: `translateY(${(1 - tp) * 16}px)`,
            }}>
              <Chip size={18} pad="3px 8px" style={{ fontWeight: 800 }}>PROMPT</Chip>
              {[1, 0.8, 0.95, 0.6, 0.85].map((k, j) => <div key={j} style={{ height: 5, marginTop: 14, width: `${k * 100 * ramp(f, pr + 0.2 + i * 0.06 + j * 0.05, 0.25)}%`, background: C.dim, borderRadius: 3 }} />)}
            </div>
          </React.Fragment>
        );
      })}
      <Window f={f} x={60} y={930} w={960} h={330} label="shot 1 · ready prompt" at={pr + 0.3}>
        <div style={{ padding: '26px 30px', ...mono(28, C.ink, '0.02em'), lineHeight: 1.6 }}>
          <Typed text={'STYLE  ·  SCENE  ·  CAMERA\nMOTION  ·  ON-SCREEN TEXT  ·  10 s'} t={ramp(f, pr + 0.5, 1.0, (x) => x)} />
        </div>
      </Window>
      <div style={{ position: 'absolute', left: 560, top: 1220, zIndex: 6 }}>
        <Chip t={ramp(f, w('shot') - 0.05, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>EVERY 10 S SHOT</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ FLOW (wide) */
const Flow: React.FC<SceneProps> = ({ f }) => {
  const w = W('flow');
  const g = { x: 330, y: 470, w: 230, h: 120 };
  const v = { x: 620, y: 360, w: 400, h: 273 };
  const p1 = elbow({ x: 250, y: g.y + g.h / 2 }, { x: g.x, y: g.y + g.h / 2 }, 'hv');
  const p2 = elbow({ x: g.x + g.w, y: g.y + g.h / 2 }, { x: v.x, y: v.y + v.h / 2 + 24 }, 'hvh');
  const out = w('flow') + 0.25;
  return (
    <S>
      <Eyebrow f={f} text="4 · PASTE THEM INTO GOOGLE FLOW" />
      {[2, 1, 0].map((i) => {
        const t = ramp(f, w('paste') - 0.1 + (2 - i) * 0.08, 0.3);
        return (
          <div key={i} style={{
            position: 'absolute', left: 60 + i * 14, top: 400 + i * 14, width: 176, height: 230, boxSizing: 'border-box', borderRadius: 6,
            border: `1.5px solid ${i === 0 ? C.red : C.hair}`, background: '#0E0E11', padding: 12, opacity: t,
          }}>
            <Chip size={18} pad="3px 8px" style={{ fontWeight: 800 }}>PROMPT</Chip>
            {[1, 0.8, 0.95, 0.6].map((k, j) => <div key={j} style={{ height: 5, marginTop: 14, width: `${k * 100}%`, background: C.dim, borderRadius: 3 }} />)}
          </div>
        );
      })}
      <Wire path={p1} t={ramp(f, w('into') - 0.1, 0.3)} arrow />
      <Packets path={p1} f={f} t={ramp(f, w('google'), 0.3)} n={2} />
      <Node x={g.x} y={g.y} w={g.w} h={g.h} label="GOOGLE FLOW" strong accent={C.red} size={26} t={ramp(f, w('google') - 0.1, 0.3, EASE.back)} />
      <Wire path={p2} t={ramp(f, out - 0.2, 0.3)} arrow />
      <Packets path={p2} f={f} t={ramp(f, out, 0.3)} n={2} />
      {f / FPS >= out ? (
        <Window f={f} x={v.x} y={v.y} w={v.w} h={v.h} label="your video" at={out}>
          <Clip src={M('dark-theme-demo.mp4')} f={f} srcIn={2.5} />
        </Window>
      ) : null}
      <div style={{ position: 'absolute', left: 620, top: 680, zIndex: 6 }}>
        <Chip t={ramp(f, w('got') - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>YOU'VE GOT YOUR VIDEO</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CTA (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => (
  <S><CommentCta f={f} word="STICKMAN" sendAt={W('cta')('send')} note="THE REPO LINK COMES TO YOUR DMS" /></S>
);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, claude: Claude, repo: Repo, plan: Plan, pick: Pick, writes: Writes, flow: Flow, cta: Cta,
};

/** 026 STICKMAN VIDEO DIRECTOR: Type 7 dark, NYC street render, the repo's own demos as proof. */
export const StickmanDirector: React.FC = () => (
  <Reel pub="stickmandir" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
