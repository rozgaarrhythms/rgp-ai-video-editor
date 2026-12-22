// 076 Runway Solaris, "This app has no code". Manvendra's new look (24 Nov): FULL SCREEN on white. Type 9's card world
// (src/Walk/kit: Card camera with drift and whips, Say, Proof) + 075's collage moves (die-cut sticker cards on 15 fps,
// a cut-out dropping in). Speaker full frame between stretches with chest captions (Manvendra). A/B: same body, same
// timeline, only the hook differs; every body beat is keyed to its words, so it lands identically in both.
// Locked layout: video windows 807 x 760 at y 600 to 1360 (the 887 rail below y 860). Sound on every move
// (public/walk-sfx), rendered separately as WAV and mixed over bg-music by ffmpeg.
import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { C, Card, FONT, Label, Proof, Say, eOut, pop, ramp, step } from '../Walk/kit';
import type { Cam, ProofData, Word } from '../Walk/kit';
import WA from './wordsA.json';
import WB from './wordsB.json';
import STUDY from '../../public/solaris/proof-study.json';
import UNIT from '../../public/solaris/proof-unit.json';

const FPS = 30;
const A = (p: string) => staticFile(`solaris/${p}`);
const TOTAL = { A: 73.4999, B: 76.6666 };
export const SOLARIS_A_FRAMES = Math.round(TOTAL.A * FPS) + END_FRAMES;
export const SOLARIS_B_FRAMES = Math.round(TOTAL.B * FPS) + END_FRAMES;

const norm = (s: string) => s.replace(/[^\w%'-]/g, '').toLowerCase();
const finder = (W: Word[]) => {
  const idx = (phrase: string, after = 0): [number, number] => {
    const p = phrase.split(' ').map(norm);
    for (let i = 0; i < W.length; i++) {
      if (W[i].s < after) continue;
      if (p.every((x, k) => W[i + k] && norm(W[i + k].w) === x)) return [i, i + p.length - 1];
    }
    throw new Error(`076: phrase not found: "${phrase}" after ${after}`);
  };
  const at = (phrase: string, after = 0) => W[idx(phrase, after)[0]].s;
  return { idx, at };
};

/* ── pieces ─────────────────────────────────────────────────────────────────────────── */
const Sticker: React.FC<{ x: number; y: number; w: number; h: number; at: number; t: number; rot?: number; bg?: string; children: React.ReactNode }> = ({ x, y, w, h, at, t, rot = 0, bg = '#fff', children }) => {
  const p = pop(t, at, 0.3);
  return p <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg) scale(${p})`, borderRadius: 18, border: '8px solid #fff', boxShadow: '0 0 0 1.5px #E4E1DC, 0 18px 30px rgba(0,0,0,0.22)', overflow: 'hidden', background: bg }}>{children}</div>
  );
};
const Stamp: React.FC<{ x: number; y: number; at: number; t: number; text: string; size?: number; color?: string }> = ({ x, y, at, t, text, size = 46, color = C.redText }) => {
  const p = pop(t, at, 0.25);
  return t < at ? null : (
    <div style={{ position: 'absolute', left: x, top: y, padding: '10px 22px', border: `6px solid ${color}`, borderRadius: 10, color, fontFamily: FONT, fontWeight: 800, fontSize: size, letterSpacing: '0.02em', whiteSpace: 'nowrap', transform: `rotate(-8deg) scale(${2 - p})`, opacity: Math.min(1, p * 2) }}>{text}</div>
  );
};
/** A framed video in the white world. `from` is the absolute frame at which the clip starts playing. */
const VideoWindow: React.FC<{ x: number; y: number; w?: number; h?: number; src: string; from: number; tag: string; o?: number; rate?: number; children?: React.ReactNode }> = ({ x, y, w = 807, h = 760, src, from, tag, o = 1, rate = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o }}>
    <div style={{ position: 'relative', width: w, height: h, borderRadius: 22, overflow: 'hidden', boxShadow: '0 0 0 1.5px #E4E1DC, 0 24px 50px rgba(0,0,0,0.16)', background: '#000' }}>
      <Sequence from={from} layout="none"><OffthreadVideo src={A(src)} muted playbackRate={rate} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></Sequence>
      {children}
    </div>
    <div style={{ marginTop: 16, fontFamily: FONT, fontSize: 28, fontWeight: 500, color: C.mid }}>{tag}</div>
  </div>
);
/** Manvendra's caption on speaker shots: chest level, inside the safe column (Manvendra, 24 Nov). */
const ChestCaption: React.FC<{ t: number; W: Word[] }> = ({ t, W }) => {
  // groups of up to 3 words, broken at punctuation and pauses
  const groups: { s: number; e: number; t: string }[] = [];
  let cur: Word[] = [];
  W.forEach((w, i) => {
    cur.push(w);
    const nx = W[i + 1];
    if (!nx || cur.length === 3 || /[.,?!]$/.test(w.w) || nx.s - w.e > 0.28) {
      groups.push({ s: cur[0].s, e: nx ? Math.min(nx.s, cur[cur.length - 1].e + 0.3) : cur[cur.length - 1].e + 0.3, t: cur.map((x) => x.w).join(' ') });
      cur = [];
    }
  });
  const c = groups.find((g) => t >= g.s && t < g.e);
  if (!c) return null;
  const a = c.s < 0.05 ? 1 : ramp(t, c.s, 0.1);
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1180, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 8}px)` }}>
      <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 52, color: '#fff', letterSpacing: '-0.01em', textShadow: '0 0 26px rgba(0,0,0,0.6), 0 2px 10px rgba(0,0,0,0.55)' }}>{c.t}</span>
    </div>
  );
};

/* ── the film ───────────────────────────────────────────────────────────────────────── */
type Seg = { kind: 'spk' | 'card' | 'proof'; from: number; to: number; id: string };
type Cue = { t: number; s: string; v: number };

const build = (variant: 'A' | 'B') => {
  const W = (variant === 'A' ? WA : WB) as Word[];
  const { idx, at } = finder(W);
  const B0 = at("It's called");
  const total = TOTAL[variant];
  const segs: Seg[] = [];
  if (variant === 'A') {
    segs.push({ kind: 'spk', from: 0, to: at('something') - 0.1, id: 'spkA' });
    segs.push({ kind: 'card', from: at('something') - 0.1, to: B0, id: 'hook' });
  } else {
    segs.push({ kind: 'card', from: 0, to: at('Every screen') - 0.1, id: 'hook' });
    segs.push({ kind: 'spk', from: at('Every screen') - 0.1, to: B0, id: 'spkB' });
  }
  const T = {
    s1: B0, draws: at('It draws', B0), designer: at('A designer', B0) - 0.15, developer: at('A developer', B0), thatCode: at('That code', B0),
    everyClick: at('Every click', B0), today: at("Today's apps", B0) - 0.1, chef: at('Solaris is a', B0), click: at('Your click', B0) - 0.1,
    works: at('And it works', B0) - 0.1, study: at("In Runway's", B0) - 0.1, picture: at('Now picture', B0) - 0.1, open: at('You open', B0) - 0.1,
    nobody: at('Nobody', B0), drag: at('drag', B0), will: at('Will companies', B0) - 0.1, invite: at("It's still", B0) - 0.1,
    proves: at('But it proves', B0) - 0.1, unit: at('Runway even', B0) - 0.1, shop: at('Shopping, games', B0) - 0.1, leave: at('Leave a comment', B0) - 0.1,
  };
  segs.push(
    { kind: 'card', from: T.s1, to: T.draws, id: 's1' },
    { kind: 'spk', from: T.draws, to: T.designer, id: 'spk1' },
    { kind: 'card', from: T.designer, to: T.today, id: 's3' },
    { kind: 'card', from: T.today, to: T.click, id: 's4' },
    { kind: 'card', from: T.click, to: T.works, id: 's5' },
    { kind: 'spk', from: T.works, to: T.study, id: 'spk2' },
    { kind: 'proof', from: T.study, to: T.picture, id: 's7' },
    { kind: 'spk', from: T.picture, to: T.open, id: 'spk3' },
    { kind: 'card', from: T.open, to: T.will, id: 's8' },
    { kind: 'spk', from: T.will, to: T.invite, id: 'spk4' },
    { kind: 'card', from: T.invite, to: T.proves, id: 's10' },
    { kind: 'spk', from: T.proves, to: T.unit, id: 'spk5' },
    { kind: 'proof', from: T.unit, to: T.shop, id: 's12' },
    { kind: 'card', from: T.shop, to: T.leave, id: 's13' },
    { kind: 'spk', from: T.leave, to: total, id: 'cta' },
  );
  // every move gets its sound (Type 9 brief), levels per class
  const cues: Cue[] = [];
  segs.forEach((g) => { if (g.kind !== 'spk' && g.from > 0.05) cues.push({ t: g.from, s: g.kind === 'proof' ? 'paper' : 'whoosh', v: 0.3 }); });
  const whip = (t: number) => cues.push({ t: t - 0.05, s: 'whip', v: 0.28 });
  const pp = (t: number, s = 'pop', v = 0.3) => cues.push({ t, s, v });
  return { W, idx, at, B0, T, segs, cues, whip, pp, total };
};

const useFilm = (variant: 'A' | 'B') => React.useMemo(() => {
  const F = build(variant);
  const { W, idx, at, B0, T, whip, pp } = F;
  const scenes: Record<string, (t: number) => React.ReactNode> = {};
  const cam = (keys: number[], dx = 1300): Cam[] => [{ at: 0, x: 0, y: 0 }, ...keys.map((k, i) => ({ at: k, x: dx * (i + 1), y: 0, d: 0.32 }))];
  const fr = (s: number) => Math.round(s * FPS);

  /* hook */
  if (variant === 'A') {
    const h0 = at('something');
    scenes.hook = (t) => (
      <Card t={t} from={h0 - 0.1} to={B0}>
        {(tl) => (
          <>
            <Say t={t} words={W} x={80} y={300} lines={[{ i: idx('something crazy just happened'), size: 48 }, { i: idx('in the world of'), size: 48 }, { i: idx('design.'), size: 190, text: 'DESIGN' }]} />
            <VideoWindow x={80} y={720} h={640} src="train.mp4" from={fr(h0)} rate={0.9} tag="Runway, Introducing Solaris · 31 Aug 2026" o={eOut(ramp(tl, 0.15, 0.3))} />
          </>
        )}
      </Card>
    );
  } else {
    // frame 0 is the feed thumbnail before autoplay: the card is already in, the window up, the words drawn
    const hookEnd = idx('no code')[1];
    const W0 = W.map((w, i) => (i <= hookEnd ? { ...w, s: -0.3, e: -0.2 } : w));
    scenes.hook = (t) => (
      <Card t={t} from={-0.5} to={at('Every screen') - 0.1}>
        {() => (
          <>
            <Say t={t} words={W0} x={80} y={300} lines={[{ i: idx('This app has'), size: 48 }, { i: idx('no code'), size: 190, text: 'NO CODE' }]} />
            <VideoWindow x={80} y={600} src="train.mp4" from={0} rate={0.9} tag="Runway, Introducing Solaris · 31 Aug 2026" />
          </>
        )}
      </Card>
    );
  }

  /* s1: it's called Solaris / interface world model */
  const they = at('They call', B0);
  whip(they);
  scenes.s1 = (t) => (
    <Card t={t} from={T.s1} to={T.draws} cam={cam([they - T.s1])}>
      {() => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx("It's called", B0), size: 48 }, { i: idx('Solaris', B0), size: 190, text: 'SOLARIS' }, { i: idx('from Runway.', B0), size: 48 }]} />
          <VideoWindow x={80} y={640} h={720} src="intro.mp4" from={fr(T.s1)} tag="Runway's launch film" />
          <Say t={t} words={W} x={1380} y={300} lines={[{ i: idx('They call it an', B0), size: 48 }, { i: idx('interface world', B0), size: 150, text: 'INTERFACE' }, { i: idx('model.', B0), size: 150, text: 'WORLD MODEL', tone: C.tealText }]} />
          <VideoWindow x={1380} y={760} h={600} src="intro.mp4" from={fr(T.s1)} tag="the same film: Interface World Model" />
        </>
      )}
    </Card>
  );

  /* s3: Figma -> code -> button -> decided in advance */
  const figma = at('Figma.', B0), code = at('code.', T.developer), button = at('button', T.thatCode), decided = at('decided', T.everyClick);
  [T.developer, T.thatCode, T.everyClick].forEach(whip);
  pp(figma); pp(code); pp(button); pp(decided + 0.05, 'thud', 0.45);
  const FigmaCard = (x: number, y: number, a: number, tl: number) => (
    <Sticker x={x} y={y} w={250} h={300} at={a} t={tl} rot={-4} bg="#1E1E1E">
      <div style={{ position: 'absolute', left: 18, top: 16, fontFamily: FONT, fontWeight: 700, fontSize: 28, color: '#fff' }}>Figma</div>
      {[64, 118, 172].map((y2, k) => <div key={k} style={{ position: 'absolute', left: 18, top: y2, width: 200 - k * 40, height: 36, borderRadius: 6, background: ['#A259FF', '#1ABCFE', '#0ACF83'][k] }} />)}
    </Sticker>
  );
  const CodeCard = (x: number, y: number, a: number, tl: number) => (
    <Sticker x={x} y={y} w={250} h={300} at={a} t={tl} rot={3} bg="#0F1117">
      <div style={{ padding: 18, fontFamily: FONT, fontWeight: 600, fontSize: 22, lineHeight: 1.5, color: '#9CDCFE' }}>
        <div style={{ color: '#C586C0' }}>if (tap) {'{'}</div><div style={{ paddingLeft: 18, color: '#DCDCAA' }}>goTo(cart)</div><div>{'}'}</div><div style={{ color: '#6A9955' }}>every tap,</div><div style={{ color: '#6A9955' }}>written first</div>
      </div>
    </Sticker>
  );
  const AppCard = (x: number, y: number, a: number, tl: number, tapAt = -1) => (
    <Sticker x={x} y={y} w={230} h={340} at={a} t={tl} rot={-2} bg="#F4F4F2">
      <div style={{ padding: 16 }}>{[0, 1, 2].map((k) => <div key={k} style={{ height: 56, borderRadius: 10, background: k === 1 ? C.teal : '#DADAD6', marginTop: k ? 16 : 34, transform: k === 1 && tapAt > 0 && tl > tapAt && tl < tapAt + 0.25 ? 'scale(0.93)' : undefined }} />)}</div>
    </Sticker>
  );
  scenes.s3 = (t) => {
    const k = (s: number) => s - T.designer;
    return (
      <Card t={t} from={T.designer} to={T.today} cam={cam([k(T.developer), k(T.thatCode), k(T.everyClick)])}>
        {(tl) => (
          <>
            <Say t={t} words={W} x={80} y={300} lines={[{ i: idx('A designer makes a screen in', B0), size: 48 }, { i: idx('Figma.', B0), size: 190, text: 'FIGMA' }]} />
            {FigmaCard(300, 760, k(figma), tl)}
            <Say t={t} words={W} x={1380} y={300} lines={[{ i: idx('A developer turns it into', B0), size: 48 }, { i: idx('code.', T.developer), size: 190, text: 'CODE' }]} />
            {CodeCard(1600, 760, k(code), tl)}
            <Say t={t} words={W} x={2680} y={300} lines={[{ i: idx('That code decides where every', B0), size: 48 }, { i: idx('button', T.thatCode), size: 170, text: 'BUTTON' }, { i: idx('goes and what every tap does.', T.thatCode), size: 48 }]} />
            {AppCard(2920, 820, k(button), tl, k(at('tap', T.thatCode)))}
            <Say t={t} words={W} x={3980} y={300} lines={[{ i: idx('Every click was', B0), size: 48 }, { i: idx('decided', T.everyClick), size: 170, text: 'decided', tone: C.redText }, { i: idx('in advance.', T.everyClick), size: 48 }]} />
            {FigmaCard(3985, 820, k(T.everyClick) + 0.05, tl)}
            {CodeCard(4255, 800, k(T.everyClick) + 0.15, tl)}
            {AppCard(4525, 810, k(T.everyClick) + 0.25, tl)}
            <Stamp x={4080} y={1200} at={k(decided) + 0.05} t={tl} text="DECIDED IN ADVANCE" />
          </>
        )}
      </Card>
    );
  };

  /* s4: printed menu vs a chef */
  const menuAt = at('menu.', T.today), chefAt = at('chef', T.today);
  whip(T.chef); pp(menuAt); pp(chefAt);
  scenes.s4 = (t) => (
    <Card t={t} from={T.today} to={T.click} cam={cam([T.chef - T.today])}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx("Today's apps are a", B0), size: 48 }, { i: idx('printed menu.', B0), size: 170, text: 'MENU', tone: C.redText }]} />
          <Sticker x={200} y={720} w={560} h={640} at={menuAt - T.today} t={tl} rot={-3} bg="#FBF7EE">
            <div style={{ padding: '36px 44px', fontFamily: FONT }}>
              <div style={{ fontWeight: 800, fontSize: 52, color: C.ink, letterSpacing: '0.12em', textAlign: 'center' }}>MENU</div>
              {['Home screen', 'Search page', 'Cart page', 'Checkout page', 'Settings page'].map((m) => (
                <div key={m} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 34, fontSize: 32, color: '#3A3A3A', fontWeight: 500 }}><span>{m}</span><span style={{ color: C.redText }}>fixed</span></div>
              ))}
            </div>
          </Sticker>
          <Say t={t} words={W} x={1380} y={300} lines={[{ i: idx('Solaris is a', B0), size: 48 }, { i: idx('chef', B0), size: 190, text: 'CHEF', tone: C.tealText }, { i: idx('who cooks whatever you point at.', B0), size: 48 }]} />
          <Sticker x={1500} y={760} w={560} h={600} at={chefAt - T.today} t={tl} rot={2} bg="#EAF6F0">
            <svg viewBox="0 0 200 200" width={560} height={420}>
              <path d="M60 120 Q40 70 75 62 Q85 30 110 45 Q140 30 145 65 Q175 75 150 120 Z" fill="#fff" stroke={C.tealDeep} strokeWidth={5} />
              <rect x={62} y={118} width={86} height={26} rx={6} fill="#fff" stroke={C.tealDeep} strokeWidth={5} />
              {[0, 1, 2].map((k) => <path key={k} d={`M${88 + k * 14} 30 q-8 -10 0 -20`} stroke={C.teal} strokeWidth={4} fill="none" opacity={0.5 + 0.5 * Math.sin(tl * 6 + k)} />)}
            </svg>
            <div style={{ textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.tealDeep }}>cooks the screen you ask for</div>
          </Sticker>
        </>
      )}
    </Card>
  );

  /* s5: your click is a signal -> next frame (The Neuron) */
  const signal = at('signal,', T.click), frame = at('frame.', T.click);
  pp(signal, 'tick', 0.35); pp(frame, 'pop', 0.3);
  scenes.s5 = (t) => (
    <Card t={t} from={T.click} to={T.works}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx('Your click is just a', B0), size: 48 }, { i: idx('signal,', B0), size: 170, text: 'SIGNAL', tone: C.tealText }, { i: idx('and the model generates the next frame.', B0), size: 44 }]} />
          <VideoWindow x={80} y={660} w={400} h={700} src="neuron.mp4" from={fr(T.click)} tag="The Neuron" />
          <div style={{ position: 'absolute', left: 540, top: 820, width: 0, height: 0, borderLeft: '22px solid transparent', borderRight: '22px solid transparent', borderBottom: `40px solid ${C.ink}`, transform: `rotate(-28deg) scale(${tl > signal - T.click ? 1 : 0})` }} />
          <div style={{ position: 'absolute', left: 520, top: 800, width: 90, height: 90, borderRadius: 45, border: `5px solid ${C.teal}`, opacity: Math.max(0, 1 - (tl - (signal - T.click)) * 2), transform: `scale(${1 + (tl - (signal - T.click)) * 2})` }} />
          <Sticker x={560} y={980} w={330} h={220} at={frame - T.click} t={tl} rot={-3} bg={C.ink}>
            <div style={{ padding: 22, fontFamily: FONT, fontWeight: 800, fontSize: 44, color: '#fff', lineHeight: 1.05 }}>NEXT<br />FRAME</div>
            <div style={{ position: 'absolute', right: 18, bottom: 16, fontFamily: FONT, fontSize: 24, color: C.teal, fontWeight: 600 }}>generated</div>
          </Sticker>
        </>
      )}
    </Card>
  );

  /* s7, s12: proofs */
  const hi61 = at('61%', T.study);
  cues_push(F.cues, hi61, 'marker', 0.4);
  scenes.s7 = (t) => <Proof t={t} from={T.study} to={T.picture} src="solaris/proof-study.png" data={STUDY as ProofData} hi={hi61 - 0.1} tag="runway.com · Runway's own test, 250 people" />;
  const hiUnit = at('stops', T.unit);
  cues_push(F.cues, hiUnit, 'marker', 0.4);
  scenes.s12 = (t) => <Proof t={t} from={T.unit} to={T.shop} src="solaris/proof-unit.png" data={UNIT as ProofData} hi={hiUnit - 0.15} tag="runway.com · Introducing Solaris" />;

  /* s8: the sofa in my living room */
  const sofa = at('sofa', T.open);
  whip(T.nobody); pp(sofa + 0.1, 'thud', 0.42); pp(T.drag, 'whoosh2', 0.3);
  const Sofa = (tl: number, dropAt: number, dragAt: number) => {
    const d = Math.min(1, pop(tl, dropAt, 0.35));
    const dx = dragAt > 0 ? eOut(ramp(tl, dragAt, 0.8)) * 120 : 0;
    return tl < dropAt ? null : (
      <Img src={A('sofa.png')} style={{
        position: 'absolute', left: 0.43 * 1351 - 272 + dx, width: 0.23 * 1351, top: 0.55 * 760 - (1 - d) * 700,
        transform: `rotate(${(1 - step(Math.min(1, ramp(tl, dropAt, 0.35)), 15)) * -12}deg)`,
        filter: 'drop-shadow(4px 0 0 #fff) drop-shadow(-4px 0 0 #fff) drop-shadow(0 4px 0 #fff) drop-shadow(0 -4px 0 #fff) drop-shadow(0 12px 14px rgba(0,0,0,0.3))',
      }} />
    );
  };
  scenes.s8 = (t) => (
    <Card t={t} from={T.open} to={T.will} cam={cam([T.nobody - T.open])}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx('show me this sofa in my', B0), size: 48 }, { i: idx('living room.', B0), size: 150, text: 'LIVING ROOM' }]} />
          <VideoWindow x={80} y={600} src="room.mp4" from={fr(T.open)} rate={0.6} tag="Runway's demo: the app paints the room">{Sofa(tl, sofa - T.open + 0.1, -1)}</VideoWindow>
          <Say t={t} words={W} x={1380} y={300} lines={[{ i: idx('Nobody', B0), size: 48 }, { i: idx('designed', B0), size: 190, text: 'designed' }, { i: idx('that screen.', B0), size: 48 }]} />
          <VideoWindow x={1380} y={600} src="room.mp4" from={fr(T.nobody)} rate={0.6} tag="drag the sofa, the room moves with it">{Sofa(tl, 0, T.drag - T.open)}</VideoWindow>
        </>
      )}
    </Card>
  );

  /* s10: invite only, and the text problem */
  const textAt = at('text', T.invite);
  pp(at('invite', T.invite), 'thud', 0.42); pp(textAt, 'glitch', 0.3);
  scenes.s10 = (t) => (
    <Card t={t} from={T.invite} to={T.proves}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx("It's still", B0), size: 48 }, { i: idx('invite only,', B0), size: 150, text: 'INVITE ONLY', tone: C.redText }, { i: idx('and it struggles with clear text on screen.', B0), size: 40 }]} />
          <Sticker x={180} y={720} w={600} h={560} at={textAt - T.invite} t={tl} rot={-2} bg="#F4F4F2">
            <div style={{ padding: 30, fontFamily: FONT }}>
              <div style={{ fontSize: 30, color: C.mid, fontWeight: 600 }}>a generated frame</div>
              {['Cheokuot nwo', 'Ttal: $4S.9P', 'Bvy wtih 1-clik'].map((m, k) => (
                <div key={k} style={{ marginTop: 34, fontSize: 52, fontWeight: 700, color: C.ink, filter: `blur(${1.2 + Math.sin(tl * 9 + k) * 0.8}px)`, transform: `skewX(${k % 2 ? 6 : -5}deg)` }}>{m}</div>
              ))}
            </div>
          </Sticker>
          <Label x={200} y={1300} size={30} color={C.redText} weight={700} o={ramp(tl, textAt - T.invite + 0.3, 0.3)}>Runway: legible text is still one of the hardest problems</Label>
        </>
      )}
    </Card>
  );

  /* s13: shopping, games, learning, anything */
  const tiles: [string, string, string][] = [['Shopping,', 'SHOPPING', C.teal], ['games,', 'GAMES', C.gold], ['learning,', 'LEARNING', '#7C9CF0'], ['anything', 'ANYTHING', C.redText]];
  tiles.forEach(([w2]) => pp(at(w2, T.shop - 0.2), 'tick', 0.35));
  scenes.s13 = (t) => (
    <Card t={t} from={T.shop} to={T.leave}>
      {(tl) => (
        <>
          <Say t={t} words={W} x={80} y={300} lines={[{ i: idx('could start', B0), size: 48 }, { i: idx('adapting', B0), size: 170, text: 'ADAPTING', tone: C.tealText }, { i: idx('to the person using it.', B0), size: 48 }]} />
          {tiles.map(([w2, label, col], k) => (
            <Sticker key={label} x={80 + (k % 2) * 420} y={720 + Math.floor(k / 2) * 330} w={380} h={280} at={at(w2, T.shop - 0.2) - T.shop} t={tl} rot={k % 2 ? 2 : -2} bg={col}>
              <div style={{ position: 'absolute', left: 26, bottom: 22, fontFamily: FONT, fontWeight: 800, fontSize: 48, color: '#fff' }}>{label}</div>
              <div style={{ position: 'absolute', right: 22, top: 18, fontFamily: FONT, fontWeight: 600, fontSize: 24, color: 'rgba(255,255,255,0.85)' }}>adapts to you</div>
            </Sticker>
          ))}
        </>
      )}
    </Card>
  );

  /* CTA on the speaker: the comment box (072 style), open ask */
  const leaveAt = at('comment', T.leave), sendAt = at('share', T.leave);
  pp(leaveAt, 'type', 0.3); pp(sendAt, 'ding', 0.35);
  return { F, scenes, leaveAt, sendAt };
}, [variant]);

function cues_push(c: Cue[], t: number, s: string, v: number) { c.push({ t, s, v }); }

const CommentBox: React.FC<{ t: number; at: number; send: number }> = ({ t, at, send }) => {
  const o = ramp(t, at - 0.3, 0.3);
  const n = Math.round(8 * Math.min(1, Math.max(0, (t - at) / 0.6)));
  const sent = t >= send;
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1260, opacity: o, transform: `translateY(${(1 - eOut(o)) * 20}px)` }}>
      <div style={{ height: 112, borderRadius: 56, background: 'rgba(255,255,255,0.96)', display: 'flex', alignItems: 'center', padding: '0 16px 0 36px', boxShadow: '0 16px 40px rgba(0,0,0,0.35)' }}>
        <span style={{ flex: 1, fontFamily: FONT, fontSize: 46, fontWeight: 700, color: n ? C.ink : C.mid }}>{n ? 'ANYTHING'.slice(0, n) : 'Add a comment...'}</span>
        <span style={{ padding: '16px 28px', borderRadius: 40, background: sent ? C.redText : '#CFCFCF', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 28 }}>SEND</span>
      </div>
      <div style={{ marginTop: 16, textAlign: 'center', fontFamily: FONT, fontSize: 28, fontWeight: 600, color: '#fff', textShadow: '0 2px 12px rgba(0,0,0,0.7)', opacity: ramp(t, send, 0.3) }}>I'll share Runway's demo + every source</div>
    </div>
  );
};

const Film: React.FC<{ variant: 'A' | 'B' }> = ({ variant }) => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const { F, scenes, leaveAt, sendAt } = useFilm(variant);
  const main = Math.round(F.total * FPS);
  const seg = F.segs.find((g) => t >= g.from && t < g.to);
  const spk = !seg || seg.kind === 'spk';
  return (
    <AbsoluteFill style={{ background: '#fff' }}>
      {f < main ? (
        <>
          {/* speaker: kept mounted, zoomed 1.14 from the top to crop Flow's watermark patch (y 1688 to 1792) */}
          <AbsoluteFill style={{ opacity: spk ? 1 : 0, overflow: 'hidden', background: '#000' }}>
            <OffthreadVideo src={staticFile(`solaris${variant}/speaker.mp4`)} muted style={{ width: '100%', height: '100%', transform: 'scale(1.14)', transformOrigin: '50% 0%' }} />
          </AbsoluteFill>
          {spk && (!seg || seg.id !== 'cta' || t < leaveAt - 0.3) ? <ChestCaption t={t} W={F.W} /> : null}
          {seg && seg.id === 'cta' ? <CommentBox t={t} at={leaveAt} send={sendAt} /> : null}
          {F.segs.filter((g) => g.kind !== 'spk').map((g) => <React.Fragment key={g.id}>{scenes[g.id]?.(t)}</React.Fragment>)}
          {F.cues.map((c, i) => (
            <Sequence key={i} from={Math.max(0, Math.round(c.t * FPS))} durationInFrames={45} layout="none">
              <Audio src={staticFile(`walk-sfx/${c.s}.mp3`)} volume={c.v} />
            </Sequence>
          ))}
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};

export const SolarisA: React.FC = () => <Film variant="A" />;
export const SolarisB: React.FC = () => <Film variant="B" />;
