import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { C, EASE, FONT, FPS, TL, W, H, hash, ramp, lerp } from './theme';

type News = (typeof TL.news)[number];

/** Gradient-filled serif hero. Padding + negative margin keep descenders painted. */
export const Hero: React.FC<{ children: React.ReactNode; size: number; style?: React.CSSProperties }> = ({ children, size, style }) => (
  <span style={{
    fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 700, fontSize: size, lineHeight: 1.05,
    padding: '0.05em 0.18em 0.32em 0.05em', margin: '-0.05em -0.18em -0.32em -0.05em',
    background: `linear-gradient(100deg, #FF8A78 0%, ${C.red} 45%, #B3121F 100%)`,
    WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', ...style,
  }}>{children}</span>
);

// ------------------------------------------------------------------ 0 → drop: his first line, as type
const OPEN_LINES: { words: string[]; hero?: string[] }[] = [
  { words: ['Something', 'really', 'strange'], hero: ['strange'] },
  { words: ['is', 'happening', 'in', 'the', 'world', 'of'] },
  { words: ['artificial', 'intelligence'] },
  { words: ['right', 'now.'] },
];

const OpenType: React.FC<{ s: number }> = ({ s }) => {
  if (s > TL.drop + 0.1) return null;
  const ws = TL.openWords as { w: string; s: number; e: number }[];
  let wi = 0;
  const pull = EASE.in(Math.min(1, Math.max(0, (s - (TL.drop - 0.32)) / 0.32)));   // sucked into the drop
  const push = 1 + 0.05 * (s / TL.drop);
  return (
    <AbsoluteFill style={{
      alignItems: 'center', justifyContent: 'center', transform: `scale(${push + pull * 1.8})`,
      opacity: 1 - pull, filter: pull > 0 ? `blur(${pull * 18}px)` : undefined,
    }}>
      <div style={{ textAlign: 'center' }}>
        {OPEN_LINES.map((line, li) => (
          <div key={li} style={{ display: 'flex', justifyContent: 'center', gap: li === 2 ? 34 : 24, alignItems: 'baseline', height: li === 2 ? 150 : 118 }}>
            {line.words.map((w) => {
              const t = ws[wi++]?.s ?? 0;
              const k = ramp(s, t - 0.06, 0.42);
              const hero = line.hero?.includes(w);
              const big = li === 2;
              const style: React.CSSProperties = {
                display: 'inline-block', opacity: k, transform: `translateY(${(1 - k) * 34}px)`,
                filter: k < 1 ? `blur(${(1 - k) * 12}px)` : undefined,
              };
              return hero ? (
                <span key={w} style={style}><Hero size={128}>{w}</Hero></span>
              ) : (
                <span key={w} style={{
                  ...style, fontFamily: FONT.sans, fontWeight: big ? 900 : 500, fontSize: big ? 132 : 88,
                  color: big ? C.ink : 'rgba(255,255,255,0.86)', letterSpacing: big ? '-0.035em' : '-0.02em',
                }}>{w}</span>
              );
            })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the drop: AI NEWS
const Slam: React.FC<{ s: number }> = ({ s }) => {
  const a = TL.drop, b = TL.news[0].start;
  if (s < a || s > b + 0.35) return null;
  const t = s - a;
  const land = EASE.spring(Math.min(1, t / 0.32));
  const exit = EASE.in(Math.min(1, Math.max(0, (s - (b - 0.25)) / 0.5)));
  const split = Math.max(0, 1 - t / 0.35) * 22;
  const flash = Math.max(0, 1 - t / 0.12);
  const beatK = Math.exp(-(((t % TL.beat) + TL.beat) % TL.beat) * 10);
  const word = (color: string, dx: number, blend?: 'screen') => (
    <div style={{
      position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `translateX(${dx}px)`, mixBlendMode: blend,
    }}>
      <span style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 560, letterSpacing: '-0.06em', color, lineHeight: 1 }}>AI</span>
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{
        transform: `scale(${(1.35 - 0.35 * land) * (1 + exit * 9)}) translateY(-40px)`,
        opacity: 1 - exit * 0.9, filter: exit > 0 ? `blur(${exit * 10}px)` : undefined,
      }}>
        {split > 0.5 && word('rgba(255,40,60,0.9)', -split, 'screen')}
        {split > 0.5 && word('rgba(40,200,255,0.7)', split, 'screen')}
        {word(C.ink, 0)}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 740, display: 'flex', justifyContent: 'center' }}>
          <div style={{
            background: C.red, padding: '14px 34px 12px', borderRadius: 10, transform: `scale(${1 + beatK * 0.04})`,
            boxShadow: `0 0 ${60 + beatK * 60}px rgba(240,49,61,0.7)`,
          }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 700, fontSize: 54, letterSpacing: '0.42em', color: C.ink, marginRight: '-0.42em' }}>NEWS</span>
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: flash * 0.85 }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ news pieces
const Scan: React.FC<{ op?: number }> = ({ op = 0.14 }) => (
  <div style={{
    position: 'absolute', inset: 0, opacity: op, pointerEvents: 'none',
    backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.9) 0px, rgba(0,0,0,0.9) 1px, transparent 1px, transparent 4px)',
  }} />
);

/** A clip that plays at film time `film` (file starts 0.25 s before src0). */
const Clip: React.FC<{ file: string; film: number; w: number; h: number; glitch: number; fit?: 'cover' }> = ({ file, film, w, h, glitch }) => {
  const from = Math.round((film - 0.25) * FPS);
  const v = (extra: React.CSSProperties) => (
    <Sequence from={from} layout="none">
      <OffthreadVideo src={staticFile(`coldopen/${file}`)} muted style={{ position: 'absolute', width: w, height: h, objectFit: 'cover', ...extra }} />
    </Sequence>
  );
  const g = glitch;
  return (
    <>
      {v({ filter: `saturate(0.9) contrast(1.08)`, transform: g > 0 ? `translateX(${hash(Math.round(g * 40)) * 14 * g}px)` : undefined })}
      {g > 0.05 && v({ mixBlendMode: 'screen', opacity: 0.7 * g, transform: `translateX(${-18 * g}px)`, filter: 'sepia(1) saturate(8) hue-rotate(-50deg)' })}
      {g > 0.05 && v({ mixBlendMode: 'screen', opacity: 0.55 * g, transform: `translateX(${18 * g}px)`, filter: 'sepia(1) saturate(8) hue-rotate(160deg)' })}
    </>
  );
};

const DIRV: Record<string, [number, number]> = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] };

const NewsPiece: React.FC<{ n: News; idx: number; s: number }> = ({ n, idx, s }) => {
  const IN = 0.5, OUT = 0.34;
  if (s < n.start - 0.05 || s > n.end + OUT) return null;
  const tall = n.aspect === 'tall';
  const side = idx % 2 === 0 ? 'right' : 'left';
  const cw = tall ? 540 : 1120, ch = tall ? 960 : 630;
  const cx = tall ? 470 : side === 'right' ? 1920 - 96 - cw : 96;
  const cy = tall ? 60 : 225;
  // travel: arrive along the glow's sweep, leave the same way, overlapping the next piece
  const [dx, dy] = DIRV[n.dir];
  const kin = EASE.out(Math.min(1, Math.max(0, (s - n.start + 0.05) / IN)));
  const kout = EASE.in(Math.min(1, Math.max(0, (s - n.end) / OUT)));
  const travel = (1 - kin) * 1300 - kout * 1500;
  const tx = -dx * travel, ty = -dy * travel * 0.8;
  const blur = (1 - kin) * 22 + kout * 26;
  const rotY = (1 - kin) * 14 * (dx || 0.5) - kout * 10;

  // glitch at entry and at each jump cut
  const cuts = [n.start, ...n.pieces.slice(1).map((p) => p.film)];
  const g = Math.max(0, ...cuts.map((c) => (s >= c - 0.03 && s < c + 0.26 ? 1 - (s - c) / 0.26 : 0)));
  const active = [...n.pieces].reverse().find((p, i) => i === n.pieces.length - 1 || s >= p.film - 0.03) ?? n.pieces[0];
  const pi = n.pieces.indexOf(active);

  const tk = ramp(s, n.start + 0.18, 0.5);
  const drift = (s - n.start) * 14;
  const typeX = tall ? 1100 : side === 'right' ? 96 : 1920 - 96 - 600;
  const colW = tall ? 700 : 600;
  const kSize = Math.min(tall ? 150 : 128, colW / (n.kicker.length * 0.66));

  return (
    <AbsoluteFill>
      {/* giant outline kicker behind the card, drifting */}
      <div style={{
        position: 'absolute', top: tall ? 250 : 40, left: 0, width: W, textAlign: 'center', whiteSpace: 'nowrap',
        transform: `translateX(${(side === 'right' ? -1 : 1) * (drift - 40)}px) translateX(${tx * 0.4}px)`,
        fontFamily: FONT.sans, fontWeight: 900, fontSize: tall ? 330 : 250, letterSpacing: '-0.04em',
        color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.13)', opacity: tk * (1 - kout),
      }}>{n.kicker}</div>

      <div style={{
        position: 'absolute', left: cx, top: cy, width: cw, height: ch, borderRadius: 28, overflow: 'hidden',
        transform: `perspective(1800px) translate(${tx}px, ${ty}px) rotateY(${rotY}deg) scale(${0.94 + 0.06 * kin})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined, background: '#000',
        boxShadow: '0 50px 140px rgba(0,0,0,0.7), 0 0 0 1.5px rgba(255,255,255,0.16)',
      }}>
        <Clip key={pi} file={`news_${n.id}_${pi}.mp4`} film={active.film} w={cw} h={ch} glitch={g} />
        <Scan />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(0,0,0,0.45))' }} />
      </div>

      {/* type column */}
      <div style={{
        position: 'absolute', left: typeX, top: tall ? 330 : 300, width: colW,
        transform: `translate(${tx * 0.6}px, ${ty * 0.6 + (1 - tk) * 30}px)`, opacity: tk * (1 - kout),
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.red, boxShadow: `0 0 18px ${C.red}`, opacity: 0.6 + 0.4 * Math.sin(s * 9) }} />
          <span style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 26, letterSpacing: '0.32em', color: C.muted }}>{n.publisher.toUpperCase()}</span>
        </div>
        <div style={{ fontFamily: FONT.mono, fontSize: 22, color: C.dim, marginTop: 14, letterSpacing: '0.12em' }}>
          {String(idx + 1).padStart(2, '0')} / {String(TL.news.length).padStart(2, '0')}
        </div>
      </div>
      <div style={{
        position: 'absolute', left: typeX, top: tall ? 560 : 470, width: colW,
        transform: `translate(${tx * 0.7}px, ${ty * 0.7}px)`, opacity: 1 - kout,
      }}>
        <div style={{
          fontFamily: FONT.sans, fontWeight: 900, fontSize: kSize, letterSpacing: '-0.045em', color: C.ink, lineHeight: 0.95,
          clipPath: `inset(0 ${(1 - ramp(s, n.start + 0.22, 0.45)) * 100}% 0 0)`,
          textShadow: '0 10px 40px rgba(0,0,0,0.5)',
        }}>{n.kicker}</div>
        <div style={{ marginTop: 8, opacity: ramp(s, n.start + 0.45, 0.4) }}><Hero size={tall ? 92 : 76}>{n.sub}</Hero></div>
        <div style={{
          marginTop: 18, fontFamily: FONT.sans, fontWeight: 500, fontSize: 24, letterSpacing: '0.18em', color: C.muted,
          opacity: ramp(s, n.start + 0.65, 0.4), maxWidth: colW, lineHeight: 1.5,
        }}>{n.tag}</div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ the supercut: AI AI AI
const TILES = (() => {
  const t: { x: number; y: number; w: number; h: number }[] = [];
  t.push({ x: 320, y: 180, w: 1280, h: 720 }, { x: 320, y: 180, w: 1280, h: 720 });
  for (const [x, y] of [[0, 0], [960, 0], [0, 540], [960, 540]]) t.push({ x, y, w: 960, h: 540 });
  const order = [5, 10, 0, 15, 6, 9, 3, 12];
  for (const o of order) t.push({ x: (o % 4) * 480, y: Math.floor(o / 4) * 270, w: 480, h: 270 });
  t.push({ x: 0, y: 0, w: 1920, h: 1080 });
  return t;
})();

const Supercut: React.FC<{ s: number }> = ({ s }) => {
  const sc = TL.supercut;
  if (s < sc.start - 0.05 || s > sc.end + 0.25) return null;
  const chips = sc.chips;
  const hits = chips.filter((c) => s >= c.film).length;
  const last = chips[Math.max(0, hits - 1)];
  const sinceHit = s - last.film;
  const out = EASE.in(Math.min(1, Math.max(0, (s - sc.end) / 0.25)));
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 + out * 0.2})` }}>
      {chips.map((c, i) => {
        if (s < c.film) return null;
        if (i === 0 && s >= chips[1].film) return null;
        const t = TILES[i];
        const k = EASE.out(Math.min(1, (s - c.film) / 0.09));
        const fresh = s - c.film < 0.1;
        return (
          <div key={i} style={{
            position: 'absolute', left: t.x + 4, top: t.y + 4, width: t.w - 8, height: t.h - 8, overflow: 'hidden', borderRadius: i < 2 ? 26 : 10,
            transform: `scale(${1.12 - 0.12 * k})`, opacity: i === chips.length - 1 ? 0.35 : 1,
            boxShadow: fresh ? `0 0 0 3px ${C.red}` : '0 20px 60px rgba(0,0,0,0.6)',
            filter: `grayscale(${i === hits - 1 ? 0 : 0.7}) contrast(1.1) brightness(${i === hits - 1 ? 1 : 0.6})`,
          }}>
            <Sequence from={Math.round((c.film - 0.05) * FPS)} layout="none">
              <OffthreadVideo src={staticFile(`coldopen/chip_${String(i).padStart(2, '0')}.mp4`)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </Sequence>
            <Scan op={0.2} />
          </div>
        );
      })}
      {/* the word itself, growing with every hit */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
        <span style={{
          fontFamily: FONT.sans, fontWeight: 900, letterSpacing: '-0.06em', lineHeight: 1,
          fontSize: 120 + hits * 34, color: C.ink, opacity: hits ? 0.92 : 0,
          transform: `scale(${1 + Math.exp(-sinceHit * 14) * 0.18})`,
          textShadow: `0 0 ${40 + hits * 6}px rgba(240,49,61,${0.4 + hits * 0.03}), 0 12px 50px rgba(0,0,0,0.7)`,
        }}>AI</span>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: C.red, mixBlendMode: 'screen', opacity: Math.exp(-sinceHit * 18) * (hits > 13 ? 0.55 : 0.18) }} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ Hinton, then the power goes
const Hinton: React.FC<{ s: number }> = ({ s }) => {
  const h = TL.hinton;
  if (s < h.start - 0.05 || s > h.end + 0.1) return null;
  const k = EASE.out(Math.min(1, (s - h.start) / 0.45));
  const killed = s >= TL.musicKill;
  const push = 1 + 0.05 * ((s - h.start) / (h.end - h.start));
  return (
    <AbsoluteFill>
      <div style={{
        position: 'absolute', left: 690, top: 60, width: 540, height: 960, borderRadius: 28, overflow: 'hidden',
        transform: `scale(${(0.9 + 0.1 * k) * push})`, opacity: k,
        boxShadow: '0 50px 140px rgba(0,0,0,0.7), 0 0 0 1.5px rgba(255,255,255,0.16)',
        filter: killed ? 'saturate(0.2) contrast(1.15)' : 'saturate(0.9)',
      }}>
        <Sequence from={Math.round((h.start) * FPS)} layout="none">
          <OffthreadVideo src={staticFile('coldopen/hinton.mp4')} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </Sequence>
        <Scan />
      </div>
      <div style={{ position: 'absolute', left: 1290, top: 430, opacity: ramp(s, h.start + 0.3, 0.5) }}>
        <div style={{ fontFamily: FONT.sans, fontWeight: 500, fontSize: 24, letterSpacing: '0.32em', color: C.muted }}>NBC NEWS</div>
        <div style={{ fontFamily: FONT.sans, fontWeight: 900, fontSize: 72, letterSpacing: '-0.03em', color: C.ink, marginTop: 10, lineHeight: 1 }}>Geoffrey<br />Hinton</div>
      </div>
    </AbsoluteFill>
  );
};

/** The whole first act, collapsed like an old television switching off. */
export const Act1: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const s = f / FPS;
  const { start, end } = TL.crt;
  if (s >= end) return null;
  const t = (s - start) / (end - start);
  let sx = 1, sy = 1, bright = 1, dot = 0;
  if (t > 0) {
    const a = Math.min(1, t / 0.4);
    sy = lerp(1, 0.004, EASE.in(a));
    bright = 1 + a * 2.5;
    if (t > 0.4) sx = lerp(1, 0.002, EASE.in(Math.min(1, (t - 0.4) / 0.3)));
    if (t > 0.6) dot = 1 - Math.min(1, (t - 0.7) / 0.3);
  }
  return (
    <AbsoluteFill style={{ background: t > 0 ? '#000' : undefined }}>
      <AbsoluteFill style={{ transform: `scale(${sx}, ${sy})`, filter: t > 0 ? `brightness(${bright})` : undefined }}>
        {children}
        <OpenType s={s} />
        <Slam s={s} />
        {TL.news.map((n, i) => <NewsPiece key={n.id} n={n} idx={i} s={s} />)}
        <Supercut s={s} />
        <Hinton s={s} />
      </AbsoluteFill>
      {t > 0.55 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: '#fff', boxShadow: '0 0 30px 10px rgba(255,255,255,0.8)', opacity: Math.max(0, dot) }} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export { H };
