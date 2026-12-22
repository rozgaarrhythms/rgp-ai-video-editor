import React from 'react';
import { random } from 'remotion';
import { CAPS, PUB, TOTAL_SECONDS, WORDS } from './data';
import { COVERED, HI, PINS, WIN, ZOOMS, ws } from './plan';
import {
  C, Card, Dots, FONT, Ident, Label, Line, Meme, Pin, Pix, Proof, ProofData, Say, Sprite, Tone, WalkFilm, c01, eInOut, eOut, grad, lerp, pop, ramp, step, walkFrames,
} from '../Walk/kit';

/*
 * EP2 of "Come walk with me to the office while we discuss AI": the VS Code setup. Why a local editor
 * beats the browser tab, how Claude Code, Codex and OpenRouter plug into it, and the three panels.
 * Type 9. Every card speaks the words he is saying (Say takes word indices from data.ts).
 */

export const VSCODE_FRAMES = walkFrames(TOTAL_SECONDS);

const L = (a: number, b: number, size: number, text?: string, tone?: string): Line => ({ i: [a, b], size, text, tone });
const P: Record<string, ProofData> = {
  free: { w: 1280, h: 3000, rects: [[85, 1151, 584, 34]] },
  codex: { w: 1280, h: 3000, rects: [[413, 301, 729, 43], [96, 359, 680, 43]] },
  claude: { w: 1280, h: 3000, rects: [[40, 1332, 1149, 40]] },
};

/* ---------------------------------------------------------------- drawn parts */
const TONE: Record<Tone, string> = { red: C.red, teal: C.teal, gold: C.gold, ink: '#3A3A3A' };

/** A window: dark (an editor) or light (a browser). Three dots, optional title, children on its face. */
const Win: React.FC<{ x: number; y: number; w: number; h: number; p?: number; dark?: boolean; title?: string; rot?: number; o?: number; children?: React.ReactNode }> =
  ({ x, y, w, h, p = 1, dark = true, title, rot = 0, o = 1, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p}) rotate(${rot}deg)`, transformOrigin: '50% 60%', opacity: c01(p * 2) * o }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', background: dark ? grad('ink') : '#F6F6F6', boxShadow: dark ? undefined : `inset 0 0 0 5px ${C.ink}` }}>
        {[C.red, C.gold, C.teal].map((col, k) => <div key={k} style={{ position: 'absolute', left: 24 + k * 28, top: 22, width: 16, height: 16, borderRadius: 8, background: col }} />)}
        {title ? <Label x={w / 2} y={16} align="center" size={24} weight={600} color={dark ? '#BDBDBD' : C.mid}>{title}</Label> : null}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 58, height: 3, background: dark ? '#2C2C2C' : '#DADADA' }} />
        {children}
      </div>
    </div>
  );

/** A folder: tab plus pixel body, its name on the body. Grows up from its own bottom edge. */
const Folder: React.FC<{ x: number; y: number; w: number; h: number; p: number; tone?: Tone; label?: string; size?: number; children?: React.ReactNode }> =
  ({ x, y, w, h, p, tone = 'gold', label, size = 30, children }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p})`, transformOrigin: '50% 100%', opacity: c01(p * 2) }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: w * 0.4, height: h * 0.22, borderRadius: '16px 16px 0 0', background: `color-mix(in srgb, ${TONE[tone]} 70%, #000)` }} />
      <Pix x={0} y={h * 0.14} w={w} h={h * 0.86} tone={tone} r={16} cell={34} seed={`fd${label}${x}`} />
      {label ? <Label x={26} y={h - size - 28} size={size} weight={700} color="#fff">{label}</Label> : null}
      {children}
    </div>
  );

/** A named block: the shape every extension, model and file takes. */
const Block: React.FC<{ x: number; y: number; w: number; h: number; p: number; tone: Tone; label: string; size?: number; rot?: number; seed?: string }> =
  ({ x, y, w, h, p, tone, label, size = 34, rot = 0, seed }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${p}) rotate(${rot}deg)`, opacity: c01(p * 2) }}>
      <Pix x={0} y={0} w={w} h={h} tone={tone} r={18} cell={Math.min(40, h / 2)} seed={seed ?? label} />
      <Label x={w / 2} y={(h - size) / 2 - 2} align="center" size={size} weight={700} color={tone === 'gold' ? C.ink : '#fff'}>{label}</Label>
    </div>
  );

const Tick: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 110 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${p}) rotate(${(1 - p) * -30}deg)` }}>
    <Pix x={0} y={0} w={s} h={s} tone="teal" r={s * 0.22} cell={s / 4} seed="tick" />
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}><path d="M 26 52 L 44 70 L 76 32" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

/** Typed code: bars that write themselves in, row by row. */
const Bars: React.FC<{ x: number; y: number; w: number; rows: number; p: number; gap?: number; seed: string; o?: number }> = ({ x, y, w, rows, p, gap = 34, seed, o = 1 }) => (
  <>
    {Array.from({ length: rows }, (_, k) => {
      const q = c01(p * rows - k);
      const ww = (0.35 + random(`${seed}${k}`) * 0.6) * w;
      return <div key={k} style={{ position: 'absolute', left: x + (k % 3 === 1 ? 26 : 0), top: y + k * gap, width: ww * q, height: 13, borderRadius: 7, opacity: o, background: k % 3 === 0 ? C.teal : k % 3 === 1 ? '#8FD9BE' : C.gold }} />;
    })}
  </>
);

const Cursor: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <svg width={60} height={70} viewBox="0 0 60 70" style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', overflow: 'visible' }}>
    <path d="M 4 4 L 4 54 L 18 42 L 28 64 L 38 59 L 28 38 L 46 38 Z" fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const Gear: React.FC<{ x: number; y: number; r: number; t: number; tone?: Tone; p?: number }> = ({ x, y, r, t, tone = 'teal', p = 1 }) => (
  <svg width={r * 2.6} height={r * 2.6} viewBox={`${-r * 1.3} ${-r * 1.3} ${r * 2.6} ${r * 2.6}`} style={{ position: 'absolute', left: x - r * 1.3, top: y - r * 1.3, transform: `scale(${p})`, overflow: 'visible' }}>
    <defs><linearGradient id={`gr${tone}${r}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={TONE[tone]} /><stop offset="1" stopColor={tone === 'teal' ? C.tealDeep : tone === 'red' ? C.redDeep : C.goldDeep} /></linearGradient></defs>
    <g transform={`rotate(${step(t, 8) * 40})`} fill={`url(#gr${tone}${r})`}>
      {Array.from({ length: 8 }, (_, k) => <rect key={k} x={-r * 0.2} y={-r * 1.25} width={r * 0.4} height={r * 0.5} rx={r * 0.06} transform={`rotate(${k * 45})`} />)}
      <circle r={r} />
    </g>
    <circle r={r * 0.38} fill="#fff" />
  </svg>
);

const SPR = {
  pic: ['bbbbbbbbbb', 'bbbbbbyybb', 'bbbbbyyyyb', 'bbbbbyyyyb', 'bbbbbbyybb', 'bbbgbbbbbb', 'bbgggbbgbb', 'bggggggggb', 'gggggggggg', 'dddddddddd'],
  key: ['..ggg.........', '.g...g........', 'g.....gggggggg', 'g.....g..g.g..', '.g...g.........', '..ggg.........'],
};
const PICMAP: Record<string, string> = { b: '#C9EEDF', y: C.gold, g: C.teal, d: C.tealDeep };
const KEYMAP = { g: C.goldDeep };

/** The laptop: a dark pixel screen on a gold base. Children sit on the screen. */
const Laptop: React.FC<{ x: number; y: number; w: number; p: number; children?: React.ReactNode }> = ({ x, y, w, p, children }) => {
  const h = w * 0.62;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h + 50, transform: `scale(${p})`, transformOrigin: '50% 100%', opacity: c01(p * 2) }}>
      <Pix x={0} y={0} w={w} h={h} tone="ink" r={22} cell={44} seed="lap" />
      <div style={{ position: 'absolute', left: 22, top: 22, width: w - 44, height: h - 44, borderRadius: 10, background: '#F2FBF7', overflow: 'hidden' }}>{children}</div>
      <div style={{ position: 'absolute', left: -50, top: h, width: w + 100, height: 34, borderRadius: '0 0 26px 26px', background: grad('gold') }} />
    </div>
  );
};

/* ---------------------------------------------------------------- the editor, shared by the tour cards */
type EdAt = { tree?: number; code?: number; chips?: number[]; prompt?: number; reply?: number; files?: number[]; icon?: number };
const CHIPS: [string, Tone][] = [['Claude Code', 'red'], ['Codex', 'teal'], ['OpenRouter', 'gold'], ['OpenCode', 'ink']];
const FILES: [string, Tone][] = [['main.py', 'gold'], ['PDF', 'red'], ['video', 'teal']];
/** 790 x 600: activity bar, left (files), centre (chat), right (preview). `focus` dims the other two. */
const Editor: React.FC<{ t: number; x: number; y: number; p?: number; focus?: 'left' | 'center' | 'right' | 'all'; at: EdAt; s?: number }> = ({ t, x, y, p = 1, focus = 'all', at, s = 1 }) => {
  const W = 790, H = 600, A = 54, LW = 196, CW = 310;
  const dim = (k: string) => (focus === 'all' || focus === k ? 0 : 0.62);
  const shown = (a?: number, d = 0.25) => (a === undefined ? 0 : pop(t, a - 0.04, d));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, transform: `scale(${p * s})`, transformOrigin: '50% 50%', opacity: c01(p * 2) }}>
      <Win x={0} y={0} w={W} h={H} title="VS Code">
        <div style={{ position: 'absolute', left: 0, top: 61, width: A, bottom: 0, background: '#111' }}>
          {[0, 1, 2].map((k) => <div key={k} style={{ position: 'absolute', left: 15, top: 22 + k * 52, width: 24, height: 24, borderRadius: 5, background: '#555' }} />)}
          {at.icon !== undefined ? <div style={{ position: 'absolute', left: 11, top: 178, width: 32, height: 32, borderRadius: 7, background: grad('red'), transform: `scale(${shown(at.icon)})` }} /> : null}
        </div>
        {/* left: the file tree */}
        <div style={{ position: 'absolute', left: A, top: 61, width: LW, bottom: 0, background: '#1B1B1B' }}>
          <Label x={18} y={16} size={20} weight={700} color="#8A8A8A" style={{ letterSpacing: '0.12em' }}>FILES</Label>
          {Array.from({ length: 8 }, (_, k) => {
            const q = at.tree === undefined ? 0.25 : pop(t, at.tree + k * 0.07, 0.2);
            const dir = k % 3 === 0;
            return (
              <div key={k} style={{ position: 'absolute', left: dir ? 18 : 40, top: 60 + k * 54, display: 'flex', gap: 10, alignItems: 'center', opacity: c01(q * 1.4), transform: `translateX(${(1 - c01(q)) * -20}px)` }}>
                <div style={{ width: 22, height: 18, borderRadius: 4, background: dir ? C.gold : '#6C6C6C' }} />
                <div style={{ width: 70 + random(`tr${k}`) * 60, height: 11, borderRadius: 6, background: dir ? '#CFCFCF' : '#7A7A7A' }} />
              </div>
            );
          })}
          <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dim('left') }} />
        </div>
        {/* centre: code, or the chat with its extensions */}
        <div style={{ position: 'absolute', left: A + LW, top: 61, width: CW, bottom: 0, background: '#151515', borderLeft: '2px solid #2A2A2A', borderRight: '2px solid #2A2A2A' }}>
          {at.code !== undefined ? <Bars x={24} y={30} w={240} rows={10} p={c01((t - at.code) / 1.2)} seed="ed" /> : null}
          {(at.chips ?? []).map((a, k) => (
            <div key={k} style={{ position: 'absolute', left: 18, top: 22 + k * 62, transform: `scale(${shown(a)})`, transformOrigin: '0 50%', opacity: c01(shown(a) * 2) }}>
              <div style={{ padding: '9px 16px', borderRadius: 12, background: grad(CHIPS[k][1]), color: CHIPS[k][1] === 'gold' ? C.ink : '#fff', fontFamily: FONT, fontSize: 24, fontWeight: 700, whiteSpace: 'nowrap' }}>{CHIPS[k][0]}</div>
            </div>
          ))}
          {at.reply !== undefined ? <Bars x={24} y={300} w={230} rows={4} p={c01((t - at.reply) / 1.0)} seed="rp" gap={30} /> : null}
          {at.prompt !== undefined ? (
            <div style={{ position: 'absolute', left: 16, right: 16, bottom: 18, height: 74, borderRadius: 14, border: `3px solid ${C.teal}`, background: '#202020', opacity: shown(at.prompt) > 0 ? 1 : 0 }}>
              <div style={{ position: 'absolute', left: 16, top: 30, width: 210 * c01((t - at.prompt) / 0.9), height: 13, borderRadius: 7, background: '#E8E8E8' }} />
              <div style={{ position: 'absolute', left: 18 + 210 * c01((t - at.prompt) / 0.9), top: 22, width: 4, height: 30, background: C.teal, opacity: Math.floor(t * 3) % 2 }} />
            </div>
          ) : null}
          <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dim('center') }} />
        </div>
        {/* right: the preview */}
        <div style={{ position: 'absolute', left: A + LW + CW, top: 61, right: 0, bottom: 0, background: '#1B1B1B' }}>
          <Label x={18} y={16} size={20} weight={700} color="#8A8A8A" style={{ letterSpacing: '0.12em' }}>PREVIEW</Label>
          {(at.files ?? []).map((a, k) => (
            <div key={k} style={{ position: 'absolute', left: 20, top: 62 + k * 150, width: 190, height: 130, transform: `scale(${shown(a, 0.3)}) rotate(${-3 + k * 3}deg)`, opacity: c01(shown(a, 0.3) * 2) }}>
              <Pix x={0} y={0} w={190} h={130} tone={FILES[k][1]} r={14} cell={32} seed={`pf${k}`} />
              {k === 2 ? <svg width={54} height={54} viewBox="0 0 100 100" style={{ position: 'absolute', left: 68, top: 22 }}><path d="M 26 14 L 86 50 L 26 86 Z" fill="#fff" /></svg> : null}
              <Label x={95} y={k === 2 ? 84 : 46} align="center" size={k === 2 ? 26 : 34} weight={800} color={FILES[k][1] === 'gold' ? C.ink : '#fff'}>{FILES[k][0]}</Label>
            </div>
          ))}
          <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: dim('right') }} />
        </div>
      </Win>
    </div>
  );
};

/* ---------------------------------------------------------------- inserts */
const Inserts: React.FC<{ t: number }> = ({ t }) => (
  <>
    {/* HOOK. "people using Claude or ChatGPT in the browser, or through their own native app" */}
    <Card t={t} from={WIN.hook[0]} to={WIN.hook[1]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(13) - WIN.hook[0] - 0.12, x: 1080, y: 0, d: 0.42 }]}>
      {() => {
        const win = pop(t, WIN.hook[0] + 0.1, 0.36);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(4, 5, 46, 'people using'), L(6, 6, 150, 'Claude', C.redText), L(7, 7, 46, 'or'), L(8, 8, 150, 'ChatGPT', C.tealText)]} />
            <Win x={110} y={840} w={760} h={480} p={win} dark={false} rot={-2 + Math.sin(step(t, 8) * 3) * 0.6}>
              {[['Claude', 'red', 6], ['ChatGPT', 'teal', 8]].map(([n, tone, i], k) => (
                <div key={k} style={{ position: 'absolute', left: 130 + k * 240, top: 12, width: 220, height: 40, borderRadius: '12px 12px 0 0', background: k === 1 ? '#fff' : '#E4E4E4', transform: `translateY(${(1 - pop(t, ws(i as number) - 0.04, 0.3)) * 50}px)`, opacity: ramp(t, ws(i as number) - 0.05, 0.1) }}>
                  <div style={{ position: 'absolute', left: 16, top: 12, width: 16, height: 16, borderRadius: 4, background: grad(tone as Tone) }} />
                  <Label x={42} y={7} size={24} weight={600} color={C.ink}>{n as string}</Label>
                </div>
              ))}
              <div style={{ position: 'absolute', left: 30, top: 84, width: 700, height: 46, borderRadius: 23, background: '#E9E9E9', opacity: ramp(t, ws(11) - 0.1, 0.15) }}>
                <div style={{ position: 'absolute', left: 22, top: 17, width: 260 * c01((t - ws(11)) / 0.6), height: 12, borderRadius: 6, background: '#9C9C9C' }} />
              </div>
              <Bars x={60} y={170} w={560} rows={7} p={c01((t - ws(8)) / 1.4)} seed="br" gap={38} />
            </Win>
            <Dots x={780} y={330} o={ramp(t, ws(7), 0.2)} />
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(12, 15, 46, 'or through their own'), L(16, 17, 160, 'Native App')]} />
            <div style={{ position: 'absolute', left: 1400, top: 690, width: 340, height: 640, transform: `scale(${pop(t, ws(16) - 0.05, 0.36)}) rotate(${4 + Math.sin(step(t, 8) * 4)}deg)`, transformOrigin: '50% 80%' }}>
              <Pix x={0} y={0} w={340} h={640} tone="ink" r={46} cell={42} seed="ph" />
              <div style={{ position: 'absolute', left: 20, top: 26, width: 300, height: 588, borderRadius: 30, background: '#F2FBF7' }} />
              {[['red', 0], ['teal', 1]].map(([tone, k]) => (
                <div key={k as number} style={{ position: 'absolute', left: 56 + (k as number) * 128, top: 120, transform: `scale(${pop(t, ws(17) + (k as number) * 0.12, 0.3)})` }}>
                  <Pix x={0} y={0} w={100} h={100} tone={tone as Tone} r={24} cell={25} seed={`ap${k}`} />
                </div>
              ))}
              <Bars x={56} y={300} w={220} rows={5} p={c01((t - ws(17)) / 1)} seed="ph" gap={40} />
            </div>
            <Label x={1180} y={1380} size={28} weight={500} color={C.mid} o={ramp(t, ws(18), 0.2)}>which is fine. It's not a bad setup.</Label>
          </>
        );
      }}
    </Card>

    {/* SERIES IDENT */}
    <Ident t={t} from={WIN.ident[0]} to={WIN.ident[1]} pub={PUB} episode="02" at={{ come: WIN.ident[0] + 0.3, office: WIN.ident[0] + 0.65, discuss: WIN.ident[0] + 1.0 }} />

    {/* CONTROL. "but it doesn't give you full control" */}
    <Card t={t} from={WIN.control[0]} to={WIN.control[1]} drift={[6, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={330} lines={[L(26, 30, 46, "but it doesn't give you"), L(31, 31, 210, 'Full', C.redText), L(32, 32, 210, 'Control', C.redText)]} />
          {[0, 1, 2].map((k) => (
            <React.Fragment key={k}>
              <div style={{ position: 'absolute', left: 140 + k * 250, top: 960, width: 16, height: 360, borderRadius: 8, background: '#DADADA' }} />
              <Pix x={100 + k * 250} y={1140 - k * 70} w={96} h={56} tone="ink" r={12} cell={28} seed={`sl${k}`} />
            </React.Fragment>
          ))}
          <div style={{ position: 'absolute', left: 70, top: 1120, width: 780 * eOut(ramp(t, ws(31), 0.3)), height: 26, background: grad('red', 90), transform: 'rotate(-14deg)', transformOrigin: '0 50%' }} />
        </>
      )}
    </Card>
    <Meme t={t} from={WIN.anyay[0]} to={WIN.anyay[1]} name="anyay" small="Browser tab users:" big={'Mere saath\nanyay hua hai'} />

    {/* BOTH. "ChatGPT for image generation, but Fable 5.2 or Opus 5.5 is better at automations, and I want to use both" */}
    <Card t={t} from={WIN.both[0]} to={WIN.both[1]} drift={[6, -4]}
      cam={[{ at: 0, x: 0, y: 0 }, { at: ws(54) - WIN.both[0] - 0.1, x: 1080, y: 0, d: 0.45 }, { at: ws(68) - WIN.both[0] - 0.05, x: 540, y: 1520, d: 0.55 }]}>
      {() => {
        const asm = (t - ws(47)) / 1.3;
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(42, 44, 46, 'I want to use'), L(45, 45, 160, 'ChatGPT', C.tealText), L(46, 46, 46, 'because'), L(47, 47, 130, 'Image'), L(48, 48, 130, 'Generation')]} />
            <div style={{ position: 'absolute', left: 300, top: 930, width: 480, height: 480, background: '#F3F3F3' }} />
            {SPR.pic.flatMap((rowStr, r) => rowStr.split('').map((ch, cc) => {
              const k = r * 10 + cc;
              const p = eOut(c01(step(asm, 14) * 1.6 - random(`px${k}`) * 0.9));
              const ox = (random(`pxx${k}`) - 0.5) * 700, oy = 400 + random(`pxy${k}`) * 300;
              return <div key={k} style={{ position: 'absolute', left: 300 + cc * 48 + ox * (1 - p), top: 930 + r * 48 + oy * (1 - p), width: 48.5, height: 48.5, background: PICMAP[ch], opacity: c01(p * 3) }} />;
            }))}
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(54, 57, 46, 'but I understand that'), L(58, 58, 150, 'Fable 5.2'), L(59, 59, 46, 'or'), L(60, 60, 150, 'Opus 5.5'), L(61, 66, 46, 'is better at some part of'), L(67, 67, 120, 'Automations', C.redText)]} />
            <Gear x={1520} y={1240} r={110} t={t} tone="red" p={pop(t, ws(67) - 0.05, 0.35)} />
            <Gear x={1730} y={1130} r={60} t={-t} tone="gold" p={pop(t, ws(67) + 0.1, 0.35)} />
            <Say t={t} words={WORDS} x={640} y={1820} lines={[L(68, 72, 46, 'and I want to use'), L(73, 73, 240, 'Both', C.tealText)]} />
            <Block x={660} y={2300} w={380} h={200} p={pop(t, ws(73) - 0.03, 0.3)} tone="teal" label="ChatGPT" size={46} rot={-4} />
            <Block x={1120} y={2300} w={380} h={200} p={pop(t, ws(73) + 0.1, 0.3)} tone="red" label="Claude" size={46} rot={4} />
            <Label x={1080} y={2340} align="center" size={110} weight={800} color={C.ink} o={ramp(t, ws(73) + 0.15, 0.15)}>+</Label>
          </>
        );
      }}
    </Card>

    {/* LOCAL. "make a local setup, local as in your machine. Store all the code, everything inside your computer" */}
    <Card t={t} from={WIN.local[0]} to={WIN.local[1]} drift={[6, -4]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(95) - WIN.local[0] - 0.08, x: 0, y: 1400, d: 0.5 }]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={300} lines={[L(82, 87, 46, 'Firstly, you need to make a'), L(88, 88, 180, 'Local', C.tealText), L(89, 89, 180, 'Setup'), L(90, 94, 46, 'local as in your machine')]} />
          <Laptop x={230} y={940} w={600} p={pop(t, ws(90) - 0.05, 0.4)}>
            <Label x={278} y={130} align="center" size={44} weight={800} color={C.tealDeep} o={ramp(t, ws(94), 0.2)}>your machine</Label>
          </Laptop>
          <Say t={t} words={WORDS} x={100} y={1700} lines={[L(95, 98, 46, 'You need to store'), L(99, 101, 140, 'All the Code'), L(102, 104, 46, 'everything inside your'), L(105, 105, 170, 'Computer', C.tealText)]} />
          <Pix x={330} y={2420} w={420} h={300} tone="teal" r={26} cell={50} seed="box" o={ramp(t, ws(95), 0.2)} />
          <Label x={540} y={2540} align="center" size={44} weight={800} color="#fff" o={ramp(t, ws(95), 0.2)}>your computer</Label>
          {[0, 1, 2, 3].map((k) => {
            const q = eInOut(c01((step(t, 15) - ws(101 + (k > 1 ? 1 : 0)) - k * 0.12) / 0.5));
            return <Block key={k} x={lerp(-40 + k * 60, 380 + k * 70, q)} y={lerp(2260 - k * 40, 2470, q)} w={130} h={90} p={c01((1 - q) * 4) * (t > ws(101) - 0.05 ? 1 : 0)} tone={k % 2 ? 'gold' : 'red'} label={['.py', '.md', '.js', '.env'][k]} size={30} rot={-10 + k * 7} seed={`f${k}`} />;
          })}
          <Label x={100} y={2790} size={30} weight={600} color={C.redText} o={ramp(t, ws(107), 0.2)}>this is what VS Code allows</Label>
        </>
      )}
    </Card>

    {/* FREE. "It's a free code editor which takes in extensions." */}
    <Card t={t} from={WIN.free[0]} to={WIN.free[1]} drift={[6, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={290} lines={[L(110, 111, 46, "It's a"), L(112, 112, 240, 'Free', C.tealText), L(113, 114, 140, 'Code Editor'), L(115, 118, 46, 'which takes in extensions')]} />
          <Win x={140} y={950} w={620} h={400} p={pop(t, ws(113) - 0.05, 0.35)} title="VS Code" rot={-2}>
            <Bars x={40} y={100} w={300} rows={7} p={c01((t - ws(113)) / 1)} seed="fr" gap={36} />
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ position: 'absolute', left: 410, top: 96 + k * 92, width: 170, height: 72, borderRadius: 14, border: `4px dashed ${k === 0 && t > ws(118) ? 'transparent' : '#6A6A6A'}`, opacity: ramp(t, ws(116) + k * 0.08, 0.12) }} />
            ))}
          </Win>
          <Block x={lerp(780, 552, eInOut(c01((step(t, 15) - ws(118) + 0.1) / 0.4)))} y={1046} w={170} h={72} p={pop(t, ws(117), 0.25)} tone="red" label="ext" size={30} />
        </>
      )}
    </Card>
    <Proof t={t} from={WIN.pfree[0]} to={WIN.pfree[1]} src="vscode/proof/free.png" data={P.free} hi={HI.free} tag="code.visualstudio.com  ·  VS Code FAQ" />

    {/* EXT. "Claude Code works as an extension, Codex" */}
    <Card t={t} from={WIN.ext[0]} to={WIN.ext[1]} drift={[6, -4]}>
      {() => {
        const dock = eInOut(c01((step(t, 15) - ws(127) + 0.15) / 0.45));
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(122, 123, 150, 'Claude Code', C.redText), L(124, 127, 46, 'works as an extension')]} />
            <Win x={140} y={680} w={640} h={460} p={pop(t, WIN.ext[0] + 0.08, 0.35)} title="VS Code">
              <Bars x={40} y={100} w={260} rows={8} p={c01((t - WIN.ext[0]) / 1.4)} seed="ex" gap={38} o={0.5} />
              <div style={{ position: 'absolute', left: 350, top: 100, width: 250, height: 96, borderRadius: 18, border: `4px dashed ${dock > 0.95 ? 'transparent' : '#6A6A6A'}` }} />
              <div style={{ position: 'absolute', left: 350, top: 222, width: 250, height: 96, borderRadius: 18, border: `4px dashed ${t > ws(128) ? 'transparent' : '#6A6A6A'}` }} />
            </Win>
            <Block x={lerp(-260, 490, dock)} y={780} w={250} h={96} p={pop(t, ws(122) - 0.05, 0.3)} tone="red" label="Claude Code" size={30} rot={lerp(-12, 0, dock)} />
            <Block x={490} y={902} w={250} h={96} p={pop(t, ws(128) - 0.04, 0.3)} tone="teal" label="Codex" size={34} />
            <Say t={t} words={WORDS} x={100} y={1210} lines={[L(128, 128, 130, 'Codex', C.tealText)]} />
          </>
        );
      }}
    </Card>
    <Proof t={t} from={WIN.pcodex[0]} to={WIN.pcodex[1]} src="vscode/proof/codex.png" data={P.codex} hi={HI.codex} tag="developers.openai.com  ·  Codex pricing" />

    {/* EXT2. "OpenRouter with an API key, and you can connect all of them together to create automations" */}
    <Card t={t} from={WIN.ext2[0]} to={WIN.ext2[1]} drift={[6, -4]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(137) - WIN.ext2[0] - 0.1, x: 1080, y: 0, d: 0.45 }]}>
      {() => {
        const nodes: [number, number, Tone, string][] = [[1260, 760, 'red', 'Claude Code'], [1740, 760, 'teal', 'Codex'], [1500, 1150, 'gold', 'OpenRouter']];
        const wire = c01((t - ws(140)) / 0.8);
        const hub = pop(t, ws(149) - 0.05, 0.35);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(132, 132, 150, 'OpenRouter', C.goldDeep), L(133, 135, 46, 'with an API'), L(136, 136, 150, 'Key')]} />
            <Block x={150} y={880} w={420} h={170} p={pop(t, ws(132) + 0.35, 0.3)} tone="gold" label="OpenRouter" size={46} rot={-3} />
            <div style={{ position: 'absolute', left: 520, top: 1150, transform: `scale(${pop(t, ws(136) - 0.04, 0.3)}) rotate(${-18 + Math.sin(step(t, 8) * 3) * 4}deg)`, transformOrigin: '20% 50%' }}>
              <Sprite rows={SPR.key} map={KEYMAP} x={0} y={0} px={22} style={{ position: 'relative' }} />
            </div>
            <Label x={150} y={1240} size={28} weight={600} color={C.mid} o={ramp(t, ws(136), 0.2)}>Claude Code: your Claude plan</Label>
            <Label x={150} y={1284} size={28} weight={600} color={C.mid} o={ramp(t, ws(136) + 0.1, 0.2)}>Codex: your ChatGPT plan</Label>
            <Label x={150} y={1328} size={28} weight={600} color={C.mid} o={ramp(t, ws(136) + 0.2, 0.2)}>OpenRouter: an API key</Label>
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(137, 140, 46, 'and you can connect'), L(141, 143, 46, 'all of them'), L(144, 144, 170, 'Together', C.tealText)]} />
            <svg width={2160} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
              {nodes.map(([x, y], k) => {
                const hx = 1500, hy = 960;
                return <line key={k} x1={x + 100} y1={y + 45} x2={lerp(x + 100, hx, wire)} y2={lerp(y + 45, hy, wire)} stroke={C.ink} strokeWidth={7} strokeDasharray="4 14" strokeLinecap="round" />;
              })}
            </svg>
            {nodes.map(([x, y, tone, n], k) => <Block key={k} x={x - 30} y={y} w={260} h={90} p={pop(t, ws(140) - 0.3 + k * 0.1, 0.3)} tone={tone} label={n} size={28} />)}
            <Gear x={1500} y={980} r={70} t={t} tone="ink" p={hub} />
            <Say t={t} words={WORDS} x={1180} y={1290} lines={[L(145, 149, 40, 'if you want to create'), L(150, 150, 110, 'Automations')]} />
          </>
        );
      }}
    </Card>
    <Meme t={t} from={WIN.level[0]} to={WIN.level[1]} name="level" small="One editor, every model:" big={'Ab level sabke\nniklenge'} />

    {/* INSTALL. Four steps. */}
    <Card t={t} from={WIN.install[0]} to={WIN.install[1]} drift={[4, -6]}>
      {() => {
        const row = (y: number, n: number, at: number, body: React.ReactNode) => (
          <React.Fragment key={n}>
            <div style={{ position: 'absolute', left: 96, top: y, width: 104, height: 104, transform: `scale(${pop(t, at - 0.06, 0.3)})` }}>
              <Pix x={0} y={0} w={104} h={104} tone={n === 4 ? 'teal' : 'ink'} r={22} cell={26} seed={`n${n}`} />
              <Label x={52} y={20} align="center" size={56} weight={800} color="#fff">{n}</Label>
            </div>
            {body}
          </React.Fragment>
        );
        const typed = t < ws(185) ? 'Claude Code' : t < ws(186) ? 'Codex' : 'OpenRouter';
        const tk = t < ws(185) ? ws(183) : t < ws(186) ? ws(185) : ws(186);
        const nch = Math.floor(c01((t - tk) / 0.35) * typed.length);
        return (
          <>
            <Label x={100} y={262} size={28} weight={700} color={C.tealText} o={ramp(t, WIN.install[0] + 0.1, 0.2)} style={{ letterSpacing: '0.18em' }}>THE SETUP</Label>
            {row(330, 1, ws(156), <>
              <Say t={t} words={WORDS} x={230} y={326} lines={[L(156, 158, 40, 'go to Chrome,'), L(159, 161, 84, 'Download VS Code')]} />
              {['Windows', 'Mac'].map((n, k) => (
                <div key={n} style={{ position: 'absolute', left: 232 + k * 180, top: 470, padding: '8px 18px', borderRadius: 20, background: '#EFEFEF', fontFamily: FONT, fontSize: 26, fontWeight: 600, color: C.ink, transform: `scale(${pop(t, ws(k ? 173 : 171) - 0.03, 0.25)})` }}>{n}</div>
              ))}
            </>)}
            {row(600, 2, ws(175), <Say t={t} words={WORDS} x={230} y={596} lines={[L(175, 175, 40, 'open the'), L(176, 177, 84, 'Extensions Tab')]} />)}
            {row(840, 3, ws(182), <>
              <Say t={t} words={WORDS} x={230} y={836} lines={[L(182, 182, 40, 'type your pick')]} />
              <div style={{ position: 'absolute', left: 230, top: 900, width: 600, height: 84, borderRadius: 42, border: `4px solid ${C.ink}`, background: '#fff', opacity: ramp(t, ws(182), 0.12) }}>
                <svg width={40} height={40} viewBox="0 0 40 40" style={{ position: 'absolute', left: 24, top: 20 }}><circle cx={16} cy={16} r={11} fill="none" stroke={C.mid} strokeWidth={5} /><line x1={24} y1={24} x2={36} y2={36} stroke={C.mid} strokeWidth={5} strokeLinecap="round" /></svg>
                <div style={{ position: 'absolute', left: 82, top: 18, fontFamily: FONT, fontSize: 40, fontWeight: 600, color: C.ink, letterSpacing: '-0.02em' }}>{typed.slice(0, nch)}<span style={{ opacity: Math.floor(t * 3) % 2, color: C.teal }}>|</span></div>
              </div>
            </>)}
            {row(1110, 4, ws(192), <>
              <Say t={t} words={WORDS} x={230} y={1106} lines={[L(191, 191, 40, 'and'), L(192, 192, 110, 'Install')]} />
              <Tick x={640} y={1150} p={pop(t, ws(192) + 0.6, 0.3)} s={100} />
            </>)}
            <Dots x={760} y={340} cols={5} rows={3} o={ramp(t, ws(156), 0.2)} />
          </>
        );
      }}
    </Card>
    <Proof t={t} from={WIN.pclaude[0]} to={WIN.pclaude[1]} src="vscode/proof/claude.png" data={P.claude} hi={HI.claude} tag="code.claude.com  ·  Claude Code in VS Code" />

    {/* ICON. "you will see the company's icon on the left or the right side panel. Click on it, and the extension is connected." */}
    <Card t={t} from={WIN.icon[0]} to={WIN.icon[1]} drift={[6, -4]}>
      {() => {
        const leftI = pop(t, ws(210) - 0.04, 0.3), rightI = pop(t, ws(213) - 0.04, 0.3);
        const mv = eInOut(c01((t - ws(217)) / 0.4));
        const click = t > ws(218) ? 1 - 0.2 * Math.max(0, 1 - (t - ws(218)) / 0.15) : 1;
        const on = pop(t, ws(225) - 0.04, 0.3);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={290} lines={[L(202, 205, 46, 'you will see the'), L(206, 206, 140, "Company's"), L(207, 207, 140, 'Icon', C.redText), L(208, 215, 40, 'on the left or the right side panel')]} />
            <Win x={110} y={800} w={770} h={500} p={pop(t, WIN.icon[0] + 0.08, 0.35)} title="VS Code">
              <div style={{ position: 'absolute', left: 0, top: 61, width: 70, bottom: 0, background: '#111' }} />
              <div style={{ position: 'absolute', right: 0, top: 61, width: 70, bottom: 0, background: '#111' }} />
              <div style={{ position: 'absolute', left: 14, top: 90, width: 42, height: 42, borderRadius: 9, background: grad('red'), transform: `scale(${leftI})` }} />
              <div style={{ position: 'absolute', right: 14, top: 90, width: 42, height: 42, borderRadius: 9, background: grad('red'), transform: `scale(${rightI})` }} />
              <Bars x={110} y={110} w={420} rows={8} p={c01((t - WIN.icon[0]) / 1.4)} seed="ic" gap={36} o={on > 0 ? 0.25 : 0.6} />
              <div style={{ position: 'absolute', left: 150, top: 170, transform: `scale(${on})`, opacity: c01(on * 2) }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 28px', borderRadius: 18, background: grad('teal'), color: '#fff', fontFamily: FONT, fontSize: 44, fontWeight: 800 }}>
                  <svg width={44} height={44} viewBox="0 0 100 100"><path d="M 18 52 L 40 74 L 82 28" fill="none" stroke="#fff" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  Connected
                </div>
              </div>
            </Win>
            <Cursor x={lerp(560, 150, mv)} y={lerp(1180, 910, mv)} s={click} />
            <Say t={t} words={WORDS} x={100} y={1330} lines={[L(216, 220, 40, 'and just click on it')]} />
          </>
        );
      }}
    </Card>

    {/* FOLDER. "the left side panel where you can open a folder ... one master folder such as VS Code Projects, keep adding the projects" */}
    <Card t={t} from={WIN.folder[0]} to={WIN.folder[1]} drift={[6, -4]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(242) - WIN.folder[0] - 0.1, x: 1080, y: 0, d: 0.45 }]}>
      {() => {
        const subs = [['social-media-automation', 255], ['client-work', 259], ['rr-video-work', 261]] as const;
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(226, 229, 46, 'you will get the'), L(230, 232, 110, 'Left Side Panel')]} />
            <Win x={110} y={640} w={500} h={700} p={pop(t, WIN.folder[0] + 0.08, 0.35)}>
              <Label x={30} y={84} size={22} weight={700} color="#8A8A8A" style={{ letterSpacing: '0.12em' }}>EXPLORER</Label>
              <div style={{ position: 'absolute', left: 30, top: 140, width: 440, height: 84, borderRadius: 16, background: grad('teal'), transform: `scale(${pop(t, ws(236) - 0.04, 0.3)})` }}>
                <Label x={220} y={22} align="center" size={34} weight={800} color="#fff">Open Folder</Label>
              </div>
              {Array.from({ length: 6 }, (_, k) => (
                <div key={k} style={{ position: 'absolute', left: 40 + (k % 3 ? 30 : 0), top: 270 + k * 62, display: 'flex', gap: 12, alignItems: 'center', opacity: ramp(t, ws(238) + k * 0.08, 0.12) }}>
                  <div style={{ width: 28, height: 22, borderRadius: 4, background: k % 3 ? '#6C6C6C' : C.gold }} />
                  <div style={{ width: 120 + random(`fo${k}`) * 160, height: 13, borderRadius: 7, background: '#9A9A9A' }} />
                </div>
              ))}
            </Win>
            <Cursor x={lerp(820, 400, eInOut(c01((t - ws(235)) / 0.35)))} y={lerp(1100, 800, eInOut(c01((t - ws(235)) / 0.35)))} />
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(242, 244, 46, 'I would suggest'), L(246, 247, 140, 'One Master'), L(248, 248, 140, 'Folder', C.tealText)]} />
            <Folder x={1190} y={720} w={640} h={300} p={pop(t, ws(248) - 0.05, 0.35)} label="VS Code Projects" size={40} />
            {subs.map(([n, i], k) => (
              <div key={n} style={{ position: 'absolute', left: 1250, top: 1060 + k * 92, display: 'flex', alignItems: 'center', gap: 18, transform: `translateX(${(1 - pop(t, ws(i) - 0.04, 0.3)) * -40}px)`, opacity: ramp(t, ws(i) - 0.05, 0.1) }}>
                <div style={{ width: 22, height: 60, borderLeft: `5px solid ${C.soft}`, borderBottom: `5px solid ${C.soft}`, marginTop: -40 }} />
                <Pix x={0} y={0} w={54} h={42} tone="gold" r={8} cell={21} seed={`sf${k}`} style={{ position: 'relative' }} />
                <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 600, color: C.ink, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{n}</div>
              </div>
            ))}
          </>
        );
      }}
    </Card>

    {/* REUSE. "a social media automation project ... a new folder for a new client, and you want to use the same code" */}
    <Card t={t} from={WIN.reuse[0]} to={WIN.reuse[1]} drift={[6, -4]}>
      {() => {
        const cp = eInOut(c01((step(t, 15) - ws(316)) / 0.7));
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(277, 278, 46, 'for example'), L(282, 283, 140, 'Social Media'), L(284, 285, 46, 'automation project')]} />
            <Folder x={100} y={760} w={360} h={300} p={pop(t, ws(282) - 0.05, 0.35)} label="social-media" size={28}>
              <div style={{ position: 'absolute', left: 30, top: 80, width: 300, height: 120 }}><Bars x={0} y={0} w={240} rows={4} p={c01((t - ws(291)) / 0.9)} seed="sm" gap={28} /></div>
            </Folder>
            <Folder x={520} y={760} w={360} h={300} p={pop(t, ws(302) - 0.05, 0.35)} tone="teal" label="new-client" size={28}>
              <div style={{ position: 'absolute', left: 30, top: 80, width: 300, height: 120, opacity: cp }}><Bars x={0} y={0} w={240} rows={4} p={1} seed="sm" gap={28} /></div>
            </Folder>
            {cp > 0 && cp < 1 ? <div style={{ position: 'absolute', left: lerp(130, 550, cp), top: 840 - Math.sin(cp * Math.PI) * 160, width: 300, height: 120 }}><Bars x={0} y={0} w={240} rows={4} p={1} seed="sm" gap={28} /></div> : null}
            <Say t={t} words={WORDS} x={520} y={1080} lines={[L(308, 311, 40, 'for a new client')]} />
            <Say t={t} words={WORDS} x={100} y={1180} lines={[L(313, 317, 46, 'and you want to use the'), L(318, 319, 140, 'Same Code', C.tealText)]} />
          </>
        );
      }}
    </Card>

    {/* THE THREE PANELS */}
    <Card t={t} from={WIN.left[0]} to={WIN.left[1]} drift={[4, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={300} lines={[L(333, 336, 46, 'on the left side'), L(339, 339, 150, 'Folders', C.tealText), L(340, 345, 46, 'structured, your code is shown')]} />
          <Editor t={t} x={90} y={700} focus="left" p={pop(t, WIN.left[0] + 0.08, 0.35)} at={{ tree: ws(339) - 0.1, code: ws(343) }} />
        </>
      )}
    </Card>
    <Card t={t} from={WIN.center[0]} to={WIN.center[1]} drift={[4, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={290} lines={[L(350, 354, 46, 'and in the center part'), L(366, 369, 46, 'that becomes your'), L(370, 370, 150, 'Chat', C.tealText), L(371, 375, 40, 'where you write the prompt')]} />
          <Editor t={t} x={90} y={700} focus="center" p={pop(t, WIN.center[0] + 0.08, 0.35)} at={{ tree: WIN.center[0] - 10, chips: [ws(358), ws(360), ws(362), ws(363)], prompt: ws(373), reply: ws(378) }} />
        </>
      )}
    </Card>
    <Card t={t} from={WIN.right[0]} to={WIN.right[1]} drift={[4, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={300} lines={[L(393, 394, 46, 'whatever output'), L(409, 409, 170, 'Preview', C.tealText), L(411, 414, 46, 'what is the code')]} />
          <Editor t={t} x={90} y={700} focus="right" p={pop(t, WIN.right[0] + 0.08, 0.35)} at={{ tree: WIN.right[0] - 10, chips: [0, 0, 0, 0], prompt: 0, reply: 0, files: [ws(401), ws(404), ws(406)] }} />
        </>
      )}
    </Card>
    <Card t={t} from={WIN.one[0]} to={WIN.one[1]} drift={[4, -4]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={300} lines={[L(418, 421, 46, 'really helps staying everything'), L(422, 422, 46, 'in'), L(423, 424, 180, 'One Place', C.tealText)]} />
          <Editor t={t} x={90} y={760} s={0.94 + 0.06 * eOut(ramp(t, WIN.one[0], 0.5))} at={{ tree: 0, chips: [0, 0, 0, 0], prompt: 0, reply: 0, files: [0, 0, 0] }} />
          {[['files', 160], ['chat', 405], ['preview', 705]].map(([n, x], k) => (
            <Label key={k} x={(x as number) + 90} y={1390} align="center" size={30} weight={700} color={C.mid} o={ramp(t, ws(423) + k * 0.1, 0.2)}>{n as string}</Label>
          ))}
        </>
      )}
    </Card>

    {/* ALT. "it is not mandatory. Other companies, other extensions, other code editors, OpenCode and a lot more." */}
    <Card t={t} from={WIN.alt[0]} to={WIN.alt[1]} drift={[6, -4]}>
      {() => {
        const tiles: [string, number, Tone][] = [['other companies', 443, 'ink'], ['other extensions', 445, 'gold'], ['other editors', 448, 'red'], ['OpenCode', 453, 'teal']];
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(436, 438, 46, 'but it is not'), L(439, 439, 150, 'Mandatory', C.redText)]} />
            {tiles.map(([n, i, tone], k) => (
              <Block key={k} x={100 + (k % 2) * 410} y={700 + Math.floor(k / 2) * 300} w={370} h={250} p={pop(t, ws(i) - 0.05, 0.3)} tone={tone} label={n} size={k === 3 ? 48 : 36} rot={(k % 2 ? 2 : -2) + Math.sin(step(t, 8) * 3 + k)} seed={`al${k}`} />
            ))}
            <Say t={t} words={WORDS} x={100} y={1330} lines={[L(454, 457, 70, '+ a lot more', C.mid)]} />
          </>
        );
      }}
    </Card>

    {/* WHY. "it helped me connect to all of my LLMs, all of my API keys, and everything is inside my own computer" */}
    <Card t={t} from={WIN.why[0]} to={WIN.why[1]} drift={[6, -4]}>
      {() => {
        const into = eInOut(c01((step(t, 15) - ws(502)) / 0.6));
        const llm: [string, Tone][] = [['Claude', 'red'], ['ChatGPT', 'teal'], ['Gemini', 'gold']];
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(484, 487, 46, 'because it helped me'), L(488, 488, 160, 'Connect', C.tealText), L(489, 493, 46, 'to all of my LLMs,'), L(494, 498, 46, 'all of my API keys')]} />
            <Laptop x={260} y={1000} w={560} p={pop(t, WIN.why[0] + 0.1, 0.4)}>
              <Label x={258} y={120} align="center" size={40} weight={800} color={C.tealDeep} o={ramp(t, ws(503), 0.2)}>my computer</Label>
            </Laptop>
            {llm.map(([n, tone], k) => (
              <Block key={k} x={lerp(110 + k * 280, 380 + k * 40, into)} y={lerp(720, 1110, into)} w={240} h={90} p={pop(t, ws(493) - 0.1 + k * 0.1, 0.3) * (1 - into)} tone={tone} label={n} size={30} rot={-4 + k * 4} />
            ))}
            {[0, 1].map((k) => (
              <div key={k} style={{ position: 'absolute', left: lerp(560 + k * 170, 480 + k * 40, into), top: lerp(870, 1180, into), transform: `scale(${pop(t, ws(497 + k) - 0.04, 0.3) * (1 - into)}) rotate(${-14 + k * 20}deg)` }}>
                <Sprite rows={SPR.key} map={KEYMAP} x={0} y={0} px={13} style={{ position: 'relative' }} />
              </div>
            ))}
            <Say t={t} words={WORDS} x={100} y={1430} lines={[L(499, 505, 40, 'and everything is inside my own computer')]} />
          </>
        );
      }}
    </Card>

    {/* PART 2. "This is a two-part video. This was the first part. The second part: your first automation. CLAUDE.md, references, API keys" */}
    <Card t={t} from={WIN.part2[0]} to={WIN.part2[1]} drift={[6, -4]}
      cam={[{ at: 0, x: 0, y: 0 }, { at: ws(534) - WIN.part2[0] - 0.1, x: 1080, y: 0, d: 0.45 }, { at: ws(553) - WIN.part2[0] - 0.1, x: 1080, y: 1300, d: 0.5 }]}>
      {() => {
        const rows: [string, number, Tone][] = [['CLAUDE.md', 558, 'red'], ['references/', 560, 'gold'], ['.env   API keys', 562, 'teal']];
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(524, 526, 46, 'this is a'), L(527, 528, 160, 'Two-part'), L(528, 528, 46, 'video')]} />
            <div style={{ position: 'absolute', left: 100, top: 820, transform: `scale(${pop(t, ws(529) - 0.04, 0.3)}) rotate(-3deg)` }}>
              <Block x={0} y={0} w={370} h={280} p={1} tone="teal" label="PART 1" size={64} />
              <Tick x={270} y={-40} p={pop(t, ws(532) - 0.04, 0.3)} s={110} />
              <Label x={20} y={300} size={30} weight={600} color={C.tealText}>today</Label>
            </div>
            <div style={{ position: 'absolute', left: 510, top: 820, transform: `scale(${pop(t, ws(532) + 0.15, 0.3)}) rotate(3deg)` }}>
              <Block x={0} y={0} w={370} h={280} p={1} tone="red" label="PART 2" size={64} />
              <Label x={20} y={300} size={30} weight={600} color={C.redText}>tomorrow</Label>
            </div>
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(534, 537, 46, 'the second part is'), L(543, 545, 46, 'create your first'), L(546, 546, 150, 'Automation', C.redText)]} />
            <Gear x={1520} y={1050} r={120} t={t} tone="red" p={pop(t, ws(546) - 0.05, 0.35)} />
            <Gear x={1740} y={940} r={64} t={-t} tone="teal" p={pop(t, ws(546) + 0.1, 0.35)} />
            <Say t={t} words={WORDS} x={1180} y={1600} lines={[L(553, 557, 46, 'where you can see the'), L(558, 558, 150, 'CLAUDE.md')]} />
            <Folder x={1180} y={1990} w={420} h={130} p={pop(t, ws(553), 0.3)} label="my-project" size={30} />
            {rows.map(([n, i, tone], k) => (
              <div key={n} style={{ position: 'absolute', left: 1240, top: 2160 + k * 100, display: 'flex', alignItems: 'center', gap: 20, transform: `translateX(${(1 - pop(t, ws(i) - 0.04, 0.3)) * -40}px)`, opacity: ramp(t, ws(i) - 0.05, 0.1) }}>
                <Pix x={0} y={0} w={64} h={64} tone={tone} r={12} cell={21} seed={`p2${k}`} style={{ position: 'relative' }} />
                <div style={{ fontFamily: FONT, fontSize: 46, fontWeight: 700, color: C.ink, letterSpacing: '-0.03em', whiteSpace: 'pre' }}>{n}</div>
              </div>
            ))}
          </>
        );
      }}
    </Card>

    {/* AUTO. "every time you open VS Code or a new folder, all of this will be automatically created" */}
    <Card t={t} from={WIN.auto[0]} to={WIN.auto[1]} drift={[6, -4]}>
      {() => {
        const files: [string, Tone][] = [['CLAUDE.md', 'red'], ['references/', 'gold'], ['.env', 'teal'], ['skills/', 'ink']];
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(572, 577, 46, 'every time you open VS Code'), L(578, 578, 46, 'or'), L(579, 581, 120, 'a New Folder')]} />
            <Folder x={110} y={700} w={620} h={160} p={pop(t, ws(580) - 0.05, 0.35)} label="new-folder" size={36} />
            {files.map(([n, tone], k) => {
              const q = pop(t, ws(590) + k * 0.12, 0.3);
              return (
                <div key={n} style={{ position: 'absolute', left: 170, top: 900 + k * 96, display: 'flex', alignItems: 'center', gap: 20, transform: `translateY(${(1 - c01(q)) * -60}px) scale(${0.6 + 0.4 * q})`, transformOrigin: '0 50%', opacity: c01(q * 2) }}>
                  <Pix x={0} y={0} w={60} h={60} tone={tone} r={12} cell={20} seed={`au${k}`} style={{ position: 'relative' }} />
                  <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 700, color: C.ink, letterSpacing: '-0.03em' }}>{n}</div>
                </div>
              );
            })}
            <Say t={t} words={WORDS} x={100} y={1310} lines={[L(590, 591, 120, 'Auto Created', C.tealText)]} />
          </>
        );
      }}
    </Card>

    <Meme t={t} from={WIN.paisa[0]} to={WIN.paisa[1]} name="paisa" small="Coding it again from scratch:" big={'Paisa\nbarbad'} />

    {/* TOKENS. "you can just replicate the project and save your tokens" */}
    <Card t={t} from={WIN.tokens[0]} to={WIN.tokens[1]} drift={[4, -4]}>
      {() => {
        const run = c01((t - ws(620)) / 0.9);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(613, 615, 46, 'you can just'), L(616, 616, 150, 'Replicate'), L(617, 618, 46, 'the project')]} />
            <Folder x={110} y={700} w={330} h={220} p={pop(t, WIN.tokens[0] + 0.05, 0.3)} label="their project" size={28} />
            <Folder x={lerp(110, 540, eInOut(c01((step(t, 15) - ws(616)) / 0.5)))} y={700} w={330} h={220} p={pop(t, ws(616) - 0.04, 0.3)} tone="teal" label="yours" size={28} />
            {[{ n: 'from scratch', tone: 'red' as Tone, v: 1, y: 990 }, { n: 'replicated', tone: 'teal' as Tone, v: 0.18, y: 1130 }].map((b) => (
              <React.Fragment key={b.n}>
                <Label x={104} y={b.y} size={28} weight={600} color={C.ink} o={ramp(t, ws(619), 0.2)}>{b.n}</Label>
                <div style={{ position: 'absolute', left: 104, top: b.y + 42, width: 760, height: 56, background: '#EFEFEF', opacity: ramp(t, ws(619), 0.2) }} />
                <Pix x={104} y={b.y + 42} w={Math.max(6, 760 * c01(run * b.v * 1.02))} h={56} tone={b.tone} cell={28} seed={b.n} />
              </React.Fragment>
            ))}
            <Say t={t} words={WORDS} x={100} y={1270} lines={[L(620, 621, 40, 'save your'), L(622, 622, 130, 'Tokens', C.tealText)]} />
          </>
        );
      }}
    </Card>
  </>
);

const Pins: React.FC<{ t: number }> = ({ t }) => (
  <>
    <Pin t={t} from={PINS.diff[0]} to={PINS.diff[1]} kicker="THE DIFFERENCE">Mostly the UI,<br />and a few features.</Pin>
    <Pin t={t} from={PINS.office[0]} to={PINS.office[1]} kicker="EPISODE 02">Almost at the office.</Pin>
    <Pin t={t} from={PINS.tomorrow[0]} to={PINS.tomorrow[1]} kicker="PART 2">Tomorrow: your first automation.</Pin>
  </>
);

export const VsCodeReel: React.FC = () => (
  <WalkFilm pub={PUB} total={TOTAL_SECONDS} caps={CAPS} zooms={ZOOMS} covered={COVERED} inserts={(t) => <Inserts t={t} />} pins={(t) => <Pins t={t} />} />
);

