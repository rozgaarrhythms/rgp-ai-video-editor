// 126 "Nano Banana 3 vs EVERYONE": full-frame cards for the Motion Builder "fullCards" layout, DARK house style
// (124: black grid canvas, white cards, ink #0D0D0D, accent #CF2029, Plus Jakarta Sans for every glyph).
// Faceless Kokoro VO. Brand clips (Google / Google DeepMind / Google Flow) are 16:9 framed cards, MUTED, credited
// "Demo: Google". Every number on screen comes from REPORT-nano-banana-3.html (test/edit_metrics.json, results/*.json).
//
// Zone 912 x 900 (x 84..996, y 262..1162). Below local y 598 (abs 860) nothing goes right of local x 803 (IG rail).
// Each card takes `t` (seconds since it came on) and `k`, inner beats keyed to the VO by build.py (motion.json k).
import React from 'react';
import { Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';
import { LOGO_PATHS } from '../Bitcoin124/logos';

const ZONE = { x: 84, y: 262, w: 912, h: 900 };
const A = (p: string) => staticFile(`nanobanana126/${p}`);
const W = '#FFFFFF';
const DIM = '#A3A3A3';
const GREEN = '#1FA65A';
const shadow = '0 0 0 1.5px #2A2A2A, 0 24px 60px rgba(0,0,0,0.5)';
type CardProps<T> = { t: number; k?: Partial<T> };
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const FPS = 30;

/* ── primitives ───────────────────────────────────────────────────────────────────────────────────────────── */
const Zone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, fontFamily: FONT, color: W }}>{children}</div>
);
const Abs: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);
const In: React.FC<{ t: number; at: number; y?: number; x?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ t, at, y = 26, x = 0, style, children }) => {
  const p = at <= 0 ? 1 : pop(t, at, 0.34);
  if (p <= 0) return null;
  const q = Math.min(1, p);
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `translate(${(1 - q) * x}px, ${(1 - q) * y}px) scale(${0.94 + 0.06 * p})` }}>{children}</div>;
};
const Head: React.FC<{ size?: number; center?: boolean; children?: React.ReactNode }> = ({ size = 60, center, children }) => (
  <div style={{ fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.03em', textAlign: center ? 'center' : 'left', color: W }}>{children}</div>
);
const Chip: React.FC<{ bg?: string; color?: string; size?: number; children?: React.ReactNode; style?: React.CSSProperties }> = ({ bg = '#fff', color = K.ink, size = 30, children, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: bg, color, fontWeight: 800, fontSize: size, padding: `${size * 0.36}px ${size * 0.7}px`, borderRadius: size * 0.5, whiteSpace: 'nowrap', boxShadow: '0 14px 30px rgba(0,0,0,0.35)', ...style }}>{children}</div>
);
const Red: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <span style={{ background: K.red, color: '#fff', borderRadius: 14, padding: '0 14px 4px' }}>{children}</span>
);
const Stamp: React.FC<{ t: number; at: number; x: number; y: number; rot?: number; size?: number; color?: string; children?: React.ReactNode }> = ({ t, at, x, y, rot = -6, size = 80, color = K.red, children }) => {
  if (t < at) return null;
  const p = eOut(ramp(t, at, 0.18));
  const settle = t - at > 0.18 ? Math.exp(-(t - at - 0.18) * 9) * Math.sin((t - at - 0.18) * 40) * 0.03 : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg) scale(${1.9 - 0.9 * p + settle})`, transformOrigin: 'center', opacity: Math.min(1, p * 2.5),
      background: color, color: '#fff', border: '6px solid #fff', borderRadius: 16, padding: `${size * 0.06}px ${size * 0.3}px`, fontWeight: 800, fontSize: size,
      letterSpacing: '0.04em', lineHeight: 1.05, whiteSpace: 'nowrap', boxShadow: '0 18px 40px rgba(0,0,0,0.45)' }}>{children}</div>
  );
};
/** Absolute composition frame of this card's t=0, so a clip inside can start on the card. */
const useCardStart = (t: number) => useCurrentFrame() - Math.round(t * FPS);
/** A muted 16:9 brand clip in a white-edged frame with the credit under it. `from` = seconds into the source clip. */
const Film: React.FC<{ t: number; src: string; w: number; h: number; from?: number; credit?: string; rate?: number; style?: React.CSSProperties }> = ({ t, src, w, h, from = 0, credit = 'Demo: Google', rate = 1, style }) => {
  const start = useCardStart(t);
  return (
    <div style={{ width: w, ...style }}>
      <div style={{ width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: `0 0 0 4px #fff, ${shadow}`, background: '#111', position: 'relative' }}>
        <Sequence from={start} layout="none">
          <OffthreadVideo src={A(src)} muted trimBefore={Math.round(from * FPS)} playbackRate={rate} style={{ width: w, height: h, objectFit: 'cover', display: 'block' }} />
        </Sequence>
      </div>
      {credit ? <div style={{ marginTop: 12, fontSize: 22, fontWeight: 600, color: DIM }}>{credit}</div> : null}
    </div>
  );
};
const Banana: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M3.2 13.6c2.6 4.6 9.6 6.2 14.2 1.6 2.3-2.3 3.4-5.6 3.2-9l1.2-1.6-1.9-.9-.9 1.4c-.4 3-1.6 5.6-3.6 7.4-3.4 3-8.3 2.9-12.2 1.1Z" fill="#FFD54A" stroke="#6B5300" strokeWidth={0.9} strokeLinejoin="round" />
  </svg>
);
const OpenAI: React.FC<{ size: number; color?: string }> = ({ size, color = K.ink }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d={LOGO_PATHS.openai} fill={color} /></svg>
);
const MODELS = [
  { id: 'nb2', name: 'Nano Banana 2', short: 'NB2', gpt: false },
  { id: 'pro', name: 'Nano Banana Pro', short: 'NB Pro', gpt: false },
  { id: 'nb3', name: 'Nano Banana 3', short: 'NB3', gpt: false },
  { id: 'g25', name: 'GPT Image 2.5', short: 'GPT 2.5', gpt: true },
  { id: 'g26', name: 'GPT Image 2.6', short: 'GPT 2.6', gpt: true },
];
const Mark: React.FC<{ gpt: boolean; size: number }> = ({ gpt, size }) => (gpt ? <OpenAI size={size} /> : <Banana size={size} />);
const Tick: React.FC<{ size: number; color?: string }> = ({ size, color = GREEN }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={color} /><path d="M6.5 12.5l3.6 3.6 7.4-8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross: React.FC<{ size: number; color?: string }> = ({ size, color = K.red }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><circle cx={12} cy={12} r={12} fill={color} /><path d="M7.5 7.5l9 9M16.5 7.5l-9 9" stroke="#fff" strokeWidth={3} strokeLinecap="round" /></svg>
);

/* ── Hook: headline on frame 0 over the launch film, then the five models line up ─────────────────────────── */
export const Hook126Card: React.FC<CardProps<{ best: number; vs: number; nb2: number; pro: number; g25: number; g26: number; same: number }>> = ({ t, k = {} }) => {
  const { best = 2.6, vs = 4.1, nb2 = 5.2, pro = 6.0, g25 = 7.0, g26 = 8.2, same = 9.8 } = k;
  const dim = eOut(ramp(t, vs - 0.2, 0.5));
  const at: Record<string, number> = { nb3: vs, nb2, pro, g25, g26 };
  return (
    <Zone>
      <Abs x={0} y={0}>
        <div style={{ transform: `scale(${1 - 0.04 * dim})`, transformOrigin: '50% 0', opacity: 1 - 0.62 * dim }}>
          <Film t={t} src="gdm_hook.mp4" w={912} h={513} credit="Launch film: Google DeepMind" />
        </div>
      </Abs>
      {best > 0 && t >= best && t < vs ? (
        <Abs x={24} y={24}><In t={t} at={best} y={-14}><Chip bg={K.red} color="#fff" size={30}>"our best image model yet" · Google</Chip></In></Abs>
      ) : null}
      <Abs x={0} y={80} w={912} style={{ display: 'flex', justifyContent: 'space-between' }}>
        {MODELS.map((m) => {
          const a = at[m.id];
          const p = pop(t, a, 0.34);
          if (p <= 0) return <div key={m.id} style={{ width: 170 }} />;
          const hero = m.id === 'nb3';
          return (
            <div key={m.id} style={{ width: 170, height: 300, borderRadius: 22, background: '#fff', color: K.ink, boxShadow: hero ? `0 0 0 6px ${K.red}, ${shadow}` : shadow, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
              opacity: Math.min(1, p * 1.8), transform: `translateY(${(1 - Math.min(1, p)) * 60 + Math.sin(t * 2 + a) * 4}px) scale(${(hero ? 1.06 : 1) * (0.9 + 0.1 * p)})` }}>
              <Mark gpt={m.gpt} size={84} />
              <div style={{ fontWeight: 800, fontSize: 28, lineHeight: 1.1, textAlign: 'center', letterSpacing: '-0.02em' }}>{m.name.replace(/ (\S+)$/, '\n$1').split('\n').map((s, i) => <div key={i} style={{ color: i === 1 && hero ? K.red : K.ink }}>{s}</div>)}</div>
            </div>
          );
        })}
      </Abs>
      <Abs x={0} y={420} w={912} style={{ display: 'flex', justifyContent: 'center' }}>
        <In t={t} at={same} y={20}><Chip size={34}>same prompts · same settings</Chip></In>
      </Abs>
      <Abs x={0} y={612} w={800}>
        <Head size={102}>Nano Banana 3</Head>
        <div style={{ marginTop: 10 }}><Head size={102}>vs <Red>EVERYONE</Red></Head></div>
      </Abs>
    </Zone>
  );
};

/* ── Line 1: four of Google's demos, one per claim ───────────────────────────────────────────────────────── */
const DemoCard: React.FC<{ t: number; title: React.ReactNode; src: string; from?: number; h?: number; chips: [number, React.ReactNode][]; rate?: number }> = ({ t, title, src, from = 0, h = 513, chips, rate }) => (
  <Zone>
    <In t={t} at={0} y={10}><Head size={62}>{title}</Head></In>
    <Abs x={0} y={96}><Film t={t} src={src} w={912} h={h} from={from} rate={rate} /></Abs>
    <Abs x={0} y={96 + h + 70} w={800} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
      {chips.map(([at, c], i) => <In key={i} t={t} at={at} x={-60} y={0}>{c}</In>)}
    </Abs>
  </Zone>
);
export const Soda126Card: React.FC<CardProps<{ can: number; wrap: number }>> = ({ t, k = {} }) => {
  const { can = 1.3, wrap = 3.6 } = k;
  return <DemoCard t={t} title={<>What's <Red>new</Red></>} src="soda.mp4" chips={[[can, <Chip size={34}>Rename text: SOAP → <span style={{ color: K.red }}>SODA</span></Chip>], [wrap, <Chip size={34} bg={K.red} color="#fff">still wraps around the metal</Chip>]]} />;
};
export const Tap126Card: React.FC<CardProps<{ only: number }>> = ({ t, k = {} }) => {
  const { only = 1.0 } = k;
  return <DemoCard t={t} title={<>Tap any <Red>object</Red></>} src="fashion.mp4" h={371} from={1.0} chips={[[0.3, <Chip size={34}>edit one thing in the photo</Chip>], [only, <Chip size={34} bg={K.red} color="#fff">change only that</Chip>]]} />;
};
export const Layers126Card: React.FC<CardProps<{ layers: number }>> = ({ t, k = {} }) => {
  const { layers = 0.95 } = k;
  return <DemoCard t={t} title={<>Split into <Red>layers</Red></>} src="gdm_layers.mp4" from={0.6} chips={[[layers, <Chip size={34}>one flat picture → separate layers</Chip>]]} />;
};
export const HexDemo126Card: React.FC<CardProps<{ hex: number }>> = ({ t, k = {} }) => {
  const { hex = 0.8 } = k;
  return <DemoCard t={t} title={<>Exact <Red>hex</Red> colours & type</>} src="refl.mp4" from={5.6} chips={[[0.2, <Chip size={34}>GAMBIT → <span style={{ color: K.red }}>KNIGHT</span>, live text</Chip>], [hex, <Chip size={34} bg={K.red} color="#fff"><span style={{ width: 30, height: 30, borderRadius: 8, background: '#00A3FF', display: 'inline-block', border: '3px solid #fff' }} />pick by hex code</Chip>]]} />;
};

/* ── Line 2: free in Gemini + Flow, then the API price card ────────────────────────────────────────────── */
export const Price126Card: React.FC<CardProps<{ flow: number; api: number; five: number; half: number }>> = ({ t, k = {} }) => {
  const { flow = 1.7, api = 2.8, half = 5.1 } = k;
  const five = k.five ?? api + 1.1;
  const rows: { at: number; label: React.ReactNode; price: React.ReactNode; hero?: boolean; note?: string }[] = [
    { at: 0.2, label: 'Gemini app', price: <span style={{ color: GREEN }}>FREE</span> },
    { at: flow, label: 'Google Flow', price: <span style={{ color: GREEN }}>LIVE</span> },
    { at: api, label: 'API · Nano Banana 3 (1K)', price: '$0.034', hero: true, note: 'per image' },
    { at: half, label: 'Nano Banana 2 (1K)', price: '$0.067', note: 'reported' },
  ];
  // V2 (CEO fact fix 9 Dec): like-for-like 1K prices; on "half the price" both 1K rows are ringed and tagged.
  const hp = eOut(ramp(t, half, 0.35));
  return (
    <Zone>
      <Abs x={0} y={0}><Film t={t} src="flow.mp4" from={8.0} w={912} h={513} credit="Demo: Google Flow, new Image Editor" /></Abs>
      <Abs x={0} y={598} w={803} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((r, i) => (
          <In key={i} t={t} at={r.at} x={-60} y={0}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62, padding: '0 24px', borderRadius: 16, background: r.hero ? K.red : '#fff', color: r.hero ? '#fff' : K.ink, boxShadow: i >= 2 && hp > 0 ? `inset 0 0 0 ${4 * hp}px ${r.hero ? '#fff' : K.red}, ${shadow}` : shadow }}>
              <div style={{ fontWeight: 700, fontSize: 28 }}>{r.label}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span style={{ fontWeight: 800, fontSize: 40, letterSpacing: '-0.02em' }}>{r.hero && t >= api ? `$${(0.034 * eOut(ramp(t, five - 0.3, 0.6))).toFixed(3)}` : r.price}</span>
                {r.note ? <span style={{ fontWeight: 600, fontSize: 20, opacity: 0.75 }}>{r.note}</span> : null}
              </div>
            </div>
          </In>
        ))}
      </Abs>
      <Abs x={0} y={900}><In t={t} at={half} y={10}><Chip bg={K.red} color="#fff" size={30}>½ the price, both at 1K</Chip></In></Abs>
    </Zone>
  );
};

/* ── Line 3: glossy demo, hard cut to our grey test grid, OUR TEST stamp ──────────────────────────────── */
export const OurTest126Card: React.FC<CardProps<{ found: number }>> = ({ t, k = {} }) => {
  const { found = 1.5 } = k;
  const cut = Math.max(0.6, found - 0.35);
  if (t < cut) {
    return (
      <Zone>
        <In t={t} at={0} y={10}><Head size={62}>Google's demos</Head></In>
        <Abs x={0} y={96}><Film t={t} src="soda.mp4" from={3.0} w={912} h={513} /></Abs>
      </Zone>
    );
  }
  const lt = t - cut;
  return (
    <Zone>
      <Abs x={0} y={0} w={912} h={850} style={{ background: '#8E8E8E', borderRadius: 22, boxShadow: shadow }} />
      <Abs x={36} y={36} w={840} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 268px)', gap: 18 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const p = c01(pop(lt, 0.03 * i, 0.22));
          return <Img key={i} src={A(`grid_${i}.jpg`)} style={{ width: 268, height: 238, objectFit: 'cover', borderRadius: 10, opacity: 0.35 + 0.65 * p, transform: `scale(${0.96 + 0.04 * p + Math.sin(t * 1.3 + i) * 0.006})` }} />;
        })}
      </Abs>
      <Stamp t={t} at={found} x={170} y={300} size={110} rot={-8}>OUR TEST</Stamp>
      <Abs x={36} y={790} w={760}><In t={t} at={found + 0.3} y={10}><div style={{ fontWeight: 700, fontSize: 30, color: K.ink }}>45 jobs · 5 models · NB3 launch day</div></In></Abs>
    </Zone>
  );
};

/* ── Line 4: painted checkerboard comes along onto red (X), NB3's real alpha floats clean (tick) ───────── */
export const Stickers126Card: React.FC<CardProps<{ nb2: number; checker: number; drop: number; squares: number; nb3: number; real: number }>> = ({ t, k = {} }) => {
  const { nb2 = 1.8, checker = 3.9, drop = 5.1, squares = 6.7, nb3 = 8.0, real = 9.4 } = k;
  const phaseB = t >= nb3 - 0.3;
  const dropP = eOut(ramp(t, drop, 0.6));
  const out = eOut(ramp(t, nb3 - 0.3, 0.35));
  const inB = eOut(ramp(t, nb3, 0.6));
  const S = 330;
  const RED = { x: 0, y: 330, w: 912, h: 420 };
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={62}>Transparent <Red>stickers</Red></Head></In>
      <Abs x={RED.x} y={RED.y} w={RED.w} h={RED.h - 152} style={{ background: K.red, borderRadius: '22px 22px 0 0', boxShadow: shadow }} />
      <Abs x={RED.x} y={RED.y + RED.h - 152} w={803} h={152} style={{ background: K.red, borderRadius: '0 0 22px 22px' }} />
      <Abs x={24} y={RED.y + 18}><div style={{ fontWeight: 700, fontSize: 24, color: '#fff', opacity: 0.85 }}>any background</div></Abs>
      {!phaseB || out < 1 ? (
        <>
          {[['nb2', 'Nano Banana 2', 60], ['pro', 'NB Pro', 470]].map(([id, name, x], i) => {
            const p = c01(pop(t, Math.max(0.2, nb2 - 0.4) + i * 0.25, 0.34));
            const y0 = 140, y1 = RED.y + 46;
            const y = y0 + (y1 - y0) * dropP;
            return (
              <Abs key={id as string} x={(x as number) + (i ? 1 : -1) * out * 500} y={y} style={{ opacity: p * (1 - out) }}>
                <div style={{ transform: `rotate(${(i ? 3 : -3) * (1 - dropP) + Math.sin(t * 1.5 + i) * 1.2}deg)` }}>
                  <Img src={A(`sticker_${id}.png`)} style={{ width: S, height: S, display: 'block', boxShadow: dropP < 1 ? '0 20px 40px rgba(0,0,0,0.5)' : 'none' }} />
                </div>
                <div style={{ position: 'absolute', left: 0, top: -44, fontWeight: 800, fontSize: 28, color: '#fff', whiteSpace: 'nowrap', opacity: 1 - dropP }}>{name}</div>
                {t >= squares ? <div style={{ position: 'absolute', left: S - 70, top: -30, transform: `scale(${pop(t, squares + i * 0.15, 0.3)})` }}><Cross size={96} /></div> : null}
              </Abs>
            );
          })}
          <Abs x={0} y={RED.y - 60} w={912} style={{ display: 'flex', justifyContent: 'center' }}>
            <In t={t} at={checker} y={10}><Chip size={30}>a painted checkerboard, no alpha</Chip></In>
          </Abs>
        </>
      ) : null}
      {phaseB ? (
        <>
          <Abs x={RED.x + 250 - 0 * inB} y={RED.y + 30 + (1 - inB) * -260 + Math.sin(t * 2.2) * 10} style={{ opacity: inB }}>
            <Img src={A('sticker_nb3.png')} style={{ width: 360, height: 360, filter: 'drop-shadow(0 22px 22px rgba(0,0,0,0.45))' }} />
          </Abs>
          <Abs x={0} y={RED.y - 60} w={912} style={{ display: 'flex', justifyContent: 'center' }}>
            <In t={t} at={nb3} y={10}><Chip size={30}><Banana size={34} />Nano Banana 3 · 58% transparent pixels</Chip></In>
          </Abs>
          {t >= real ? <Abs x={600} y={RED.y + 40}><div style={{ transform: `scale(${pop(t, real, 0.3)})` }}><Tick size={110} /></div></Abs> : null}
        </>
      ) : null}
    </Zone>
  );
};

/* ── Line 5a: sax → trumpet wipe + % of photo changed ─────────────────────────────────────────────────── */
const BarRow: React.FC<{ t: number; at: number; label: string; v: number; max: number; w: number; fmt: (v: number) => string; hero?: boolean; gpt: boolean; thumb?: string }> = ({ t, at, label, v, max, w, fmt, hero, gpt, thumb }) => {
  const p = eOut(ramp(t, at, 0.6));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: thumb ? 92 : 70, opacity: Math.min(1, ramp(t, at - 0.1, 0.2) * 1.5) }}>
      {thumb ? <Img src={A(thumb)} style={{ width: 92, height: 86, borderRadius: 10, objectFit: 'cover', boxShadow: hero ? `0 0 0 4px ${K.red}` : '0 0 0 2px #333' }} /> : null}
      <div style={{ width: 150, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 24, color: hero ? '#fff' : DIM, whiteSpace: 'nowrap' }}>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: '#fff', display: 'grid', placeItems: 'center' }}><Mark gpt={gpt} size={22} /></div>{label}
      </div>
      <div style={{ flex: 1, position: 'relative', height: 44 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: 44, width: `${(v / max) * 100 * p}%`, minWidth: 6, borderRadius: 10, background: hero ? K.red : '#fff' }} />
        <div style={{ position: 'absolute', left: `calc(${(v / max) * 100 * p}% + 12px)`, top: 2, fontWeight: 800, fontSize: 32, color: hero ? K.red : '#fff', whiteSpace: 'nowrap' }}>{fmt(v * Math.min(1, p * 1.2))}</div>
      </div>
      <div style={{ width: w }} />
    </div>
  );
};
export const Swap126Card: React.FC<CardProps<{ trumpet: number; least: number }>> = ({ t, k = {} }) => {
  const { trumpet = 1.1, least = 3.1 } = k;
  const wipe = eOut(ramp(t, trumpet - 0.2, 0.9));
  const S = 420;
  const rows = [['NB3', 3.4, 'nb3'], ['NB2', 3.9, 'nb2'], ['GPT 2.5', 4.5, 'g25'], ['Pro', 4.8, 'pro'], ['GPT 2.6', 5.2, 'g26']] as const;
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={58}>Swap one object</Head></In>
      <Abs x={0} y={90} w={S} h={S} style={{ borderRadius: 20, overflow: 'hidden', boxShadow: `0 0 0 4px #fff, ${shadow}` }}>
        <Img src={A('swap_base.jpg')} style={{ position: 'absolute', width: S, height: S, transform: `scale(${1.02 + 0.03 * Math.sin(t * 0.8)})` }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: S * wipe, height: S, overflow: 'hidden' }}>
          <Img src={A('swap_nb3.jpg')} style={{ position: 'absolute', width: S, height: S, transform: `scale(${1.02 + 0.03 * Math.sin(t * 0.8)})` }} />
        </div>
        {wipe > 0 && wipe < 1 ? <div style={{ position: 'absolute', left: S * wipe - 3, top: 0, width: 6, height: S, background: '#fff' }} /> : null}
        <div style={{ position: 'absolute', left: 12, bottom: 12, background: wipe > 0.5 ? K.red : '#fff', color: wipe > 0.5 ? '#fff' : K.ink, borderRadius: 10, padding: '4px 12px', fontWeight: 800, fontSize: 22 }}>{wipe > 0.5 ? 'Nano Banana 3: trumpet' : 'base: saxophone'}</div>
      </Abs>
      <Abs x={450} y={90} w={462}>
        <div style={{ fontWeight: 800, fontSize: 28, color: '#fff', marginBottom: 10 }}>% of photo changed</div>
        {rows.map(([l, v, id], i) => (
          <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 66 }}>
            <div style={{ width: 118, fontWeight: 800, fontSize: 24, color: i === 0 ? '#fff' : DIM, whiteSpace: 'nowrap' }}>{l}</div>
            <div style={{ flex: 1, position: 'relative', height: 40 }}>
              {(() => { const p = eOut(ramp(t, 1.4 + i * 0.25, 0.6)); return (<>
                <div style={{ position: 'absolute', left: 0, top: 0, height: 40, width: (v / 5.2) * 230 * p, borderRadius: 9, background: i === 0 ? K.red : '#fff', boxShadow: i === 0 && t >= least ? `0 0 0 ${4 * pop(t, least, 0.3)}px #fff` : 'none' }} />
                <div style={{ position: 'absolute', left: (v / 5.2) * 230 * p + 12, top: 0, fontWeight: 800, fontSize: 30, color: i === 0 ? K.red : '#fff', opacity: p }}>{v.toFixed(1)}%</div>
              </>); })()}
            </div>
          </div>
        ))}
      </Abs>
      <Abs x={0} y={560} w={800} style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
        <In t={t} at={least} x={-60} y={0}><Chip bg={K.red} color="#fff" size={34}>NB3 touched the least</Chip></In>
        <In t={t} at={least + 0.4} x={-60} y={0}><Chip size={26}>lower = the rest of the photo left alone</Chip></In>
      </Abs>
    </Zone>
  );
};

/* ── Line 5b: one exact blue, #00A3FF, NB3 furthest ────────────────────────────────────────────────────── */
export const Hex126Card: React.FC<CardProps<{ blue: number; far: number }>> = ({ t, k = {} }) => {
  const { blue = 0.95, far = 2.6 } = k;
  const rows = [['NB3', 51.4, 'nb3', false], ['NB2', 22.9, 'nb2', false], ['Pro', 12.2, 'pro', false], ['GPT 2.6', 8.6, 'g26', true], ['GPT 2.5', 7.3, 'g25', true]] as const;
  return (
    <Zone>
      <Abs x={0} y={0} w={803} style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <In t={t} at={0} y={10}><div style={{ width: 112, height: 112, borderRadius: 22, background: '#00A3FF', border: '5px solid #fff', boxShadow: shadow }} /></In>
        <div>
          <In t={t} at={0} y={10}><Head size={52}>Asked for <span style={{ color: '#00A3FF' }}>#00A3FF</span></Head></In>
          <In t={t} at={blue} y={10}><div style={{ fontWeight: 700, fontSize: 26, color: DIM, marginTop: 6 }}>distance from the target colour · lower is better</div></In>
        </div>
      </Abs>
      <Abs x={0} y={150} w={803}>
        {rows.map(([l, v, id, gpt], i) => (
          <div key={id} style={{ marginBottom: 8, borderRadius: 14, boxShadow: i === 0 && t >= far ? `0 0 0 ${4 * c01(pop(t, far, 0.3))}px ${K.red}` : 'none' }}>
            <BarRow t={t} at={0.3 + i * 0.22} label={l} v={v} max={51.4} w={0} fmt={(x) => x.toFixed(1)} hero={i === 0} gpt={gpt} thumb={`cube_${id}.jpg`} />
          </div>
        ))}
      </Abs>
      <Stamp t={t} at={far} x={470} y={136} size={56} rot={-5}>FURTHEST</Stamp>
      <Abs x={0} y={680} w={800}><In t={t} at={far + 0.3} y={10}><div style={{ fontWeight: 600, fontSize: 22, color: DIM }}>Through the API. Google's app has its own Select tool.</div></In></Abs>
    </Zone>
  );
};

/* ── Line 6a: Higgsfield price board + timer ──────────────────────────────────────────────────────────── */
export const Higgs126Card: React.FC<CardProps<{ cheap: number; fast: number }>> = ({ t, k = {} }) => {
  const { cheap = 1.0, fast = 1.4 } = k;
  const rows = [
    ['Nano Banana 3', '1.75', '$0.086', '$0.050 (2K)', false],
    ['Nano Banana 2', '2', '$0.098', '$0.067 (1K)*', false],
    ['Nano Banana Pro', '2', '$0.098', '$0.134 (1K)*', false],
    ['GPT Image 2.5', '2.25', '$0.111', 'tokens', true],
    ['GPT Image 2.6', '2', '$0.098', 'tokens', true],
  ] as const;
  const cols = [300, 170, 170, 272];
  const sec = Math.min(30, Math.floor(30 * eOut(ramp(t, fast, 0.9))));
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={56}>On <Red>Higgsfield</Red> (2K)</Head></In>
      <Abs x={0} y={86} w={912}>
        <div style={{ background: '#fff', borderRadius: 22, overflow: 'hidden', boxShadow: shadow, color: K.ink }}>
          <div style={{ display: 'flex', height: 54, alignItems: 'center', background: '#EFEDE9', fontWeight: 800, fontSize: 21, color: K.mid }}>
            {['Model', 'Credits', '≈ $ on Plus', 'Direct from maker'].map((h, i) => <div key={h} style={{ width: cols[i], paddingLeft: 20 }}>{h}</div>)}
          </div>
          {rows.map((r, i) => {
            const p = c01(pop(t, 0.1 + i * 0.1, 0.3));
            const hero = i === 0;
            return (
              <div key={i} style={{ display: 'flex', height: 70, alignItems: 'center', borderTop: `1.5px solid ${K.line}`, opacity: p, background: hero && t >= cheap ? 'rgba(207,32,41,0.10)' : 'transparent' }}>
                <div style={{ width: cols[0], paddingLeft: 20, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', gap: 10 }}><Mark gpt={r[4]} size={28} />{r[0]}</div>
                <div style={{ width: cols[1], paddingLeft: 20, fontWeight: 800, fontSize: 34, color: hero ? K.red : K.ink }}>{r[1]}</div>
                <div style={{ width: cols[2], paddingLeft: 20, fontWeight: 800, fontSize: 30, color: hero ? K.red : K.ink }}>{r[2]}</div>
                <div style={{ width: cols[3], paddingLeft: 20, fontWeight: 700, fontSize: 22, color: K.mid }}>{r[3]}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 10, fontSize: 20, fontWeight: 600, color: DIM }}>Plus plan: $59 / 1,200 credits. * reported, not on Google's page. GPT: token priced.</div>
      </Abs>
      {t >= cheap ? <Stamp t={t} at={cheap} x={500} y={640} size={48} rot={-6}>CHEAPEST</Stamp> : null}
      <Abs x={0} y={612} w={800}>
        <In t={t} at={fast} x={-60} y={0}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 20, background: '#fff', color: K.ink, borderRadius: 22, padding: '16px 26px', boxShadow: shadow }}>
            <svg width={70} height={70} viewBox="0 0 40 40"><circle cx={20} cy={22} r={16} fill="none" stroke={K.ink} strokeWidth={3.5} /><rect x={17} y={1} width={6} height={4} rx={1} fill={K.ink} />
              <path d={`M20 22 L${20 + 12 * Math.sin((sec / 60) * 2 * Math.PI)} ${22 - 12 * Math.cos((sec / 60) * 2 * Math.PI)}`} stroke={K.red} strokeWidth={3.5} strokeLinecap="round" /></svg>
            <div>
              <div style={{ fontWeight: 800, fontSize: 40 }}>NB3 ~{sec} s</div>
              <div style={{ fontWeight: 600, fontSize: 22, color: K.mid }}>median per image · fastest</div>
            </div>
          </div>
        </In>
      </Abs>
    </Zone>
  );
};

/* ── Line 6b: fail counter ─────────────────────────────────────────────────────────────────────────────── */
export const Fails126Card: React.FC<CardProps<{ twelve: number; launch: number }>> = ({ t, k = {} }) => {
  const { launch = 1.6 } = k;
  const twelve = k.twelve ?? 0.5;
  const fails = [3, 7, 10];
  const others = [['Nano Banana 2', '0/8', false], ['Nano Banana Pro', '0/8', false], ['GPT Image 2.5', '0/8', true], ['GPT Image 2.6', '0/9', true]] as const;
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={58}>Failed jobs</Head></In>
      <Abs x={0} y={92} w={912}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
          <Banana size={52} /><div style={{ fontWeight: 800, fontSize: 36 }}>Nano Banana 3</div>
          <div style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 64, color: K.red }}>{t >= twelve + 0.5 ? '3' : Math.min(3, Math.floor(ramp(t, twelve - 0.2, 0.7) * 4))}<span style={{ color: '#fff', fontSize: 44 }}> / 12</span></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 138px)', gap: 12 }}>
          {Array.from({ length: 12 }).map((_, i) => {
            const p = c01(pop(t, 0.05 + i * 0.04, 0.25));
            const fi = fails.indexOf(i);
            const bad = fi >= 0 && t >= twelve - 0.2 + fi * 0.22;
            return (
              <div key={i} style={{ height: 92, borderRadius: 14, background: bad ? K.red : '#fff', opacity: p, display: 'grid', placeItems: 'center', transform: `scale(${bad ? 1 + 0.08 * Math.exp(-(t - twelve - fi * 0.22) * 6) : 1})` }}>
                {bad ? <Cross size={48} color="#8E1218" /> : <Tick size={44} />}
              </div>
            );
          })}
        </div>
      </Abs>
      <Abs x={0} y={420} w={803} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {others.map(([n, v, g], i) => (
          <In key={n} t={t} at={0.5 + i * 0.12} x={-40} y={0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 52, padding: '0 20px', borderRadius: 14, background: '#1A1A1A', boxShadow: '0 0 0 1.5px #333' }}>
              <Mark gpt={g} size={28} /><span style={{ color: g ? '#fff' : '#fff', fontWeight: 700, fontSize: 26 }}>{n}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 28, color: GREEN }}>{v} failed</span>
            </div>
          </In>
        ))}
      </Abs>
      <Abs x={0} y={690} w={800}><In t={t} at={launch} x={-60} y={0}><Chip bg={K.red} color="#fff" size={30}>Higgsfield API, launch day · 1 image + both SVG tries</Chip></In></Abs>
    </Zone>
  );
};

/* ── Line 7: two quote cards (not screenshots) ─────────────────────────────────────────────────────────── */
const Quote: React.FC<{ who: React.ReactNode; letter: string; text: React.ReactNode; label: string; accent?: string }> = ({ who, letter, text, label, accent = K.ink }) => (
  <div style={{ background: '#fff', color: K.ink, borderRadius: 24, padding: '24px 28px', boxShadow: shadow }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: accent, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26 }}>{letter}</div>
      <div style={{ fontWeight: 800, fontSize: 28 }}>{who}</div>
    </div>
    <div style={{ marginTop: 14, fontWeight: 800, fontSize: 40, lineHeight: 1.14, letterSpacing: '-0.02em' }}>{text}</div>
    <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1.5px solid ${K.line}`, fontSize: 21, fontWeight: 600, color: K.mid }}>{label}</div>
  </div>
);
export const People126Card: React.FC<CardProps<{ juicy: number; real: number; more: number }>> = ({ t, k = {} }) => {
  const { juicy = 1.8, real = 4.0, more = 5.2 } = k;
  const hl = (at: number) => ({ background: `linear-gradient(transparent 58%, rgba(255,213,74,${0.85 * eOut(ramp(t, at, 0.4))}) 58%)` });
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={60}>Early users are <Red>split</Red></Head></In>
      <Abs x={0} y={100} w={900}>
        <In t={t} at={Math.max(0.3, juicy - 0.5)} x={-80} y={0}>
          <div style={{ transform: `rotate(${-1.2 + Math.sin(t * 1.1) * 0.4}deg)` }}>
            <Quote who="@TimJayas" letter="T" accent="#1D1D1D" label="Quote card · post on X, pre-release Arena test"
              text={<>"nano banana looks so much <span style={hl(juicy)}>juicier and tastier</span> while gpt still struggles with noise"</>} />
          </div>
        </In>
      </Abs>
      <Abs x={40} y={470} w={760}>
        <In t={t} at={real} x={80} y={0}>
          <div style={{ transform: `rotate(${1.2 + Math.sin(t * 1.3) * 0.4}deg)` }}>
            <Quote who="A reply" letter="↳" accent={K.red} label="Quote card · reply on X"
              text={<>"the GPT image looks <span style={hl(more)}>more realistic</span>"</>} />
          </div>
        </In>
      </Abs>
    </Zone>
  );
};

/* ── Turn: the scoreboard builds row by row ───────────────────────────────────────────────────────────── */
type Cell = string; // 'y' tick, 'n' cross, 'w' winner, 'warn', or text; suffix '!' = winner number, '?' = worst
const SCORE: [string, Cell[]][] = [
  ['Text', ['y', 'y', 'y', 'y', 'y']],
  ['Photorealism', ['y', 'y', 'y', 'y', 'w']],
  ['Infographic', ['y', 'y', 'y', 'y', 'w']],
  ['Real transparency', ['n', 'n', 'y', 'y', 'y']],
  ['UI screenshot', ['y', 'warn', 'w', 'w', 'y']],
  ['Swap (% changed)', ['3.9%', '4.8%', '3.4%!', '4.5%', '5.2%']],
  ['Exact hex (dist.)', ['22.9', '12.2', '51.4?', '7.3!', '8.6']],
  ['Editable SVG', ['n/a', 'n/a', 'n', 'n/a', 'w']],
  ['Median time', ['39 s', '36 s', '30 s!', '35 s', '54 s']],
  ['Credits / 2K', ['2', '2', '1.75!', '2.25', '2']],
  ['Failed jobs', ['0/8', '0/8', '3/12?', '0/8', '0/9']],
];
const Trophy: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ background: K.red, color: '#fff', borderRadius: 8, padding: '2px 8px', fontWeight: 800, fontSize: size * 0.55, letterSpacing: '0.04em' }}>BEST</div>
);
const CellView: React.FC<{ c: Cell }> = ({ c }) => {
  if (c === 'y') return <Tick size={30} />;
  if (c === 'n') return <Cross size={30} />;
  if (c === 'w') return <Trophy size={40} />;
  if (c === 'warn') return <div style={{ width: 30, height: 30, borderRadius: 15, background: '#E8A317', color: '#fff', fontWeight: 800, fontSize: 22, display: 'grid', placeItems: 'center' }}>!</div>;
  const win = c.endsWith('!'), worst = c.endsWith('?');
  const s = c.replace(/[!?]$/, '');
  return <div style={{ fontWeight: 800, fontSize: 23, color: win ? '#fff' : worst ? K.red : K.ink, background: win ? K.red : 'transparent', borderRadius: 8, padding: win ? '2px 7px' : 0, whiteSpace: 'nowrap' }}>{s}</div>;
};
export const Score126Card: React.FC<CardProps<{ best: number; but: number; g26: number }>> = ({ t, k = {} }) => {
  const { best = 0.7, but = 2.8 } = k;
  const COLW = 113, LABW = 803 - COLW * 5, RH = 56;
  const colHi = (ci: number) => (ci === 2 ? eOut(ramp(t, best, 0.4)) * (1 - eOut(ramp(t, but, 0.4))) : ci === 4 ? eOut(ramp(t, but, 0.4)) : 0);
  return (
    <Zone>
      <Abs x={0} y={0} w={803}>
        <div style={{ background: '#fff', color: K.ink, borderRadius: 22, overflow: 'hidden', boxShadow: shadow, position: 'relative' }}>
          {[2, 4].map((ci) => <div key={ci} style={{ position: 'absolute', left: LABW + ci * COLW, top: 0, width: COLW, bottom: 0, background: `rgba(207,32,41,${0.14 * colHi(ci)})`, boxShadow: colHi(ci) > 0.05 ? `inset 0 0 0 ${3 * colHi(ci)}px ${K.red}` : 'none' }} />)}
          <div style={{ display: 'flex', height: 86, alignItems: 'center', background: '#EFEDE9', position: 'relative' }}>
            <div style={{ width: LABW, paddingLeft: 18, fontWeight: 800, fontSize: 24, color: K.mid }}>Our test</div>
            {MODELS.map((m) => (
              <div key={m.id} style={{ width: COLW, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <Mark gpt={m.gpt} size={30} /><div style={{ fontWeight: 800, fontSize: 19, color: m.id === 'nb3' ? K.red : K.ink, whiteSpace: 'nowrap' }}>{m.short}</div>
              </div>
            ))}
          </div>
          {SCORE.map(([label, cells], i) => {
            const p = c01(pop(t, 0.25 + i * 0.36, 0.28));
            return (
              <div key={label} style={{ display: 'flex', height: RH, alignItems: 'center', borderTop: `1.5px solid ${K.line}`, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, position: 'relative' }}>
                <div style={{ width: LABW, paddingLeft: 18, fontWeight: 700, fontSize: 22, whiteSpace: 'nowrap' }}>{label}</div>
                {cells.map((c, ci) => <div key={ci} style={{ width: COLW, display: 'grid', placeItems: 'center' }}><CellView c={c} /></div>)}
              </div>
            );
          })}
        </div>
      </Abs>
      <Abs x={0} y={86 + RH * 11 + 20} w={803} style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
        <In t={t} at={best} x={-40} y={0}><Chip bg={K.red} color="#fff" size={26}><Banana size={30} />Google's best yet</Chip></In>
        <In t={t} at={but} x={-40} y={0}><Chip size={26}><OpenAI size={26} />GPT 2.6: photos + colour</Chip></In>
      </Abs>
    </Zone>
  );
};

/* ── CTA: COMMENT BANANA, held into the RR end screen ─────────────────────────────────────────────────── */
export const Comment126Card: React.FC<CardProps<{ share: number; prompt: number; report: number }>> = ({ t, k = {} }) => {
  const { prompt = 1.9, report = 2.9 } = k;
  const typed = 'BANANA'.slice(0, Math.max(0, Math.floor((t - 0.35) / 0.08)));
  const blink = Math.floor(t * 2.4) % 2 === 0;
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head size={120} center>COMMENT</Head></In>
      <Abs x={56} y={170} w={800}>
        <In t={t} at={0.15} y={30}>
          <div style={{ background: K.red, borderRadius: 30, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 0 0 6px #fff, 0 30px 60px rgba(207,32,41,0.4)', transform: `rotate(${-2 + Math.sin(t * 2) * 0.8}deg)` }}>
            <Banana size={130} />
            <div style={{ fontWeight: 800, fontSize: 150, letterSpacing: '0.02em', color: '#fff' }}>{typed}<span style={{ opacity: typed.length < 6 && blink ? 1 : 0 }}>|</span></div>
          </div>
        </In>
      </Abs>
      <Abs x={0} y={470} w={800} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        <In t={t} at={prompt} x={-60} y={0}><Chip size={36}>every prompt</Chip></In>
        <In t={t} at={report} x={-60} y={0}><Chip size={36} bg={K.red} color="#fff">+ the full test report</Chip></In>
      </Abs>
    </Zone>
  );
};

export const CARDS_126: Record<string, React.FC<{ t: number; k?: Record<string, number> }>> = {
  Hook126: Hook126Card, Soda126: Soda126Card, Tap126: Tap126Card, Layers126: Layers126Card, HexDemo126: HexDemo126Card,
  Price126: Price126Card, OurTest126: OurTest126Card, Stickers126: Stickers126Card, Swap126: Swap126Card, Hex126: Hex126Card,
  Higgs126: Higgs126Card, Fails126: Fails126Card, People126: People126Card, Score126: Score126Card, Comment126: Comment126Card,
};
