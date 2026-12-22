import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import { elbow } from '../Type7/geometry';
import { Chip, Clip, Counter, Eyebrow, Node, Packets, Reticle, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';

/*
 * Type 5, In-Frame Motion. Graphic size is the inverse of footage size:
 *   off     the whole frame (Type 5's `motion`)
 *   wide    the band above the card, y 292 to 800
 *   square  a top chip on the card edge + a lower third, y 1126 to 1376
 *   tall    the lower third only
 * Times inside a scene are WORD time minus beat start (data/transcript.json,
 * checked against the voice's silences).
 */
const S: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const M = (p: string) => `twenty/${p}`;
const sec = (f: number) => f / FPS;
const BAND = { top: 292, bottom: 800 };
const LOW = { top: 1126, h: 250 };
const SQ_TOP = CARD.bottom - 1008;
const PAPER = '#F5F0E8';
const INK = '#0D0D0D';
const RED_ON_PAPER = '#CF2029';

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

/* ═══════════════════════════ HOOK 0.00-1.84 (wide): every company needs one */
export const Hook: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="EVERY COMPANY" at={-0.3} />
    <Window f={f} x={60} y={BAND.top} w={960} h={BAND.bottom - BAND.top} label="crm · All Companies" at={-0.35}>
      <Clip src={M('table.mp4')} f={f} />
    </Window>
    <div style={{ position: 'absolute', left: 84, top: BAND.bottom - 34 }}>
      <Chip t={ramp(f, 1.0, 0.3, EASE.back)} size={32} pad="10px 22px">NEEDS A CRM</Chip>
    </div>
  </S>
);

/* ═══════════════════════════ OVERCHARGING 1.84-4.19 (square) */
/* The bill fills past what it should cost and turns red on 'overcharging' (0.94). */
const FAIR = 0.3;
export const Over: React.FC<SceneProps> = ({ f }) => {
  const fill = 0.95 * ramp(f, 0.15, 1.9, EASE.inOut);
  const red = ramp(f, 0.94, 0.25);
  const W8 = 888;
  return (
    <S>
      <TopChip f={f} at={0.25}>MOST CRMs</TopChip>
      <Lower f={f} at={0.1}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 34 }}>
          <span style={mono(28, C.ink, '0.16em')}>YOUR CRM BILL</span>
          <Chip t={ramp(f, 0.94, 0.3, EASE.back)} size={26} pad="7px 16px">OVERCHARGED</Chip>
        </div>
        <div style={{ position: 'relative', marginTop: 22, width: W8, height: 30, border: `1.5px solid ${C.hair}`, borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.min(fill, FAIR) * 100}%`, background: 'rgba(255,255,255,0.7)' }} />
          {fill > FAIR ? (
            <div style={{
              position: 'absolute', left: `${FAIR * 100}%`, top: 0, bottom: 0, width: `${(fill - FAIR) * 100}%`,
              background: `color-mix(in srgb, ${C.red} ${Math.round(30 + 70 * red)}%, rgba(255,255,255,0.35))`,
            }} />
          ) : null}
        </div>
        <div style={{ position: 'relative', width: W8, height: 60 }}>
          <div style={{ position: 'absolute', left: W8 * FAIR - 1, top: -40, width: 2, height: 52, background: C.ink }} />
          <span style={{ position: 'absolute', left: W8 * FAIR - 60, top: 18, ...mono(22, C.muted, '0.14em'), whiteSpace: 'nowrap' }}>WHAT IT COSTS TO RUN</span>
        </div>
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ HUBSPOT 4.19-7.82 (off): the bill itself */
/* '$90' 0.65, '$1,500' 1.84, 'just to onboard' 2.53. Year one for ten seats
   is arithmetic on his two numbers: 90 x 10 x 12 + 1,500 = 12,300. */
const Row: React.FC<{ f: number; at: number; label: string; to: number; count?: number; big?: boolean }> = ({ f, at, label, to, count = at, big }) => {
  const t = ramp(f, at - 0.1, 0.3);
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 34, opacity: t, transform: `translateY(${(1 - t) * 14}px)` }}>
      <span style={{ fontFamily: FONT.sans, fontSize: big ? 32 : 30, fontWeight: big ? 700 : 500, color: big ? INK : 'rgba(13,13,13,0.66)' }}>{label}</span>
      <Counter t={ramp(f, count, 0.45, EASE.out)} to={to} size={big ? 84 : 72} color={big ? RED_ON_PAPER : INK} prefix="$" />
    </div>
  );
};
export const HubSpot: React.FC<SceneProps> = ({ f }) => {
  const up = ramp(f, 0, 0.45, EASE.out);
  const st = ramp(f, 2.53, 0.28, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="THE BILL" />
      <div style={{
        position: 'absolute', left: 130, top: 360, width: 820, boxSizing: 'border-box', padding: '50px 56px 56px',
        background: PAPER, borderRadius: 14, boxShadow: '0 40px 90px rgba(0,0,0,0.6)',
        opacity: up, transform: `translateY(${(1 - up) * 80}px) rotate(${-1.2 * up}deg)`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 76, color: INK, letterSpacing: '-0.03em' }}>HubSpot</span>
          <span style={{ ...mono(24, 'rgba(13,13,13,0.5)', '0.2em') }}>INVOICE</span>
        </div>
        <div style={{ height: 2, background: INK, marginTop: 22 }} />
        <Row f={f} at={0.55} count={0.65} label="Per seat, per month" to={90} />
        <Row f={f} at={1.75} count={1.84} label="Onboarding, one time" to={1500} />
        <div style={{ borderTop: `2px dashed rgba(13,13,13,0.35)`, marginTop: 36 }} />
        <Row f={f} at={2.85} count={2.95} label="10 seats, year one" to={12300} big />
      </div>
      {st > 0 ? (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 1050, display: 'flex', justifyContent: 'center', transform: `rotate(-5deg) scale(${1.5 - 0.5 * st})`, opacity: Math.min(1, st * 2) }}>
          <div style={{ border: `5px solid ${C.red}`, borderRadius: 10, padding: '12px 30px' }}>
            <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 60, color: C.red, letterSpacing: '0.06em' }}>JUST TO START</span>
          </div>
        </div>
      ) : null}
    </S>
  );
};

/* ═══════════════════════════ THE PRICE LADDER: sales (wide) + twenty (off) */
/* One chart, per user per month, four fixed slots. Scale is Salesforce's 195,
   so Twenty's $9 is drawn at its true height: a sliver. */
type Bar = { label: string; to: number; at: number; hot?: boolean; free?: boolean };
const MAX = 195;
const Ladder: React.FC<{ f: number; x: number; y: number; w: number; h: number; bars: Bar[]; enter?: number }> = ({ f, x, y, w, h, bars, enter = 0 }) => {
  const slot = w / 4;
  const bw = 150;
  const top = y + 52, base = y + h - 56;
  const plot = base - top - 70;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, ...mono(24, C.dim, '0.22em'), opacity: ramp(f, enter, 0.3) }}>PER USER / MONTH</div>
      <div style={{ position: 'absolute', left: x, top: base, width: w * ramp(f, enter, 0.4, EASE.inOut), height: 2, background: C.hair }} />
      {bars.map((b, i) => {
        const g = ramp(f, b.at, 0.5, EASE.out);
        const bh = Math.max(b.free ? 0 : 3, (b.to / MAX) * plot * g);
        const cx = x + slot * i + slot / 2;
        const col = b.hot ? C.red : 'rgba(255,255,255,0.78)';
        return (
          <React.Fragment key={b.label}>
            <div style={{ position: 'absolute', left: cx - bw / 2, top: base - bh, width: bw, height: bh, background: col, opacity: ramp(f, b.at - 0.05, 0.1), borderRadius: '3px 3px 0 0' }} />
            <div style={{ position: 'absolute', left: cx - 120, width: 240, top: base - bh - 70, textAlign: 'center', opacity: ramp(f, b.at - 0.05, 0.12) }}>
              <Counter t={g} to={b.to} size={56} color={b.hot ? C.red : C.ink} prefix="$" />
            </div>
            <div style={{ position: 'absolute', left: cx - 120, width: 240, top: base + 14, textAlign: 'center', ...mono(22, b.hot ? C.ink : C.muted, '0.12em'), opacity: ramp(f, b.at - 0.05, 0.2) }}>{b.label}</div>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const Sales: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="THE BIG TWO" />
    <Ladder f={f} x={60} y={BAND.top} w={960} h={BAND.bottom - BAND.top - 10} enter={0}
      bars={[{ label: 'HUBSPOT', to: 90, at: 0.05 }, { label: 'SALESFORCE', to: 195, at: 0.84 }]} />
  </S>
);

/* '$9' 0.43, 'free' 2.01, 'host it yourself' 2.59. */
export const Twenty: React.FC<SceneProps> = ({ f }) => {
  const free = ramp(f, 2.01, 0.3, EASE.back);
  return (
    <S>
      <Eyebrow f={f} text="TWENTY" />
      <Window f={f} x={60} y={262} w={960} h={560} label="twenty.com" at={0}>
        <Clip src={M('hero.mp4')} f={f} srcIn={0.4} />
      </Window>
      <Ladder f={f} x={60} y={880} w={960} h={470} enter={-1}
        bars={[
          { label: 'HUBSPOT', to: 90, at: -1 },
          { label: 'SALESFORCE', to: 195, at: -1 },
          { label: 'TWENTY', to: 9, at: 0.43, hot: true },
          { label: 'SELF-HOSTED', to: 0, at: 2.01, hot: true, free: true },
        ]} />
      <div style={{ position: 'absolute', left: 60 + 240 * 3 + 120 - 70, top: 1130 }}>
        <Chip t={free} size={44} pad="10px 22px">FREE</Chip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ OPEN 13.81-15.90 (off): two proofs */
/* 'Open source' 0, 'well designed' 1.03. The star count is the page's own. */
export const Open: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Eyebrow f={f} text="OPEN SOURCE" />
    <Window f={f} x={60} y={262} w={960} h={600} label="github.com/twentyhq/twenty" at={0}>
      <Clip src={M('gh.mp4')} f={f} />
    </Window>
    <Reticle x={892} y={392} w={120} h={34} f={f} t={ramp(f, 0.3, 0.25)} />
    <Window f={f} x={60} y={910} w={960} h={480} label="twenty.com · product" at={0.85}>
      <Clip src={M('cards.mp4')} f={f} />
    </Window>
    <div style={{ position: 'absolute', right: 84, top: 886, zIndex: 5 }}>
      <Chip t={ramp(f, 1.03, 0.3, EASE.back)} size={30} pad="9px 20px">WELL DESIGNED</Chip>
    </div>
  </S>
);

/* ═══════════════════════════ DATA 15.90-17.94 (square) */
/* Local coordinates inside the lower third (888 x 250). 'never' 0.70. */
const A = { x: 0, y: 70, w: 250, h: 100 };
const B = { x: 319, y: 70, w: 250, h: 100 };
const D = { x: 638, y: 70, w: 250, h: 100 };
export const Data: React.FC<SceneProps> = ({ f }) => {
  const ab = elbow({ x: A.x + A.w, y: A.y + A.h / 2 }, { x: B.x, y: B.y + B.h / 2 }, 'hv');
  const bd = elbow({ x: B.x + B.w, y: B.y + B.h / 2 }, { x: D.x, y: D.y + D.h / 2 }, 'hv');
  const cut = ramp(f, 0.7, 0.25, EASE.back);
  const mx = (B.x + B.w + D.x) / 2, my = B.y + B.h / 2;
  return (
    <S>
      <TopChip f={f} at={0.2}>SELF-HOSTED</TopChip>
      <Lower f={f} at={0.05}>
        <div style={{ ...mono(22, C.dim, '0.22em'), marginTop: 18 }}>YOUR CUSTOMER DATA</div>
        <Node {...A} t={ramp(f, 0.1, 0.3)} label="CUSTOMERS" sub="deals · contacts" size={24} />
        <Wire path={ab} t={ramp(f, 0.25, 0.3)} color={C.red} sw={2} arrow />
        <Packets path={ab} f={f} n={3} t={ramp(f, 0.4, 0.2)} />
        <Node {...B} t={ramp(f, 0.3, 0.3)} label="YOUR MACHINE" sub="it stays here" size={24} accent={C.red} strong />
        <Wire path={bd} t={ramp(f, 0.45, 0.2)} color={C.dim} dashed />
        <Node {...D} t={ramp(f, 0.45, 0.3) * (1 - 0.6 * cut)} label="THEIR CLOUD" size={24} accent={C.faint} />
        {cut > 0 ? (
          <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1} opacity={Math.min(1, cut * 2)}>
            <circle cx={mx} cy={my} r={22 * cut} fill={C.stage} stroke={C.red} strokeWidth={2.5} />
            <path d={`M${mx - 9} ${my - 9} L${mx + 9} ${my + 9} M${mx + 9} ${my - 9} L${mx - 9} ${my + 9}`} stroke={C.red} strokeWidth={3} strokeLinecap="round" />
          </svg>
        ) : null}
      </Lower>
    </S>
  );
};

/* ═══════════════════════════ PROOF 17.94-20.25 (wide): his own screen */
/* His recording, flipped through tab by tab. The date is the recording's own
   menu-bar clock (Sun 4 Oct). 'myself' 0.70. */
const SNAPS = [
  { src: 's-hero.png', label: 'twenty.com' },
  { src: 's-table.png', label: 'twenty.com · Companies' },
  { src: 's-cards.png', label: 'twenty.com · product' },
  { src: 's-gh.png', label: 'github.com/twentyhq/twenty' },
  { src: 's-readme.png', label: 'github.com/twentyhq/twenty · README' },
];
const STEP = 0.42;
export const Proof: React.FC<SceneProps> = ({ f }) => {
  const s = sec(f);
  const i = Math.max(0, Math.min(SNAPS.length - 1, Math.floor((s - 0.05) / STEP)));
  const l = s - 0.05 - i * STEP;
  const k = i === 0 ? 1 : EASE.out(Math.min(1, l / 0.14));
  return (
    <S>
      <Eyebrow f={f} text="CHECKED IT MYSELF" />
      <Window f={f} x={60} y={BAND.top} w={960} h={BAND.bottom - BAND.top} label={SNAPS[i].label} at={0}>
        {i > 0 ? <Img src={staticFile(M(SNAPS[i - 1].src))} style={{ position: 'absolute', left: 0, top: 0, width: 960, transform: `translateX(${-120 * k}px)`, opacity: 1 - k }} /> : null}
        <Img src={staticFile(M(SNAPS[i].src))} style={{ position: 'absolute', left: 0, top: 0, width: 960, transform: `translateX(${(1 - k) * 160}px)`, opacity: k }} />
      </Window>
      <div style={{ position: 'absolute', right: 84, top: BAND.bottom - 34 }}>
        <Chip t={ramp(f, 0.7, 0.3, EASE.back)} size={28} pad="9px 20px">MY SCREEN · SUN 4 OCT</Chip>
      </div>
      <div style={{ position: 'absolute', left: 84, top: BAND.bottom - 30, display: 'flex', gap: 8 }}>
        {SNAPS.map((x, n) => (
          <div key={x.src} style={{ width: 34, height: 6, borderRadius: 3, background: n <= i ? C.ink : C.faint, opacity: ramp(f, 0.1, 0.2) }} />
        ))}
      </div>
    </S>
  );
};

/* ═══════════════════════════ CTA 20.25-22.73 (tall) */
/* 'NINEBUCKS' 0.21, 'send' 1.43. Trigger word per the script, for the DM automation. */
export const Cta: React.FC<SceneProps> = ({ f }) => {
  const sent = ramp(f, 1.43, 0.25, EASE.back);
  return (
    <S>
      <Lower f={f} at={0.0}>
        <div style={{
          marginTop: 46, height: 112, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 56,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px',
        }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 48, fontWeight: 700, color: sec(f) < 0.21 ? C.dim : C.ink, letterSpacing: sec(f) < 0.21 ? 0 : '0.04em' }}>
            {sec(f) < 0.21 ? 'Add a comment...' : <Typed text="NINEBUCKS" t={ramp(f, 0.21, 0.5)} />}
          </span>
          <Chip t={Math.max(0.35, sent)} size={28} pad="16px 28px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ ...mono(24, C.muted, '0.16em'), marginTop: 18, textAlign: 'center', opacity: ramp(f, 1.6, 0.3) }}>THE SETUP COMES TO YOUR DMS</div>
      </Lower>
    </S>
  );
};
