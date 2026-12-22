// 123 Juice-1 V1: the 121 house edit in DARK mode (render with --props='{"dark":true}'): black canvas, faint white grid,
// white cards keyed to his words (words.ts: script text on whisper times), his whole 16:9 take as a band (bottom y 1635,
// never cropped), word captions centred on the seam. Footage: MagicPath's own launch film (x.com/skirano, 4 Dec 2026)
// and 2 s of OpenAI's Builders Unscripted Ep 4 (credited on screen). Audio is muxed by ffmpeg afterwards.
import React, { useMemo } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { BAND, Bar, FONT, In, K, Mark, RAIL, ZONE, Zone, eOut, pop, ramp, shadow } from '../Harness082/cards';
import { CUT_S, PARTS, WORDS } from './words';

const FPS = 30;
export const JUICE123_FRAMES = Math.round(CUT_S * FPS) + END_FRAMES;
const A = (p: string) => staticFile(`juice123/${p}`);
const DIM = '#A3A3A3';
const PURPLE = 'linear-gradient(135deg, #6D28D9 0%, #A21CAF 55%, #DB2777 100%)';

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ph = (phrase: string, after = 0): number => {
  const p = phrase.split(' ').map(norm);
  for (let i = 0; i + p.length <= WORDS.length; i++) {
    if (WORDS[i][1] < after) continue;
    if (p.every((x, j) => norm(WORDS[i + j][0]) === x)) return WORDS[i][1];
  }
  throw new Error(`123: phrase not in transcript: "${phrase}"`);
};

/* ── shared pieces ─────────────────────────────────────────────────────────────────────────────────────────── */
const CLIP_FRAMES: Record<string, number> = { 'launch.mp4': 1182, 'sing.mp4': 78 };
const Clip: React.FC<{ src: string; t: number; w: number; h: number; from?: number }> = ({ src, t, w, h, from = 0 }) => {
  const now = useCurrentFrame();
  const fr = Math.max(0, Math.min(CLIP_FRAMES[src] - 2, Math.round(from * FPS + Math.max(0, t) * FPS)));
  return (
    <div style={{ width: w, height: h, overflow: 'hidden', background: '#F7F1EA', position: 'relative' }}>
      <Sequence from={now - fr} layout="none"><OffthreadVideo src={A(src)} muted style={{ width: w, height: h, objectFit: 'cover' }} /></Sequence>
    </div>
  );
};
const Win: React.FC<{ w: number; label: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ w, label, style, children }) => (
  <div style={{ width: w, borderRadius: 18, overflow: 'hidden', boxShadow: '0 0 0 1.5px #2A2A2A, 0 24px 60px rgba(0,0,0,0.45)', background: '#fff', ...style }}>
    <Bar label={label} />
    {children}
  </div>
);
const Pill: React.FC<{ t: number; at: number; red?: boolean; size?: number; children: React.ReactNode }> = ({ t, at, red, size = 30, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, maxWidth: RAIL.x, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontWeight: 700, fontSize: size, padding: '14px 24px', borderRadius: 16, boxShadow: red ? '0 12px 26px rgba(207,32,41,0.28)' : shadow, whiteSpace: 'nowrap' }}>{children}</div>
  </In>
);
const Lower: React.FC<{ top?: number; children: React.ReactNode }> = ({ top = RAIL.y + 26, children }) => (
  <div style={{ position: 'absolute', left: 0, top, width: RAIL.x, display: 'flex', gap: 14, alignItems: 'center' }}>{children}</div>
);
const Head: React.FC<{ t: number; at?: number; size?: number; center?: boolean; children: React.ReactNode }> = ({ t, at = 0, size = 54, center, children }) => (
  <In t={t} at={at} y={14}>
    <div style={{ fontWeight: 800, fontSize: size, letterSpacing: '-0.03em', lineHeight: 1.08, textAlign: center ? 'center' : 'left' }}>{children}</div>
  </In>
);
const Stamp: React.FC<{ t: number; at: number; size?: number; children: React.ReactNode }> = ({ t, at, size = 40, children }) => {
  const p = pop(t, at, 0.3);
  if (p <= 0) return null;
  return (
    <div style={{ display: 'inline-block', transform: `rotate(-8deg) scale(${2 - p})`, opacity: Math.min(1, p * 2), border: `5px solid ${K.red}`, color: K.red, background: 'rgba(0,0,0,0.82)', borderRadius: 14, padding: '8px 20px', fontWeight: 800, fontSize: size, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/* ── 0 · Hook: headline, the launch film's Juice logo reveal, the launch post's reach. Frame 0 drawn. ─────────── */
const HookCard: React.FC<{ t: number; k: { juice: number; stat: number } }> = ({ t, k }) => {
  const W = 760, H = 428;
  return (
    <Zone>
      <div style={{ fontWeight: 800, fontSize: 60, lineHeight: 1.08, letterSpacing: '-0.03em', textAlign: 'center' }}>
        Ex-Anthropic designer<br />just dropped <Mark t={t} at={k.juice}>Juice-1</Mark>
      </div>
      <div style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 160 }}>
        <Win w={W} label="x.com/skirano · launch film, 4 Dec">
          <Clip src="launch.mp4" t={t} w={W} h={H} from={2.4} />
        </Win>
      </div>
      <Lower top={RAIL.y + 50}>
        <Pill t={t} at={k.stat} red size={32}>▶ 4.6M views</Pill>
        <Pill t={t} at={k.stat + 0.25} size={32}>40K likes</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 1 · AI slop: three near-identical purple-gradient landing pages, then the stamp. ─────────────────────── */
const SlopPage: React.FC<{ t: number; at: number; grad: number; cards: number; i: number }> = ({ t, at, grad, cards, i }) => {
  const g = eOut(ramp(t, grad, 0.3)), c = eOut(ramp(t, cards, 0.3));
  const names = ['Nexora', 'Flowly', 'Synthia'];
  return (
    <In t={t} at={at}>
      <div style={{ width: 280, borderRadius: 16, overflow: 'hidden', background: '#fff', boxShadow: '0 0 0 1.5px #2A2A2A, 0 20px 40px rgba(0,0,0,0.5)' }}>
        <div style={{ height: 22, background: '#F1F0EC', display: 'flex', gap: 5, alignItems: 'center', padding: '0 10px' }}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((x) => <div key={x} style={{ width: 8, height: 8, borderRadius: 4, background: x }} />)}
        </div>
        <div style={{ position: 'relative', height: 190, background: PURPLE, padding: '18px 18px', color: '#fff', outline: g > 0 ? `${5 * g}px solid ${K.red}` : 'none', outlineOffset: -5 }}>
          <div style={{ fontWeight: 800, fontSize: 15, opacity: 0.9 }}>✦ {names[i]}</div>
          <div style={{ fontWeight: 800, fontSize: 25, lineHeight: 1.1, marginTop: 18 }}>Supercharge your workflow with AI</div>
          <div style={{ marginTop: 14, display: 'inline-block', background: '#fff', color: '#6D28D9', fontWeight: 800, fontSize: 13, padding: '7px 14px', borderRadius: 20 }}>Get started →</div>
        </div>
        <div style={{ display: 'flex', gap: 8, padding: 12, background: '#FAF7FF', borderRadius: 8, outline: c > 0 ? `${5 * c}px solid ${K.red}` : 'none', outlineOffset: -5 }}>
          {[0, 1, 2].map((n) => (
            <div key={n} style={{ flex: 1, height: 92, borderRadius: 10, background: '#fff', boxShadow: '0 0 0 1px #E9E1F7', padding: 8 }}>
              <div style={{ width: 22, height: 22, borderRadius: 7, background: PURPLE }} />
              <div style={{ height: 7, borderRadius: 4, background: '#DDD3EE', marginTop: 10 }} />
              <div style={{ height: 7, width: '70%', borderRadius: 4, background: '#EAE3F5', marginTop: 6 }} />
            </div>
          ))}
        </div>
      </div>
    </In>
  );
};
const SlopCard: React.FC<{ t: number; k: { same: number; grad: number; cards: number; slop: number } }> = ({ t, k }) => (
  <Zone>
    <Head t={t} at={0.05}>Every AI site <span style={{ color: DIM }}>looks</span> the <Mark t={t} at={k.same}>same</Mark></Head>
    <div style={{ position: 'absolute', top: 120, left: 0, width: ZONE.w, display: 'flex', justifyContent: 'space-between' }}>
      {[0, 1, 2].map((i) => <SlopPage key={i} t={t} at={0.15 + i * 0.18} grad={k.grad} cards={k.cards} i={i} />)}
    </div>
    <Lower top={RAIL.y + 20}>
      <Pill t={t} at={k.grad} size={28}>Purple gradient</Pill>
      <Pill t={t} at={k.cards} size={28}>3 cards</Pill>
    </Lower>
    <div style={{ position: 'absolute', left: 230, top: 250 }}><Stamp t={t} at={k.slop} size={84}>AI SLOP</Stamp></div>
  </Zone>
);

/* ── 2 · Who he is: photo, then the ladder Facebook → Brex → Anthropic → MagicPath, each on its word. ────────── */
const RUNGS: [string, string][] = [['Facebook', 'Product designer'], ['Brex', 'Design lead'], ['Anthropic', 'Designer'], ['MagicPath', 'Co-founder, CEO']];
const Rung: React.FC<{ t: number; at: number; i: number; small?: boolean }> = ({ t, at, i, small }) => {
  const last = i === RUNGS.length - 1;
  return (
    <In t={t} at={at} y={18}>
      <div style={{ width: small ? 'auto' : 205, padding: small ? '8px 16px' : '16px 18px', borderRadius: 16, background: last ? K.red : '#fff', color: last ? '#fff' : K.ink, boxShadow: last ? '0 14px 30px rgba(207,32,41,0.35)' : shadow }}>
        <div style={{ fontWeight: 800, fontSize: small ? 24 : 33, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{RUNGS[i][0]}</div>
        {small ? null : <div style={{ fontWeight: 600, fontSize: 19, marginTop: 4, color: last ? '#FFE3E4' : K.mid, whiteSpace: 'nowrap' }}>{RUNGS[i][1]}</div>}
      </div>
    </In>
  );
};
const LadderCard: React.FC<{ t: number; k: { rungs: number[] } }> = ({ t, k }) => (
  <Zone>
    <In t={t} at={0} y={14}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <Img src={A('pietro.jpg')} style={{ width: 140, height: 140, borderRadius: 70, objectFit: 'cover', boxShadow: '0 0 0 4px #fff' }} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 56, letterSpacing: '-0.03em' }}>Pietro Schirano</div>
          <div style={{ fontWeight: 600, fontSize: 28, color: DIM, marginTop: 4 }}>@skirano · designer</div>
        </div>
      </div>
    </In>
    {RUNGS.map((_, i) => {
      const x = i * 235, y = 470 - i * 82;
      return (
        <React.Fragment key={i}>
          {i > 0 ? (
            <svg style={{ position: 'absolute', left: x - 34, top: y + 18, opacity: eOut(ramp(t, k.rungs[i] - 0.05, 0.2)) }} width={34} height={40} viewBox="0 0 34 40">
              <path d="M3 34 L26 8 M14 7 H27 V20" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : null}
          <div style={{ position: 'absolute', left: x, top: y }}><Rung t={t} at={k.rungs[i]} i={i} /></div>
        </React.Fragment>
      );
    })}
  </Zone>
);

/* ── 3 · The fun beat: 2 s of him singing the "Tokens" theme on OpenAI's Builders Unscripted, credited. ────── */
const SingCard: React.FC<{ t: number; k: { trained: number } }> = ({ t, k }) => {
  const W = 840, H = 472;
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {RUNGS.map((_, i) => (
          <React.Fragment key={i}>
            {i ? <div style={{ color: DIM, fontWeight: 800, fontSize: 26 }}>→</div> : null}
            <Rung t={t} at={0} i={i} small />
          </React.Fragment>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 0, top: 76 }}>
        <Win w={W} label="youtube.com · OpenAI · Builders Unscripted, Ep 4">
          <div style={{ position: 'relative' }}>
            <Clip src="sing.mp4" t={t} w={W} h={H} />
            <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center' }}>
              <In t={t} at={0.15} y={10}>
                <div style={{ background: 'rgba(0,0,0,0.78)', color: '#fff', fontWeight: 800, fontSize: 34, padding: '10px 22px', borderRadius: 14 }}>♪ “Tokens… oh, I need more” ♪</div>
              </In>
            </div>
          </div>
        </Win>
      </div>
      <Lower top={RAIL.y + 26}>
        <Pill t={t} at={k.trained} size={26}>Video: OpenAI, Builders Unscripted</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 4 · 27B: tiny, counts up on the number, a laptop on "runs on your laptop". ──────────────────────────── */
const Laptop: React.FC = () => (
  <svg width={250} height={170} viewBox="0 0 250 170">
    <rect x={30} y={8} width={190} height={124} rx={12} fill="#141414" stroke="#fff" strokeWidth={5} />
    <rect x={46} y={24} width={158} height={92} rx={4} fill={K.red} />
    <text x={125} y={80} textAnchor="middle" fill="#fff" fontFamily={FONT} fontWeight={800} fontSize={30}>Juice-1</text>
    <path d="M8 142 H242 L230 160 H20 Z" fill="#fff" />
  </svg>
);
const BigCard: React.FC<{ t: number; k: { num: number; params: number; laptop: number } }> = ({ t, k }) => {
  const n = Math.round(27 * eOut(ramp(t, k.num, 0.55)));
  return (
    <Zone>
      <Head t={t} at={0.05}>It’s <span style={{ color: K.red }}>tiny</span>.</Head>
      <div style={{ position: 'absolute', left: 0, top: 110 }}>
        <In t={t} at={k.num} y={30}>
          <div style={{ fontWeight: 800, fontSize: 300, letterSpacing: '-0.06em', lineHeight: 1 }}>{n}B</div>
        </In>
        <In t={t} at={k.params} y={14}>
          <div style={{ fontWeight: 700, fontSize: 44, color: DIM, marginTop: 6 }}>parameters</div>
        </In>
      </div>
      <div style={{ position: 'absolute', left: 600, top: 160 }}>
        <In t={t} at={k.laptop} y={24}><Laptop /></In>
      </div>
      <Lower top={RAIL.y + 26}>
        <Pill t={t} at={k.laptop + 0.15} red>Runs on your laptop</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 5 · Beats Opus and Gemini, on his own test: the launch post's app image, the claim as chips. ───────────── */
const BeatsCard: React.FC<{ t: number; k: { own: number; beats: number } }> = ({ t, k }) => {
  const W = ZONE.w;
  return (
    <Zone>
      <In t={t} at={0.05}>
        <Win w={W} label="tryjuice.ai · research preview (launch post, 4 Dec)">
          <Img src={A('launch-post.jpg')} style={{ width: W, height: W * 1350 / 2400, display: 'block' }} />
        </Win>
      </In>
      <Lower top={RAIL.y + 26}>
        <Pill t={t} at={k.own} size={28}>On his own test</Pill>
        <Pill t={t} at={k.beats} red size={28}>Beats Opus · Gemini</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 6 · 92 vs 67, then the stamp: his own benchmark, a claim not a verdict. ──────────────────────────────── */
const Bars: React.FC<{ t: number; at: number; v: number; label: string; red?: boolean; y: number }> = ({ t, at, v, label, red, y }) => {
  const p = eOut(ramp(t, at, 0.7));
  if (t < at - 0.2) return null;
  const MAX = 640;
  return (
    <div style={{ position: 'absolute', left: 0, top: y, opacity: eOut(ramp(t, at - 0.2, 0.2)) }}>
      <div style={{ fontWeight: 700, fontSize: 32, color: red ? '#fff' : DIM, marginBottom: 12 }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <div style={{ width: MAX, height: 76, borderRadius: 14, background: '#1A1A1A', boxShadow: '0 0 0 1.5px #2A2A2A', overflow: 'hidden' }}>
          <div style={{ width: (MAX * v * p) / 100, height: '100%', background: red ? K.red : '#fff', borderRadius: 14 }} />
        </div>
        <div style={{ fontWeight: 800, fontSize: 84, letterSpacing: '-0.04em', color: red ? '#fff' : '#D6D6D6' }}>{Math.round(v * p)}%</div>
      </div>
    </div>
  );
};
const BarsCard: React.FC<{ t: number; k: { a: number; b: number; stamp: number; claim: number } }> = ({ t, k }) => (
  <Zone>
    <Head t={t} at={0.05} size={50}>Pages that came out <span style={{ color: K.red }}>slop-free</span></Head>
    <Bars t={t} at={k.a} v={92} label="Juice-1" red y={110} />
    <Bars t={t} at={k.b} v={67} label="Next best" y={290} />
    <div style={{ position: 'absolute', left: 140, top: 500 }}><Stamp t={t} at={k.stamp} size={42}>HIS OWN BENCHMARK</Stamp></div>
    <Lower top={RAIL.y + 40}>
      <Pill t={t} at={k.claim} size={28}>“Slop Off” · a claim, not a verdict</Pill>
    </Lower>
  </Zone>
);

/* ── 7 · Plugs into Claude Code: the launch film's prompt UI, the plugin chip. ─────────────────────────────── */
const PlugCard: React.FC<{ t: number; k: { plug: number; cc: number } }> = ({ t, k }) => {
  const W = ZONE.w, H = Math.round(W * 9 / 16);
  return (
    <Zone>
      <In t={t} at={0.05}>
        <Win w={W} label="tryjuice.ai">
          <Clip src="launch.mp4" t={t} w={W} h={H} from={12.2} />
        </Win>
      </In>
      <Lower top={RAIL.y + 26}>
        <Pill t={t} at={k.plug} size={30}>Plugin</Pill>
        <div style={{ color: DIM, fontWeight: 800, fontSize: 34, opacity: ramp(t, k.cc - 0.1, 0.2) }}>→</div>
        <Pill t={t} at={k.cc} red size={30}>Claude Code</Pill>
      </Lower>
    </Zone>
  );
};

/* ── 8 · The question, over the launch film's mascots. ─────────────────────────────────────────────────────── */
const AskCard: React.FC<{ t: number }> = ({ t }) => {
  const W = 760, H = 428;
  return (
    <Zone>
      <Head t={t} at={0.05} size={58} center>Would you let an AI<br />pick your <span style={{ color: K.red }}>fonts</span>?</Head>
      <div style={{ position: 'absolute', left: (ZONE.w - W) / 2, top: 170 }}>
        <In t={t} at={0.15}>
          <Win w={W} label="tryjuice.ai">
            <Clip src="launch.mp4" t={t} w={W} h={H} from={26.0} />
          </Win>
        </In>
      </div>
    </Zone>
  );
};

/* ── 9 · Follow card, held to the end screen. ──────────────────────────────────────────────────────────────── */
const FollowCard: React.FC<{ t: number; k: { press: number } }> = ({ t, k }) => {
  const press = t >= k.press;
  const squash = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (t - k.press) / 0.24)));
  return (
    <Zone>
      <Head t={t} at={0.02} size={66} center>More AI tools,<br />every week</Head>
      <div style={{ position: 'absolute', left: 56, top: 250, width: 800 }}>
        <In t={t} at={0.12} y={30}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 26, padding: '26px 28px', boxShadow: `0 0 0 3px #fff, 10px 10px 0 ${K.red}` }}>
            <Img src={staticFile('type8/rr-avatar.jpg')} style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${K.red}` }} />
            <div style={{ flex: 1, color: K.ink }}>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em' }}>rozgaarrhythms</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: K.mid, marginTop: 4 }}>Rozgaar Rhythms · RR</div>
            </div>
            <div style={{ transform: `scale(${squash})`, height: 76, padding: '0 34px', borderRadius: 38, display: 'flex', alignItems: 'center', background: press ? '#EFEDE9' : K.red, color: press ? K.ink : '#fff', fontSize: 32, fontWeight: 800 }}>
              {press ? '✓ Following' : 'Follow'}
            </div>
          </div>
        </In>
      </div>
    </Zone>
  );
};

/* ── captions on the seam (as 121) ─────────────────────────────────────────────────────────────────────────── */
const HERO = ['juice1', 'juice', 'anthropic', 'killer', 'slop', 'same', 'purple', 'cards', 'pietro', 'magicpath', 'months', 'tiny', '27',
  'laptop', 'opus', 'gemini', '92', '67', 'benchmark', 'claim', 'verdict', 'claude', 'plugin', 'fonts', 'follow', 'design', 'model', 'facebook', 'brex', 'test'];
type Group = { start: number; end: number; words: [string, number][]; hero: number };
const groups = (): Group[] => {
  const out: Group[] = [];
  let cur: [string, number, number][] = [];
  const flush = () => {
    if (!cur.length) return;
    let hero = -1, best = 1e9;
    cur.forEach(([w], i) => { const r = HERO.indexOf(norm(w)); if (r >= 0 && r < best) { best = r; hero = i; } });
    out.push({ start: cur[0][1], end: cur[cur.length - 1][2], words: cur.map(([w, s]) => [w.replace(/[.,]$/, ''), s]), hero });
    cur = [];
  };
  WORDS.forEach((w, i) => {
    const nxt = WORDS[i + 1];
    if (cur.length && (cur.map((x) => x[0]).join(' ').length + w[0].length > 17)) flush();
    cur.push(w);
    if (!nxt || /[.,?!]$/.test(w[0]) || cur.length >= 3 || nxt[1] - w[2] > 0.4) flush();
  });
  out.forEach((g, i) => { const n = out[i + 1]; g.end = n && n.start - g.end < 0.5 ? n.start : g.end + 0.25; });
  return out;
};
const SeamWords: React.FC<{ t: number; gs: Group[] }> = ({ t, gs }) => {
  const g = gs.find((x) => t >= x.start - 0.02 && t < x.end);
  if (!g) return null;
  return (
    <div style={{ position: 'absolute', left: 140, width: 800, top: BAND.y - 38, height: 76, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#fff', padding: '7px 14px', borderRadius: 20, boxShadow: '0 0 0 1.5px #E6E3DE, 0 14px 30px rgba(0,0,0,0.3)', fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '-0.015em', color: K.ink, whiteSpace: 'nowrap' }}>
        {g.words.map(([w, s], i) => {
          const a = eOut(ramp(t, s - 0.03, 0.12));
          const hero = i === g.hero;
          return (
            <span key={i} style={{ opacity: 0.15 + 0.85 * a, transform: `translateY(${(1 - a) * 6}px)`, display: 'inline-block', padding: hero ? '0 14px 3px' : '0 4px', borderRadius: 12, background: hero && a > 0.5 ? K.red : 'transparent', color: hero && a > 0.5 ? '#fff' : K.ink }}>{w}</span>
          );
        })}
      </div>
    </div>
  );
};

const Band: React.FC = () => (
  <div style={{ position: 'absolute', left: BAND.x, top: BAND.y, width: BAND.w, height: BAND.h, borderRadius: BAND.r, overflow: 'hidden', background: '#000', boxShadow: '0 0 0 1.5px #3A3A3A, 0 30px 60px rgba(0,0,0,0.4)' }}>
    <OffthreadVideo src={A('speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
  </div>
);

const useCut = () => useMemo(() => {
  const P = PARTS.map((p, i) => (i ? p - 0.12 : 0));
  // 10 cards: Hook, Slop, Ladder, Sing (2.1 s), 27B, Beats, Bars (+stamp), Plug, Ask, Follow (held to the end screen).
  const sing = ph('and trained') - 0.12;
  const big = PARTS[3] + 0.25;
  const C = [0, P[1], P[2], sing, big, P[4], P[5], P[7], P[8], P[9]];
  const L = (i: number, x: number) => x - C[i];
  const K0 = [
    { juice: L(0, ph('juice-1')), stat: L(0, ph('just launched')) },
    { same: L(1, ph('the same')), grad: L(1, ph('purple gradient')), cards: L(1, ph('three cards')), slop: L(1, ph('ai slop')) },
    { rungs: [L(2, ph('facebook')), L(2, ph('brex')), L(2, ph('anthropic', C[2])), L(2, ph('magicpath'))] },
    { trained: L(3, ph('juice himself')) },
    { num: L(4, ph('27')), params: L(4, ph('parameters')), laptop: L(4, ph('runs on')) },
    { own: L(5, ph('his own test')), beats: L(5, ph('beats opus')) },
    { a: L(6, ph('92')), b: L(6, ph('next best')), stamp: L(6, ph('his own benchmark')), claim: L(6, ph('a claim')) },
    { plug: L(7, ph('plugs straight')), cc: L(7, ph('claude code')) },
    {},
    { press: L(9, ph('follow')) + 0.5 },
  ];
  return { C, K0, gs: groups() };
}, []);

const CARDS = [HookCard, SlopCard, LadderCard, SingCard, BigCard, BeatsCard, BarsCard, PlugCard, AskCard, FollowCard] as React.FC<{ t: number; k: never }>[];

export const Juice123: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { C, K0, gs } = useCut();
  const main = Math.round(CUT_S * FPS);
  const i = C.reduce((acc, c, n) => (t >= c ? n : acc), 0);
  const next = i + 1 < C.length ? C[i + 1] : CUT_S + 1;
  const Card = CARDS[i] as React.FC<{ t: number; k: object }>;
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      {f < main ? (
        <>
          <GridCanvas />
          <Band />
          <AbsoluteFill style={{ opacity: 1 - ramp(t, next - 0.12, 0.12) }}>
            <Card t={t - C[i]} k={K0[i]} />
          </AbsoluteFill>
          <SeamWords t={t} gs={gs} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
