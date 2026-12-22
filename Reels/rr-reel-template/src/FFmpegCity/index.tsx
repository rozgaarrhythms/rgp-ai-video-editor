import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, CARD, EASE, FONT, FPS, H, W } from '../Type7/theme';
import { BRAND } from '../brand';
import { GraphicsLayer, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { elbow } from '../Type7/geometry';
import { Chip, Counter, Eyebrow, Node, Packets, Pill, Strike, Typed, Window, Wire, breathe, mono, ramp } from '../Type7/primitives';
import { BEATS, CAPS, FACE, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';

/*
 * 024 FFmpeg City. Type 7 Mechanism Motion on the dark stage. The AI-clone
 * render walks through a real city, one location per stop, so he is never cut
 * out and stays on screen for most beats; the stops are drawn as the FFmpeg
 * library that does that job. Times are WORD time minus beat start.
 */
const MAIN_FRAMES = Math.round(TOTAL_SECONDS * FPS);
export const FFMPEG_CITY_FRAMES = MAIN_FRAMES + END_FRAMES;

const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `ffmpegcity/${p}`;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const HERO_TOP = H - 1350;
const tint = (pct: number) => `color-mix(in srgb, ${C.red} ${pct}%, transparent)`;
const big = (size = 112): React.CSSProperties => ({ fontFamily: FONT.sans, fontWeight: 800, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.045em', color: C.ink });
const rise = (t: number, px = 24): React.CSSProperties => ({ opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * px}px)` });

const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 110, height: CARD.bottom - LOW.top + 110,
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.84) 40%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, ...rise(t, 18) }}>
        {children}
      </div>
    </>
  );
};

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number; top?: number }> = ({ f, children, at = 0, top = SQ_TOP - 24 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>{children}</Chip>
  </div>
);

const Slam: React.FC<{ f: number; at: number; x: number; y: number; size?: number; rot?: number; bg?: string; children: React.ReactNode }> = ({
  f, at, x, y, size = 56, rot = -6, bg, children,
}) => {
  const t = ramp(f, at, 0.28, EASE.back);
  return t > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 6, transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * t})`, opacity: Math.min(1, t * 2), boxShadow: `0 0 40px ${tint(45)}` }}>
      <Chip size={size} pad="10px 28px" bg={bg} style={{ fontWeight: 800 }}>{children}</Chip>
    </div>
  ) : null;
};

/** A proof image inside a Window, at its own pixel width. */
const Shot: React.FC<{ src: string; w: number; style?: React.CSSProperties }> = ({ src, w, style }) => (
  <Img src={staticFile(M(src))} style={{ position: 'absolute', left: 0, top: 0, width: w, ...style }} />
);

const Ring: React.FC<{ f: number; at: number; x: number; y: number; w: number; h: number; r?: number }> = ({ f, at, x, y, w, h, r = 10 }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h, border: `4px solid ${C.red}`, borderRadius: r, zIndex: 4,
      opacity: t, transform: `scale(${1.3 - 0.3 * t})`, boxShadow: `0 0 26px ${tint(60)}`,
    }} />
  );
};

/* ═══════════════════════════ the agent card (hook + outro) */
const AgentCard: React.FC<{ f: number; tabs: { name: string; at: number }[]; typeAt: number; runAt: number; y?: number; h?: number; children?: React.ReactNode }> = ({
  f, tabs, typeAt, runAt, y = BAND.top + 10, h = 470, children,
}) => {
  const open = ramp(f, -0.2, 0.4, EASE.inOut);
  const active = tabs.reduce((k, tb, i) => (f / FPS >= tb.at ? i : k), 0);
  const spin = Math.floor(f / 3) % 10;
  const run = ramp(f, runAt, 0.25);
  return (
    <div style={{
      position: 'absolute', left: 60, top: y, width: 960, height: 60 + (h - 60) * open, overflow: 'hidden', borderRadius: 14,
      border: `1.5px solid ${C.hair}`, background: '#0E0E11', boxShadow: '0 30px 80px rgba(0,0,0,0.6)', opacity: Math.min(1, open * 3),
    }}>
      <div style={{ display: 'flex', height: 60, borderBottom: `1.5px solid ${C.faint}`, background: 'rgba(8,8,10,0.92)' }}>
        {tabs.map((tb, i) => {
          const t = ramp(f, tb.at, 0.25, EASE.back);
          const on = i === active && f / FPS >= tb.at;
          return (
            <div key={tb.name} style={{
              padding: '0 26px', display: 'flex', alignItems: 'center', opacity: Math.max(0.25, t),
              borderRight: `1.5px solid ${C.faint}`, borderBottom: on ? `3px solid ${C.red}` : '3px solid transparent',
              ...mono(24, on ? C.ink : C.dim, '0.04em'), fontWeight: on ? 800 : 500,
            }}>{tb.name}</div>
          );
        })}
      </div>
      <div style={{ padding: '30px 36px' }}>
        <div style={{ ...mono(22, C.dim, '0.16em'), fontWeight: 700 }}>TOOL CALL · BASH</div>
        <div style={{ marginTop: 18, padding: '22px 26px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: `1.5px solid ${C.faint}` }}>
          <Typed text="$ ffmpeg -i input.mp4 -vf scale=1080:-2 -c:a copy out.mp4" t={ramp(f, typeAt, 1.3)}
            style={{ fontFamily: FONT.mono, fontSize: 30, color: C.ink, letterSpacing: '-0.01em', fontWeight: 600 }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginTop: 28, opacity: run }}>
          <span style={{ ...mono(34, C.red, '0.02em'), fontWeight: 800, width: 28 }}>{'⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[spin]}</span>
          <span style={{ ...mono(38, C.ink, '0.02em'), fontWeight: 800 }}>Running ffmpeg…</span>
        </div>
        {children}
      </div>
    </div>
  );
};

/* ═══════════════════════════ HOOK 0.00-4.90 (wide) */
const Hook: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="IF YOU VIBE CODE" />
    <AgentCard f={f} tabs={[{ name: 'Claude Code', at: 1.92 }, { name: 'Cursor', at: 2.6 }, { name: 'your agent', at: 3.26 }]} typeAt={0.4} runAt={4.28}>
      <div style={{ display: 'flex', gap: 16, marginTop: 26, opacity: ramp(f, 4.5, 0.3) }}>
        <Chip size={24} pad="10px 22px" bg={C.dead} fg={C.ink} style={{ fontWeight: 800 }}>APPROVE</Chip>
        <Chip size={24} pad="10px 22px" bg="transparent" fg={C.dim} style={{ border: `1.5px solid ${C.faint}` }}>DENY</Chip>
      </div>
    </AgentCard>
  </S>
);

/* ═══════════════════════════ APPROVE 4.90-8.92 (square) */
const Approve: React.FC<SceneProps> = ({ f }) => {
  const press = ramp(f, 1.16, 0.18, EASE.out);
  const q1 = ramp(f, 2.54, 0.3, EASE.back), q2 = ramp(f, 3.3, 0.3, EASE.back);
  return (
    <S>
      <TopChip f={f}>YOU JUST HIT APPROVE</TopChip>
      <Lower f={f}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <div style={{
            padding: '20px 44px', borderRadius: 12, background: press > 0.5 ? C.red : C.dead, transform: `scale(${1 - 0.08 * Math.sin(press * Math.PI)})`,
            ...mono(40, press > 0.5 ? '#0A0A0A' : C.ink, '0.1em'), fontWeight: 800, boxShadow: press > 0.5 ? `0 0 40px ${tint(50)}` : 'none',
          }}>{press > 0.5 ? 'APPROVED ✓' : 'APPROVE'}</div>
          <span style={{ ...mono(26, C.muted, '0.12em'), fontWeight: 700, opacity: ramp(f, 1.5, 0.3) }}>NO QUESTIONS ASKED</span>
        </div>
        <div style={{ display: 'flex', gap: 28, marginTop: 34 }}>
          <span style={{ ...big(72), ...rise(q1) }}>WHAT IS IT?</span>
          <span style={{ ...big(72), color: C.red, ...rise(q2) }}>WHO?</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ CITY 8.92-12.30 (hero) */
const SKY = [44, 84, 62, 118, 73, 147, 98, 67, 130, 90, 52, 105, 78, 137, 63, 92, 49];
const City: React.FC<SceneProps> = ({ f }) => {
  const base = HERO_TOP - 26;
  const bw = 960 / SKY.length;
  const title = ramp(f, 1.62, 0.35, EASE.back);
  const beat = ramp(f, 2.9, 0.3, EASE.back);
  const heartX = 60 + bw * 5 + bw / 2;
  return (
    <S>
      <div style={{ position: 'absolute', left: 60, top: 196, ...rise(title, 30) }}>
        <span style={{ ...big(118) }}>FFMPEG</span>
        <span style={{ ...big(118), color: C.red, marginLeft: 26 }}>CITY</span>
      </div>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={W} height={H}>
        <line x1={60} x2={1020} y1={base} y2={base} stroke={C.hair} strokeWidth={1.5} strokeDasharray={960} strokeDashoffset={960 * (1 - ramp(f, 0, 0.6))} />
        {SKY.map((h, i) => {
          const t = ramp(f, 0.1 + i * 0.07, 0.45, EASE.out);
          const x = 60 + i * bw + 3, w = bw - 6, hh = h * t;
          const lit = (i * 7 + Math.floor(f / 9)) % 5 === 0;
          return (
            <g key={i}>
              <rect x={x} y={base - hh} width={w} height={hh} fill={i === 5 && beat > 0 ? tint(18) : 'rgba(255,255,255,0.025)'} stroke={i === 5 && beat > 0 ? C.red : C.hair} strokeWidth={1.5} />
              {t > 0.9 && h > 90 ? <rect x={x + w / 2 - 4} y={base - hh + 16} width={8} height={8} fill={lit ? C.amber : C.faint} /> : null}
            </g>
          );
        })}
        {beat > 0 ? (
          <circle cx={heartX} cy={base - SKY[5] - 26} r={10 + 6 * Math.max(0, Math.sin((f / FPS) * Math.PI * 2.4))} fill={C.red} opacity={beat} />
        ) : null}
      </svg>
      <div style={{ position: 'absolute', left: heartX + 30, top: base - SKY[5] - 46, opacity: beat }}>
        <Chip size={24} pad="7px 16px" style={{ fontWeight: 800 }}>THE HEART</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ HEART 12.30-16.75 (off) */
const DISTRICTS = ['CUSTOMS', 'U.N.', 'TAILORS', 'PORT'];
const Heart: React.FC<SceneProps> = ({ f }) => {
  const wy = 262, bar = 48, k = 960 / 960;
  const move = ramp(f, 3.44, 0.5);
  const hub = { x: 60, y: 1150, w: 220, h: 110 };
  return (
    <S>
      <Eyebrow f={f} text="THE HEART · ffmpeg.org" />
      <Window f={f} x={60} y={wy} w={960} h={698} label="ffmpeg.org" at={-0.12}>
        <Shot src="ffmpeg-org.png" w={960} />
      </Window>
      <Ring f={f} at={1.58} x={60 + 70 * k - 8} y={wy + bar + 516 - 8} w={820 + 16} h={40 + 16} />
      <div style={{ position: 'absolute', left: 640, top: wy + bar + 446, zIndex: 5 }}>
        <Chip t={ramp(f, 2.44, 0.3, EASE.back)} size={30} pad="9px 20px" style={{ fontWeight: 800 }}>ONE LINE</Chip>
      </div>
      <Node x={hub.x} y={hub.y} w={hub.w} h={hub.h} label="$ ffmpeg" strong accent={C.red} t={ramp(f, 3.2, 0.3)} size={30} />
      {DISTRICTS.map((d, i) => {
        const b = { x: 400 + i * 160, y: 1040 + (i % 2) * 220, w: 140, h: 90 };
        const p = elbow({ x: hub.x + hub.w, y: hub.y + hub.h / 2 }, { x: b.x, y: b.y + b.h / 2 }, 'hvh');
        const t = ramp(f, 3.44 + i * 0.12, 0.4);
        return (
          <React.Fragment key={d}>
            <Wire path={p} t={t} color={C.hair} />
            <Packets path={p} f={f} t={move} n={2} speed={0.8} />
            <Node x={b.x} y={b.y} w={b.w} h={b.h} label={d} t={t} size={22} strong />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═══════════════════════════ CUSTOMS 16.75-19.70 (square) */
const Customs: React.FC<SceneProps> = ({ f }) => {
  const bag = ramp(f, 2.33, 0.35, EASE.back);
  return (
    <S>
      <TopChip f={f} at={0.1}>STOP 01</TopChip>
      <Lower f={f}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
          <div>
            <div style={big(104)}>CUSTOMS</div>
            <div style={{ ...mono(28, C.muted, '0.14em'), fontWeight: 700, marginTop: 16, opacity: ramp(f, 1.63, 0.3) }}>YOUR MP4 IS A</div>
          </div>
          <div style={{ position: 'relative', width: 230, height: 170, transform: `translateY(${(1 - bag) * -60}px) rotate(${(1 - bag) * -8}deg)`, opacity: Math.min(1, bag * 2) }}>
            <div style={{ position: 'absolute', left: 78, top: 0, width: 74, height: 34, border: `5px solid ${C.ink}`, borderBottom: 'none', borderRadius: '12px 12px 0 0' }} />
            <div style={{
              position: 'absolute', left: 0, top: 30, width: 230, height: 140, borderRadius: 16, background: C.red,
              display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(44, '#0A0A0A', '0.04em'), fontWeight: 800,
            }}>.mp4</div>
          </div>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ DEMUX 19.70-25.96 (wide) */
const STREAMS = [{ n: 'VIDEO', s: 'h264 stream', at: 1.2 }, { n: 'AUDIO', s: 'aac stream', at: 2.14 }, { n: 'SUBTITLES', s: 'srt stream', at: 3.1 }];
const Demux: React.FC<SceneProps> = ({ f }) => {
  const box = { x: 60, y: 380, w: 280, h: 260 };
  const open = ramp(f, 0.5, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="STOP 01 · CUSTOMS = DEMUXER" />
      <Node x={box.x} y={box.y} w={box.w} h={box.h} label="MP4" sub="container" strong accent={open > 0.5 ? C.red : C.hair} t={ramp(f, 0, 0.3)} size={44} />
      <div style={{ position: 'absolute', left: box.x, top: box.y - 54, opacity: open }}>
        <Chip size={22} pad="6px 14px" style={{ fontWeight: 800 }}>OPENED</Chip>
      </div>
      {STREAMS.map((st, i) => {
        const b = { x: 620, y: 318 + i * 150, w: 400, h: 110 };
        const p = elbow({ x: box.x + box.w, y: box.y + 60 + i * 70 }, { x: b.x, y: b.y + b.h / 2 }, 'hvh');
        const t = ramp(f, st.at, 0.4);
        return (
          <React.Fragment key={st.n}>
            <Wire path={p} t={t} color={C.hair} arrow />
            <Packets path={p} f={f} t={t} n={3} speed={0.7} />
            <Node x={b.x} y={b.y} w={b.w} h={b.h} label={st.n} sub={st.s} t={t} strong size={32} />
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 712, display: 'flex', gap: 18, alignItems: 'center' }}>
        <Pill t={ramp(f, 0.3, 0.3)} size={24} color={C.ink}>libavformat · demux</Pill>
        <Chip t={ramp(f, 4.26, 0.3, EASE.back)} size={26} pad="8px 18px" style={{ fontWeight: 800 }}>NOTHING LEAVES PACKED</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ NATIONS 25.96-31.90 (off) */
const RING = ['MP4', 'MKV', 'WEBM', 'MOV', 'AVI', 'FLAC', 'WAV', 'AAC', 'OPUS', 'MP3', 'H264', 'HEVC', 'AV1', 'VP9', 'GIF', 'PNG'];
const SPOKEN: Record<string, number> = { MP4: 3.58, MOV: 4.02, WAV: 4.9, MP3: 5.34 };
const Nations: React.FC<SceneProps> = ({ f }) => {
  const c = { x: 540, y: 880 }, R = 360;
  const hub = ramp(f, 0.3, 0.4, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="STOP 02 · THE UNITED NATIONS" />
      <div style={{ position: 'absolute', left: 60, top: 250, ...rise(ramp(f, 1.56, 0.35)) }}>
        <div style={{ ...big(64) }}>EVERY FORMAT,</div>
        <div style={{ ...big(64), color: C.red }}>ITS OWN LANGUAGE</div>
      </div>
      {RING.map((n, i) => {
        const a = (i / RING.length) * Math.PI * 2 - Math.PI / 2;
        const p = { x: c.x + Math.cos(a) * R, y: c.y + Math.sin(a) * R * 0.92 };
        const spokenAt = SPOKEN[n];
        const lit = spokenAt !== undefined ? ramp(f, spokenAt, 0.25, EASE.back) : 0;
        const t = ramp(f, 1.6 + i * 0.05, 0.3);
        const path = elbow(p, c, 'vh', 0);
        return (
          <React.Fragment key={n}>
            <Wire path={path} t={lit > 0 ? lit : t * 0.999} color={lit > 0 ? C.red : C.faint} dashed={!lit} />
            {lit > 0 ? <Packets path={path} f={f} t={lit} n={2} speed={0.9} /> : null}
            <div style={{
              position: 'absolute', left: p.x - 70, top: p.y - 28, width: 140, height: 56, borderRadius: 8,
              background: lit > 0.5 ? C.red : '#0E0E11', border: `1.5px solid ${lit > 0.5 ? C.red : C.hair}`, opacity: t,
              display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.18 * lit * (1 - ramp(f, (spokenAt ?? 0) + 0.3, 0.3))})`,
              ...mono(26, lit > 0.5 ? '#0A0A0A' : C.muted, '0.06em'), fontWeight: 800, boxShadow: lit > 0.5 ? `0 0 30px ${tint(50)}` : 'none',
            }}>{n}</div>
          </React.Fragment>
        );
      })}
      <div style={{
        position: 'absolute', left: c.x - 150, top: c.y - 150, width: 300, height: 300, borderRadius: 150, border: `2px solid ${C.ink}`,
        background: C.stage, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: hub, transform: `scale(${0.8 + 0.2 * hub + breathe(f, 0.5, 0.01)})`, boxShadow: `0 0 60px ${tint(20)}`,
      }}>
        <span style={{ ...mono(22, C.dim, '0.2em'), fontWeight: 700 }}>TRANSLATOR</span>
        <span style={{ fontFamily: FONT.sans, fontSize: 44, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>libavcodec</span>
      </div>
    </S>
  );
};

/* ═══════════════════════════ FLUENT 31.90-35.83 (square) */
const Fluent: React.FC<SceneProps> = ({ f }) => (
  <S>
    <TopChip f={f}>TRANSLATORS = CODECS</TopChip>
    <Lower f={f}>
      <div style={{ ...big(92), letterSpacing: '-0.03em' }}>libavcodec</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 26, ...mono(30, C.ink, '0.08em'), fontWeight: 800 }}>
        {['DECODE', '→', 'TRANSLATE', '→', 'ENCODE'].map((w, i) => (
          <span key={i} style={{ color: w === '→' ? C.red : C.ink, opacity: ramp(f, 0.9 + i * 0.22, 0.25) }}>{w}</span>
        ))}
      </div>
    </Lower>
    <Slam f={f} at={3.2} x={600} y={1080} size={50} rot={-7}>FLUENTLY</Slam>
  </S>
);

/* ═══════════════════════════ TAILORS 35.83-41.30 (wide) */
const Tailors: React.FC<SceneProps> = ({ f }) => {
  const cards = [
    { k: 'crop=', s: 'TOO BIG', d: 'CROPPED', show: 1.41, hit: 1.95 },
    { k: 'eq=', s: 'WRONG COLOURS', d: 'FIXED', show: 2.63, hit: 3.49 },
    { k: 'setpts=', s: 'TOO SLOW', d: 'SPED UP', show: 4.15, hit: 4.89 },
  ];
  return (
    <S>
      <Eyebrow f={f} text="STOP 03 · THE TAILORS = FILTERS" />
      {cards.map((c, i) => {
        const x = 60 + i * 330, y = 300, w = 300, h = 400;
        const t = ramp(f, c.show, 0.35, EASE.back);
        const hit = ramp(f, c.hit, 0.4, EASE.inOut);
        return (
          <div key={c.k} style={{
            position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 12, border: `1.5px solid ${hit > 0.5 ? C.red : C.hair}`,
            background: '#0E0E11', ...rise(t), overflow: 'hidden',
          }}>
            <div style={{ padding: '18px 20px', ...mono(30, C.ink, '0.02em'), fontWeight: 800 }}>{c.k}</div>
            <div style={{ position: 'absolute', left: 20, right: 20, top: 80, height: 200 }}>
              {i === 0 ? (
                <div style={{
                  position: 'absolute', left: '50%', top: '50%', width: 260 - 120 * hit, height: 190 - 80 * hit,
                  transform: 'translate(-50%,-50%)', border: `3px solid ${hit > 0.5 ? C.red : C.dim}`, borderStyle: hit > 0.5 ? 'solid' : 'dashed', borderRadius: 4,
                }} />
              ) : i === 1 ? (
                <div style={{ display: 'flex', height: '100%', gap: 6 }}>
                  {[0, 1, 2, 3, 4].map((s) => {
                    const bad = `hsl(${95 + s * 6}, 55%, ${30 + s * 8}%)`;
                    const good = `hsl(${20 + s * 4}, ${25 + s * 6}%, ${22 + s * 11}%)`;
                    return <div key={s} style={{ flex: 1, borderRadius: 4, background: hit > 0.5 ? good : bad, transition: 'none' }} />;
                  })}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
                  <Counter t={1} to={1 + hit} decimals={1} size={110} suffix="×" color={hit > 0.5 ? C.red : C.ink} group={false} />
                </div>
              )}
            </div>
            <div style={{ position: 'absolute', left: 20, bottom: 20, display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ ...mono(22, C.dim, '0.1em'), textDecoration: hit > 0.5 ? 'line-through' : 'none' }}>{c.s}</span>
              <Chip t={hit} size={22} pad="5px 12px" style={{ fontWeight: 800 }}>{c.d}</Chip>
            </div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 730 }}>
        <Pill t={ramp(f, 0.75, 0.3)} size={24} color={C.ink}>libavfilter</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ FITTED 41.30-43.46 (hero) */
const Fitted: React.FC<SceneProps> = ({ f }) => (
  <S>
    <div style={{ position: 'absolute', left: 60, top: 206 }}>
      <div style={{ ...big(84), ...rise(ramp(f, 0.06, 0.35)) }}>EVERY VIDEO</div>
      <div style={{ ...big(84), ...rise(ramp(f, 0.3, 0.35)) }}>IN THE WORLD</div>
    </div>
    <Slam f={f} at={1.22} x={560} y={400} size={40} rot={-5}>FITTED HERE</Slam>
  </S>
);

/* ═══════════════════════════ PORT 43.46-51.29 (wide) */
const DEST = [{ n: 'YOUTUBE', at: 3.36 }, { n: 'NETFLIX', at: 4.08 }, { n: 'VLC', at: 4.98 }, { n: 'THIS FEED', at: 6.44 }];
const Port: React.FC<SceneProps> = ({ f }) => {
  const box = { x: 360, y: 400, w: 220, h: 180 };
  const pack = ramp(f, 1.44, 0.4, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="STOP 04 · THE PORT = MUXER" />
      {['VIDEO', 'AUDIO', 'SUBS'].map((n, i) => {
        const a = { x: 60, y: 350 + i * 110, w: 170, h: 70 };
        const p = elbow({ x: a.x + a.w, y: a.y + a.h / 2 }, { x: box.x, y: box.y + 40 + i * 50 }, 'hvh');
        const t = ramp(f, 0.2 + i * 0.12, 0.35);
        return (
          <React.Fragment key={n}>
            <Node x={a.x} y={a.y} w={a.w} h={a.h} label={n} t={t} size={24} strong />
            <Wire path={p} t={ramp(f, 1.0, 0.45)} color={C.hair} />
            <Packets path={p} f={f} t={ramp(f, 1.0, 0.3)} n={2} speed={0.9} />
          </React.Fragment>
        );
      })}
      <Node x={box.x} y={box.y} w={box.w} h={box.h} label="MP4" sub={pack > 0.5 ? 'packed' : 'empty'} strong accent={pack > 0.5 ? C.red : C.hair} t={ramp(f, 0.5, 0.3)} size={44} />
      {DEST.map((d, i) => {
        const b = { x: 720, y: 300 + i * 112, w: 300, h: 84 };
        const p = elbow({ x: box.x + box.w, y: box.y + box.h / 2 }, { x: b.x, y: b.y + b.h / 2 }, 'hvh');
        const t = ramp(f, d.at - 0.25, 0.35);
        const last = i === DEST.length - 1;
        return (
          <React.Fragment key={d.n}>
            <Wire path={p} t={t} color={last ? C.red : C.hair} arrow />
            <Packets path={p} f={f} t={t} n={2} speed={0.8} />
            <div style={{
              position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h, borderRadius: 10, opacity: t,
              border: `1.5px solid ${last ? C.red : C.hair}`, background: last ? C.red : '#0E0E11',
              display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(30, last ? '#0A0A0A' : C.ink, '0.08em'), fontWeight: 800,
              transform: `translateX(${(1 - t) * 30}px)`,
            }}>{d.n}</div>
          </React.Fragment>
        );
      })}
      <div style={{ position: 'absolute', left: 60, top: 730 }}>
        <Pill t={ramp(f, 1.6, 0.3)} size={24} color={C.ink}>libavformat · mux</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ CRAZY 51.29-55.20 (square) */
const Crazy: React.FC<SceneProps> = ({ f }) => {
  const route = ramp(f, 3.17, 0.7, EASE.inOut);
  const pts = [[0, 120], [180, 60], [340, 140], [520, 40], [700, 110], [880, 30]];
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  return (
    <S>
      <TopChip f={f} at={0.5}>NOW, THE CRAZY PART</TopChip>
      <Lower f={f}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
          <span style={{ ...big(100), ...rise(ramp(f, 2.11, 0.3, EASE.back)) }}>ONE MAN</span>
          <span style={{ ...mono(28, C.muted, '0.12em'), fontWeight: 700, opacity: ramp(f, 2.7, 0.3) }}>DREW THE FIRST MAP</span>
        </div>
        <svg width={900} height={150} style={{ marginTop: 14, overflow: 'visible' }}>
          <path d={d} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="1400" strokeDashoffset={1400 * (1 - route)} strokeLinejoin="round" />
          {pts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={9} fill={route * 5 >= i ? C.ink : 'transparent'} stroke={C.ink} strokeWidth={2} opacity={route * 5 >= i ? 1 : 0.2} />
          ))}
        </svg>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ FOUNDER 55.20-59.60 (off) */
const Founder: React.FC<SceneProps> = ({ f }) => {
  const name = ramp(f, 0.1, 0.35, EASE.back);
  const cy = 940;
  return (
    <S>
      <Eyebrow f={f} text="THE MAN WHO DREW THE MAP" />
      <Window f={f} x={60} y={262} w={480} h={535} label="computerhistory.org" at={-0.12}>
        <Img src={staticFile(M('bellard.jpg'))} style={{ position: 'absolute', left: -10, top: -6, width: 500 }} />
      </Window>
      <div style={{ position: 'absolute', left: 590, top: 330 }}>
        <div style={{ ...big(92), ...rise(name) }}>FABRICE</div>
        <div style={{ ...big(92), color: C.red, ...rise(ramp(f, 0.3, 0.35, EASE.back)) }}>BELLARD</div>
        <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
          <Pill t={ramp(f, 1.16, 0.3)} size={26} color={C.ink}>FRENCH PROGRAMMER</Pill>
          <Pill t={ramp(f, 1.5, 0.3)} size={22}>photo · Computer History Museum</Pill>
        </div>
      </div>
      {f / FPS >= 2.2 ? (
        <Window f={f} x={60} y={cy} w={960} h={208} label="github.com/FFmpeg/FFmpeg · the first commit" at={2.2}>
          <Shot src="commit.png" w={960} />
        </Window>
      ) : null}
      <Ring f={f} at={2.6} x={60 + 10} y={cy + 48 + 26} w={232} h={30} r={6} />
      <Slam f={f} at={2.5} x={600} y={cy + 230} size={44} rot={-6}>20 DEC 2000</Slam>
    </S>
  );
};

/* ═══════════════════════════ MORE 59.60-64.60 (wide) */
const More: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="HE DIDN'T STOP THERE" />
    {f / FPS >= 0.3 ? (
      <Window f={f} x={60} y={292} w={560} h={281} label="qemu.org" at={0.3}>
        <Shot src="qemu.png" w={560} />
      </Window>
    ) : null}
    <div style={{ position: 'absolute', left: 640, top: 320 }}>
      <Chip t={ramp(f, 1.72, 0.3, EASE.back)} size={26} pad="8px 18px" style={{ fontWeight: 800 }}>THE CLOUD LEANS ON IT</Chip>
    </div>
    {f / FPS >= 2.6 ? (
      <Window f={f} x={460} y={420} w={560} h={194} label="Tiny C Compiler · bellard.org/tcc" at={2.6}>
        <Shot src="tcc.png" w={560} style={{ filter: 'invert(0.92)' }} />
      </Window>
    ) : null}
    {f / FPS >= 3.95 ? (
      <Window f={f} x={160} y={606} w={560} h={165} label="QuickJS · bellard.org/quickjs" at={3.95}>
        <Shot src="quickjs.png" w={560} style={{ filter: 'invert(0.92)' }} />
      </Window>
    ) : null}
  </S>
);

/* ═══════════════════════════ PI 64.60-68.80 (off) */
const Pi: React.FC<SceneProps> = ({ f }) => {
  const rec = ramp(f, 0.88, 1.1, EASE.out);
  const pc = ramp(f, 1.88, 0.35, EASE.back);
  const sc = ramp(f, 2.7, 0.35, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="WORLD RECORD · PI" />
      <Window f={f} x={60} y={262} w={960} h={141} label="bellard.org/pi" at={-0.12}>
        <Shot src="pi.png" w={960} style={{ filter: 'invert(0.92)' }} />
      </Window>
      <div style={{ position: 'absolute', left: 60, top: 470, opacity: Math.min(1, rec * 4) }}>
        <Counter t={rec} to={2.7} decimals={1} size={150} suffix=" TRILLION" color={rec > 0.99 ? C.red : C.ink} />
        <div style={{ ...mono(28, C.muted, '0.18em'), fontWeight: 700, marginTop: 14 }}>DIGITS OF PI · 31 DEC 2009</div>
      </div>
      <div style={{
        position: 'absolute', left: 60, top: 760, width: 450, height: 300, borderRadius: 14, border: `2px solid ${C.red}`, background: tint(8),
        ...rise(pc), padding: 30, boxSizing: 'border-box', boxShadow: `0 0 50px ${tint(25)}`,
      }}>
        <Chip size={22} pad="6px 14px" style={{ fontWeight: 800 }}>NEW RECORD</Chip>
        <div style={{ ...big(58), marginTop: 22 }}>ONE DESKTOP PC</div>
        <div style={{ ...mono(24, C.muted, '0.08em'), marginTop: 14 }}>Core i7 · 6 GB RAM</div>
      </div>
      <div style={{
        position: 'absolute', left: 570, top: 760, width: 450, height: 300, borderRadius: 14, border: `1.5px solid ${C.hair}`, background: '#0E0E11',
        ...rise(sc), padding: 30, boxSizing: 'border-box',
      }}>
        <Chip size={22} pad="6px 14px" bg={C.dead} fg={C.ink} style={{ fontWeight: 800 }}>OLD RECORD · AUG 2009</Chip>
        <div style={{ ...big(58), marginTop: 22, color: C.muted }}>SUPER­COMPUTER</div>
        <div style={{ ...mono(24, C.dim, '0.08em'), marginTop: 14 }}>T2K · Univ. of Tsukuba</div>
      </div>
      <Strike x={600} y={928} w={390} t={ramp(f, 3.5, 0.3)} sw={5} />
    </S>
  );
};

/* ═══════════════════════════ CORRECT 68.80-71.80 (tall) */
const Correct: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Lower f={f}>
      <div style={{ ...big(84), ...rise(ramp(f, 2.46, 0.3, EASE.back)) }}>
        HE LIT THE <span style={{ color: C.red }}>FIRE</span>
      </div>
      <div style={{ ...mono(26, C.muted, '0.14em'), fontWeight: 700, marginTop: 18, opacity: ramp(f, 2.7, 0.3) }}>THE CITY IS BIGGER THAN ONE MAN</div>
    </Lower>
    <Slam f={f} at={0.05} x={CARD.x + 60} y={1010} size={44} rot={-4}>QUICK CORRECTION</Slam>
  </S>
);

/* ═══════════════════════════ PEOPLE 71.80-75.29 (off) */
const People: React.FC<SceneProps> = ({ f }) => {
  const n = ramp(f, 0.78, 1.3, EASE.out);
  return (
    <S>
      <Eyebrow f={f} text="WHO KEEPS IT RUNNING" />
      <Window f={f} x={60} y={262} w={960} h={602} label="github.com/FFmpeg/FFmpeg" at={-0.12}>
        <Shot src="repo.png" w={960} />
      </Window>
      {f / FPS >= 0.6 ? (
        <Window f={f} x={520} y={900} w={500} h={377} label="contributors" at={0.6}>
          <Shot src="contrib.png" w={500} />
        </Window>
      ) : null}
      <Ring f={f} at={1.0} x={520 + 10} y={900 + 48 + 10} w={150 * 500 / 435 + 24} h={42} r={8} />
      <div style={{ position: 'absolute', left: 60, top: 930, opacity: Math.min(1, n * 4) }}>
        <Counter t={n} to={1594} size={130} color={n > 0.99 ? C.red : C.ink} />
        <div style={{ ...mono(28, C.muted, '0.18em'), fontWeight: 700, marginTop: 12 }}>CONTRIBUTORS</div>
      </div>
      <Slam f={f} at={3.08} x={90} y={1150} size={52} rot={-7}>FOR FREE</Slam>
    </S>
  );
};

/* ═══════════════════════════ NOTHING 75.29-78.00 (wide) */
const Nothing: React.FC<SceneProps> = ({ f }) => {
  const rows = [{ w: 'COMPANY', at: 0.17 }, { w: 'STOCK', at: 1.03 }, { w: 'LOGIN SCREEN', at: 1.89 }];
  return (
    <S>
      <Eyebrow f={f} text="WHAT IT DOESN'T HAVE" />
      {rows.map((r, i) => {
        const t = ramp(f, r.at - 0.1, 0.3, EASE.back);
        const s = ramp(f, r.at + 0.25, 0.3, EASE.out);
        const y = 310 + i * 150;
        const w = r.w.length * 54 + 40;
        return (
          <React.Fragment key={r.w}>
            <div style={{ position: 'absolute', left: 60, top: y, display: 'flex', gap: 26, alignItems: 'baseline', ...rise(t) }}>
              <span style={{ ...big(96), color: C.red }}>NO</span>
              <span style={{ ...big(96), color: s > 0.5 ? C.muted : C.ink }}>{r.w}</span>
            </div>
            <Strike x={230} y={y + 52} w={w} t={s} sw={7} />
          </React.Fragment>
        );
      })}
    </S>
  );
};

/* ═══════════════════════════ RENT 78.00-82.04 (square) */
const Rent: React.FC<SceneProps> = ({ f }) => {
  const due = ramp(f, 3.42, 0.3, EASE.back);
  return (
    <S>
      <TopChip f={f} at={0.4}>THE ENTIRE STREAMING ECONOMY</TopChip>
      <Lower f={f}>
        <div style={{ ...mono(28, C.muted, '0.14em'), fontWeight: 700, opacity: ramp(f, 1.54, 0.3) }}>RUNS THROUGH ONE CITY</div>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, padding: '18px 30px', borderRadius: 12,
          border: `1.5px solid ${due > 0.5 ? C.red : C.hair}`, background: 'rgba(255,255,255,0.04)', opacity: ramp(f, 2.2, 0.3),
        }}>
          <span style={{ ...mono(40, C.ink, '0.1em'), fontWeight: 800 }}>RENT DUE</span>
          <span style={{ ...big(96), color: C.red, transform: `scale(${0.6 + 0.4 * due})`, opacity: due }}>$0</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ OUTRO 82.04-86.30 (wide) */
const Outro: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="NEXT TIME" />
    <AgentCard f={f} tabs={[{ name: 'your agent', at: 0.9 }]} typeAt={0.1} runAt={1.6} h={420}>
      <div style={{ marginTop: 26, opacity: ramp(f, 2.88, 0.3) }}>
        <Chip t={ramp(f, 2.88, 0.3, EASE.back)} size={32} pad="12px 26px" style={{ fontWeight: 800 }}>TIP YOUR HAT TO THE CITY</Chip>
      </div>
    </AgentCard>
  </S>
);

/* ═══════════════════════════ CTA 86.30-88.88 (tall) */
const Cta: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Lower f={f}>
      <div style={{ ...big(64), lineHeight: 1.02 }}>WHICH TOOL BECOMES</div>
      <div style={{ ...big(64), lineHeight: 1.02, color: C.red }}>A PLACE NEXT?</div>
      <div style={{
        marginTop: 26, height: 92, boxSizing: 'border-box', border: `2px solid ${C.hair}`, borderRadius: 46,
        background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 36px', opacity: ramp(f, 0.9, 0.3),
      }}>
        <span style={{ fontFamily: FONT.sans, fontSize: 36, fontWeight: 600, color: C.dim }}>Tell me in the comments…</span>
      </div>
    </Lower>
  </S>
);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook: Hook, approve: Approve, city: City, heart: Heart, customs: Customs, demux: Demux, nations: Nations, fluent: Fluent,
  tailors: Tailors, fitted: Fitted, port: Port, crazy: Crazy, founder: Founder, more: More, pi: Pi, correct: Correct,
  people: People, nothing: Nothing, rent: Rent, outro: Outro, cta: Cta,
};

/** Type 5's locked caption, white on the dark stage (exempt from the house font: locked caption style). */
const Captions: React.FC = () => {
  const s = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => s >= c.start && s < c.end);
  if (!cap) return null;
  const t = ramp((s - cap.start) * FPS, 0, 0.1);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1432, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 7}px)` }}>
      <span style={{ fontFamily: BRAND.fonts.sans, fontWeight: 700, fontSize: 54, color: C.ink, letterSpacing: '-0.02em', textShadow: '0 3px 16px rgba(0,0,0,0.85)' }}>{cap.text}</span>
    </div>
  );
};

const EdgeProgress: React.FC = () => {
  const k = useCurrentFrame() / MAIN_FRAMES;
  return (
    <div style={{ position: 'absolute', left: CARD.x + 20, width: CARD.w - 40, top: CARD.bottom + 10, height: 3, background: 'rgba(255,255,255,0.12)', borderRadius: 2 }}>
      <div style={{ width: `${k * 100}%`, height: '100%', background: C.red, borderRadius: 2 }} />
    </div>
  );
};

/** 024 FFMPEG CITY: Type 7 dark, him on screen most of the film, one FFmpeg library per stop. */
export const FFmpegCity: React.FC = () => {
  useFonts();
  const main = useCurrentFrame() < MAIN_FRAMES;
  return (
    <Stage>
      <Audio src={staticFile(M('mix.wav'))} />
      {main ? (
        <>
          <Speaker beats={BEATS} src={M('speaker.mp4')} face={FACE} />
          <GraphicsLayer beats={BEATS} scenes={SCENES} />
          <EdgeProgress />
          <Captions />
        </>
      ) : null}
      <Sequence from={MAIN_FRAMES} durationInFrames={END_FRAMES}>
        <RREndScreenVertical />
      </Sequence>
    </Stage>
  );
};
