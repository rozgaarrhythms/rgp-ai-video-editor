import React from 'react';
import { random } from 'remotion';
import { CAPS, PUB, TOTAL_SECONDS, WORDS } from './data';
import { COVERED, HI, WIN, ZOOMS, ws } from './plan';
import {
  C, Card, Dots, FONT, Ident, Label, Line, Meme, Pin, Pix, Plate, Proof, ProofData, Say, Sprite, Tone, WalkFilm, back, c01, eInOut, eOut, grad, lerp, pop, ramp, step, walkFrames,
} from '../Walk/kit';

/*
 * EP1 of "Come walk with me to the office while we discuss AI": Mischief 1, the video model whose
 * tuning was discovered on living neurons. Type 9. Every card below speaks the words he is saying
 * (Say takes word indices from data.ts), so the type cannot drift off the voice.
 */

export const MISCHIEF_FRAMES = walkFrames(TOTAL_SECONDS);

const L = (a: number, b: number, size: number, text?: string, tone?: string): Line => ({ i: [a, b], size, text, tone });
const P: Record<string, ProofData> = {
  launch: { w: 1280, h: 3000, rects: [[412, 951, 754, 39], [75, 999, 756, 39]] },
  nda: { w: 1280, h: 3000, rects: [[551, 1318, 530, 39], [75, 1366, 253, 39]] },
  router: { w: 1280, h: 3000, rects: [] },
  aws: { w: 1280, h: 3000, rects: [[300, 1860, 785, 43], [40, 1932, 178, 43]] },
  living: { w: 1280, h: 3000, rects: [[464, 2423, 737, 37], [43, 2472, 441, 37]] },
};

/* ---------------------------------------------------------------- drawn parts */
/** A cell that grows its own dendrites. `g` 0..1; held on twos so it twitches the way live cells do. */
const Neuron: React.FC<{ x: number; y: number; r?: number; g: number; seed: string; tone?: Tone; n?: number; len?: number }> = ({ x, y, r = 34, g, seed, tone = 'red', n = 6, len = 150 }) => {
  const gg = c01(g);
  const col = tone === 'red' ? [C.red, C.redDeep] : [C.teal, C.tealDeep];
  return (
    <svg width={1} height={1} style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}>
      <defs><radialGradient id={`n${seed}`} cx="35%" cy="30%"><stop offset="0" stopColor={col[0]} /><stop offset="1" stopColor={col[1]} /></radialGradient></defs>
      {Array.from({ length: n }, (_, k) => {
        const a = (k / n) * Math.PI * 2 + random(`${seed}a${k}`) * 0.7;
        const l = len * (0.6 + random(`${seed}l${k}`) * 0.7);
        const b = a + (random(`${seed}b${k}`) - 0.5) * 1.1;
        const mx = Math.cos(a) * l * 0.55, my = Math.sin(a) * l * 0.55;
        const ex = mx + Math.cos(b) * l * 0.5, ey = my + Math.sin(b) * l * 0.5;
        const fx = mx + Math.cos(b + 0.9) * l * 0.3, fy = my + Math.sin(b + 0.9) * l * 0.3;
        const total = l * 1.4;
        return (
          <g key={k} fill="none" stroke={col[1]} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M 0 0 L ${mx} ${my} L ${ex} ${ey}`} strokeWidth={7} strokeDasharray={total} strokeDashoffset={total * (1 - gg)} />
            <path d={`M ${mx} ${my} L ${fx} ${fy}`} strokeWidth={5} strokeDasharray={l} strokeDashoffset={l * (1 - c01(gg * 1.6 - 0.6))} />
            {gg > 0.92 ? <circle cx={ex} cy={ey} r={7} fill={col[0]} stroke="none" /> : null}
          </g>
        );
      })}
      <circle r={r * back(c01(gg * 3))} fill={`url(#n${seed})`} />
      <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.22 * c01(gg * 3)} fill="#fff" opacity={0.35} />
    </svg>
  );
};

/** A chip: dark body, gold pins on four sides. Children sit on its face. */
const Chip: React.FC<{ x: number; y: number; s: number; p: number; children?: React.ReactNode }> = ({ x, y, s, p, children }) => {
  const pins = Array.from({ length: 7 }, (_, k) => 34 + k * ((s - 68 - 22) / 6));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${0.5 + 0.5 * p})`, opacity: c01(p * 2) }}>
      {pins.flatMap((q, k) => [
        <div key={`t${k}`} style={{ position: 'absolute', left: q, top: -26, width: 22, height: 30, background: grad('gold') }} />,
        <div key={`b${k}`} style={{ position: 'absolute', left: q, top: s - 4, width: 22, height: 30, background: grad('gold') }} />,
        <div key={`l${k}`} style={{ position: 'absolute', left: -26, top: q, width: 30, height: 22, background: grad('gold', 90) }} />,
        <div key={`r${k}`} style={{ position: 'absolute', left: s - 4, top: q, width: 30, height: 22, background: grad('gold', 90) }} />,
      ])}
      <Pix x={0} y={0} w={s} h={s} tone="ink" r={26} cell={42} seed="chip" />
      {children}
    </div>
  );
};

/** A code window: dark block, three dots, bars that type in. */
const Code: React.FC<{ x: number; y: number; w: number; h: number; p: number; rows?: number; rot?: number; o?: number }> = ({ x, y, w, h, p, rows = 6, rot = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, opacity: o }}>
    <Pix x={0} y={0} w={w} h={h} tone="ink" r={22} cell={40} seed="code" />
    {[C.red, C.gold, C.teal].map((col, k) => <div key={k} style={{ position: 'absolute', left: 26 + k * 30, top: 24, width: 18, height: 18, borderRadius: 9, background: col }} />)}
    {Array.from({ length: rows }, (_, k) => {
      const q = c01(p * rows - k);
      const ww = (0.35 + random(`code${k}`) * 0.5) * (w - 90);
      return <div key={k} style={{ position: 'absolute', left: 30 + (k % 3 === 1 ? 34 : 0), top: 74 + k * ((h - 110) / rows), width: ww * q, height: 16, borderRadius: 8, background: k % 3 === 0 ? C.teal : k % 3 === 1 ? '#8FD9BE' : C.gold, opacity: 0.95 }} />;
    })}
  </div>
);

const Tick: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 110 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${p}) rotate(${(1 - p) * -30}deg)` }}>
    <Pix x={0} y={0} w={s} h={s} tone="teal" r={24} cell={28} seed="tick" />
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}><path d="M 26 52 L 44 70 L 76 32" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>
  </div>
);

const SPR = {
  fly: ['....ww....ww....', '...wwww..wwww...', '..wwwwwwwwwwww..', '...www.kk.www...', '.....kkkkkk.....', '....kkrkkrkk....', '....kkkkkkkk....', '...k.kkkkkk.k...', '..k...kkkk...k..', '.k.....kk.....k.'],
  roach: ['..k..........k..', '...k........k...', '....k.rrrr.k....', '..k..rrrrrr..k..', '...krrrrrrrrk...', '....rrdrrdrr....', '..kkrrrrrrrrkk..', '....rrdrrdrr....', '...krrrrrrrrk...', '..k..rrrrrr..k..', '.....k.rr.k.....'],
  bug: ['.......g........', '......ggg.......', '.....g.g.g......', '.......g........', '....tttttt......', '..k.tttttttt.k..', '...ktttkktttk...', '....tttttttt....', '...kttttttttk...', '..k..tttttt..k..'],
  rover: ['.....g..........', '.....k..........', '...kkkkkkk......', '...kwwkwwk......', '...kkkkkkk......', '.tttttttttttt...', '.tttttttttttt...', '.tttttttttttt...', '..kk..kk..kk....', '..kk..kk..kk....'],
  human: ['....kkkkkk....', '....kwkkwk....', '....kkkkkk....', '......kk......', '..tttttttttt..', '..t.tttttt.t..', '..t.tttttt.t..', '..t.tttttt.t..', '....tt..tt....', '....tt..tt....', '....kk..kk....'],
  face: ['..kkkk..', '.kkkkkk.', '.ssssss.', '.skssks.', '.ssssss.', '.ssrrss.', '..ssss..', '.tttttt.'],
  pic: ['bbbbbbbbbb', 'bbbbbbyybb', 'bbbbbyyyyb', 'bbbbbyyyyb', 'bbbbbbyybb', 'bbbgbbbbbb', 'bbgggbbgbb', 'bggggggggb', 'gggggggggg', 'dddddddddd'],
};
const MAP = { k: C.ink, w: '#BFE9D9', r: C.red, d: C.redDeep, t: C.teal, g: C.gold, s: '#E2B98F', b: '#C9EEDF', y: C.gold };
const PICMAP: Record<string, string> = { b: '#C9EEDF', y: C.gold, g: C.teal, d: C.tealDeep };

/* ---------------------------------------------------------------- inserts */
const Inserts: React.FC<{ t: number }> = ({ t }) => (
  <>
    {/* HOOK. "this AI video model was actually developed using human brain cells" */}
    <Card t={t} from={WIN.hook[0]} to={WIN.hook[1]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(9) - WIN.hook[0] - 0.12, x: 1080, y: 0, d: 0.42 }]}>
      {() => {
        const tile = pop(t, ws(7) - 0.05);
        return (
          <>
            <Say t={t} words={WORDS} x={980} y={300} align="right" lines={[L(5, 6, 46, 'this AI'), L(7, 8, 156, 'Video Model')]} />
            <div style={{ position: 'absolute', left: 130, top: 800, width: 700, height: 420, transform: `scale(${tile}) rotate(${-4 + Math.sin(step(t, 8) * 4)}deg)`, transformOrigin: '50% 60%' }}>
              <Pix x={0} y={0} w={700} h={420} tone="teal" r={30} cell={50} seed="tile" />
              <svg width={150} height={150} viewBox="0 0 100 100" style={{ position: 'absolute', left: 275, top: 120 }}><path d="M 26 14 L 86 50 L 26 86 Z" fill="#fff" /></svg>
              <div style={{ position: 'absolute', left: 40, top: 356, width: 620, height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.3)' }} />
              <div style={{ position: 'absolute', left: 40, top: 356, width: 620 * c01((t - ws(7)) / 2.2), height: 14, borderRadius: 7, background: '#fff' }} />
            </div>
            <Dots x={96} y={640} o={ramp(t, ws(6), 0.2)} />
            {Array.from({ length: 9 }, (_, k) => <Pix key={k} x={930 + k * 62} y={1300 - k * 46 - (k % 2) * 30} w={34} h={34} tone={k % 2 ? 'red' : 'teal'} seed={`tr${k}`} cell={34} o={ramp(t, ws(8) + k * 0.03, 0.1)} />)}
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(9, 12, 46, 'was actually developed using'), L(13, 13, 156, 'Human'), L(14, 15, 156, 'Brain Cells', C.redText)]} />
            <Neuron x={1400} y={1010} r={62} g={(step(t, 12) - ws(13)) / 0.9} seed="h1" len={210} n={7} />
            <Neuron x={1760} y={1180} r={46} g={(step(t, 12) - ws(14)) / 0.9} seed="h2" len={170} />
            <Neuron x={1560} y={1330} r={34} g={(step(t, 12) - ws(15)) / 0.8} seed="h3" tone="teal" len={130} n={5} />
            <Dots x={1800} y={900} cols={5} rows={3} o={ramp(t, ws(14), 0.2)} />
          </>
        );
      }}
    </Card>
    <Meme t={t} from={WIN.galat[0]} to={WIN.galat[1]} name="galat" small="Audience be like:" big={'Brain cells?!\nAisa galat kaam?'} />

    {/* SERIES IDENT */}
    <Ident t={t} from={WIN.ident[0]} to={WIN.ident[1]} pub={PUB} episode="01" at={{ come: ws(30), office: ws(36), discuss: ws(37) }} />

    {/* TITLE. "Mischief 1, from the company called" then their own launch page */}
    <Card t={t} from={WIN.title[0]} to={WIN.title[1]} drift={[14, -4]}>
      {() => (
        <>
          <Label x={104} y={300} size={28} weight={700} color={C.redText} o={ramp(t, 11.05, 0.2)} style={{ letterSpacing: '0.18em' }}>TODAY</Label>
          <Plate x={70} y={500} w={690} h={86} p={ramp(t, ws(41) + 0.1, 0.5)} />
          <Say t={t} words={WORDS} x={100} y={350} lines={[L(41, 42, 184, 'Mischief 1'), L(43, 46, 48, 'from the company called')]} />
          {[0, 1, 2].map((k) => {
            const p = pop(t, ws(42) + k * 0.12);
            return (
              <div key={k} style={{ position: 'absolute', left: 110 + k * 175, top: 860 + k * 110, width: 400, height: 260, transform: `scale(${p}) rotate(${-8 + k * 7 + Math.sin(step(t, 8) * 3 + k)}deg)` }}>
                <Pix x={0} y={0} w={400} h={260} tone={k === 1 ? 'red' : 'teal'} r={22} cell={44} seed={`f${k}`} />
                <svg width={90} height={90} viewBox="0 0 100 100" style={{ position: 'absolute', left: 155, top: 85 }}><path d="M 26 14 L 86 50 L 26 86 Z" fill="#fff" opacity={0.92} /></svg>
              </div>
            );
          })}
          <Dots x={720} y={320} o={ramp(t, ws(42), 0.2)} />
        </>
      )}
    </Card>
    <Proof t={t} from={WIN.launch[0]} to={WIN.launch[1]} src="mischief/proof/launch.png" data={P.launch} hi={HI.launch} focus={[640, 1150]} tag="tbc.co  ·  launch release, 30 Oct 2026" />

    {/* GROW. "They've been growing living neurons in a lab, for special computer chips. thousands of electrodes." */}
    <Card t={t} from={WIN.grow[0]} to={WIN.grow[1]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(62) - WIN.grow[0] - 0.12, x: 1080, y: 0, d: 0.45 }]} drift={[8, -5]}>
      {() => {
        const g = (k: number) => (step(t, 12) - ws(59) - k * 0.22) / 1.1;
        const chip = pop(t, ws(64) - 0.08, 0.4);
        const lit = c01((t - ws(66)) / 0.9);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(58, 58, 46, "They've been growing"), L(59, 60, 134, 'Living Neurons'), L(61, 61, 46, 'in a lab')]} />
            <div style={{ position: 'absolute', left: 130, top: 800, width: 640, height: 640, borderRadius: 320, background: 'radial-gradient(circle at 40% 35%, #F2FBF7, #CFEDE1)', border: `8px solid ${C.tealDeep}`, transform: `scale(${pop(t, WIN.grow[0] + 0.1, 0.4)})` }} />
            <Neuron x={330} y={1010} r={40} g={g(0)} seed="g1" len={150} />
            <Neuron x={560} y={1120} r={48} g={g(1)} seed="g2" len={170} n={7} />
            <Neuron x={390} y={1280} r={32} g={g(2)} seed="g3" len={120} tone="teal" />
            <Neuron x={610} y={930} r={28} g={g(3)} seed="g4" len={110} n={5} />
            <Say t={t} words={WORDS} x={2060} y={300} align="right" lines={[L(62, 63, 46, 'for special'), L(64, 65, 126, 'Computer Chips')]} />
            <Chip x={1330} y={760} s={460} p={chip}>
              <svg width={460} height={460} style={{ position: 'absolute', inset: 0 }}>
                {Array.from({ length: 144 }, (_, k) => {
                  const on = random(`el${k}`) < lit;
                  return <circle key={k} cx={64 + (k % 12) * 30.2} cy={64 + Math.floor(k / 12) * 30.2} r={on ? 8 : 5} fill={on ? C.teal : '#4A4A4A'} />;
                })}
              </svg>
            </Chip>
            <Neuron x={1560} y={990} r={22} g={(step(t, 12) - ws(65)) / 0.6} seed="c1" len={90} n={5} />
            <Say t={t} words={WORDS} x={1180} y={1280} lines={[L(66, 67, 46, 'thousands of'), L(68, 68, 120, 'Electrodes', C.tealText)]} />
            <Label x={1700} y={1300} size={26} color={C.mid} o={ramp(t, ws(68), 0.25)}>4,096 on TBC's</Label>
            <Label x={1700} y={1334} size={26} color={C.mid} o={ramp(t, ws(68), 0.25)}>research array</Label>
          </>
        );
      }}
    </Card>

    {/* SOFT. "and translate them into software, to help the AI models." */}
    <Card t={t} from={WIN.soft[0]} to={WIN.soft[1]} drift={[-8, -5]}>
      {() => {
        const draw = c01((t - WIN.soft[0] - 0.1) / 1.2);
        const code = c01((t - ws(80)) / 1.3);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(76, 79, 46, 'and translate them into'), L(80, 80, 170, 'Software', C.tealText)]} />
            {[0, 1, 2].map((r) => {
              const pts = Array.from({ length: 30 }, (_, k) => {
                const spike = random(`sp${r}${k}`) > 0.72 ? -(30 + random(`sh${r}${k}`) * 70) : (random(`sn${r}${k}`) - 0.5) * 8;
                return `${k * 11},${50 + spike}`;
              }).join(' ');
              return (
                <svg key={r} width={330} height={110} style={{ position: 'absolute', left: 84, top: 760 + r * 120, overflow: 'visible' }}>
                  <polyline points={pts} fill="none" stroke={r === 1 ? C.redDeep : C.red} strokeWidth={6} strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - c01(draw * 1.4 - r * 0.2))} />
                </svg>
              );
            })}
            <Label x={104} y={1130} size={26} weight={600} color={C.redText} o={ramp(t, WIN.soft[0] + 0.3, 0.2)}>what the neurons did</Label>
            {[0, 1, 2, 3].map((k) => <Pix key={k} x={432 + k * 16} y={920 + Math.sin(step(t, 10) * 6 + k) * 5} w={12} h={12} tone="red" cell={12} seed={`ar${k}`} o={ramp(t, ws(77) + k * 0.07, 0.1)} />)}
            <Code x={510} y={760} w={370} h={350} p={code} rot={2 + Math.sin(step(t, 8) * 3) * 0.8} o={ramp(t, ws(79), 0.15)} />
            <Say t={t} words={WORDS} x={100} y={1215} lines={[L(81, 83, 46, 'to help the'), L(84, 85, 130, 'AI Models')]} />
            <Dots x={700} y={1260} cols={5} rows={3} o={ramp(t, ws(84), 0.2)} />
          </>
        );
      }}
    </Card>

    {/* KNOBS. "reduce weights of the model, change architecture, change parameters, reducing compute power" */}
    <Card t={t} from={WIN.knobs[0]} to={WIN.knobs[1]} drift={[6, 8]}>
      {() => {
        const row = (y: number, a: number, verb: string, b: number, noun: string, widget: (p: number) => React.ReactNode) => {
          const p = pop(t, ws(a) - 0.04, 0.3);
          return (
            <React.Fragment key={noun}>
              <Say t={t} words={WORDS} x={100} y={y} lines={[L(a, a, 42, verb), L(b, b, 112, noun, C.redText)]} />
              <div style={{ position: 'absolute', left: 760, top: y + 4, width: 120, height: 120, transform: `scale(${p})` }}>{widget(c01((t - ws(b)) / 0.8))}</div>
            </React.Fragment>
          );
        };
        return (
          <>
            <Label x={104} y={270} size={28} weight={700} color={C.mid} o={ramp(t, WIN.knobs[0] + 0.1, 0.2)} style={{ letterSpacing: '0.18em' }}>THE USUAL PLAYBOOK</Label>
            {row(330, 92, 'reduce', 93, 'Weights', (p) => (
              <>
                <div style={{ position: 'absolute', left: 54, top: 0, width: 12, height: 120, background: '#DADADA', borderRadius: 6 }} />
                <Pix x={22} y={lerp(4, 78, eInOut(p))} w={76} h={38} tone="red" r={10} cell={19} seed="k1" />
              </>
            ))}
            {row(610, 97, 'change', 98, 'Architecture', (p) => (
              <>
                {[0, 1, 2].map((k) => <Pix key={k} x={lerp(k * 42, ((k + 1) % 3) * 42, eInOut(p))} y={k === 1 ? 20 : 60} w={36} h={k === 1 ? 80 : 40} tone={k === 1 ? 'red' : 'ink'} r={6} cell={18} seed={`k2${k}`} />)}
              </>
            ))}
            {row(890, 99, 'change', 100, 'Parameters', (p) => (
              <svg width={120} height={120} viewBox="-60 -60 120 120">
                <circle r={52} fill="none" stroke="#DADADA" strokeWidth={12} />
                <circle r={36} fill={C.redDeep} />
                <line x1={0} y1={0} x2={0} y2={-46} stroke={C.red} strokeWidth={12} strokeLinecap="round" transform={`rotate(${-130 + 240 * eInOut(p)})`} />
              </svg>
            ))}
            {row(1170, 101, 'reduce', 102, 'Compute', (p) => (
              <>{[0, 1, 2, 3].map((k) => <Pix key={k} x={k * 30} y={0} w={24} h={120} tone="red" cell={12} seed={`k4${k}`} grow={lerp(0.45 + k * 0.18, 0.25 + (3 - k) * 0.06, eInOut(p))} />)}</>
            ))}
          </>
        );
      }}
    </Card>
    <Meme t={t} from={WIN.lekin[0]} to={WIN.lekin[1]} name="lekin" small="Everyone else:" big={'Lekin ye TBC\nkar kya raha hai?'} />

    {/* PIXELS. "how biological neurons process information and convert them into images ... an image is pixel for a video" */}
    <Card t={t} from={WIN.pixels[0]} to={WIN.pixels[1]} drift={[6, -3]}
      cam={[{ at: 0, x: 0, y: 0 }, { at: ws(119) + 0.2 - WIN.pixels[0], x: 1080, y: 0, d: 0.45 }, { at: ws(124) - WIN.pixels[0], x: 1080, y: 470, d: 0.6 }]}>
      {() => {
        const nodes: [number, number][] = [[150, 1010], [150, 1290], [430, 900], [430, 1150], [430, 1390], [720, 1150]];
        const edges: [number, number][] = [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [4, 5]];
        const fire = (t - ws(117)) * 1.3;
        const asm = (t - ws(120)) / 1.4;
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(114, 114, 46, 'how'), L(115, 115, 142, 'Biological'), L(116, 116, 142, 'Neurons', C.redText), L(117, 118, 46, 'process information')]} />
            <svg width={1080} height={1920} style={{ position: 'absolute', left: 0, top: 0 }}>
              {edges.map(([a, b], k) => {
                const p = c01((t - ws(115) - k * 0.08) / 0.5);
                const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
                const q = (fire - k * 0.13) % 1.2;
                return (
                  <g key={k}>
                    <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={C.tealDeep} strokeWidth={6} />
                    {fire > k * 0.13 && q >= 0 && q <= 1 ? <rect x={lerp(x1, x2, q) - 11} y={lerp(y1, y2, q) - 11} width={22} height={22} fill={C.red} /> : null}
                  </g>
                );
              })}
            </svg>
            {nodes.map(([x, y], k) => <Neuron key={k} x={x} y={y} r={k === 5 ? 50 : 36} g={(step(t, 12) - ws(115) - k * 0.07) / 0.5} seed={`pn${k}`} tone="teal" n={0} />)}
            <Say t={t} words={WORDS} x={2060} y={300} align="right" lines={[L(119, 122, 46, 'and convert them into'), L(123, 123, 170, 'Images', C.tealText)]} />
            <div style={{ position: 'absolute', left: 1290, top: 770, width: 480, height: 480, background: '#F3F3F3' }} />
            {SPR.pic.flatMap((rowStr, r) => rowStr.split('').map((ch, cc) => {
              const k = r * 10 + cc;
              const p = eOut(c01(step(asm, 14) * 1.6 - random(`px${k}`) * 0.9));
              const ox = (random(`pxx${k}`) - 0.5) * 700, oy = 400 + random(`pxy${k}`) * 300;
              return <div key={k} style={{ position: 'absolute', left: 1290 + cc * 48 + ox * (1 - p), top: 770 + r * 48 + oy * (1 - p), width: 48.5, height: 48.5, background: PICMAP[ch], opacity: c01(p * 3) }} />;
            }))}
            <Say t={t} words={WORDS} x={1180} y={1300} lines={[L(126, 128, 46, 'an image is'), L(129, 129, 170, 'Pixels'), L(130, 132, 46, 'for a video')]} />
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ position: 'absolute', left: 1170 + k * 232, top: 1650, transform: `scale(${pop(t, ws(130 + k) - 0.03, 0.28)}) rotate(${-3 + k * 3}deg)`, padding: 10, background: C.ink }}>
                <Sprite rows={SPR.pic} map={PICMAP} x={0} y={0} px={19} style={{ position: 'relative' }} />
              </div>
            ))}
          </>
        );
      }}
    </Card>

    {/* PLUG. "a software adapter plugged into an AI video generation model can actually help with visual consistency, character consistency" */}
    <Card t={t} from={WIN.plug[0]} to={WIN.plug[1]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(158) - WIN.plug[0] - 0.1, x: 1080, y: 0, d: 0.45 }]} drift={[6, -4]}>
      {() => {
        const dock = eInOut(c01((step(t, 15) - ws(151) + 0.1) / 0.45));
        const glow = ramp(t, ws(151) + 0.35, 0.3);
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(148, 149, 46, 'a software'), L(150, 150, 170, 'Adapter', C.redText), L(151, 153, 46, 'plugged into an'), L(154, 157, 88, 'AI Video Model')]} />
            <div style={{ position: 'absolute', left: 330, top: 860, transform: `scale(${pop(t, ws(149), 0.4)})`, transformOrigin: '50% 50%' }}>
              <Pix x={0} y={0} w={540} h={440} tone="teal" r={34} cell={54} seed="model" />
              <div style={{ position: 'absolute', left: -6, top: 150, width: 70, height: 140, background: '#fff', borderRadius: '0 18px 18px 0' }} />
              <Label x={110} y={170} size={54} weight={700} color="#fff">AI video</Label>
              <Label x={110} y={232} size={54} weight={700} color="#fff">model</Label>
              <div style={{ position: 'absolute', inset: 0, width: 540, height: 440, borderRadius: 34, boxShadow: `0 0 0 ${10 * glow}px ${C.gold}`, opacity: glow }} />
            </div>
            <div style={{ position: 'absolute', left: lerp(60, 204, dock), top: 1015, transform: `scale(${pop(t, ws(150) - 0.03, 0.3)})` }}>
              <Pix x={0} y={0} w={130} h={130} tone="red" r={18} cell={26} seed="ad" />
              <Pix x={126} y={15} w={62} h={100} tone="red" r={14} cell={20} seed="ad2" />
            </div>
            <Label x={104} y={1330} size={26} weight={600} color={C.redText} o={ramp(t, ws(152), 0.25)}>adds under 0.1% to the model</Label>
            <Say t={t} words={WORDS} x={1180} y={300} lines={[L(158, 161, 46, 'can actually help with')]} />
            <Tick x={1180} y={420} p={pop(t, ws(162) - 0.03, 0.3)} />
            <Say t={t} words={WORDS} x={1300} y={404} lines={[L(162, 162, 104, 'Visual'), L(163, 163, 46, 'consistency')]} />
            <Tick x={1180} y={660} p={pop(t, ws(164) - 0.03, 0.3)} />
            <Say t={t} words={WORDS} x={1300} y={644} lines={[L(164, 164, 104, 'Character'), L(165, 165, 46, 'consistency')]} />
            {[0, 1, 2, 3].map((k) => (
              <div key={k} style={{ position: 'absolute', left: 1160 + k * 190, top: 1000, transform: `scale(${pop(t, ws(164) + 0.1 + k * 0.09, 0.28)})`, padding: 12, background: C.ink }}>
                <Sprite rows={SPR.face} map={MAP} x={0} y={0} px={18} style={{ position: 'relative', background: k % 2 ? '#F3E9C9' : '#D9F2E8' }} />
              </div>
            ))}
            <Label x={1180} y={1210} size={26} color={C.mid} o={ramp(t, ws(165), 0.25)}>same face, every frame</Label>
          </>
        );
      }}
    </Card>
    <Proof t={t} from={WIN.nda[0]} to={WIN.nda[1]} src="mischief/proof/nda.png" data={P.nda} hi={HI.nda} focus={[640, 1560]} tag="tbc.co  ·  The Neural Dynamics Adapter" />

    {/* PRODUCT. "Mischief 1, which is a commercial video model trained on Wan 2.2" */}
    <Card t={t} from={WIN.product[0]} to={WIN.product[1]} drift={[-6, -5]}>
      {() => (
        <>
          <Plate x={70} y={452} w={700} h={84} p={ramp(t, ws(191) + 0.1, 0.5)} />
          <Say t={t} words={WORDS} x={100} y={300} lines={[L(191, 192, 184, 'Mischief 1'), L(193, 195, 46, 'which is a'), L(196, 196, 108, 'Commercial'), L(197, 198, 108, 'Video Model'), L(199, 200, 46, 'built on')]} />
          <Pix x={100} y={1130} w={620} h={190} tone="red" r={18} cell={38} seed="wan" grow={eOut(ramp(t, ws(201) - 0.05, 0.35))}>
            <Label x={34} y={46} size={96} weight={700} color="#fff">Wan 2.2</Label>
          </Pix>
          <div style={{ position: 'absolute', left: 80, top: 1054, transform: `translateY(${(1 - pop(t, ws(201) + 0.35, 0.3)) * -160}px)`, opacity: ramp(t, ws(201) + 0.35, 0.1) }}>
            <Pix x={0} y={0} w={620} h={66} tone="teal" r={12} cell={22} seed="layer" />
            <Label x={24} y={16} size={30} weight={700} color="#fff">+ the neuron-derived layer</Label>
          </div>
          <Dots x={730} y={1180} cols={5} rows={4} o={ramp(t, ws(201), 0.2)} />
        </>
      )}
    </Card>
    <Proof t={t} from={WIN.router[0]} to={WIN.router[1]} src="mischief/proof/router.png" data={P.router} hi={999} focus={[640, 1010]} tag="openrouter.ai/tbc/mischief-1" />

    {/* RACE. "five times faster" */}
    <Card t={t} from={WIN.race[0]} to={WIN.race[1]} drift={[4, -4]}>
      {() => {
        const run = c01((t - ws(214) - 0.15) / 1.9);
        return (
          <>
            <div style={{
              position: 'absolute', left: 70, top: 270, fontFamily: FONT, fontSize: 470, fontWeight: 800, letterSpacing: '-0.07em', lineHeight: 0.9,
              background: grad('teal'), WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', padding: '0.03em 0.1em 0.1em 0',
              transform: `scale(${pop(t, ws(214) - 0.04, 0.34)})`, transformOrigin: '10% 70%',
            }}>5x</div>
            <Say t={t} words={WORDS} x={104} y={690} lines={[L(215, 216, 150, 'Faster')]} />
            {[{ n: 'Wan 2.2', tone: 'red' as Tone, v: 0.2, y: 960 }, { n: 'Mischief 1', tone: 'teal' as Tone, v: 1, y: 1130 }].map((b) => (
              <React.Fragment key={b.n}>
                <Label x={104} y={b.y} size={30} weight={600} color={C.ink}>{b.n}</Label>
                <div style={{ position: 'absolute', left: 84, top: b.y + 46, width: 770, height: 70, background: '#EFEFEF' }} />
                <Pix x={104} y={b.y + 46} w={Math.max(8, 770 * c01(run * b.v * 1.02))} h={70} tone={b.tone} cell={35} seed={b.n} />
              </React.Fragment>
            ))}
            <Label x={104} y={1310} size={26} color={C.mid} o={ramp(t, ws(215), 0.25)}>TBC's own number. No independent benchmark yet.</Label>
          </>
        );
      }}
    </Card>
    <Meme t={t} from={WIN.maza[0]} to={WIN.maza[1]} name="maza" small="Me, reading 5x:" big={'Maza aa gaya\nbhai'} />
    <Proof t={t} from={WIN.aws[0]} to={WIN.aws[1]} src="mischief/proof/aws.png" data={P.aws} hi={HI.aws} focus={[640, 2130]} tag="Amazon press release  ·  22 Sep 2026" />

    {/* LOOP. "It's the AI architecture or a compute power that is helping." */}
    <Card t={t} from={WIN.loop[0]} to={WIN.loop[1]} drift={[6, -4]}>
      {() => {
        const flow = (t - ws(259)) * 0.9;
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(257, 258, 46, "It's the"), L(259, 260, 114, 'AI Architecture', C.tealText), L(261, 262, 46, 'or the'), L(263, 264, 114, 'Compute Power'), L(265, 267, 46, 'that is helping')]} />
            <div style={{ position: 'absolute', left: 84, top: 1010, transform: `scale(${pop(t, ws(259) - 0.03, 0.3)})` }}>
              <Pix x={0} y={0} w={200} h={130} tone="ink" r={18} cell={26} seed="pr" />
              <Label x={26} y={44} size={36} weight={700} color="#fff">prompt</Label>
            </div>
            <Chip x={370} y={960} s={230} p={pop(t, ws(263) - 0.03, 0.3)}>
              <Pix x={56} y={56} w={118} h={118} tone="teal" r={12} cell={24} seed="gpu" />
            </Chip>
            <div style={{ position: 'absolute', left: 690, top: 1000, transform: `scale(${pop(t, ws(265) - 0.03, 0.3)}) rotate(3deg)` }}>
              <Pix x={0} y={0} w={190} h={150} tone="teal" r={16} cell={30} seed="vid" />
              <svg width={70} height={70} viewBox="0 0 100 100" style={{ position: 'absolute', left: 62, top: 40 }}><path d="M 26 14 L 86 50 L 26 86 Z" fill="#fff" /></svg>
            </div>
            {[0, 1, 2, 3, 4, 5].map((k) => {
              const q = (flow + k / 6) % 1;
              return flow > 0 ? <div key={k} style={{ position: 'absolute', left: lerp(290, 680, q), top: 1066, width: 16, height: 16, background: C.red, opacity: q > 0.26 && q < 0.72 ? 0 : 1 }} /> : null;
            })}
            <div style={{ position: 'absolute', left: 84, top: 1260, opacity: ramp(t, ws(265), 0.25), display: 'flex', alignItems: 'center', gap: 18 }}>
              <svg width={70} height={70} viewBox="-35 -35 70 70"><circle r={20} fill="#C9C9C9" /><line x1={-30} y1={30} x2={30} y2={-30} stroke={C.redText} strokeWidth={8} strokeLinecap="round" /></svg>
              <Label x={0} y={0} size={28} weight={600} color={C.mid} style={{ position: 'relative' }}>no living cell in this loop</Label>
            </div>
          </>
        );
      }}
    </Card>
    <Proof t={t} from={WIN.living[0]} to={WIN.living[1]} src="mischief/proof/living.png" data={P.living} hi={HI.living} focus={[640, 2690]} tag="unite.ai  ·  on Mischief 1" />

    {/* LAB. "The neuron stays in the lab. The software is what comes out." */}
    <Card t={t} from={WIN.lab[0]} to={WIN.lab[1]} cam={[{ at: 0, x: 0, y: 0 }, { at: ws(292) - WIN.lab[0] - 0.1, x: 1080, y: 0, d: 0.42 }]} drift={[8, -4]}>
      {() => {
        const shut = eInOut(c01((step(t, 15) - ws(290)) / 0.35));
        const fly = eOut(c01((t - ws(296) + 0.05) / 0.5));
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(288, 288, 46, 'The neuron'), L(288, 289, 160, 'Stays in'), L(290, 291, 160, 'the Lab', C.tealText)]} />
            <div style={{ position: 'absolute', left: 150, top: 870, transform: `scale(${pop(t, WIN.lab[0] + 0.08, 0.36)})`, transformOrigin: '50% 100%' }}>
              <Pix x={0} y={0} w={560} h={480} tone="teal" r={26} cell={56} seed="lab" />
              <div style={{ position: 'absolute', left: 60, top: 70, width: 440, height: 300, background: '#F2FBF7', borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', left: 0, top: 0, width: 220 * shut, height: 300, background: grad('ink') }} />
                <div style={{ position: 'absolute', right: 0, top: 0, width: 220 * shut, height: 300, background: grad('ink') }} />
              </div>
              <Label x={280} y={396} size={40} weight={800} color="#fff" align="center" style={{ letterSpacing: '0.2em' }}>LAB</Label>
            </div>
            <Neuron x={430} y={1090} r={40} g={shut > 0.6 ? 0 : (step(t, 12) - WIN.lab[0] - 0.2) / 0.6} seed="lb" len={110} n={6} />
            <Say t={t} words={WORDS} x={2060} y={300} align="right" lines={[L(292, 292, 46, 'The'), L(293, 293, 170, 'Software', C.redText), L(294, 295, 46, 'is what'), L(296, 297, 170, 'Comes Out')]} />
            <Code x={lerp(1000, 1330, fly)} y={lerp(1150, 990, fly)} w={480} h={370} p={c01((t - ws(293)) / 1.2)} rot={lerp(-16, 4, fly)} o={ramp(t, ws(293) - 0.05, 0.15)} />
            {[0, 1, 2, 3, 4].map((k) => <Pix key={k} x={1120 + k * 40} y={1420 - k * 14} w={22} h={22} tone={k % 2 ? 'teal' : 'red'} cell={22} seed={`lt${k}`} o={ramp(t, ws(296) + k * 0.05, 0.1)} />)}
          </>
        );
      }}
    </Card>

    {/* VENN. "we have seen a lot of models working on biological experiences using AI" */}
    <Card t={t} from={WIN.venn[0]} to={WIN.venn[1]} drift={[-6, -4]}>
      {() => {
        const m = eInOut(c01((t - ws(320)) / 0.5));
        return (
          <>
            <Say t={t} words={WORDS} x={100} y={300} lines={[L(309, 314, 46, 'we have seen a lot of'), L(315, 315, 150, 'Models'), L(316, 317, 46, 'working on'), L(318, 318, 124, 'Biological', C.redText), L(319, 319, 46, 'experiences'), L(320, 321, 124, 'using AI', C.tealText)]} />
            <div style={{ position: 'absolute', left: lerp(90, 200, m), top: 1010, width: 380, height: 380, borderRadius: 190, background: grad('red'), transform: `scale(${pop(t, ws(318) - 0.03, 0.32)})`, opacity: 0.94 }} />
            <div style={{ position: 'absolute', left: lerp(500, 400, m), top: 1010, width: 380, height: 380, borderRadius: 190, background: grad('teal'), transform: `scale(${pop(t, ws(320) - 0.03, 0.32)})`, mixBlendMode: 'multiply' }} />
            <Label x={lerp(200, 290, m)} y={1170} size={40} weight={700} color="#fff" o={ramp(t, ws(318) + 0.2, 0.2)}>biology</Label>
            <Label x={lerp(700, 640, m)} y={1170} size={40} weight={700} color="#fff" o={ramp(t, ws(321), 0.2)}>AI</Label>
          </>
        );
      }}
    </Card>

    {/* ZOO. "the fly videos, cockroaches, insects have been controlled with AI, motorized robots, human robots" */}
    <Card t={t} from={WIN.zoo[0]} to={WIN.zoo[1]} drift={[4, 5]}>
      {() => {
        const tiles: { x: number; y: number; at: number; rows: string[]; tone: Tone; lines: Line[]; px: number }[] = [
          { x: 100, y: 330, at: 325, rows: SPR.fly, tone: 'teal', lines: [L(325, 326, 44, 'Fly videos')], px: 17 },
          { x: 505, y: 330, at: 330, rows: SPR.roach, tone: 'red', lines: [L(330, 330, 44, 'Cockroaches')], px: 17 },
          { x: 100, y: 720, at: 331, rows: SPR.bug, tone: 'gold', lines: [L(331, 331, 44, 'Insects'), L(334, 336, 30, 'controlled with AI')], px: 17 },
          { x: 505, y: 720, at: 337, rows: SPR.rover, tone: 'teal', lines: [L(337, 338, 44, 'Motorized robots')], px: 17 },
          { x: 100, y: 1110, at: 339, rows: SPR.human, tone: 'red', lines: [L(339, 340, 44, 'Human robots')], px: 17 },
        ];
        return (
          <>
            <Label x={104} y={270} size={28} weight={700} color={C.mid} o={ramp(t, WIN.zoo[0] + 0.1, 0.2)} style={{ letterSpacing: '0.18em' }}>BIOLOGY MEETS AI, SO FAR</Label>
            {tiles.map((q) => {
              const p = pop(t, ws(q.at) - 0.05, 0.3);
              const wig = Math.sin(step(t, 8) * 7 + q.x) * 3;
              return (
                <React.Fragment key={q.at}>
                  <div style={{ position: 'absolute', left: q.x, top: q.y, width: 380, height: 250, transform: `scale(${p})`, transformOrigin: '50% 60%' }}>
                    <div style={{ position: 'absolute', inset: 0, background: `color-mix(in srgb, ${q.tone === 'red' ? C.red : q.tone === 'teal' ? C.teal : C.gold} 16%, #fff)` }} />
                    <Sprite rows={q.rows} map={MAP} x={(380 - q.rows[0].length * q.px) / 2} y={(250 - q.rows.length * q.px) / 2} px={q.px} style={{ transform: `rotate(${wig}deg) translateY(${wig}px)` }} />
                  </div>
                  <Say t={t} words={WORDS} x={q.x + 4} y={q.y + 262} lines={q.lines} />
                </React.Fragment>
              );
            })}
            <Dots x={520} y={1180} cols={7} rows={5} o={ramp(t, ws(339), 0.2)} />
          </>
        );
      }}
    </Card>

    {/* TRAIN. "neuron training is something that" */}
    <Card t={t} from={WIN.train[0]} to={WIN.train[1]} drift={[5, -5]}>
      {() => (
        <>
          <Say t={t} words={WORDS} x={100} y={320} lines={[L(346, 346, 190, 'Neuron', C.redText), L(347, 347, 190, 'Training'), L(348, 350, 46, 'is something that')]} />
          <Neuron x={460} y={1150} r={70} g={(step(t, 12) - ws(346)) / 0.9} seed="tr" len={260} n={8} />
          <Neuron x={760} y={1010} r={30} g={(step(t, 12) - ws(347)) / 0.7} seed="tr2" len={120} tone="teal" n={5} />
        </>
      )}
    </Card>
    <Meme t={t} from={WIN.bhidu[0]} to={WIN.bhidu[1]} name="bhidu" small="Visual models:" big={'Abhi maza\naayega na bhidu'} />
  </>
);

const Pins: React.FC<{ t: number }> = ({ t }) => (
  <Pin t={t} from={61.47} to={63.62} kicker="POC">Proof of concept:<br />it can be done.</Pin>
);

export const MischiefReel: React.FC = () => (
  <WalkFilm pub={PUB} total={TOTAL_SECONDS} caps={CAPS} zooms={ZOOMS} covered={COVERED} inserts={(t) => <Inserts t={t} />} pins={(t) => <Pins t={t} />} />
);
