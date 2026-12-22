import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import { Chip, Counter, Eyebrow, Pill, Typed, Window, mono, ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';

/*
 * Type 5, In-Frame Motion. Graphic size is the inverse of footage size:
 *   off     the whole frame (Type 5's `motion`)
 *   wide    the band above the card, y 292 to 800
 *   square  a top chip on the card edge + a lower third, y 1126 to 1376
 *   tall    the lower third only
 * Times inside a scene are WORD time minus beat start (data/transcript.json,
 * checked against the voice's silences). Every page is developer.apple.com.
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => staticFile(`apple/${p}`);
const sec = (f: number) => f / FPS;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const URL = 'developer.apple.com';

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

const TopChip: React.FC<{ f: number; children: React.ReactNode; at?: number }> = ({ f, children, at = 0.35 }) => (
  <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
    <Chip t={ramp(f, at, 0.3, EASE.back)} size={30} pad="9px 20px">{children}</Chip>
  </div>
);

/** The list's spine: No. NN and the item's name, as Melies set it. */
const Section: React.FC<{ f: number; n: string; name: string; x?: number; y?: number; enter?: number; sub?: string }> = ({
  f, n, name, x = 60, y = 250, enter = 0, sub,
}) => {
  const t = ramp(f, enter, 0.35, EASE.back);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <span style={{ ...mono(30, C.red, '0.1em'), marginTop: 14 }}>No.</span>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 150, lineHeight: 0.82, color: C.ink, letterSpacing: '-0.04em' }}>{n}</span>
      </div>
      <div style={{ ...mono(34, C.ink, '0.14em'), marginTop: 18, fontWeight: 700 }}>{name}</div>
      {sub ? <div style={{ ...mono(22, C.muted, '0.12em'), marginTop: 10 }}>{sub}</div> : null}
    </div>
  );
};

/** A page capture filling its window's content box, top aligned. */
const Page: React.FC<{ src: string; y?: number; push?: number; f?: number }> = ({ src, y = 0, push = 0, f = 0 }) => (
  <Img src={M(src)} style={{
    position: 'absolute', left: 0, top: -y, width: '100%',
    transform: `scale(${1 + push * sec(f)})`, transformOrigin: '50% 30%',
  }} />
);

/* ═══════════════════════════ HOOK 0.00-3.14 (wide) */
/* '2026' 1.20, 'playbook' 2.14, 'free' 2.56. The hero IS Liquid Glass. */
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const st = ramp(f, 2.56, 0.28, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="APPLE · DESIGN" at={-0.3} />
      <Window f={f} x={60} y={BAND.top} w={960} h={BAND.bottom - BAND.top} label={`${URL}/design`} at={-0.35}>
        <Page src="design-hero.png" y={10} push={0.02} f={f} />
      </Window>
      <div style={{ position: 'absolute', left: 84, top: BAND.bottom - 34, zIndex: 5 }}>
        <Chip t={ramp(f, 1.2, 0.3, EASE.back)} size={30} pad="9px 20px">THE 2026 PLAYBOOK</Chip>
      </div>
      {st > 0 ? (
        <div style={{ position: 'absolute', right: 84, top: BAND.bottom - 60, zIndex: 5, transform: `rotate(-5deg) scale(${1.6 - 0.6 * st})`, opacity: Math.min(1, st * 2) }}>
          <Chip size={64} pad="10px 32px">FREE</Chip>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ 01 LIQUID GLASS 3.14-6.30 (off) */
/* A real lens: the icons under it are re-drawn magnified and lifted, with a
   specular rim, as the material does. 'Liquid Glass' 0.44, 'every app' 1.42. */
const GW = { x: 60, y: 640, w: 960, h: 650 };
const LENS = { w: 380, h: 190 };
export const Glass: React.FC<SceneProps> = ({ f }) => {
  const k = ramp(f, 0.3, 2.6, EASE.inOut);
  const lx = 40 + (GW.w - LENS.w - 80) * k;
  const ly = 150 + Math.sin(k * Math.PI) * 120;
  const mag = 1.22;
  const cx = lx + LENS.w / 2, cy = ly + LENS.h / 2;
  const on = ramp(f, 0.44, 0.35);
  return (
    <S>
      <Section f={f} n="01" name="LIQUID GLASS" sub="APPLE'S NEW MATERIAL" />
      <Window f={f} {...GW} label={`${URL}/icon-composer · Design with Liquid Glass`} at={0.05}>
        <Img src={M('icon-grid.png')} style={{ position: 'absolute', left: 0, top: -20, width: 960 }} />
        <div style={{
          position: 'absolute', left: lx, top: ly, width: LENS.w, height: LENS.h, borderRadius: LENS.h / 2, overflow: 'hidden',
          opacity: on, transform: `scale(${0.8 + 0.2 * on})`,
          boxShadow: '0 0 0 6px rgba(255,255,255,0.10), 0 24px 60px rgba(0,0,0,0.55), inset 0 2px 1px rgba(255,255,255,0.9), inset 0 -2px 1px rgba(255,255,255,0.35)',
          border: '2.5px solid rgba(255,255,255,0.85)',
        }}>
          <Img src={M('icon-grid.png')} style={{
            position: 'absolute', left: -lx, top: -ly - 20, width: 960,
            transform: `scale(${mag})`, transformOrigin: `${cx}px ${cy + 20}px`, filter: 'saturate(1.25) brightness(1.08)',
          }} />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(170deg, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0.05) 38%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.18) 100%)' }} />
        </div>
      </Window>
      <div style={{ position: 'absolute', left: 60, top: 1316, display: 'flex', gap: 14 }}>
        <Chip t={ramp(f, 1.42, 0.3, EASE.back)} size={28} pad="8px 18px">EVERY APP</Chip>
        <Pill t={ramp(f, 2.6, 0.3)} size={26} color={C.ink}>EXPECTED NOW</Pill>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 02 ICON COMPOSER 6.30-8.78 (off) */
/* His cut dropped the name, so it is put back here. One icon splits into its
   layers on 'real-time' (1.28) and gains depth on 'depth' (1.70); a light
   sweeps the glass layer from 1.28. */
const LAYERS = [
  { label: 'BACKGROUND', kind: 'bg' },
  { label: 'ARTWORK', kind: 'art' },
  { label: 'GLASS · SPECULAR', kind: 'glass' },
];
export const Icon: React.FC<SceneProps> = ({ f }) => {
  const split = ramp(f, 1.1, 0.7, EASE.inOut);
  const tilt = ramp(f, 0.5, 0.8, EASE.inOut);
  const sweep = ramp(f, 1.28, 1.0, EASE.inOut);
  const size = 340;
  return (
    <S>
      <Section f={f} n="02" name="ICON COMPOSER" sub="THE TOOL BEHIND 'BUILD APP ICONS'" />
      <Window f={f} x={600} y={262} w={420} h={300} label={`${URL}/icon-composer`} at={0.1}>
        <Page src="icon-hero.png" y={30} />
      </Window>
      <div style={{ position: 'absolute', left: 540 - size / 2, top: 980 - size / 2, width: size, height: size, perspective: 1600 }}>
        <div style={{
          position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
          transform: `rotateX(${52 * tilt}deg) rotateZ(${-32 * tilt}deg)`,
        }}>
          {LAYERS.map((l, i) => {
            const z = i * 120 * split;
            return (
              <div key={l.kind} style={{
                position: 'absolute', inset: 0, borderRadius: size * 0.225, overflow: 'hidden',
                transform: `translateZ(${z}px)`,
                background: l.kind === 'bg' ? 'linear-gradient(160deg, #FFFFFF 0%, #E9E9EE 100%)' : 'transparent',
                border: l.kind === 'glass' ? '2px solid rgba(255,255,255,0.75)' : l.kind === 'art' && split > 0.05 ? '1.5px dashed rgba(255,255,255,0.35)' : 'none',
                boxShadow: l.kind === 'bg' ? '0 30px 80px rgba(0,0,0,0.6)' : 'none',
              }}>
                {l.kind === 'art' ? (
                  <Img src={M('icon-photos.png')} style={{
                    position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                    mixBlendMode: split > 0.05 ? 'multiply' : 'normal', opacity: 1,
                  }} />
                ) : null}
                {l.kind === 'glass' ? (
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: `linear-gradient(120deg, rgba(255,255,255,0) ${-40 + 140 * sweep}%, rgba(255,255,255,0.75) ${-25 + 140 * sweep}%, rgba(255,255,255,0) ${-10 + 140 * sweep}%)`,
                    opacity: ramp(f, 1.2, 0.2),
                  }} />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1250, width: 960, display: 'flex', justifyContent: 'center', gap: 14 }}>
        {LAYERS.map((l, i) => (
          <Pill key={l.label} t={ramp(f, 1.3 + i * 0.12, 0.25)} size={24} color={i === 2 ? C.ink : C.muted}>{l.label}</Pill>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1316, display: 'flex', justifyContent: 'center' }}>
        <Chip t={ramp(f, 1.7, 0.3, EASE.back)} size={28} pad="8px 18px">REAL-TIME DEPTH + LIGHT</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ NOT STATIC PNGs 8.78-10.08 (square) */
/* 'static PNGs' 0.10-0.90: the flat file is struck at 0.42. */
export const Png: React.FC<SceneProps> = ({ f }) => {
  const strike = ramp(f, 0.42, 0.25);
  const live = ramp(f, 0.6, 0.3, EASE.back);
  return (
    <S>
      <TopChip f={f} at={0.1}>02  ICON COMPOSER</TopChip>
      <Lower f={f} at={0.0}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 34, marginTop: 40 }}>
          <div style={{ position: 'relative', width: 130, height: 130 }}>
            <Img src={M('icon-photos.png')} style={{ width: 130, height: 130, borderRadius: 30, filter: `saturate(${1 - 0.7 * strike})`, opacity: 1 - 0.4 * strike }} />
          </div>
          <div style={{ position: 'relative' }}>
            <div style={mono(32, C.muted, '0.06em')}>icon.png</div>
            <div style={{ ...mono(22, C.dim, '0.14em'), marginTop: 6 }}>STATIC · FLAT</div>
            <div style={{ position: 'absolute', left: -6, top: 22, height: 4, width: 190 * strike, background: C.red, borderRadius: 2 }} />
          </div>
          <div style={{ ...mono(40, C.dim), opacity: live }}>→</div>
          <div style={{ position: 'relative', width: 150, height: 130, opacity: live }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{
                position: 'absolute', left: i * 16, top: 24 - i * 12, width: 106, height: 106, borderRadius: 24,
                border: `2px solid ${i === 2 ? C.red : 'rgba(255,255,255,0.5)'}`,
                background: i === 0 ? '#F2F2F5' : 'rgba(255,255,255,0.08)', overflow: 'hidden',
              }}>
                {i === 1 ? <Img src={M('icon-photos.png')} style={{ width: '100%', height: '100%', mixBlendMode: 'multiply', opacity: 0.9 }} /> : null}
              </div>
            ))}
          </div>
          <Chip t={live} size={24} pad="7px 14px">LAYERED · LIVE</Chip>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ 03 SF SYMBOLS 10.08-12.47 (wide) */
/* 'SF Symbols' 0.56, '7000' 1.32. The page says "over 7,000". */
export const Sfs: React.FC<SceneProps> = ({ f }) => {
  const c = ramp(f, 1.32, 0.55, EASE.out);
  return (
    <S>
      <Section f={f} n="03" name="SF SYMBOLS" y={BAND.top} enter={0.1} />
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 270, display: 'flex', alignItems: 'baseline', gap: 6, opacity: ramp(f, 1.25, 0.15) }}>
        <Counter t={c} to={7000} size={110} color={c > 0.99 ? C.red : C.ink} />
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 90, color: C.red, opacity: c > 0.99 ? 1 : 0 }}>+</span>
      </div>
      <div style={{ position: 'absolute', left: 64, top: BAND.top + 400, ...mono(24, C.muted, '0.18em'), opacity: ramp(f, 1.6, 0.3) }}>SYMBOLS, FREE</div>
      <Window f={f} x={500} y={BAND.top} w={520} h={BAND.bottom - BAND.top} label={`${URL}/sf-symbols`} at={0.25}>
        <Img src={M('sfs-grid.png')} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.03 * sec(f)})` }} />
      </Window>
    </S>
  );
};

/* ═══════════════════════════ AUTO-MATCH 12.47-14.12 (square) */
/* 'auto' 0.29, 'match' 0.59, 'style' 1.23. From the SF Symbols page: nine
   weights, three scales, automatically align with text. */
const MATCH = [{ at: 0.29, l: '9 WEIGHTS' }, { at: 0.59, l: '3 SCALES' }, { at: 1.0, l: 'ALIGN WITH TEXT' }];
export const Match: React.FC<SceneProps> = ({ f }) => (
  <S>
    <TopChip f={f} at={0.15}>03  SF SYMBOLS</TopChip>
    <Lower f={f} at={0.05}>
      <div style={{ ...mono(24, C.dim, '0.22em'), marginTop: 30 }}>AUTO-MATCHES YOUR APP</div>
      <div style={{ display: 'flex', gap: 16, marginTop: 22 }}>
        {MATCH.map((x) => {
          const on = ramp(f, x.at, 0.2);
          return (
            <div key={x.l} style={{
              padding: '16px 22px', borderRadius: 8, border: `2px solid ${on > 0.5 ? C.red : C.faint}`,
              background: on > 0.5 ? 'color-mix(in srgb, #F0313D 16%, transparent)' : 'rgba(255,255,255,0.03)',
              ...mono(30, on > 0.5 ? C.ink : C.dim, '0.08em'), opacity: 0.3 + 0.7 * ramp(f, x.at - 0.1, 0.2),
              transform: `translateY(${(1 - ramp(f, x.at - 0.1, 0.25)) * 12}px)`, whiteSpace: 'nowrap',
            }}>{x.l}</div>
          );
        })}
      </div>
    </Lower>
  </S>
);

/* ═══════════════════════════ 04 DESIGN AWARDS 14.12-15.68 (off) */
/* His cut dropped "Four: this year's Design Award winners are judged on".
   The page lists six equal categories; Inclusivity lights on 'inclusive' (0). */
const CATS = ['DELIGHT AND FUN', 'INCLUSIVITY', 'INNOVATION', 'INTERACTION', 'SOCIAL IMPACT', 'VISUALS AND GRAPHICS'];
export const Four: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Section f={f} n="04" name="DESIGN AWARDS" sub="2026 WINNERS" />
    <Window f={f} x={450} y={262} w={570} h={420} label={`${URL}/design/awards`} at={0.05}>
      <Page src="awards-hero.png" y={0} push={0.03} f={f} />
    </Window>
    <div style={{ position: 'absolute', left: 60, top: 760, ...mono(24, C.dim, '0.22em'), opacity: ramp(f, 0.1, 0.3) }}>SIX CATEGORIES</div>
    <div style={{ position: 'absolute', left: 60, top: 810, width: 960, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
      {CATS.map((c, i) => {
        const t = ramp(f, 0.05 + i * 0.07, 0.25);
        const hot = c === 'INCLUSIVITY';
        return (
          <div key={c} style={{
            padding: '18px 26px', borderRadius: 10, border: `2px solid ${hot ? C.red : C.faint}`,
            background: hot ? C.red : 'rgba(255,255,255,0.03)', ...mono(32, hot ? '#0A0A0A' : C.muted, '0.08em'),
            fontWeight: hot ? 800 : 500, opacity: t, transform: `scale(${hot ? 1 + 0.06 * ramp(f, 0.2, 0.3, EASE.back) : 1})`,
          }}>{c}</div>
        );
      })}
    </div>
    <div style={{ position: 'absolute', left: 60, top: 1110, width: 960, ...mono(28, C.ink, '0.04em'), lineHeight: 1.45, opacity: ramp(f, 0.5, 0.3) }}>
      Inclusive design has its own category,<br />with an app and a game winner this year.
    </div>
  </S>
);

/* ═══════════════════════════ ONE PAGE 15.68-17.94 (wide) */
/* 'templates' 0.18, 'guides' 0.76, 'every tool' 1.24. */
const KIT = [
  { at: 0.18, l: 'TEMPLATES', s: 'Figma + Sketch UI kits' },
  { at: 0.76, l: 'GUIDES', s: 'Human Interface Guidelines' },
  { at: 1.24, l: 'EVERY TOOL', s: 'Icon Composer, SF Symbols' },
];
export const Kit: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="ONE PAGE · FREE" />
    <Window f={f} x={60} y={BAND.top} w={500} h={BAND.bottom - BAND.top} label={`${URL}/design/resources`} at={0}>
      <Img src={M('resources.png')} style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%' }} />
    </Window>
    <div style={{ position: 'absolute', left: 600, top: BAND.top + 20, width: 420 }}>
      {KIT.map((k) => {
        const t = ramp(f, k.at, 0.3);
        return (
          <div key={k.l} style={{ display: 'flex', gap: 18, marginBottom: 36, opacity: 0.25 + 0.75 * t, transform: `translateX(${(1 - t) * 16}px)` }}>
            <div style={{
              width: 44, height: 44, borderRadius: 22, flexShrink: 0, border: `2px solid ${t > 0.5 ? C.red : C.faint}`,
              background: t > 0.5 ? C.red : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: FONT.sans, fontWeight: 800, fontSize: 26, color: '#0A0A0A',
            }}>{t > 0.5 ? '✓' : ''}</div>
            <div>
              <div style={{ ...mono(34, C.ink, '0.06em'), fontWeight: 700 }}>{k.l}</div>
              <div style={{ ...mono(22, C.muted, '0.04em'), marginTop: 6 }}>{k.s}</div>
            </div>
          </div>
        );
      })}
    </div>
  </S>
);

/* ═══════════════════════════ CTA 17.94-19.97 (tall) */
/* 'GLASS' 0.20, 'send' 1.12. Trigger word per the script. */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.12, 0.25, EASE.back);
  return (
    <S>
      <Lower f={f} at={0.0}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: sec(f) < 0.2 ? C.dim : C.ink, letterSpacing: sec(f) < 0.2 ? 0 : '0.04em' }}>
            {sec(f) < 0.2 ? 'Add a comment...' : <Typed text="GLASS" t={ramp(f, 0.2, 0.35)} />}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.3, 0.3) }}>THE LINK COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};
