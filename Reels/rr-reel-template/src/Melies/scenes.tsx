import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS, W } from '../Type7/theme';
import { elbow } from '../Type7/geometry';
import { Chip, Clip, Counter, Eyebrow, Node, Packets, Pill, Reticle, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';

/*
 * Type 5, In-Frame Motion. Graphic size is the inverse of footage size:
 *   off     the whole frame (Type 5's `motion`)
 *   wide    the band above the card, y 292 to 800
 *   square  a top chip on the card edge + a lower third, y 1126 to 1376
 *   tall    the lower third only
 * Times inside a scene are WORD time minus beat start (data/transcript.json).
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `melies/${p}`;
const sec = (f: number) => f / FPS;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;

const LateClip: React.FC<{ src: string; f: number; at: number; srcIn?: number }> = ({ src, f, at, srcIn = 0 }) => {
  const k = Math.round(at * FPS);
  return f >= k ? <Clip src={src} f={f - k} srcIn={srcIn} /> : null;
};

/** Section number, name and a racing count: the list's spine. */
const Section: React.FC<{ f: number; n: string; name: string; to: number; unit: string; at: number; x?: number; y?: number; enter?: number }> = ({
  f, n, name, to, unit, at, x = 60, y = 250, enter = 0,
}) => {
  const t = ramp(f, enter, 0.35, EASE.back);
  const c = ramp(f, at, 0.55, EASE.out);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ ...mono(30, C.red, '0.1em'), marginTop: 14 }}>No.</span>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, lineHeight: 0.82, color: C.ink, letterSpacing: '-0.04em' }}>{n}</span>
      </div>
      <div style={{ ...mono(32, C.ink, '0.14em'), marginTop: 18 }}>{name}</div>
      <div style={{ marginTop: 14, display: 'flex', alignItems: 'baseline', gap: 14, opacity: ramp(f, at - 0.05, 0.15) }}>
        <Counter t={c} to={to} size={92} color={c > 0.99 ? C.red : C.ink} />
        <span style={mono(28, C.muted, '0.16em')}>{unit}</span>
      </div>
    </div>
  );
};

/** Lower third on the card's own bottom, under a scrim rising out of it. */
const Lower: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.3 }) => {
  const t = ramp(f, at, 0.35);
  return (
    <>
      <div style={{
        position: 'absolute', left: CARD.x, width: CARD.w, top: LOW.top - 90, height: LOW.h + 90 + (CARD.bottom - LOW.top - LOW.h),
        borderRadius: `0 0 ${CARD.radius}px ${CARD.radius}px`, opacity: t,
        background: 'linear-gradient(to bottom, rgba(8,8,10,0) 0%, rgba(8,8,10,0.86) 38%, rgba(8,8,10,0.94) 100%)',
      }} />
      <div style={{ position: 'absolute', left: CARD.x + 60, width: CARD.w - 120, top: LOW.top, height: LOW.h, opacity: t, transform: `translateY(${(1 - t) * 18}px)` }}>
        {children}
      </div>
    </>
  );
};

/** A chip riding the square card's top edge, straddling it. */
const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.35 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px">{children}</Chip>
  </div>
);

/* ═══════════════════════════ OPENING 0.00-5.04 (off): one site, its count, free */
/* One browser view across three beats so the site never re-opens: the hero
   on top, the grid below. Each beat changes what is laid over it. */
const HERO = { x: 60, y: 262, w: 960, h: 474 };
const GRIDW = { x: 60, y: 770, w: 960, h: 600 };
const Site: React.FC<{ f: number; t0: number; first?: boolean }> = ({ f, t0, first }) => (
  <>
    <Window f={f} {...HERO} label="melies.co/cinematic-techniques" at={first ? -0.42 : -1}>
      <Clip src={M('hero.mp4')} f={f} srcIn={t0} />
    </Window>
    <Window f={f} {...GRIDW} label="melies.co · Camera Movement" at={first ? -0.3 : -1}>
      <Clip src={M('grid.mp4')} f={f} srcIn={t0} />
    </Window>
  </>
);

export const Hook: React.FC<SceneProps> = ({ f }) => {
  const push = 1.04 - 0.04 * ramp(f, 0, 0.5, EASE.out);
  return (
    <S>
      <Eyebrow f={f} text="ONE SITE" at={-0.35} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 30%' }}>
        <Site f={f} t0={0} first />
      </div>
    </S>
  );
};

export const Count: React.FC<SceneProps> = ({ f }) => {
  const n = ramp(f, 0.0, 0.5, EASE.out);
  return (
    <S>
      <Eyebrow f={f} text="ONE SITE" at={-1} />
      <Site f={f} t0={1.5} />
      {/* the site's own words: "424 techniques" in its blurb */}
      <Reticle x={300} y={350} w={150} h={34} f={f} t={ramp(f, 0.3, 0.25)} />
      <div style={{
        position: 'absolute', left: 190, top: 900, width: 700, height: 300, boxSizing: 'border-box',
        background: 'rgba(8,8,10,0.92)', border: `2px solid ${n > 0.99 ? C.red : C.hair}`, borderRadius: 14,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        opacity: ramp(f, 0, 0.15), transform: `scale(${0.94 + 0.06 * ramp(f, 0, 0.3, EASE.back)})`,
      }}>
        <Counter t={n} to={424} size={180} />
        <span style={{ ...mono(32, C.ink, '0.26em'), marginTop: 4 }}>PRO TECHNIQUES</span>
      </div>
    </S>
  );
};

export const Free: React.FC<SceneProps> = ({ f }) => {
  const st = ramp(f, 1.34, 0.28, EASE.back);
  const ring = ramp(f, 1.34, 0.5);
  return (
    <S>
      <Eyebrow f={f} text="ONE SITE" at={-1} />
      <Site f={f} t0={2.92} />
      <div style={{ position: 'absolute', left: 0, width: W, top: 980, display: 'flex', justifyContent: 'center', gap: 16 }}>
        <Pill t={ramp(f, 0.0, 0.25)} size={30} color={C.ink}>CAMERA</Pill>
        <Pill t={ramp(f, 0.12, 0.25)} size={30} color={C.ink}>LIGHT</Pill>
        <Pill t={ramp(f, 0.24, 0.25)} size={30} color={C.ink}>LOOKS</Pill>
      </div>
      {st > 0 ? (
        <div style={{ position: 'absolute', left: 0, width: W, top: 1080, display: 'flex', justifyContent: 'center' }}>
          <div style={{ position: 'relative', transform: `rotate(-4deg) scale(${1.6 - 0.6 * st})`, opacity: Math.min(1, st * 2) }}>
            <Chip size={88} pad="14px 44px">FREE</Chip>
            <div style={{ position: 'absolute', inset: -18, border: `3px solid ${C.red}`, borderRadius: 10, opacity: 1 - ring, transform: `scale(${1 + ring * 0.25})` }} />
          </div>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ 01 CAMERA MOVEMENT 5.04-10.08 (off) */
export const Move: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="THE LIST" />
    <Section f={f} n="01" name="CAMERA MOVEMENT" to={86} unit="MOVES" at={1.22} />
    <Window f={f} x={60} y={640} w={960} h={700} label="melies.co · Camera Movement" at={0.1}>
      <Clip src={M('grid.mp4')} f={f} srcIn={5.04} />
    </Window>
  </S>
);

/* One tile performs the move it names, on its word: slow zoom (0), crash
   zoom (0.90), dolly in (1.88). The filmstrip below tracks which. */
const MOVES = [
  { at: 0.0, src: 't-slow.png', label: 'SLOW ZOOM' },
  { at: 0.9, src: 't-crash.png', label: 'CRASH ZOOM' },
  { at: 1.88, src: 't-dolly.png', label: 'DOLLY' },
];
export const Zooms: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const i = s >= 1.88 ? 2 : s >= 0.9 ? 1 : 0;
  const m = MOVES[i];
  const l = s - m.at;
  const scale = i === 0 ? 1 + 0.12 * Math.min(1, l / 0.9)
    : i === 1 ? 1 + 0.75 * EASE.out(Math.min(1, l / 0.22))
      : 1 + 0.2 * EASE.inOut(Math.min(1, l / 2));
  const ty = i === 2 ? -30 * EASE.inOut(Math.min(1, l / 2)) : 0;
  const flash = i === 1 ? 1 - Math.min(1, l / 0.18) : 0;
  return (
    <S>
      <Section f={f} n="01" name="CAMERA MOVEMENT" to={86} unit="MOVES" at={-1} enter={-1} />
      <Window f={f} x={60} y={640} w={960} h={600} label={`melies.co · ${m.label.toLowerCase()}`} at={-1}>
        <Img src={staticFile(M(m.src))} style={{
          position: 'absolute', left: 0, top: -20, width: 960, transform: `translateY(${ty}px) scale(${scale})`, transformOrigin: '50% 45%',
        }} />
        <AbsoluteFill style={{ background: '#fff', opacity: flash * 0.5 }} />
      </Window>
      <div style={{ position: 'absolute', left: 60, top: 1270, width: 960, display: 'flex', gap: 14 }}>
        {MOVES.map((x, k) => {
          const on = k === i;
          return (
            <div key={x.label} style={{
              flex: 1, height: 70, borderRadius: 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: `2px solid ${on ? C.red : k < i ? C.hair : C.faint}`, background: on ? C.red : 'transparent',
              ...mono(26, on ? '#0A0A0A' : k < i ? C.muted : C.dim, '0.12em'), opacity: ramp(f, x.at - 0.1, 0.2) * 0.75 + 0.25,
            }}>{x.label}</div>
          );
        })}
      </div>
    </S>
  );
};

/* ═══════════════════════════ 02 LIGHTING 10.08-15.34 (wide, then square) */
export const Light: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Section f={f} n="02" name="LIGHTING" to={41} unit="SETUPS" at={1.32} y={BAND.top} enter={0.15} />
    <Window f={f} x={440} y={BAND.top + 8} w={580} h={480} label="melies.co · Lighting" at={0.3}>
      <Clip src={M('light.mp4')} f={f} />
    </Window>
  </S>
);

const SETUPS = [{ at: 0.0, l: 'THREE-POINT' }, { at: 0.98, l: 'GOLDEN HOUR' }, { at: 1.82, l: 'VOLUMETRIC' }];
export const Setups: React.FC<SceneProps> = ({ f }) => (
  <S>
    <TopChip f={f} at={0.3}>02  LIGHTING · 41</TopChip>
    <Lower f={f} at={0.15}>
      <div style={{ ...mono(24, C.dim, '0.22em'), marginTop: 40 }}>SETUPS INCLUDE</div>
      <div style={{ display: 'flex', gap: 16, marginTop: 22 }}>
        {SETUPS.map((x) => {
          const on = ramp(f, x.at + 0.25, 0.2);
          return (
            <div key={x.l} style={{
              padding: '16px 22px', borderRadius: 8, border: `2px solid ${on > 0.5 ? C.red : C.faint}`,
              background: on > 0.5 ? 'rgba(240,49,61,0.16)' : 'rgba(255,255,255,0.03)',
              ...mono(30, on > 0.5 ? C.ink : C.dim, '0.08em'), opacity: 0.3 + 0.7 * ramp(f, x.at + 0.15, 0.2),
              transform: `translateY(${(1 - ramp(f, x.at + 0.15, 0.25)) * 12}px)`, whiteSpace: 'nowrap',
            }}>{x.l}</div>
          );
        })}
      </div>
    </Lower>
  </S>
);

/* ═══════════════════════════ 03 COMPOSITION 15.34-16.86 (off) */
/* The cut lost his "Three: Composition, thirty-two principles" line. It is
   put back on screen: the site's own chip, the count, and the two
   principles he does say, drawn on a frame: thirds (0), leading lines (0.30). */
const IMG = { x: 60, y: 700, w: 960, h: 493 };
export const Comp: React.FC<SceneProps> = ({ f }) => {
  const g = ramp(f, 0.05, 0.3);
  const ll = ramp(f, 0.3, 0.4);
  const vp = { x: IMG.x + IMG.w * 0.47, y: IMG.y + 48 + (IMG.h - 48) * 0.33 };
  const ix = IMG.x, iy = IMG.y + 48, iw = IMG.w, ih = IMG.h - 48;
  return (
    <S>
      <Section f={f} n="03" name="COMPOSITION" to={32} unit="PRINCIPLES" at={0.0} y={250} />
      <Window f={f} x={500} y={262} w={520} h={140} label="melies.co · categories" at={0}>
        <Img src={staticFile(M('chips.png'))} style={{ position: 'absolute', left: -1062, top: -4, width: 1960 }} />
      </Window>
      <Reticle x={500 + 1208 - 1062 - 10} y={262 + 48 + 2} w={250} h={64} f={f} t={ramp(f, 0.1, 0.2)} />
      <Window f={f} {...IMG} label="melies.co · tracking shot" at={0}>
        <Img src={staticFile(M('t-track.png'))} style={{ position: 'absolute', left: 0, top: 0, width: 960 }} />
      </Window>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
        {[1, 2].map((k) => (
          <React.Fragment key={k}>
            <path d={`M${ix + (iw * k) / 3} ${iy} L${ix + (iw * k) / 3} ${iy + ih * g}`} stroke="rgba(255,255,255,0.85)" strokeWidth={2} />
            <path d={`M${ix} ${iy + (ih * k) / 3} L${ix + iw * g} ${iy + (ih * k) / 3}`} stroke="rgba(255,255,255,0.85)" strokeWidth={2} />
          </React.Fragment>
        ))}
        {[[ix, iy + ih], [ix + iw, iy + ih], [ix, iy + ih * 0.05], [ix + iw, iy + ih * 0.05]].map(([x0, y0], k) => (
          <path key={k} d={`M${x0} ${y0} L${x0 + (vp.x - x0) * ll} ${y0 + (vp.y - y0) * ll}`} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
        ))}
        {ll > 0.98 ? <circle cx={vp.x} cy={vp.y} r={10} fill={C.red} /> : null}
      </svg>
      <div style={{ position: 'absolute', left: 60, top: 1220, display: 'flex', gap: 14 }}>
        <Pill t={ramp(f, 0.05, 0.25)} size={28} color={C.ink}>RULE OF THIRDS</Pill>
        <Pill t={ramp(f, 0.35, 0.25)} size={28} color={C.ink}>LEADING LINES</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 04 VIRAL LOOKS 16.86-20.04 (wide) */
export const Viral: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Section f={f} n="04" name="VIRAL LOOKS" to={44} unit="TECHNIQUES" at={0.0} y={BAND.top} enter={0.0} />
    <Window f={f} x={500} y={BAND.top + 8} w={520} h={150} label="melies.co · categories" at={0.2}>
      <Img src={staticFile(M('chips.png'))} style={{ position: 'absolute', left: -972, top: -41, width: 1960 }} />
    </Window>
    <Reticle x={500 + 1153 - 972 - 10} y={BAND.top + 8 + 48 + 18} w={180} h={60} f={f} t={ramp(f, 0.5, 0.2)} />
    <div style={{ position: 'absolute', left: 500, top: BAND.top + 200 }}>
      <Chip t={ramp(f, 2.0, 0.3, EASE.back)} size={30} pad="10px 20px">BUILT FOR AI VIDEO</Chip>
    </div>
    <div style={{ position: 'absolute', left: 500, top: BAND.top + 280, width: 520, ...mono(24, C.muted, '0.06em'), lineHeight: 1.5, opacity: ramp(f, 2.3, 0.3) }}>
      looks people make with AI video tools
    </div>
  </S>
);

/* ═══════════════════════════ EVERY ONE HAS A PROMPT 20.04-22.76 (square) */
const TILES = ['t-slow.png', 't-crash.png', 't-dolly.png'];
const TAGS = [1.28, 1.62, 1.88];
export const Every: React.FC<SceneProps> = ({ f }) => (
  <S>
    <TopChip f={f} at={0.3}>ALL 424</TopChip>
    <Lower f={f} at={0.15}>
      <div style={{ display: 'flex', gap: 20, marginTop: 28, alignItems: 'flex-end' }}>
        {TILES.map((t, k) => {
          const tag = ramp(f, TAGS[k], 0.25, EASE.back);
          return (
            <div key={t} style={{ position: 'relative', width: 230, height: 134, borderRadius: 8, overflow: 'visible', opacity: ramp(f, 0.4 + k * 0.1, 0.25) }}>
              <Img src={staticFile(M(t))} style={{ width: 230, height: 134, objectFit: 'cover', borderRadius: 8, border: `1.5px solid ${tag > 0.5 ? C.red : C.hair}` }} />
              <div style={{ position: 'absolute', right: -10, top: -18 }}><Chip t={tag} size={22} pad="5px 10px">+ PROMPT</Chip></div>
            </div>
          );
        })}
        <div style={{ ...mono(30, C.muted, '0.08em'), marginBottom: 50, opacity: ramp(f, 2.0, 0.3) }}>+421</div>
      </div>
    </Lower>
  </S>
);

/* ═══════════════════════════ THE EXACT PROMPT 22.76-25.90 (off) */
/* The proof: a technique page. Reticle on 'Prompt it' at 'prompt' (0.70);
   the Copy prompt click lands in the recording at 1.7; the copied prompt
   wires to GENERATE on 'generate' (1.92). */
export const Prompt: React.FC<SceneProps> = ({ f }) => {
  const copied = ramp(f, 1.75, 0.25, EASE.back);
  const a = { x: 120, y: 1150, w: 330, h: 90 };
  const b = { x: 630, y: 1150, w: 330, h: 90 };
  const w = elbow({ x: a.x + a.w, y: a.y + a.h / 2 }, { x: b.x, y: b.y + b.h / 2 }, 'hv');
  const gen = ramp(f, 1.92, 0.25);
  return (
    <S>
      <Eyebrow f={f} text="EVERY TECHNIQUE · ITS PROMPT" />
      <Window f={f} x={60} y={262} w={960} h={840} label="melies.co/cinematic-techniques/lighting/backlight" at={0}>
        <Clip src={M('detail.mp4')} f={f} srcIn={0.5} style={{ objectFit: 'cover', objectPosition: '50% 20%' }} />
      </Window>
      <Reticle x={68} y={262 + 48 + 440} w={944} h={128} f={f} t={ramp(f, 0.7, 0.25)} />
      {copied > 0 ? (
        <div style={{ position: 'absolute', left: 820, top: 262 + 48 + 560 }}>
          <Chip t={copied} size={24}>✓ COPIED</Chip>
        </div>
      ) : null}
      <Node {...a} t={ramp(f, 1.6, 0.3)} label="EXACT PROMPT" size={26} accent={C.red} strong />
      <Wire path={w} t={ramp(f, 1.75, 0.25)} color={gen > 0.5 ? C.red : C.hair} arrow />
      <Packets path={w} f={f} n={3} t={gen} />
      <Node {...b} t={ramp(f, 1.8, 0.3)} label="GENERATE" sub="your AI video" size={26} accent={gen > 0.5 ? C.red : C.hair} strong={gen > 0.5} />
    </S>
  );
};

/* ═══════════════════════════ CTA 25.90-30.04 (tall) */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.7, 0.25, EASE.back);
  return (
    <S>
      <Lower f={f} at={0.1}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: sec(f) < 0.42 ? C.dim : C.ink, letterSpacing: sec(f) < 0.42 ? 0 : '0.04em' }}>
            {sec(f) < 0.42 ? 'Add a comment...' : <Typed text="BIBLE" t={ramp(f, 0.42, 0.3)} />}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.9, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};
