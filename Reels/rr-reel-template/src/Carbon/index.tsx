import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Clip, Counter, Node, Packets, Pill, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { poly } from '../Type7/geometry';
import { BAND, Reel, Ring, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import { EY, L, Pop, R } from '../Thirty/parts';

/*
 * 062 Gemini 4 Carbon. Type 7 dark on the AI-clone selfie walk (kept, no matte).
 * Beat sheet: Main Files- RR/Gemini 4 Carbon (062)/tools/scenes.py. Proofs are
 * Google's own demo videos and pages, cut into public/carbon/. Band graphics end
 * above y 800; off-beat graphics below y 860 stay left of x 887.
 */
export const CARBON_FRAMES = reelFrames(TOTAL_SECONDS);

const P = (n: string) => `carbon/${n}`;
const W = (id: string) => wordAt(WORDS, BEATS.find((b) => b.id === id)?.start ?? 0);
const BW = { x: 130, y: BAND.top, w: 820, h: 509 };
const CY = BW.y + 48;

const Eye: React.FC<{ f: number; text: string; y?: number }> = ({ f, text, y = EY }) => {
  const t = ramp(f, 0, 0.35);
  return (
    <div style={{ position: 'absolute', left: L, top: y, opacity: t, transform: `translateX(${(1 - t) * -14}px)`, display: 'flex', alignItems: 'center', gap: 14 }}>
      <div style={{ width: 26 * t, height: 2, background: C.red }} />
      <span style={mono(24, C.dim, '0.24em')}>{text}</span>
    </div>
  );
};

const Play: React.FC<{ f: number; src: string; at?: number; style?: React.CSSProperties }> = ({ f, src, at = 0, style }) =>
  f >= at * FPS ? <Clip src={P(src)} f={f - at * FPS} style={style} /> : null;

const Band: React.FC<{ f: number; label: string; children: React.ReactNode }> = ({ f, label, children }) => (
  <Window f={f} x={BW.x} y={BW.y} w={BW.w} h={BW.h} label={label} at={-0.1}>{children}</Window>
);

const Tag: React.FC<{ f: number; at: number; y: number; ink?: boolean; out?: number; x?: number; children: React.ReactNode }> = ({ f, at, y, ink, out, x = BW.x + 30, children }) => (
  <Pop f={f} at={at} x={x} y={y} out={out}><Chip size={28} bg={ink ? C.ink : C.red} style={{ fontWeight: 800 }}>{children}</Chip></Pop>
);

/** Two clips in one window, cut on a word. */
const Swap: React.FC<{ f: number; a: string; b: string; at: number }> = ({ f, a, b, at }) =>
  f < at * FPS ? <Play f={f} src={a} /> : <Play f={f} src={b} at={at} />;

const Still: React.FC<{ src: string; left?: number; top?: number; width: number }> = ({ src, left = 0, top = 0, width }) => (
  <Img src={staticFile(P(src))} style={{ position: 'absolute', left, top, width }} />
);

/* ═══════════════ HOOK (wide): Manvendra's headline over the playable fortepiano */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const t = ramp(f, -0.3, 0.3);
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 296, width: R - L, textAlign: 'center', ...rise(t, 14) }}>
        <div style={{ ...big(58), lineHeight: 1.06 }}>Google's new AI rebuilt</div>
        <div style={{ ...big(58), lineHeight: 1.06, display: 'inline-block', position: 'relative', marginTop: 6 }}>
          a 1780 piano you can play
          <div style={{ position: 'absolute', left: 0, bottom: -10, height: 8, width: `${ramp(f, w('play'), 0.35) * 100}%`, background: C.red, borderRadius: 4 }} />
        </div>
      </div>
      <Window f={f} x={250} y={452} w={580} h={348} label="GOOGLE · THE REBUILT FORTEPIANO" at={-0.4}>
        <Play f={f} src="keys.mp4" />
      </Window>
      <Slam f={f} at={w('X-ray')} x={200} y={556} size={30} rot={-5}>FROM AN X-RAY</Slam>
      <Slam f={f} at={w('play')} x={600} y={716} size={34} rot={-4}>PLAYABLE</Slam>
    </S>
  );
};

/* ═══════════════ CARBON (off): Google's launch post */
const Carbon: React.FC<SceneProps> = ({ f }) => {
  const w = W('carbon');
  return (
    <S>
      <Eye f={f} text="GOOGLE'S STRONGEST MODEL" />
      <Window f={f} x={L} y={300} w={R - L} h={540} label="BLOG.GOOGLE · NOV 10, 2026">
        <Still src="blog.png" width={R - L} />
      </Window>
      <div style={{ position: 'absolute', left: L, top: 890, ...rise(ramp(f, w('Carbon') - 0.2, 0.35), 16) }}>
        <div style={{ ...big(88), lineHeight: 1 }}>Gemini 4 <span style={{ color: C.red }}>Carbon</span></div>
      </div>
      <Pop f={f} at={w('strongest')} x={L} y={1010}><Chip size={30} style={{ fontWeight: 800 }}>GOOGLE'S STRONGEST MODEL</Chip></Pop>
      <Pop f={f} at={w('out')} x={L} y={1080}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>OUT NOV 10</Chip></Pop>
    </S>
  );
};

/* ═══════════════ PIANO (wide): 61 keys, then the hall, then the seat */
const Piano: React.FC<SceneProps> = ({ f }) => {
  const w = W('piano');
  return (
    <S>
      <Eye f={f} text="1 · THE PIANO" />
      <Band f={f} label="GOOGLE · KOERNER HALL, TORONTO"><Swap f={f} a="keyfront.mp4" b="hall.mp4" at={w('concert') - 0.1} /></Band>
      <Tag f={f} at={w('61')} y={656} out={w('concert')}>ALL 61 KEYS PLAY</Tag>
      <Tag f={f} at={w('Toronto')} y={656} ink>A REAL HALL · TORONTO</Tag>
      <Tag f={f} at={w('seat')} y={716}>YOUR SEAT CHANGES THE SOUND</Tag>
    </S>
  );
};

/* ═══════════════ OFFICE (off): 7 PDFs wired into a 3D office */
const Office: React.FC<SceneProps> = ({ f }) => {
  const w = W('office');
  const became = w('became');
  const wire = poly([{ x: 410, y: 960 }, { x: 600, y: 960 }]);
  return (
    <S>
      <Eye f={f} text="2 · THE OFFICE" />
      <Window f={f} x={L} y={300} w={R - L} h={560} label={f < became * FPS ? 'GOOGLE · 7 CITY PLANNING PDFS' : 'GOOGLE · PLATFORM 37, AS A 3D MODEL'}>
        <Swap f={f} a="pdfs.mp4" b="office.mp4" at={became - 0.1} />
      </Window>
      <Node x={L} y={900} w={330} h={120} label="7 PDFS" sub="CITY PLANNING" strong accent={C.ink} t={ramp(f, w('PDFs'), 0.35)} size={30} />
      <Node x={600} y={900} w={280} h={120} label="3D OFFICE" sub="GOOGLE" strong accent={C.red} t={ramp(f, w('3D'), 0.35)} size={30} />
      <Wire path={wire} t={ramp(f, became - 0.1, 0.4)} color={C.ink} sw={2} arrow />
      <Packets path={wire} f={f} t={ramp(f, became, 0.3)} n={3} />
      <Pop f={f} at={w('10')} x={L} y={1060}><Chip size={30} style={{ fontWeight: 800 }}>10 OVERNIGHT RUNS</Chip></Pop>
    </S>
  );
};

/* ═══════════════ EIFFEL (wide): an old photo, then the tower going up */
const Eiffel: React.FC<SceneProps> = ({ f }) => {
  const w = W('eiffel');
  const became = w('became');
  return (
    <S>
      <Eye f={f} text="3 · THE EIFFEL TOWER" />
      <Band f={f} label={f < became * FPS ? 'GOOGLE · FROM OLD PHOTOS' : 'GOOGLE · THE TOWER GOING UP'}>
        <Swap f={f} a="photo.mp4" b="tower.mp4" at={became - 0.1} />
      </Band>
      <Tag f={f} at={w('photos')} y={716} ink out={became}>OLD PHOTOS</Tag>
      <Tag f={f} at={w('1887')} y={716}>1887</Tag>
      <Tag f={f} at={w('to')} y={716} x={BW.x + 150} ink>→</Tag>
      <Tag f={f} at={w('1889')} y={716} x={BW.x + 222}>1889</Tag>
    </S>
  );
};

/* ═══════════════ THEME PARK (wide): Demis's game, in the browser */
const ThemePark: React.FC<SceneProps> = ({ f }) => {
  const w = W('themepark');
  return (
    <S>
      <Eye f={f} text="4 · THEME PARK" />
      <Band f={f} label="X · DEMIS HASSABIS · THEME PARK IN THE BROWSER"><Play f={f} src="themepark.mp4" /></Band>
      <Tag f={f} at={w('Demis')} y={656} ink>DEMIS HASSABIS'S OLD GAME</Tag>
      <Tag f={f} at={w('shot')} y={716}>ONE SHOT</Tag>
    </S>
  );
};

/* ═══════════════ MERCH (wide): the store, two prompts */
const Merch: React.FC<SceneProps> = ({ f }) => {
  const w = W('merch');
  return (
    <S>
      <Eye f={f} text="5 · MERCH STORE" />
      <Band f={f} label="GOOGLE · THE MERCH STORE, REDESIGNED"><Play f={f} src="merch.mp4" /></Band>
      <Tag f={f} at={w('two')} y={716}>2 PROMPTS</Tag>
    </S>
  );
};

/* ═══════════════ SECURITY (off): Wiz, new holes, two companies, two hours */
const Security: React.FC<SceneProps> = ({ f }) => {
  const w = W('security');
  const rows: [string, number][] = [['BRAND NEW SECURITY HOLES', w('holes')], ['2 BIG SOFTWARE COMPANIES', w('two')], ['UNDER 2 HOURS', w('under')]];
  return (
    <S>
      <Eye f={f} text="6 · SECURITY" />
      <Window f={f} x={L} y={300} w={R - L} h={540} label="WIZ.IO · SCAN FOR GOOD">
        <Still src="wiz.png" width={R - L} />
      </Window>
      {rows.map(([text, at], i) => (
        <div key={text} style={{ position: 'absolute', left: L, top: 900 + i * 86, display: 'flex', alignItems: 'center', gap: 18, ...rise(ramp(f, at, 0.3), 12) }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: C.red }} />
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 42, color: C.ink, letterSpacing: '-0.01em' }}>{text}</span>
        </div>
      ))}
    </S>
  );
};

/* ═══════════════ SIGNAL (off): six million lines of proofs */
const Signal: React.FC<SceneProps> = ({ f }) => {
  const w = W('signal');
  const n = w('six');
  return (
    <S>
      <Eye f={f} text="7 · SIGNAL" />
      <Window f={f} x={L} y={300} w={R - L} h={540} label="DEEPMIND · ALPHAPROOF CODE">
        <Still src="signal.png" width={R - L} />
      </Window>
      <div style={{ position: 'absolute', left: L, top: 890, ...rise(ramp(f, n - 0.25, 0.3), 14) }}>
        <Counter t={ramp(f, n - 0.1, 1.0)} to={6000000} size={118} suffix="+" />
        <div style={{ ...mono(28, C.muted, '0.16em'), marginTop: 10, fontWeight: 700, opacity: ramp(f, w('lines'), 0.3) }}>LINES OF MATH PROOFS</div>
      </div>
      <Pop f={f} at={w('Signal')} x={L} y={1120}><Chip size={30} style={{ fontWeight: 800 }}>CHECKING SIGNAL'S CODE</Chip></Pop>
    </S>
  );
};

/* ═══════════════ SWARM (wide): a live swarm board */
const Swarm: React.FC<SceneProps> = ({ f }) => {
  const w = W('swarm');
  return (
    <S>
      <Eye f={f} text="THE TRICK · /SWARM" />
      <Band f={f} label="GOOGLE ANTIGRAVITY · INSIDE A SWARM"><Play f={f} src="swarm.mp4" style={{ objectPosition: 'right top' }} /></Band>
      <Tag f={f} at={w('One')} y={656} ink>ONE PROMPT</Tag>
      <Tag f={f} at={w('team')} y={716}>A WHOLE TEAM</Tag>
    </S>
  );
};

/* ═══════════════ KITCHEN (off): order, head chef, cooks at once, the taster */
const Kitchen: React.FC<SceneProps> = ({ f }) => {
  const w = W('kitchen');
  const chef = w('chef'), cooks = w('cooks'), taste = w('tastes');
  const cx = [80, 360, 640];
  const down = poly([{ x: 440, y: 450 }, { x: 440, y: 520 }]);
  const split = cx.map((x) => poly([{ x: 440, y: 640 }, { x: 440, y: 680 }, { x: x + 120, y: 680 }, { x: x + 120, y: 730 }]));
  const join = cx.map((x) => poly([{ x: x + 120, y: 850 }, { x: x + 120, y: 900 }, { x: 440, y: 900 }, { x: 440, y: 950 }]));
  return (
    <S>
      <Eye f={f} text="LIKE A KITCHEN AT DINNER RUSH" />
      <Node x={260} y={330} w={360} h={120} label="THE ORDER" sub="ONE PROMPT" strong accent={C.ink} t={ramp(f, w('kitchen'), 0.35)} size={30} />
      <Wire path={down} t={ramp(f, chef - 0.2, 0.3)} color={C.ink} sw={2} />
      <Node x={260} y={520} w={360} h={120} label="HEAD CHEF" sub="COORDINATOR" strong accent={C.red} t={ramp(f, chef, 0.35)} size={30} />
      {split.map((p, i) => (
        <React.Fragment key={`s${i}`}>
          <Wire path={p} t={ramp(f, w('splits'), 0.4)} color={C.ink} sw={2} />
          <Packets path={p} f={f} t={ramp(f, w('orders'), 0.3) * (1 - ramp(f, taste, 0.3))} n={2} />
        </React.Fragment>
      ))}
      {cx.map((x, i) => (
        <Node key={x} x={x} y={730} w={240} h={120} label={`COOK ${i + 1}`} sub="AT ONCE" strong accent={C.ink} t={ramp(f, cooks + i * 0.08, 0.3)} size={28} />
      ))}
      {join.map((p, i) => (
        <React.Fragment key={`j${i}`}>
          <Wire path={p} t={ramp(f, w('someone') - 0.1, 0.4)} color={C.ink} sw={2} />
          <Packets path={p} f={f} t={ramp(f, taste, 0.3)} n={2} />
        </React.Fragment>
      ))}
      <Node x={260} y={950} w={360} h={120} label="THE TASTER" sub="VERIFIER · EVERY PLATE" strong accent={C.red} t={ramp(f, taste, 0.35)} size={30} />
    </S>
  );
};

/* ═══════════════ BENCH (off): #1 on CursorBench, the price, the science offer */
const Bench: React.FC<SceneProps> = ({ f }) => {
  const w = W('bench');
  const half = w('half');
  return (
    <S>
      <Eye f={f} text="CURSORBENCH 4.0" />
      <Window f={f} x={L} y={300} w={R - L} h={488} label="CURSOR.COM/CURSORBENCH">
        <div style={{ position: 'absolute', inset: 0, background: '#F7F7F4' }} />
        <Still src="bench.png" left={-340} width={1600} />
      </Window>
      <Ring f={f} at={w('number')} x={L + 86} y={380} w={760} h={80} r={6} />
      <Pop f={f} at={w('number')} x={L} y={812}><Chip size={30} style={{ fontWeight: 800 }}>#1 · 60.4%</Chip></Pop>
      <div style={{ position: 'absolute', left: L, top: 890, ...rise(ramp(f, half - 0.1, 0.35), 14) }}>
        <div style={{ ...mono(24, C.muted, '0.16em'), fontWeight: 700 }}>HALF PRICE UNTIL NOV 30 · PER 1M TOKENS</div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 28, marginTop: 12 }}>
          <span style={{ ...big(96), lineHeight: 1 }}>$2 / $10</span>
          <span style={{ position: 'relative', fontFamily: FONT.sans, fontWeight: 700, fontSize: 48, color: C.dim }}>
            $4 / $20
            <span style={{ position: 'absolute', left: -4, right: -4, top: '52%', height: 4, background: C.red, transform: `scaleX(${ramp(f, w('November'), 0.3)})`, transformOrigin: 'left' }} />
          </span>
        </div>
        <div style={{ ...mono(22, C.dim, '0.14em'), marginTop: 10, opacity: ramp(f, w('November'), 0.3) }}>$4 / $20 FROM DEC 1</div>
      </div>
      <Pop f={f} at={w('scientists')} x={L} y={1150}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>SCIENTISTS · FREE FOR 6 MONTHS</Chip></Pop>
    </S>
  );
};

/* ═══════════════ TURN (wide): the docs say preview, Ultra, quota */
const Turn: React.FC<SceneProps> = ({ f }) => {
  const w = W('turn');
  return (
    <S>
      <Eye f={f} text="THE CATCH" />
      <Band f={f} label="ANTIGRAVITY DOCS · SWARM (/SWARM)">
        <div style={{ position: 'absolute', inset: 0, background: '#FFFFFF' }} />
        <Still src="swarmdoc.png" left={-360} top={-380} width={1600} />
      </Band>
      <Ring f={f} at={w('preview')} x={BW.x + 22} y={CY + 76} w={780} h={140} r={8} />
      <Tag f={f} at={w('preview')} y={600} ink>PREVIEW</Tag>
      <Tag f={f} at={w('Ultra')} y={658}>GOOGLE AI ULTRA ONLY</Tag>
      <Tag f={f} at={w('eats')} y={716}>EATS YOUR LIMITS FAST</Tag>
    </S>
  );
};

/* ═══════════════ CTA (wide): comment PIANO, the three things he sends */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const w = W('cta');
  const sent = ramp(f, w('send'), 0.25, EASE.back);
  const items: [string, number][] = [['THE PLAYABLE PIANO', w('playable')], ["GOOGLE'S PELICAN GAME", w('Pelican')], ['THE CHEAPEST WAY TO TRY CARBON', w('cheapest')]];
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 314, ...mono(28, C.muted, '0.16em'), opacity: ramp(f, 0, 0.3) }}>COMMENT</div>
      <div style={{ position: 'absolute', left: L, top: 364, width: R - L, height: 140, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 70,
        background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 20px 0 46px', opacity: ramp(f, 0, 0.3) }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 66, fontWeight: 800, color: C.ink, letterSpacing: '0.04em' }}>
          <Typed text="PIANO" t={ramp(f, w('PIANO') - 0.1, 0.4)} /></span>
        <Chip t={Math.max(0.35, sent)} size={32} pad="18px 34px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
      </div>
      {items.map(([text, at], i) => (
        <div key={text} style={{ position: 'absolute', left: L + 10, top: 548 + i * 66, display: 'flex', alignItems: 'center', gap: 16, ...rise(ramp(f, at, 0.3), 10) }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, background: C.red }} />
          <span style={{ ...mono(32, C.ink, '0.12em'), fontWeight: 700 }}>{text}</span>
        </div>
      ))}
    </S>
  );
};

const SCENES: Record<string, React.FC<SceneProps>> = {
  hook: Hook, carbon: Carbon, piano: Piano, office: Office, eiffel: Eiffel, themepark: ThemePark, merch: Merch,
  security: Security, signal: Signal, swarm: Swarm, kitchen: Kitchen, bench: Bench, turn: Turn, cta: Cta,
};

export const CarbonReel: React.FC = () => (
  <Reel pub="carbon" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
