import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { CARD, EASE, FONT, FPS } from '../../Type7/theme';
import { Counter, Typed, ramp } from '../../Type7/primitives';
import type { SceneProps } from '../../Type7/shell';
import { BigNum, Callout, Clip, Halftone, InkChip, Mono, P, Stamp, type } from './print';

/*
 * 011 V2 LIGHT. Same beats, same word times and same speaker frames as the
 * approved V1 (../scenes.tsx); only the print changes. A vintage technical
 * bulletin: FIG. plates pasted as clippings, numerals out of register, a
 * halftone screen as the one "shader", and colour allowed only inside the
 * Liquid Glass lens.
 *   off     the whole sheet          wide    the band y 300 to 790
 *   square  card-edge tag + a printed panel over the card's foot
 *   tall    the panel only
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const sec = (f: number) => f / FPS;
const SQ_TOP = CARD.bottom - 1008;
const URL = 'developer.apple.com';

/** The printed panel that replaces V1's dark scrim: a sheet over the card's foot. */
const Panel: React.FC<{ f: number; children: React.ReactNode; at?: number; h?: number }> = ({ f, children, at = 0.1, h = 220 }) => {
  const t = ramp(f, at, 0.35, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: CARD.x + 30, width: CARD.w - 60, top: CARD.bottom - h - 26, height: h, boxSizing: 'border-box',
      background: P.sheet, border: `2.5px solid ${P.ink}`, boxShadow: `${10 * t}px ${10 * t}px 0 ${P.red}`, padding: '22px 30px',
      opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 30}px)`,
    }}>{children}</div>
  );
};

const CardTag: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.2 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 30, top: SQ_TOP - 22, zIndex: 5 }}>
    <InkChip t={ramp(f, at, 0.3, EASE.back)} size={26}>{children}</InkChip>
  </div>
);

/** Moving halftone bands: the poster's shader, never parked. */
const Bands: React.FC<{ f: number; x: number; y: number; w: number; h: number; color?: string; op?: number; pitch?: number }> = ({
  f, x, y, w, h, color = P.ink, op = 1, pitch = 15,
}) => {
  const t = sec(f);
  return (
    <Halftone x={x} y={y} w={w} h={h} pitch={pitch} color={color} op={op}
      fn={(u, v) => (u * 1.25 - 0.25) * (0.55 + 0.45 * Math.sin(v * 7 - t * 2.2 + u * 3))} />
  );
};

/* ═══════════════════════════ HOOK 0.00-3.14 (wide) */
/* A red halftone sun rises behind plate 1; '2026' 1.20, 'free' 2.56. */
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const rise = ramp(f, 0, 1.2, EASE.out);
  return (
    <S>
      <Halftone x={560} y={310 + (1 - rise) * 120} w={480} h={480} pitch={16} color={P.red}
        fn={(u, v) => { const d = Math.hypot(u - 0.5, v - 0.5) * 2; return d > 1 ? 0 : (1 - d * 0.9) * (0.35 + 0.65 * v); }} />
      <Clip f={f} x={60} y={350} w={620} h={330} fig="FIG. 00" label={`${URL}/design`} at={-0.3} tilt={-1.5}>
        <Mono src="design-hero.png" style={{ top: -6, transform: `scale(${1.02 + 0.02 * sec(f)})`, transformOrigin: '50% 40%' }} />
      </Clip>
      <div style={{ position: 'absolute', left: 74, top: 724 }}>
        <InkChip t={ramp(f, 1.2, 0.3, EASE.back)} size={28}>THE 2026 PLAYBOOK</InkChip>
      </div>
      <div style={{ position: 'absolute', left: 700, top: 560 }}>
        <Stamp text="FREE" t={ramp(f, 2.56, 0.28, EASE.back)} size={88} rot={-8} />
      </div>
    </S>
  );
};

/* ═══════════════════════════ 01 LIQUID GLASS 3.14-6.30 (off) */
/* The plate is printed in ink. The lens is the only colour on the sheet: the
   icons under it come back magnified and in full colour. 'every app' 1.42. */
const G = { x: 60, y: 762, w: 960, h: 520 };
const LENS = { w: 380, h: 190 };
export const Glass: React.FC<SceneProps> = ({ f }) => {
  const k = ramp(f, 0.3, 2.6, EASE.inOut);
  const lx = 40 + (G.w - LENS.w - 80) * k;
  const ly = 150 + Math.sin(k * Math.PI) * 110;
  const on = ramp(f, 0.44, 0.35, EASE.back);
  const cx = lx + LENS.w / 2, cy = ly + LENS.h / 2;
  const gx = G.x + 2.5 + lx, gy = G.y + 2.5 + ly;
  return (
    <S>
      <BigNum f={f} n="01" name="LIQUID GLASS" sub="FIG. 01 · MATERIAL STUDY" y={330} />
      <Bands f={f} x={600} y={300} w={420} h={320} op={0.9} />
      <Clip f={f} {...G} fig="FIG. 01" label={`${URL}/icon-composer`} at={0.05}>
        <Mono src="icon-grid.png" style={{ top: -30 }} />
        <div style={{
          position: 'absolute', left: lx, top: ly, width: LENS.w, height: LENS.h, borderRadius: LENS.h / 2, overflow: 'hidden',
          opacity: Math.min(1, on * 2), transform: `scale(${0.8 + 0.2 * on})`, border: `3px solid ${P.ink}`,
          boxShadow: `8px 8px 0 ${P.red}, inset 0 3px 1px rgba(255,255,255,0.95), inset 0 -3px 2px rgba(255,255,255,0.45)`,
        }}>
          <Img src={staticFile('apple/icon-grid.png')} style={{
            position: 'absolute', left: -lx, top: -ly - 30, width: 960,
            transform: `scale(1.22)`, transformOrigin: `${cx}px ${cy + 30}px`, filter: 'saturate(1.3) brightness(1.06)',
          }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(170deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.05) 38%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.2) 100%)' }} />
        </div>
      </Clip>
      <Callout from={{ x: 760, y: 700 }} to={{ x: gx + LENS.w * 0.82, y: gy + 10 }} text="SPECULAR RIM" t={ramp(f, 0.9, 0.3)} align="r" />
      <Callout from={{ x: 330, y: 700 }} to={{ x: gx + LENS.w * 0.3, y: gy + 12 }} text="REFRACTION 1.22×" t={ramp(f, 1.1, 0.3)} />
      <div style={{ position: 'absolute', left: 60, top: 1316, display: 'flex', gap: 22 }}>
        <InkChip t={ramp(f, 1.42, 0.3, EASE.back)} hot size={28}>EVERY APP</InkChip>
        <InkChip t={ramp(f, 2.6, 0.3, EASE.back)} size={28}>EXPECTED NOW</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 02 ICON COMPOSER 6.30-8.78 (off) */
/* An exploded axonometric, drawn orthographic so the construction lines are
   true verticals: rotateZ(-35) then rotateX(55), each layer lifted along z.
   'real-time' 1.28, 'depth' 1.70. */
const SIZE = 300, AX = { x: 540, y: 1020 };
const iso = (x: number, y: number, z: number) => {
  const a = (-35 * Math.PI) / 180, b = (55 * Math.PI) / 180;
  const rx = x * Math.cos(a) - y * Math.sin(a), ry = x * Math.sin(a) + y * Math.cos(a);
  return { x: AX.x + rx, y: AX.y + ry * Math.cos(b) - z * Math.sin(b) };
};
const LAYERS = ['BACKGROUND', 'ARTWORK', 'GLASS · SPECULAR'];
export const Icon: React.FC<SceneProps> = ({ f }) => {
  const split = ramp(f, 1.05, 0.7, EASE.inOut);
  const tilt = ramp(f, 0.35, 0.7, EASE.inOut);
  const sweep = ramp(f, 1.28, 1.0, EASE.inOut);
  const gap = 130 * split;
  const h = SIZE / 2;
  const corners = [[-h, -h], [h, -h], [h, h], [-h, h]];
  return (
    <S>
      <BigNum f={f} n="02" name="ICON COMPOSER" sub="FIG. 02 · EXPLODED VIEW" y={330} />
      <Clip f={f} x={620} y={340} w={400} h={286} fig="FIG. 02" label="/icon-composer" at={0.1} tilt={2}>
        <Mono src="icon-hero.png" style={{ top: -24 }} />
      </Clip>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: split }} width={1} height={1}>
        {corners.map(([x, y], i) => {
          const a = iso(x, y, 0), b = iso(x, y, gap * 2);
          return <path key={i} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={P.ink} strokeWidth={1.5} strokeDasharray="6 6" />;
        })}
      </svg>
      <div style={{ position: 'absolute', left: AX.x - h, top: AX.y - h, width: SIZE, height: SIZE, transformStyle: 'preserve-3d',
        transform: `rotateX(${55 * tilt}deg) rotateZ(${-35 * tilt}deg)` }}>
        {LAYERS.map((l, i) => (
          <div key={l} style={{
            position: 'absolute', inset: 0, borderRadius: SIZE * 0.225, overflow: 'hidden', transform: `translateZ(${i * gap}px)`,
            background: i === 0 ? P.sheet : 'transparent',
            border: i === 0 ? `3px solid ${P.ink}` : i === 2 ? `3px solid ${P.ink}` : split > 0.05 ? `2px dashed ${P.ink}` : 'none',
            boxShadow: i === 0 ? `10px 10px 0 ${P.red}` : 'none',
          }}>
            {i === 1 ? <Img src={staticFile('apple/icon-photos.png')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.3)', mixBlendMode: 'multiply' }} /> : null}
            {i === 2 ? (
              <div style={{ position: 'absolute', inset: 0, opacity: ramp(f, 1.2, 0.2),
                background: `linear-gradient(120deg, rgba(207,32,41,0) ${-40 + 140 * sweep}%, rgba(207,32,41,0.55) ${-25 + 140 * sweep}%, rgba(207,32,41,0) ${-10 + 140 * sweep}%)` }} />
            ) : null}
          </div>
        ))}
      </div>
      {LAYERS.map((l, i) => {
        const p = iso(h, -h, i * gap);
        return <Callout key={l} from={{ x: 770, y: p.y - 40 + i * 6 }} to={p} text={`${String.fromCharCode(65 + i)}  ${l}`} t={ramp(f, 1.4 + i * 0.12, 0.3)} align="r" />;
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1316, display: 'flex', justifyContent: 'center' }}>
        <InkChip t={ramp(f, 1.7, 0.3, EASE.back)} hot size={28}>REAL-TIME DEPTH + LIGHT</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ NOT STATIC PNGs 8.78-10.08 (square) */
export const Png: React.FC<SceneProps> = ({ f }) => {
  const strike = ramp(f, 0.42, 0.25);
  const live = ramp(f, 0.6, 0.3, EASE.back);
  return (
    <S>
      <CardTag f={f} at={0.05}>02 · ICON COMPOSER</CardTag>
      <Panel f={f} at={0.0} h={190}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30, marginTop: 6 }}>
          <Img src={staticFile('apple/icon-photos.png')} style={{ width: 120, height: 120, borderRadius: 28, border: `2.5px solid ${P.ink}`, filter: 'grayscale(1) contrast(1.2)' }} />
          <div style={{ position: 'relative' }}>
            <div style={type(34, P.ink, '0.02em', 700)}>icon.png</div>
            <div style={{ ...type(20, P.ink2, '0.16em', 700), marginTop: 6 }}>STATIC · FLAT</div>
            <div style={{ position: 'absolute', left: -8, top: 20, height: 6, width: 190 * strike, background: P.red }} />
          </div>
          <div style={{ ...type(46, P.ink, 0, 800), opacity: live }}>→</div>
          <div style={{ position: 'relative', width: 140, height: 124, opacity: live }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                position: 'absolute', left: i * 16, top: 24 - i * 12, width: 100, height: 100, borderRadius: 22,
                border: `2.5px solid ${i === 2 ? P.red : P.ink}`, background: i === 0 ? P.sheet : 'transparent', overflow: 'hidden',
              }}>
                {i === 1 ? <Img src={staticFile('apple/icon-photos.png')} style={{ width: '100%', height: '100%', filter: 'grayscale(1)', mixBlendMode: 'multiply' }} /> : null}
              </div>
            ))}
          </div>
          <InkChip t={live} hot size={22}>LAYERED · LIVE</InkChip>
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ 03 SF SYMBOLS 10.08-12.47 (wide) */
/* '7000' 1.32: the count prints ink, then the red plate lands under it. */
export const Sfs: React.FC<SceneProps> = ({ f }) => {
  const c = ramp(f, 1.32, 0.55, EASE.out);
  const plate = 10 * ramp(f, 1.85, 0.3, EASE.back);
  const num: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 124, lineHeight: 1, letterSpacing: '-0.04em' };
  return (
    <S>
      <BigNum f={f} n="03" name="SF SYMBOLS" y={330} size={150} at={0.05} />
      <div style={{ position: 'absolute', left: 60, top: 600, opacity: ramp(f, 1.25, 0.15) }}>
        <div style={{ position: 'relative' }}>
          {plate > 0.5 ? <span style={{ ...num, color: P.red, position: 'absolute', left: plate, top: plate * 0.7 }}>7,000+</span> : null}
          <span style={{ ...num, color: P.ink, position: 'relative' }}><Counter t={c} to={7000} size={124} color={P.ink} />{c > 0.99 ? '+' : ''}</span>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 64, top: 740, ...type(22, P.ink2, '0.18em', 700), opacity: ramp(f, 1.6, 0.3) }}>SYMBOLS · FREE</div>
      <Clip f={f} x={590} y={350} w={430} h={400} fig="FIG. 03" label="/sf-symbols" at={0.25} tilt={1.2}>
        <Mono src="sfs-grid.png" style={{ height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.03 * sec(f)})` }} />
      </Clip>
    </S>
  );
};

/* ═══════════════════════════ AUTO-MATCH 12.47-14.12 (square) */
const MATCH = [{ at: 0.29, l: '9 WEIGHTS' }, { at: 0.59, l: '3 SCALES' }, { at: 1.0, l: 'ALIGN WITH TEXT' }];
export const Match: React.FC<SceneProps> = ({ f }) => (
  <S>
    <CardTag f={f} at={0.1}>03 · SF SYMBOLS</CardTag>
    <Panel f={f} at={0.0} h={190}>
      <div style={type(20, P.ink2, '0.22em', 700)}>AUTO-MATCHES YOUR APP</div>
      <div style={{ display: 'flex', gap: 18, marginTop: 20 }}>
        {MATCH.map((x) => {
          const on = ramp(f, x.at, 0.2, EASE.back);
          const lit = on > 0.5;
          return (
            <div key={x.l} style={{
              padding: '14px 20px', border: `2.5px solid ${P.ink}`, background: lit ? P.ink : 'transparent',
              boxShadow: lit ? `6px 6px 0 ${P.red}` : 'none', ...type(28, lit ? P.sheet : P.dim, '0.06em', 800), whiteSpace: 'nowrap',
              opacity: 0.35 + 0.65 * ramp(f, x.at - 0.1, 0.2),
            }}>{x.l}</div>
          );
        })}
      </div>
    </Panel>
  </S>
);

/* ═══════════════════════════ 04 DESIGN AWARDS 14.12-15.68 (off) */
const CATS = ['DELIGHT AND FUN', 'INCLUSIVITY', 'INNOVATION', 'INTERACTION', 'SOCIAL IMPACT', 'VISUALS AND GRAPHICS'];
export const Four: React.FC<SceneProps> = ({ f }) => (
  <S>
    <BigNum f={f} n="04" name="DESIGN AWARDS" sub="FIG. 04 · 2026 WINNERS" y={330} size={170} />
    <Clip f={f} x={540} y={350} w={480} h={340} fig="FIG. 04" label="/design/awards" at={0.05} tilt={-1.2}>
      <Mono src="awards-hero.png" style={{ top: -10, filter: 'grayscale(1) contrast(1.05) brightness(1.5)' }} />
    </Clip>
    <div style={{ position: 'absolute', left: 60, top: 800, ...type(22, P.ink2, '0.22em', 700), opacity: ramp(f, 0.1, 0.3) }}>SIX CATEGORIES</div>
    <div style={{ position: 'absolute', left: 60, top: 846, width: 960, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CATS.map((c, i) => {
        const t = ramp(f, 0.05 + i * 0.07, 0.25);
        const hot = c === 'INCLUSIVITY';
        return (
          <div key={c} style={{
            padding: '16px 24px', border: `2.5px solid ${P.ink}`, background: hot ? P.red : 'transparent',
            boxShadow: hot ? `7px 7px 0 ${P.ink}` : 'none', ...type(30, hot ? P.sheet : P.ink, '0.06em', hot ? 800 : 600),
            opacity: t, transform: hot ? `rotate(${-2 * ramp(f, 0.2, 0.3, EASE.back)}deg) scale(${1 + 0.06 * ramp(f, 0.2, 0.3, EASE.back)})` : undefined,
          }}>{c}</div>
        );
      })}
    </div>
    <div style={{ position: 'absolute', left: 60, top: 1150, width: 960, ...type(28, P.ink, '0.02em', 600), lineHeight: 1.45, opacity: ramp(f, 0.5, 0.3) }}>
      Inclusive design has its own category,<br />with an app and a game winner this year.
    </div>
  </S>
);

/* ═══════════════════════════ ONE PAGE 15.68-17.94 (wide) */
const KIT = [
  { at: 0.18, l: 'TEMPLATES', s: 'Figma + Sketch UI kits' },
  { at: 0.76, l: 'GUIDES', s: 'Human Interface Guidelines' },
  { at: 1.24, l: 'EVERY TOOL', s: 'Icon Composer, SF Symbols' },
];
export const Kit: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Clip f={f} x={60} y={350} w={470} h={410} fig="FIG. 05" label="/design/resources" at={0} tilt={-1}>
      <Mono src="resources.png" style={{ height: '100%', objectFit: 'cover', objectPosition: '50% 0%' }} />
    </Clip>
    <div style={{ position: 'absolute', left: 590, top: 350, width: 440 }}>
      <div style={{ ...type(22, P.ink2, '0.22em', 700), marginBottom: 26 }}>ONE PAGE · FREE</div>
      {KIT.map((k) => {
        const t = ramp(f, k.at, 0.3, EASE.back);
        return (
          <div key={k.l} style={{ display: 'flex', gap: 18, marginBottom: 30, opacity: 0.3 + 0.7 * ramp(f, k.at, 0.2) }}>
            <div style={{ position: 'relative', width: 44, height: 44, flexShrink: 0, border: `2.5px solid ${P.ink}`, background: P.sheet }}>
              {t > 0.05 ? <span style={{ position: 'absolute', left: 4, top: -12, ...type(46, P.red, 0, 800), transform: `scale(${t})` }}>✓</span> : null}
            </div>
            <div>
              <div style={type(32, P.ink, '0.04em', 800)}>{k.l}</div>
              <div style={{ ...type(21, P.ink2, '0.02em', 600), marginTop: 4 }}>{k.s}</div>
            </div>
          </div>
        );
      })}
    </div>
  </S>
);

/* ═══════════════════════════ CTA 17.94-19.97 (tall) */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.12, 0.25, EASE.back);
  return (
    <S>
      <Panel f={f} at={0.0} h={200}>
        <div style={{ height: 96, boxSizing: 'border-box', border: `2.5px solid ${P.ink}`, background: '#FFFFFF', display: 'flex', alignItems: 'center', padding: '0 12px 0 28px', marginTop: 4 }}>
          <span style={{ flex: 1, ...type(46, sec(f) < 0.2 ? P.dim : P.ink, sec(f) < 0.2 ? 0 : '0.06em', 800) }}>
            {sec(f) < 0.2 ? 'Add a comment...' : <Typed text="GLASS" t={ramp(f, 0.2, 0.35)} />}
          </span>
          <InkChip t={Math.max(0.6, sent)} hot={sent > 0.5} size={26} pad="14px 24px">SEND</InkChip>
        </div>
        <div style={{ ...type(21, P.ink2, '0.18em', 700), marginTop: 16, textAlign: 'center', opacity: ramp(f, 1.3, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
      </Panel>
    </S>
  );
};
