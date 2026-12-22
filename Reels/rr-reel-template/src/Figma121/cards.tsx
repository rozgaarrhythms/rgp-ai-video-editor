// 121 Figma canvas in ChatGPT: top-canvas cards for the 082/087 split, rendered in DARK mode (--props='{"dark":true}'):
// black canvas, faint white grid, white cards. Same card family as 086/087 (Harness082 primitives, ink, #CF2029, Jakarta).
// Footage inside the windows is Figma's own 3 Dec 2026 launch demo (research pack b1-launch_v1, cut into public/figma121/).
// Every proof plate is a capture from the research pack (Main Files- RR/Figma Canvas ChatGPT (121)/proofs/SOURCES.md).
// Nothing from the reference reel is used. Below local y 598 (abs 860) nothing goes right of local x 799 (IG rail).
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Bar, Box, In, K, Lower, Mark, ProofWindow, RAIL, ZONE, Zone, eOut, pop, ramp, shadow } from '../Harness082/cards';
import { DARK } from '../theme';

const BASE = 'figma121';
const A = (p: string) => staticFile(`${BASE}/${p}`);
const FPS = 30;
const SEL = '#0D99FF'; // Figma's selection blue: only on the selection ring and handles, as the canvas itself draws it
const GREEN = '#1F9D55';
const DIM = DARK ? '#A3A3A3' : K.mid; // grey text drawn straight on the canvas
type CardProps<T> = { t: number; k?: Partial<T> };

const Head: React.FC<{ t: number; at?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ t, at = 0.05, size = 54, center, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', lineHeight: 1.08, textAlign: center ? 'center' : 'left' }}>{children}</div>
  </In>
);
/** A lower-row pill that reads on the black canvas: white, or red for the one loud thing. */
const Pill: React.FC<{ t: number; at: number; red?: boolean; size?: number; children: React.ReactNode }> = ({ t, at, red, size = 30, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: RAIL.x, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontWeight: 700, fontSize: size, padding: '14px 24px', borderRadius: 16, boxShadow: red ? '0 12px 26px rgba(207,32,41,0.28)' : shadow, whiteSpace: 'nowrap' }}>{children}</div>
  </In>
);
const Chip: React.FC<{ on?: number; size?: number; color?: string; children: React.ReactNode }> = ({ on = 0, size = 28, color = K.red, children }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: size, padding: `${size * 0.32}px ${size * 0.6}px`, borderRadius: size * 0.45, whiteSpace: 'nowrap',
    background: on > 0.5 ? color : '#fff', color: on > 0.5 ? '#fff' : K.ink, boxShadow: on > 0.5 ? '0 12px 26px rgba(0,0,0,0.25)' : shadow, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, on))})` }}>{children}</div>
);

/** Figma's mark, drawn (five shapes), for the tiles that name the product. */
const FigmaMark: React.FC<{ size?: number; grey?: boolean }> = ({ size = 40, grey }) => {
  const u = size / 3;
  const c = grey ? ['#BDBDBD', '#C9C9C9', '#B0B0B0', '#D4D4D4', '#A8A8A8'] : ['#F24E1E', '#FF7262', '#A259FF', '#1ABCFE', '#0ACF83'];
  return (
    <svg width={u * 2} height={size} viewBox="0 0 2 3">
      <path d="M0 0.5A0.5 0.5 0 0 1 0.5 0H1V1H0.5A0.5 0.5 0 0 1 0 0.5Z" fill={c[0]} />
      <path d="M1 0H1.5A0.5 0.5 0 0 1 1.5 1H1Z" fill={c[1]} />
      <path d="M0 1.5A0.5 0.5 0 0 1 0.5 1H1V2H0.5A0.5 0.5 0 0 1 0 1.5Z" fill={c[2]} />
      <circle cx="1.5" cy="1.5" r="0.5" fill={c[3]} />
      <path d="M0 2.5A0.5 0.5 0 0 1 0.5 2H1V2.5A0.5 0.5 0 0 1 0 2.5Z" fill={c[4]} />
    </svg>
  );
};

/** A clip of Figma's demo, held on its last frame if the card outlasts it. `t` drives it, so it plays from the card's start. */
const CLIP_FRAMES: Record<string, number> = { 'hook.mp4': 360, 'open.mp4': 240, 'select.mp4': 240, 'live.mp4': 210 };
const Clip: React.FC<{ src: string; t: number; w: number; h: number; from?: number; rate?: number }> = ({ src, t, w, h, from = 0, rate = 1 }) => {
  const now = useCurrentFrame();
  const fr = Math.max(0, Math.min(CLIP_FRAMES[src] - 2, Math.round(from * FPS + Math.max(0, t) * FPS * rate)));
  return (
    <div style={{ width: w, height: h, overflow: 'hidden', background: '#DCE3EE', position: 'relative' }}>
      <Sequence from={now - fr} layout="none"><OffthreadVideo src={A(src)} muted style={{ width: w, height: h, objectFit: 'cover' }} /></Sequence>
    </div>
  );
};
const Win: React.FC<{ w: number; label: string; dark?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, label, dark, style, children }) => (
  <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: `0 0 0 1.5px ${dark ? '#2A2A2A' : K.line}, 0 24px 60px rgba(0,0,0,0.45)`, background: '#fff', ...style }}>
    <Bar label={label} dark={dark} />
    {children}
  </div>
);
/** A drawn pointer with a name flag, like a teammate's cursor on a shared canvas. */
const Cursor: React.FC<{ x: number; y: number; color: string; name?: string; hand?: boolean; press?: number }> = ({ x, y, color, name, hand, press = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${1 - 0.12 * press})`, transformOrigin: '0 0', zIndex: 5 }}>
    {hand ? (
      <svg width={44} height={48} viewBox="0 0 22 24"><path d="M7 11V4.2a1.6 1.6 0 0 1 3.2 0V10m0-1.2V2.8a1.6 1.6 0 0 1 3.2 0V10m0-6a1.6 1.6 0 0 1 3.2 0v6.4m0-3.6a1.6 1.6 0 0 1 3.2 0V15a8 8 0 0 1-8 8h-1a8 8 0 0 1-6.2-3L1.6 15.5a1.7 1.7 0 0 1 2.6-2.2L7 16" fill="#fff" stroke={K.ink} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" /></svg>
    ) : (
      <svg width={34} height={40} viewBox="0 0 17 20"><path d="M1 1l14.5 8.2-6.6 1.5-3.4 6.6Z" fill={color} stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" /></svg>
    )}
    {name ? <div style={{ position: 'absolute', left: hand ? 36 : 24, top: hand ? 40 : 30, background: color, color: '#fff', fontWeight: 700, fontSize: 20, padding: '4px 10px', borderRadius: 8, whiteSpace: 'nowrap' }}>{name}</div> : null}
  </div>
);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const LiveDot: React.FC<{ t: number; label?: string }> = ({ t, label = 'LIVE' }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: K.red, color: '#fff', fontWeight: 800, fontSize: 24, letterSpacing: '0.08em', padding: '8px 16px', borderRadius: 12, boxShadow: '0 10px 24px rgba(207,32,41,0.35)' }}>
    <div style={{ width: 13, height: 13, borderRadius: 7, background: '#fff', opacity: 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2)) }} />{label}
  </div>
);

/* ── 0 · Part 1: headline, the canvas live inside a ChatGPT window, LIVE dot + two teammate cursors. Frame 0 is drawn. ─ */
export const HookCard: React.FC<CardProps<{ mark: number; live: number; cursors: number }>> = ({ t, k = {} }) => {
  const { mark = 0.4, live = 0.9, cursors = 1.3 } = k;
  const W = 704, H = 396;
  const c = eOut(ramp(t, cursors, 1.1));
  const drift = Math.sin(t * 1.7) * 10;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 60, lineHeight: 1.08, letterSpacing: '-0.03em', textAlign: 'center' }}>
        Figma just put its real canvas<br /><Mark t={t} at={mark}>inside ChatGPT</Mark>
      </div>
      <div style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 598 - H - 42 }}>
        <Win w={W} label="ChatGPT · Figma">
          <Clip src="hook.mp4" t={t} w={W} h={H} from={1.5} />
        </Win>
        {t >= live ? <div style={{ position: 'absolute', left: 18, top: 60, opacity: eOut(ramp(t, live, 0.25)) }}><LiveDot t={t} /></div> : null}
        {t >= cursors ? (
          <>
            <Cursor x={lerp(W + 40, 540, c) + drift} y={lerp(140, 190, c)} color="#7B61FF" name="Ana" />
            <Cursor x={lerp(-60, 170, c)} y={lerp(420, 300, c) - drift} color={GREEN} name="Sam" />
          </>
        ) : null}
      </div>
    </Zone>
  );
};

/* ── 1 · Part 1: the press read. RuntimeWire's headline, "live" and "teammates included" marked. ─────────────── */
export const PressCard: React.FC<CardProps<{ page: number; hi: number; team: number }>> = ({ t, k = {} }) => {
  const { page = 0.05, hi = 0.6, team = 1.4 } = k;
  return (
    <Zone>
      <Head t={t} at={0}>The actual file, <span style={{ color: K.red }}>live</span></Head>
      <div style={{ position: 'absolute', left: 0, top: 96 }}>
        <ProofWindow t={t} at={page} base={BASE} src="runtimewire.png" crop={[176, 108, 928, 210]} w={ZONE.w} hi={hi}
          rects={[[661, 121, 372, 44], [346, 167, 404, 44]]} url="runtimewire.com · 3 Dec 2026" />
      </div>
      <In t={t} at={team} style={{ position: 'absolute', left: 0, top: 96 + 42 + 210 * (ZONE.w / 928) + 22 }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {[['Ana', '#7B61FF'], ['Sam', GREEN], ['You', K.red]].map(([n, c], i) => (
            <div key={n} style={{ opacity: eOut(ramp(t, team + i * 0.15, 0.25)), display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 30, padding: '8px 18px 8px 8px', boxShadow: shadow, fontWeight: 800, fontSize: 26, color: K.ink }}>
              <div style={{ width: 40, height: 40, borderRadius: 20, background: c, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20 }}>{n[0]}</div>{n}
            </div>
          ))}
          <div style={{ alignSelf: 'center', fontWeight: 700, fontSize: 26, color: DIM, marginLeft: 6 }}>in the same file</div>
        </div>
      </In>
    </Zone>
  );
};

/* ── 2 · Part 2: Before. The 2025 app made three kinds of thing, then you left the chat to edit them. ──────────── */
const MiniFlow: React.FC = () => (
  <svg width={170} height={110} viewBox="0 0 170 110">
    {[[10, 10], [100, 10], [55, 70]].map(([x, y], i) => <rect key={i} x={x} y={y} width={60} height={30} rx={7} fill={['#FFE08A', '#B8E3FF', '#C9F2D0'][i]} stroke={K.ink} strokeWidth={2} />)}
    <path d="M70 25H100M40 40L70 70M130 40L100 70" stroke={K.ink} strokeWidth={2.5} fill="none" />
  </svg>
);
const MiniSlide: React.FC = () => (
  <svg width={170} height={110} viewBox="0 0 170 110">
    <rect x={4} y={4} width={162} height={102} rx={8} fill="#fff" stroke={K.ink} strokeWidth={2} />
    <rect x={18} y={20} width={90} height={12} rx={4} fill={K.ink} />
    <rect x={18} y={40} width={60} height={7} rx={3} fill={K.soft} />
    {[30, 50, 40, 64].map((h, i) => <rect key={i} x={92 + i * 17} y={92 - h} width={11} height={h} rx={3} fill={i === 3 ? K.red : '#9AA3AF'} />)}
  </svg>
);
const MiniGraphic: React.FC = () => (
  <svg width={170} height={110} viewBox="0 0 170 110">
    <rect x={30} y={4} width={110} height={102} rx={8} fill="#1E1E1E" />
    <circle cx={85} cy={44} r={22} fill={K.red} />
    <rect x={48} y={78} width={74} height={9} rx={4} fill="#fff" />
    <rect x={60} y={92} width={50} height={6} rx={3} fill="#8A8A8A" />
  </svg>
);
export const BeforeCard: React.FC<CardProps<{ tiles: [number, number, number]; out: number; proof: number }>> = ({ t, k = {} }) => {
  const { tiles = [0.5, 0.9, 1.3], out = 1.9, proof = 2.4 } = k;
  const o = eOut(ramp(t, out, 0.5));
  const names = ['FigJam diagram', 'Slide deck', 'Quick graphic'];
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <In t={t} at={0}><Chip size={30} on={1} color="#4A4A4A">Before</Chip></In>
        <Head t={t} at={0.05} size={46}>the Figma app in ChatGPT</Head>
      </div>
      <In t={t} at={0.1} style={{ position: 'absolute', left: 0, top: 96 }}>
        <Box style={{ width: 600, height: 440, padding: '22px 24px', boxSizing: 'border-box', position: 'relative' }}>
          <div style={{ fontWeight: 700, fontSize: 22, color: K.mid, marginBottom: 14 }}>ChatGPT</div>
          <div style={{ marginLeft: 'auto', width: 'fit-content', background: '#F1F0EC', borderRadius: 20, padding: '10px 18px', fontWeight: 600, fontSize: 24 }}>@Figma make me a…</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 22 }}>
            {[MiniFlow, MiniSlide, MiniGraphic].map((M, i) => {
              const p = pop(t, tiles[i], 0.32);
              return (
                <div key={i} style={{ opacity: Math.min(1, p * 1.6), transform: `scale(${0.85 + 0.15 * Math.min(p, 1.05)})`, border: `1.5px solid ${K.line}`, borderRadius: 14, padding: '8px 0 10px', width: 176, textAlign: 'center', background: '#FBFAF7' }}>
                  <M />
                  <div style={{ fontWeight: 800, fontSize: 20, marginTop: 4 }}>{names[i]}</div>
                </div>
              );
            })}
          </div>
          <div style={{ position: 'absolute', left: 24, right: 24, bottom: 22, height: 64, borderRadius: 32, border: `1.5px solid ${K.line}`, display: 'flex', alignItems: 'center', paddingLeft: 24, fontSize: 22, color: K.soft, fontWeight: 600 }}>Ask anything</div>
        </Box>
      </In>
      {t >= out ? (
        <div style={{ position: 'absolute', left: 600, top: 96, width: 312, height: 440 }}>
          <svg width={312} height={440} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
            <path d="M-20 300 C 80 300, 110 190, 180 190" stroke={K.red} strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray="320" strokeDashoffset={320 * (1 - o)} />
            {o > 0.95 ? <path d="M166 176L186 190L166 204" stroke={K.red} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
          </svg>
          <In t={t} at={out + 0.4} style={{ position: 'absolute', left: 120, top: 104 }}>
            <Box style={{ width: 190, padding: '14px 16px', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center' }}><FigmaMark size={42} /></div>
              <div style={{ fontWeight: 800, fontSize: 22, marginTop: 8 }}>new tab</div>
            </Box>
          </In>
          <In t={t} at={out + 0.6} style={{ position: 'absolute', left: 20, top: 330, transform: 'rotate(-3deg)' }}>
            <div style={{ background: K.red, color: '#fff', fontWeight: 800, fontSize: 30, lineHeight: 1.1, padding: '12px 18px', borderRadius: 14, boxShadow: '0 14px 28px rgba(207,32,41,0.35)', textAlign: 'center' }}>edit<br />somewhere else</div>
          </In>
        </div>
      ) : null}
      <Lower top={RAIL.y + 18}>
        <Pill t={t} at={proof} size={26}>Figma blog · Oct + Dec 2025</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 3 · Part 3: Now. The chat window widens into the full canvas (Figma's clip), the toolbar you know, one tab. ── */
const TOOLS = ['M4 3l14 8-6 1.6L9 19Z', 'M5 3v18M19 3v18M2 7h20M2 17h20', 'M4 4h16v16H4Z', 'M12 20l7-7-5-9-9 5 7 11ZM12 9a1.6 1.6 0 1 0 0.1 0', 'M5 5h14M12 5v15', 'M4 5h16v11H9l-5 4Z'];
export const NowCard: React.FC<CardProps<{ widen: number; tools: number; tab: number }>> = ({ t, k = {} }) => {
  const { widen = 0.5, tools = 1.6, tab = 2.4 } = k;
  const p = eOut(ramp(t, widen, 0.9));
  const H = 420, W = lerp(330, 760, p);
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <In t={t} at={0}><Chip size={30} on={1}>Now</Chip></In>
        <Head t={t} at={0.05} size={46}>the whole canvas, in the chat</Head>
      </div>
      <div style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 598 - H - 42 - 6 }}>
        <Win w={W} label={p > 0.5 ? 'ChatGPT · Figma canvas' : 'ChatGPT'}>
          <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#fff' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, opacity: p }}><Clip src="open.mp4" t={t - widen} from={0.6} w={760} h={H} /></div>
            <div style={{ position: 'absolute', left: 20, right: 20, top: 30, opacity: 1 - p }}>
              <div style={{ marginLeft: 'auto', width: 'fit-content', background: '#F1F0EC', borderRadius: 20, padding: '12px 18px', fontWeight: 600, fontSize: 24, fontFamily: 'inherit' }}>Open <span style={{ color: SEL }}>Figma</span></div>
              <div style={{ marginTop: 26, height: 14, width: '80%', background: K.line, borderRadius: 7 }} />
              <div style={{ marginTop: 12, height: 14, width: '60%', background: K.line, borderRadius: 7 }} />
            </div>
          </div>
        </Win>
      </div>
      <Lower top={RAIL.y + 14}>
        <In t={t} at={tools} y={14}>
          <div style={{ display: 'flex', gap: 6, background: '#fff', borderRadius: 18, padding: '10px 12px', boxShadow: shadow }}>
            {TOOLS.map((d, i) => (
              <div key={i} style={{ width: 52, height: 52, borderRadius: 12, display: 'grid', placeItems: 'center', background: i === 0 ? SEL : 'transparent', opacity: eOut(ramp(t, tools + i * 0.08, 0.2)) }}>
                <svg width={28} height={28} viewBox="0 0 24 24"><path d={d} fill="none" stroke={i === 0 ? '#fff' : K.ink} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" /></svg>
              </div>
            ))}
          </div>
        </In>
        <Pill t={t} at={tab} red size={28}>Never switch tabs</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 4 · Part 4: context. A cursor clicks one button; the selection ring lands and ChatGPT names the element. ──── */
export const ContextCard: React.FC<CardProps<{ move: number; click: number; chip: number }>> = ({ t, k = {} }) => {
  const { move = 0.5, click = 1.3, chip = 1.7 } = k;
  const m = eOut(ramp(t, move, Math.max(0.3, click - move)));
  const press = t >= click && t < click + 0.25 ? 1 - Math.abs((t - click) / 0.125 - 1) : 0;
  const sel = eOut(ramp(t, click, 0.2));
  const c = pop(t, chip, 0.35);
  const BX = 64, BY = 300, BW = 300, BH = 62; // the Primary button inside the phone frame
  return (
    <Zone>
      <Head t={t} at={0}>The clever part: <Mark t={t} at={0.35}>context</Mark></Head>
      <In t={t} at={0.05} style={{ position: 'absolute', left: 0, top: 96 }}>
        <Box style={{ width: ZONE.w, height: 470, position: 'relative', overflow: 'hidden', background: '#F5F5F5' }}>
          <div style={{ position: 'absolute', left: 18, top: 14, fontWeight: 700, fontSize: 18, color: K.mid }}>Frame · Checkout</div>
          <div style={{ position: 'absolute', left: 60, top: 44, width: 420, height: 400, background: '#fff', borderRadius: 26, boxShadow: '0 8px 24px rgba(0,0,0,0.1)', padding: '28px 0 0 64px', boxSizing: 'border-box' }}>
            <div style={{ width: 300, height: 120, borderRadius: 14, background: 'linear-gradient(135deg,#D9E2EC,#B4C3D3)' }} />
            <div style={{ marginTop: 18, width: 220, height: 18, borderRadius: 6, background: K.ink }} />
            <div style={{ marginTop: 10, width: 160, height: 12, borderRadius: 6, background: K.soft }} />
          </div>
          <div style={{ position: 'absolute', left: 60 + BX, top: 44 + BY - 52 - 30, width: BW, height: BH, borderRadius: 14, background: K.ink, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 24 }}>Pay now</div>
          <div style={{ position: 'absolute', left: 60 + BX, top: 44 + BY + 0, width: BW, height: BH - 8, borderRadius: 14, border: `2px solid ${K.ink}`, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 22, color: K.ink, boxSizing: 'border-box' }}>Save for later</div>
          {sel > 0 ? (
            <div style={{ position: 'absolute', left: 60 + BX - 6, top: 44 + BY - 82 - 6, width: BW + 12, height: BH + 12, border: `3px solid ${SEL}`, opacity: sel, transform: `scale(${1.08 - 0.08 * sel})` }}>
              {[[-7, -7], [BW + 5, -7], [-7, BH + 5], [BW + 5, BH + 5]].map(([x, y], i) => <div key={i} style={{ position: 'absolute', left: x, top: y, width: 12, height: 12, background: '#fff', border: `2.5px solid ${SEL}` }} />)}
              <div style={{ position: 'absolute', left: -3, top: -36, background: SEL, color: '#fff', fontWeight: 700, fontSize: 18, padding: '4px 10px', borderRadius: 6, whiteSpace: 'nowrap' }}>Button / Primary</div>
            </div>
          ) : null}
          {c > 0 ? (
            <div style={{ position: 'absolute', left: 520, top: 150, opacity: Math.min(1, c * 1.6), transform: `scale(${0.85 + 0.15 * Math.min(c, 1.05)})`, transformOrigin: 'left center' }}>
              <div style={{ background: K.ink, color: '#fff', borderRadius: 20, padding: '20px 24px', width: 340, boxSizing: 'border-box', boxShadow: '0 18px 36px rgba(0,0,0,0.25)' }}>
                <div style={{ fontWeight: 700, fontSize: 22, color: '#BDBDBD' }}>ChatGPT knows:</div>
                <div style={{ fontWeight: 800, fontSize: 36, marginTop: 6 }}>Button / <span style={{ color: '#FF8A8F' }}>Primary</span></div>
                <div style={{ fontWeight: 600, fontSize: 20, color: '#BDBDBD', marginTop: 10 }}>Frame · Checkout</div>
              </div>
            </div>
          ) : null}
          <Cursor x={lerp(760, 60 + BX + 170, m)} y={lerp(420, 44 + BY - 82 + 30, m)} color={K.ink} press={press} />
        </Box>
      </In>
    </Zone>
  );
};

/* ── 5 · Part 4: no more paragraphs. The long describe-your-screen prompt struck through; Figma's clip shows the short one. */
const LONG = 'The dark button near the bottom of the second card, under the picture, left of the arrow, no not that one, the bigger one…';
export const ParagraphCard: React.FC<CardProps<{ strike: number; clip: number }>> = ({ t, k = {} }) => {
  const { strike = 0.7, clip = 1.2 } = k;
  const s = eOut(ramp(t, strike, 0.45));
  const W = 700, H = 394;
  return (
    <Zone>
      <In t={t} at={0}>
        <Box style={{ width: ZONE.w, padding: '22px 30px', boxSizing: 'border-box', position: 'relative' }}>
          <div style={{ fontWeight: 600, fontSize: 30, lineHeight: 1.35, color: s > 0.5 ? K.soft : K.ink }}>{LONG}</div>
          <svg width={ZONE.w - 60} height={130} style={{ position: 'absolute', left: 30, top: 22 }}>
            {[26, 66, 106].map((y, i) => {
              const q = eOut(ramp(t, strike + i * 0.12, 0.3));
              return <line key={i} x1={0} y1={y} x2={(ZONE.w - 60) * q} y2={y - 4} stroke={K.red} strokeWidth={6} strokeLinecap="round" />;
            })}
          </svg>
        </Box>
      </In>
      <In t={t} at={clip} style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 598 - H - 42 }}>
        <Win w={W} label="ChatGPT · selected: Component instance">
          <Clip src="select.mp4" t={t - clip} from={0.4} w={W} h={H} />
        </Win>
      </In>
    </Zone>
  );
};

/* ── 6 · Part 5: by hand. A hand cursor drags the button into line; snap guides; your teammate's cursor follows. ── */
export const HandCard: React.FC<CardProps<{ grab: number; drop: number; mate: number }>> = ({ t, k = {} }) => {
  const { grab = 0.5, drop = 1.6, mate = 1.0 } = k;
  const d = eOut(ramp(t, grab, Math.max(0.4, drop - grab)));
  const bx = lerp(250, 150, d), by = lerp(330, 300, d);
  const snapped = t >= drop;
  const f = eOut(ramp(t, mate, 1.2));
  return (
    <Zone>
      <Head t={t} at={0}>Or fix it <Mark t={t} at={0.3}>yourself</Mark></Head>
      <In t={t} at={0.05} style={{ position: 'absolute', left: 0, top: 96 }}>
        <Box style={{ width: ZONE.w, height: 470, position: 'relative', overflow: 'hidden', background: '#F5F5F5' }}>
          <div style={{ position: 'absolute', left: 150, top: 40, width: 380, height: 400, background: '#fff', borderRadius: 22, boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }} />
          <div style={{ position: 'absolute', left: 190, top: 76, width: 300, height: 120, borderRadius: 14, background: 'linear-gradient(135deg,#F5D0C5,#E8A28F)' }} />
          <div style={{ position: 'absolute', left: 190, top: 214, width: 210, height: 18, borderRadius: 6, background: K.ink }} />
          <div style={{ position: 'absolute', left: 190, top: 242, width: 150, height: 12, borderRadius: 6, background: K.soft }} />
          {snapped ? (
            <>
              <div style={{ position: 'absolute', left: 190, top: 20, width: 2, height: 440, background: '#F24E9E' }} />
              <div style={{ position: 'absolute', left: 490, top: 20, width: 2, height: 440, background: '#F24E9E' }} />
            </>
          ) : null}
          <div style={{ position: 'absolute', left: bx + 40, top: by, width: 300, height: 60, borderRadius: 14, background: K.red, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 24, boxShadow: d > 0 && !snapped ? '0 14px 30px rgba(0,0,0,0.25)' : 'none', outline: `3px solid ${SEL}`, outlineOffset: 4 }}>Book a tour</div>
          <Cursor x={bx + 290} y={by + 22} color={K.ink} hand name="You" />
          {t >= mate ? <Cursor x={lerp(860, bx + 330, f)} y={lerp(80, by - 40, f)} color="#7B61FF" name="Ana" /> : null}
          <div style={{ position: 'absolute', left: 600, top: 70, width: 270, fontWeight: 700, fontSize: 22, color: K.mid, lineHeight: 1.4 }}>
            {[['W', '300'], ['H', '60'], ['X', snapped ? '40' : String(Math.round(bx - 110))]].map(([a, b]) => (
              <div key={a} style={{ display: 'flex', gap: 14, marginBottom: 8 }}><span style={{ width: 26 }}>{a}</span><span style={{ background: '#fff', borderRadius: 8, padding: '2px 12px', color: K.ink, fontVariantNumeric: 'tabular-nums', width: 90 }}>{b}</span></div>
            ))}
          </div>
        </Box>
      </In>
    </Zone>
  );
};

/* ── 7 · Part 5: the team watches live. Figma's clip of three cursors on one prototype, avatars, "edited live" toast. ─ */
export const LiveCard: React.FC<CardProps<{ toast: number }>> = ({ t, k = {} }) => {
  const { toast = 1.3 } = k;
  const W = 800, H = 450;
  const o = pop(t, toast, 0.35);
  return (
    <Zone>
      <div style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 598 - H - 42 - 16 }}>
        <In t={t} at={0}>
          <Win w={W} label="ChatGPT · Figma canvas · 3 people here">
            <Clip src="live.mp4" t={t} w={W} h={H} />
          </Win>
        </In>
        <div style={{ position: 'absolute', right: 18, top: 58, display: 'flex' }}>
          {['#7B61FF', GREEN, K.red].map((c, i) => (
            <div key={c} style={{ width: 44, height: 44, borderRadius: 22, background: c, border: '3px solid #fff', marginLeft: i ? -12 : 0, color: '#fff', fontWeight: 800, fontSize: 20, display: 'grid', placeItems: 'center', opacity: eOut(ramp(t, 0.3 + i * 0.15, 0.25)) }}>{['A', 'S', 'Y'][i]}</div>
          ))}
        </div>
      </div>
      <Lower top={RAIL.y + 14}>
        {o > 0 ? (
          <div style={{ opacity: Math.min(1, o * 1.6), transform: `translateY(${(1 - Math.min(1, o)) * 16}px)`, display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 18, padding: '14px 24px', boxShadow: shadow, fontWeight: 800, fontSize: 30, color: K.ink }}>
            <div style={{ width: 16, height: 16, borderRadius: 8, background: GREEN }} />Edited live<span style={{ fontWeight: 600, fontSize: 24, color: K.mid }}>· everyone sees it</span>
          </div>
        ) : null}
      </Lower>
    </Zone>
  );
};

/* ── 8 · Part 6: under the hood. ChatGPT ⇄ MCP ⇄ Figma file, packets both ways; same plug-in system as Claude Code. ─ */
export const McpCard: React.FC<CardProps<{ nodes: number; flow: number; claude: number; proof: number; agent: number }>> = ({ t, k = {} }) => {
  const { nodes = 0.3, flow = 1.0, claude = 1.8, proof = 2.4, agent = 3.2 } = k;
  const N: [string, number][] = [['ChatGPT', 0], ['MCP', 340], ['Figma file', 680]];
  const y = 150, w = 232, h = 110;
  const wire = eOut(ramp(t, flow - 0.3, 0.4));
  return (
    <Zone>
      <Head t={t} at={0}>Under the hood: <Mark t={t} at={0.3}>MCP</Mark></Head>
      <svg width={ZONE.w} height={420} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {[0, 1].map((i) => {
          const x1 = N[i][1] + w, x2 = N[i + 1][1];
          return (
            <g key={i} opacity={wire}>
              <line x1={x1} y1={y + 40} x2={x2} y2={y + 40} stroke="#fff" strokeOpacity={0.55} strokeWidth={3} />
              <line x1={x1} y1={y + 70} x2={x2} y2={y + 70} stroke="#fff" strokeOpacity={0.55} strokeWidth={3} />
              {t >= flow ? [0, 0.5].map((ph) => {
                const q = ((t - flow) * 0.9 + ph) % 1;
                return (
                  <g key={ph}>
                    <rect x={x1 + (x2 - x1) * q - 9} y={y + 31} width={18} height={18} rx={4} fill={K.red} />
                    <rect x={x2 - (x2 - x1) * q - 9} y={y + 61} width={18} height={18} rx={4} fill="#fff" />
                  </g>
                );
              }) : null}
            </g>
          );
        })}
      </svg>
      {N.map(([n, x], i) => (
        <In key={n} t={t} at={nodes + i * 0.15} style={{ position: 'absolute', left: x, top: y }}>
          <Box style={{ width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, fontWeight: 800, fontSize: 32, background: i === 1 ? K.red : '#fff', color: i === 1 ? '#fff' : K.ink }}>
            {i === 2 ? <FigmaMark size={40} /> : null}{n}
          </Box>
        </In>
      ))}
      <In t={t} at={claude} style={{ position: 'absolute', left: 340 + w / 2, top: y + h + 20 }}>
        <div style={{ whiteSpace: 'nowrap', transform: 'translateX(-50%)', marginLeft: 0 }}>
          <Chip size={26}>same as Claude Code</Chip>
        </div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 360 }}>
        <ProofWindow t={t} at={proof} base={BASE} src="mcp.png" crop={[336, 330, 586, 64]} w={ZONE.w} hi={proof + 0.3}
          rects={[[531, 333, 152, 20]]} url="modelcontextprotocol.io · What is MCP?" />
      </div>
      <Lower top={RAIL.y + 40}>
        <Pill t={t} at={agent} red size={28}>An agent inside a real design file</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 9 · Part 7: the neighbours. Figma, pen.dev (formerly Pencil), Paper, each with its own page. ─────────────────── */
const RIVALS: { name: string; note: string; src?: string; crop?: [number, number, number, number] }[] = [
  { name: 'Figma', note: 'now inside ChatGPT' },
  { name: 'pen.dev', note: 'formerly Pencil', src: 'pendev.png', crop: [400, 50, 480, 300] },
  { name: 'Paper', note: 'paper.design', src: 'paper.png', crop: [100, 100, 560, 350] },
];
export const RivalsCard: React.FC<CardProps<{ tiles: number; good: number }>> = ({ t, k = {} }) => {
  const { tiles = 0.4, good = 2.4 } = k;
  const TW = 290, IH = 250;
  const g = pop(t, good, 0.3);
  return (
    <Zone>
      <Head t={t} at={0} size={50}>Canvas tools built for <Mark t={t} at={0.3}>AI agents</Mark></Head>
      <div style={{ position: 'absolute', left: 0, top: 110, display: 'flex', gap: 21 }}>
        {RIVALS.map((r, i) => (
          <In key={r.name} t={t} at={tiles + i * 0.35}>
            <Box style={{ width: TW, overflow: 'hidden' }}>
              <div style={{ width: TW, height: IH, overflow: 'hidden', position: 'relative', background: '#EEE' }}>
                {r.src && r.crop ? (
                  <Img src={A(r.src)} style={{ position: 'absolute', left: -r.crop[0] * (TW / r.crop[2]), top: -r.crop[1] * (TW / r.crop[2]), width: 1280 * (TW / r.crop[2]) }} />
                ) : (
                  <Clip src="live.mp4" t={1.2} w={TW} h={IH} />
                )}
              </div>
              <div style={{ padding: '14px 18px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                {i === 0 ? <FigmaMark size={34} /> : null}
                <div>
                  <div style={{ fontWeight: 800, fontSize: 32 }}>{r.name}</div>
                  <div style={{ fontWeight: 600, fontSize: 20, color: K.mid }}>{r.note}</div>
                </div>
              </div>
            </Box>
          </In>
        ))}
      </div>
      <Lower top={RAIL.y + 30}>
        {g > 0 ? (
          <div style={{ transform: `rotate(-3deg) scale(${1.8 - 0.8 * Math.min(g, 1.04)})`, opacity: Math.min(1, g * 1.5), transformOrigin: 'left center', marginLeft: 8,
            border: `6px solid ${K.red}`, borderRadius: 18, padding: '4px 24px', color: K.red, background: 'rgba(255,255,255,0.95)', fontWeight: 800, fontSize: 48, letterSpacing: '-0.02em' }}>already very good</div>
        ) : null}
      </Lower>
    </Zone>
  );
};

/* ── 10 · Part 8: the honest catch. ChatGPT only, for now: Claude tile greyed, a clock ticking. ───────────────────── */
export const CatchCard: React.FC<CardProps<{ tiles: number; grey: number; clock: number }>> = ({ t, k = {} }) => {
  const { tiles = 0.4, grey = 1.3, clock = 1.8 } = k;
  const gy = eOut(ramp(t, grey, 0.5));
  const a = (t - clock) * 1.6;
  return (
    <Zone>
      <Head t={t} at={0}>One <Mark t={t} at={0.25}>honest catch</Mark></Head>
      <In t={t} at={0.1} style={{ position: 'absolute', left: 0, top: 96 }}>
        <div style={{ fontWeight: 800, fontSize: 70, letterSpacing: '-0.03em', color: DARK ? '#fff' : K.ink }}>ChatGPT only, <span style={{ color: K.red }}>for now</span></div>
      </In>
      <div style={{ position: 'absolute', left: 0, top: 220, display: 'flex', gap: 24 }}>
        <In t={t} at={tiles}>
          <Box style={{ width: 380, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}><FigmaMark size={54} /><span style={{ fontWeight: 800, fontSize: 30, color: K.mid }}>+</span><span style={{ fontWeight: 800, fontSize: 42 }}>ChatGPT</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 28, color: GREEN }}>
              <svg width={30} height={30} viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5" fill="none" stroke={GREEN} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" /></svg>available
            </div>
          </Box>
        </In>
        <In t={t} at={tiles + 0.35}>
          <Box style={{ width: 380, height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, background: gy > 0.5 ? '#E9E9E9' : '#fff', position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, filter: `grayscale(${gy})`, opacity: 1 - 0.55 * gy }}><FigmaMark size={54} grey={gy > 0.5} /><span style={{ fontWeight: 800, fontSize: 30, color: K.mid }}>+</span><span style={{ fontWeight: 800, fontSize: 42, color: '#C15F3C' }}>Claude</span></div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 28, color: K.mid, opacity: eOut(ramp(t, clock, 0.3)) }}>
              <svg width={40} height={40} viewBox="0 0 40 40">
                <circle cx={20} cy={20} r={17} fill="#fff" stroke={K.mid} strokeWidth={3} />
                <line x1={20} y1={20} x2={20 + 11 * Math.sin(a)} y2={20 - 11 * Math.cos(a)} stroke={K.red} strokeWidth={3} strokeLinecap="round" />
                <line x1={20} y1={20} x2={20 + 7 * Math.sin(a / 12)} y2={20 - 7 * Math.cos(a / 12)} stroke={K.ink} strokeWidth={3} strokeLinecap="round" />
              </svg>
              still waiting
            </div>
          </Box>
        </In>
      </div>
    </Zone>
  );
};

/* ── 11 · Part 9: COMMENT CANVAS. The keyword is on screen and in the caption, never spoken. ─────────────────────── */
export const CommentCard: React.FC<CardProps<{ guide: number; type: number }>> = ({ t, k = {} }) => {
  const { guide = 0.7, type = 1.0 } = k;
  const p = t <= 0 ? 1 : pop(t, 0.05, 0.4);
  const word = 'CANVAS';
  const n = Math.floor(word.length * ramp(t, type, 0.5));
  return (
    <Zone>
      <div style={{ position: 'absolute', left: 0, top: 10, width: 600, height: 560, background: K.red, borderRadius: 30, boxShadow: '0 24px 50px rgba(207,32,41,0.28)', transform: `scale(${0.9 + 0.1 * Math.min(p, 1.05)})`, opacity: Math.min(1, p * 1.5), color: '#fff', padding: '48px 46px', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', opacity: 0.92 }}>COMMENT</div>
        <div style={{ fontWeight: 800, fontSize: 132, letterSpacing: '-0.04em', lineHeight: 1.0, marginTop: 8 }}>CANVAS</div>
        <div style={{ height: 5, width: 130, background: '#fff', borderRadius: 3, margin: '30px 0 28px', opacity: 0.8 }} />
        <div style={{ fontWeight: 600, fontSize: 36, lineHeight: 1.25 }}>and I'll send you my setup guide + 10 prompts for designing in ChatGPT</div>
      </div>
      <In t={t} at={guide} style={{ position: 'absolute', left: 612, top: 60 }}>
        <div style={{ width: 290, borderRadius: 10, overflow: 'hidden', boxShadow: shadow, transform: 'rotate(5deg)', background: '#fff' }}>
          <Img src={A('guide-cover.png')} style={{ width: 290, display: 'block' }} />
        </div>
      </In>
      <Lower top={RAIL.y + 2}>
        <In t={t} at={type - 0.3} y={14}>
          <div style={{ width: 700, height: 92, background: '#fff', borderRadius: 46, boxShadow: shadow, display: 'flex', alignItems: 'center', padding: '0 14px 0 34px', gap: 16 }}>
            <div style={{ flex: 1, fontSize: 36, fontWeight: 800, color: n ? K.ink : K.soft }}>{n ? word.slice(0, n) : 'Add a comment…'}</div>
            <div style={{ background: n === word.length ? K.red : K.soft, color: '#fff', fontSize: 28, fontWeight: 800, padding: '16px 28px', borderRadius: 32 }}>Post</div>
          </div>
        </In>
      </Lower>
    </Zone>
  );
};

export const CARDS: React.FC<{ t: number }>[] = [
  HookCard, PressCard, BeforeCard, NowCard, ContextCard, ParagraphCard, HandCard, LiveCard, McpCard, RivalsCard, CatchCard, CommentCard,
];
