import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, Eyebrow, Strike, Typed, Window, mono, ramp } from '../Type7/primitives';
import { BAND, CommentCta, Lower, S, SQ_TOP, Slam, rise, tint, wordAt } from '../Type7/reel';

/*
 * 072 RGP INTRO, "This video was edited by Claude". AI clone (Flow), the 011 Apple Design build.
 * Every proof is this video's own edit (see Main Files- RR/RGP Series (072)/tools/scenes.py).
 * Safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860. Eyebrows at y 262.
 */
const P = (p: string) => staticFile(`rgpintro/plates/${p}`);
const EY = 262;
type Words = [string, number][];
type Beat = { id: string; start: number };
const H1: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.0 };

/** This video's EDL: what was kept of Flow's 101.6 s master. Generated from data/edl.json. */
const SRC_DUR = 101.625;
const KEEP: [number, number][] = [[0.0, 2.42], [3.0, 5.46], [6.0, 9.21], [10.08, 11.96], [12.38, 15.17], [15.96, 17.33], [19.04, 22.0], [22.46, 23.04], [23.29, 25.58], [25.75, 27.54], [28.12, 29.17], [29.5, 30.33], [30.88, 32.67], [33.42, 34.38], [36.79, 38.62], [38.79, 40.67], [40.92, 43.96], [46.96, 48.5], [49.67, 51.0], [52.38, 55.25], [56.92, 58.88], [59.21, 61.58], [63.08, 64.83], [65.12, 67.42], [69.08, 73.83], [74.04, 75.29], [76.21, 79.21], [79.46, 81.79], [82.96, 84.83], [86.96, 90.5], [91.0, 92.12], [95.08, 97.83], [98.54, 101.12]];
const KEPT = KEEP.reduce((a, [x, y]) => a + y - x, 0);

const Tile: React.FC<{ x: number; y: number; w: number; h: number; n: string; label: string; t: number; children?: React.ReactNode }> = ({ x, y, w, h, n, label, t, children }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, overflow: 'hidden', boxSizing: 'border-box',
    border: `2px solid ${t > 0.5 ? C.red : C.faint}`, background: '#0E0E11', opacity: Math.max(0.28, t),
    boxShadow: t > 0.5 ? `0 0 34px ${tint(22)}` : 'none', transform: `scale(${0.94 + 0.06 * t})`,
  }}>
    <div style={{ position: 'absolute', left: 16, top: 12, zIndex: 3, display: 'flex', gap: 10, alignItems: 'baseline' }}>
      <span style={{ ...mono(20, C.red, '0.1em'), fontWeight: 800 }}>{n}</span>
      <span style={{ ...mono(22, C.ink, '0.14em'), fontWeight: 800 }}>{label}</span>
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 46, bottom: 0 }}>{children}</div>
  </div>
);

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const B = Object.fromEntries(beats.map((b) => [b.id, b.start]));
  const at = (id: string) => wordAt(words, B[id]);

  /* ═══ HOOK (wide) */
  const Hook: React.FC<SceneProps> = ({ f }) => {
    const w = at('hook');
    const a = ramp(f, 0.0, 0.35, EASE.back), b = ramp(f, w('edited') - 0.1, 0.35, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="RGP · EPISODE 1" y={EY} at={-0.2} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 20 }}>
          <div style={{ ...H1, fontSize: 104, color: C.ink, ...rise(a, 26) }}>This video was</div>
          <div style={{ ...H1, fontSize: 104, color: C.ink, marginTop: 6, ...rise(b, 26) }}>edited by</div>
        </div>
        <Slam f={f} at={w('Claude') - 0.08} x={120} y={BAND.top + 250} size={96} rot={-3}>CLAUDE</Slam>
      </S>
    );
  };

  /* ═══ COUNT (off) 53 videos */
  const Count: React.FC<SceneProps> = ({ f }) => {
    const w = at('count');
    const s = f / FPS;
    const k = Math.min(1, Math.max(0, (s - (w('last') - 0.2)) / Math.max(0.4, w('videos') - w('last') + 0.2)));
    const n = Math.round(53 * k);
    return (
      <S>
        <Eyebrow f={f} text="EDITED BY CLAUDE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330, width: 807, display: 'flex', flexWrap: 'wrap', gap: 9 }}>
          {Array.from({ length: 54 }).map((_, i) => (
            <div key={i} style={{
              width: 81, height: 112, borderRadius: 8, boxSizing: 'border-box', border: `1.5px solid ${i < n ? C.red : C.faint}`,
              background: i < n ? tint(14) : 'transparent', display: 'flex', alignItems: 'flex-end', padding: 6,
              opacity: i === 53 ? 0.25 : 1, transform: `scale(${i < n ? 1 : 0.9})`,
            }}>
              <span style={{ ...mono(15, i < n ? C.ink : C.dim, '0.04em'), fontWeight: 700 }}>{String(i + 1).padStart(3, '0')}</span>
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1080, display: 'flex', alignItems: 'baseline', gap: 24 }}>
          <Counter t={k} to={53} size={170} color={C.red} />
          <span style={{ ...mono(34, C.muted, '0.12em'), fontWeight: 700 }}>VIDEOS</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1290, ...mono(26, C.dim, '0.1em'), opacity: ramp(f, w('made') - 0.1, 0.3) }}>EVERY ONE EDITED BY CLAUDE</div>
      </S>
    );
  };

  /* ═══ BUILT (square) */
  const Built: React.FC<SceneProps> = ({ f }) => {
    const w = at('built');
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">I BUILT MY OWN</Chip>
        </div>
        <Lower f={f} at={0.05}>
          <div style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: 46, color: C.ink, marginTop: 36 }}>
            <span style={{ color: C.red }}>{'> '}</span><Typed text="claude" t={ramp(f, w('inside') - 0.2, 0.5)} />
          </div>
          <div style={{ ...mono(28, C.muted, '0.1em'), marginTop: 18, opacity: ramp(f, w('editor') - 0.15, 0.3) }}>AI VIDEO EDITOR · INSIDE CLAUDE CODE</div>
        </Lower>
      </S>
    );
  };

  /* ═══ RGP (off) the name and the workflow */
  const Rgp: React.FC<SceneProps> = ({ f }) => {
    const w = at('rgp');
    const steps = ['CUT', 'CROP', 'BACKGROUND', 'TEXT', 'CAPTIONS', 'TRANSITIONS', 'MUSIC'];
    const a = w('taken') - 0.1, b = w('workflow');
    const lit = Math.min(steps.length, Math.floor(steps.length * Math.max(0, (f / FPS - a) / Math.max(0.4, b - a))));
    const name = ramp(f, w('RGP') - 0.1, 0.32, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="MEET RGP" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330, ...H1, fontSize: 330, color: C.ink, opacity: Math.min(1, name * 2), transform: `scale(${1.25 - 0.25 * name})`, transformOrigin: '0 50%' }}>
          RG<span style={{ color: C.red }}>P</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 700, ...mono(28, C.muted, '0.12em'), fontWeight: 700, opacity: ramp(f, w('RGP') + 0.2, 0.3) }}>MY AI VIDEO EDITOR</div>
        <div style={{ position: 'absolute', left: 80, top: 900, width: 807, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          {steps.map((st, i) => (
            <div key={st} style={{
              padding: '14px 22px', borderRadius: 12, border: `2px solid ${i < lit ? C.red : C.faint}`, background: i < lit ? tint(16) : 'transparent',
              ...mono(30, i < lit ? C.ink : C.dim, '0.08em'), fontWeight: 800, opacity: ramp(f, a - 0.3, 0.3),
            }}>{st}</div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1180, ...mono(26, C.dim, '0.12em'), opacity: ramp(f, b - 0.1, 0.3) }}>MY WHOLE EDITING WORKFLOW</div>
      </S>
    );
  };

  /* ═══ DEADAIR (off) this video's own trim */
  const DeadAir: React.FC<SceneProps> = ({ f }) => {
    const w = at('deadair');
    const col = ramp(f, w('dead') - 0.1, 0.8, EASE.inOut);
    const W = 807;
    const scale = W / SRC_DUR;
    let x = 0;
    const blocks: React.ReactNode[] = [];
    let prev = 0;
    KEEP.forEach(([a, b], i) => {
      const gap = (a - prev) * scale * (1 - col);
      if (gap > 0.5) { blocks.push(<div key={`g${i}`} style={{ position: 'absolute', left: x, top: 0, width: gap, height: 120, background: tint(55) }} />); }
      x += gap;
      const kw = (b - a) * scale;
      blocks.push(<div key={`k${i}`} style={{ position: 'absolute', left: x, top: 10, width: Math.max(1, kw - 1.5), height: 100, borderRadius: 3, background: C.ink, opacity: 0.88 }} />);
      x += kw; prev = b;
    });
    const tail = (SRC_DUR - prev) * scale * (1 - col);
    const total = KEPT + (SRC_DUR - KEPT) * (1 - col);
    return (
      <S>
        <Eyebrow f={f} text="PROOF · THIS VIDEO'S OWN EDIT" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 340, ...mono(26, C.muted, '0.12em'), fontWeight: 700 }}>THE RAW TAKE, EVERY PAUSE IN RED</div>
        <div style={{ position: 'absolute', left: 80, top: 400, width: x + tail, height: 120 }}>
          {blocks}
          {tail > 0.5 ? <div style={{ position: 'absolute', left: x, top: 0, width: tail, height: 120, background: tint(55) }} /> : null}
        </div>
        <div style={{ position: 'absolute', left: 80, top: 580, display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <span style={{ ...H1, fontSize: 150, color: col > 0.5 ? C.red : C.ink, fontVariantNumeric: 'tabular-nums' }}>{total.toFixed(1)}</span>
          <span style={{ ...mono(40, C.muted, '0.08em'), fontWeight: 700 }}>SECONDS</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 760, ...mono(28, C.dim, '0.1em'), fontVariantNumeric: 'tabular-nums' }}>FLOW'S MASTER · {SRC_DUR.toFixed(1)} S</div>
        <Slam f={f} at={w('air') - 0.05} x={100} y={880} size={58} rot={-3}>{(SRC_DUR - KEPT).toFixed(0)} S OF DEAD AIR, GONE</Slam>
      </S>
    );
  };

  /* ═══ FEATURES (off) six tiles, each on its word */
  const Features: React.FC<SceneProps> = ({ f }) => {
    const w = at('features');
    const s = f / FPS;
    const on = (word: string) => ramp(f, w(word) - 0.15, 0.3, EASE.back);
    const TW = 400, TH = 290, X1 = 80, X2 = 487;
    const Y = [330, 650, 970];
    const crop = on('crops'), bg = on('drops'), tx = on('text'), cap = on('captions'), tr = on('transitions'), mu = on('music');
    const capWords = ['writes', 'the', 'captions'];
    const capN = Math.min(3, Math.max(0, Math.floor((s - w('writes') + 0.1) / 0.18) + 1));
    const flip = ((s - w('transitions')) * 1.4) % 2;
    const ry = s < w('transitions') ? 0 : (flip < 1 ? flip : 2 - flip) * 180;
    return (
      <S>
        <Eyebrow f={f} text="WHAT IT DOES · LIVE FROM THIS VIDEO" y={EY} at={-0.1} />
        <Tile x={X1} y={Y[0]} w={TW} h={TH} n="01" label="CROP" t={crop}>
          <Img src={P('frame-wide.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: TW, height: 225, objectFit: 'cover', filter: 'brightness(0.45)' }} />
          <div style={{ position: 'absolute', top: 0, height: 225, width: 127, left: interpolate(crop, [0, 1], [10, 136]), overflow: 'hidden', border: `3px solid ${C.red}`, boxSizing: 'border-box' }}>
            <Img src={P('frame-wide.jpg')} style={{ position: 'absolute', top: -3, height: 225, width: TW, left: -interpolate(crop, [0, 1], [10, 136]) - 3, objectFit: 'cover' }} />
          </div>
        </Tile>
        <Tile x={X2} y={Y[0]} w={TW} h={TH} n="02" label="BACKGROUND" t={bg}>
          <Img src={P('frame-wide.jpg')} style={{ position: 'absolute', left: 0, top: 0, width: TW, height: 225, objectFit: 'cover', opacity: 1 - bg, transform: `translateY(${bg * 60}px)` }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: TW, height: 225, background: `repeating-conic-gradient(#1b1b20 0 25%, #121216 0 50%) 0 0 / 24px 24px`, opacity: bg }} />
          <Img src={P('me-cutout.png')} style={{ position: 'absolute', left: 0, top: 0, width: TW, height: 225, objectFit: 'cover' }} />
        </Tile>
        <Tile x={X1} y={Y[1]} w={TW} h={TH} n="03" label="TEXT IN" t={tx}>
          <div style={{ position: 'absolute', left: 24, top: 70, ...H1, fontSize: 70, color: C.ink, transform: `translateX(${(1 - tx) * -260}px)`, opacity: tx }}>
            Edited by <span style={{ color: C.red }}>Claude</span>
          </div>
        </Tile>
        <Tile x={X2} y={Y[1]} w={TW} h={TH} n="04" label="CAPTIONS" t={cap}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 46, color: C.ink }}>
            {cap > 0.1 ? capWords.slice(0, capN).join(' ') : ''}
          </div>
          <div style={{ position: 'absolute', left: 60, right: 60, top: 170, height: 6, borderRadius: 3, background: C.faint }}>
            <div style={{ width: `${(capN / 3) * 100}%`, height: '100%', background: C.red, borderRadius: 3, opacity: cap }} />
          </div>
        </Tile>
        <Tile x={X1} y={Y[2]} w={TW} h={TH} n="05" label="TRANSITIONS" t={tr}>
          <div style={{ position: 'absolute', left: 110, top: 20, width: 180, height: 190, perspective: 700 }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 14, transform: `rotateY(${ry}deg)`, background: ry % 360 < 90 || ry % 360 > 270 ? '#26262C' : C.red,
              display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(24, C.ink, '0.08em'), fontWeight: 800 }}>
              {ry % 360 < 90 || ry % 360 > 270 ? 'A' : 'B'}
            </div>
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 14, textAlign: 'center', ...mono(18, C.dim, '0.1em') }}>130 BY ID · TR-DP-01</div>
        </Tile>
        <Tile x={X2} y={Y[2]} w={TW} h={TH} n="06" label="MUSIC UNDER MY VOICE" t={mu}>
          {Array.from({ length: 34 }).map((_, i) => {
            const v = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.7 + s * 6));
            const talk = i % 9 < 6;
            const m = 0.55 + 0.45 * Math.abs(Math.sin(i * 0.9 + s * 3));
            const duck = talk ? 0.28 : 1;
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: 18 + i * 11, bottom: 120, width: 7, height: talk ? 70 * v : 4, background: C.ink, borderRadius: 2 }} />
                <div style={{ position: 'absolute', left: 18 + i * 11, top: 140, width: 7, height: 60 * m * (1 - mu * (1 - duck)), background: C.red, borderRadius: 2 }} />
              </React.Fragment>
            );
          })}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 6, textAlign: 'center', ...mono(18, C.dim, '0.1em') }}>VOICE · MUSIC DUCKS UNDER IT</div>
        </Tile>
      </S>
    );
  };

  /* ═══ STANDARD (square) */
  const Standard: React.FC<SceneProps> = ({ f }) => {
    const w = at('standard');
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">PRETTY MUCH EVERY STEP</Chip>
        </div>
        <Lower f={f} at={w('honestly') - 0.2}>
          <div style={{ ...H1, fontSize: 82, color: C.ink, marginTop: 40 }}>The new <span style={{ color: C.red, opacity: ramp(f, w('standard') - 0.1, 0.25) }}>standard</span></div>
        </Lower>
      </S>
    );
  };

  /* ═══ CALC (off) by hand vs a calculator */
  const Calc: React.FC<SceneProps> = ({ f }) => {
    const w = at('calc');
    const s = f / FPS;
    const hand1 = ramp(f, w('hand') - 0.05, 0.35);
    const hand2 = ramp(f, w('either') - 0.15, 0.35);
    const div = ['   52.0', '  ______', '53 ) 2756', '   -265', '   ____', '     106', '    -106', '    ____', '       0'];
    const drag = ramp(f, w('drag') - 0.2, 0.9, EASE.inOut);
    return (
      <S>
        <div style={{ position: 'absolute', left: 80, top: 300, ...H1, fontSize: 88, color: C.ink, ...rise(ramp(f, 0, 0.3), 20) }}>It's a <span style={{ color: C.red }}>calculator</span></div>
        <div style={{ position: 'absolute', left: 80, top: 440, width: 807, height: 400, borderRadius: 18, border: `2px solid ${C.faint}`, background: '#0E0E11', opacity: ramp(f, w('long') - 0.3, 0.3) }}>
          <div style={{ position: 'absolute', left: 24, top: 18, ...mono(24, C.muted, '0.14em'), fontWeight: 700 }}>LONG DIVISION, BY HAND</div>
          <div style={{ position: 'absolute', left: 60, top: 70, fontFamily: '"Bradley Hand", "Segoe Print", cursive', fontSize: 32, lineHeight: 1.0, color: C.ink, whiteSpace: 'pre' }}>
            {div.map((l, i) => <div key={i} style={{ opacity: ramp(f, w('long') + i * 0.06, 0.2) }}>{l}</div>)}
          </div>
          <div style={{ position: 'absolute', right: 40, top: 120, width: 280, height: 200, borderRadius: 16, background: '#1A1A20', border: `2px solid ${C.red}`, opacity: hand1 }}>
            <div style={{ position: 'absolute', right: 20, top: 30, ...H1, fontSize: 72, color: C.red, fontVariantNumeric: 'tabular-nums' }}>52</div>
            <div style={{ position: 'absolute', left: 20, bottom: 18, ...mono(20, C.muted, '0.12em') }}>2756 ÷ 53 =</div>
          </div>
          <Strike x={40} y={210} w={380} t={hand1} sw={6} />
        </div>
        <div style={{ position: 'absolute', left: 80, top: 880, width: 807, height: 330, borderRadius: 18, border: `2px solid ${C.faint}`, background: '#0E0E11', opacity: ramp(f, w('nobody', 1) - 0.3, 0.3) }}>
          <div style={{ position: 'absolute', left: 24, top: 18, ...mono(24, C.muted, '0.14em'), fontWeight: 700 }}>DRAGGING CLIPS ON A TIMELINE, BY HAND</div>
          {[0, 1, 2].map((r) => (
            <div key={r} style={{ position: 'absolute', left: 24, right: 24, top: 80 + r * 72, height: 56, borderRadius: 8, background: '#15151A' }}>
              {[0, 1, 2].map((c) => {
                const moving = r === 1 && c === 1;
                const left = 20 + c * 240 + (moving ? -110 + drag * 150 : 0);
                return <div key={c} style={{ position: 'absolute', left, top: 8, width: 200, height: 40, borderRadius: 6, background: moving ? tint(45) : '#2A2A31', border: moving ? `2px solid ${C.red}` : 'none' }} />;
              })}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 24 + 20 + 240 - 110 + drag * 150 + 90, top: 175, width: 0, height: 0, borderLeft: '12px solid transparent', borderRight: '12px solid transparent', borderBottom: `22px solid ${C.ink}`, transform: 'rotate(-30deg)', opacity: s > w('drag') - 0.3 ? 1 : 0 }} />
          <Strike x={40} y={165} w={727} t={hand2} sw={6} />
        </div>
      </S>
    );
  };

  /* ═══ PERFECT (square) */
  const Perfect: React.FC<SceneProps> = ({ f }) => {
    const w = at('perfect');
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">IS IT PERFECT?</Chip>
        </div>
        <Lower f={f} at={w('No') - 0.1}>
          <div style={{ ...H1, fontSize: 82, color: C.ink, marginTop: 40 }}><span style={{ color: C.red }}>No.</span> It still gets things wrong</div>
        </Lower>
      </S>
    );
  };

  /* ═══ MEMORY (off) a real learning record, the 172 */
  const Memory: React.FC<SceneProps> = ({ f }) => {
    const w = at('memory');
    const rec = [
      ['problem', '"Commons 429 for the whole machine"'],
      ['cause', '"two sessions fetching in bursts"'],
      ['fix', '"one fetcher per machine, 15 s apart"'],
    ];
    const k = ramp(f, w('written') - 0.2, 0.9);
    return (
      <S>
        <Eyebrow f={f} text="PROOF · THE LEARNING INDEX" y={EY} at={-0.1} />
        <Window f={f} x={80} y={320} w={920} h={460} label="learning/videos/075-one-insult.json" at={w('fix') - 0.4}>
          <div style={{ padding: '30px 34px', fontFamily: FONT.mono, fontSize: 30, lineHeight: 1.65, color: C.ink }}>
            <div style={{ color: C.dim }}>{'"problems": [ {'}</div>
            {rec.map(([key, val], i) => (
              <div key={key} style={{ paddingLeft: 30 }}>
                <span style={{ color: C.red }}>"{key}"</span>: <Typed text={val} t={Math.min(1, Math.max(0, k * 3 - i))} caret={false} />
              </div>
            ))}
            <div style={{ color: C.dim }}>{'} ]'}</div>
          </div>
        </Window>
        <div style={{ position: 'absolute', left: 80, top: 900, display: 'flex', alignItems: 'baseline', gap: 22 }}>
          <Counter t={ramp(f, w('172') - 0.4, 0.6, EASE.out)} to={172} size={190} color={C.red} />
          <span style={{ ...mono(36, C.muted, '0.1em'), fontWeight: 700 }}>DECISIONS</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1140, width: 807, ...mono(28, C.ink, '0.06em'), fontWeight: 700, opacity: ramp(f, w('mistake') - 0.15, 0.3) }}>THE SAME MISTAKE DOESN'T COME BACK</div>
      </S>
    );
  };

  /* ═══ SERIES (square) */
  const Series: React.FC<SceneProps> = ({ f }) => {
    const w = at('series');
    const eps = ['MUSIC', 'CAPTIONS', 'BACKGROUND', 'CROPPING', 'DEAD AIR', 'MOTION', 'TRANSITIONS', 'MEMORY'];
    const a = w('piece') - 0.2;
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, w('series') - 0.2, 0.3, EASE.back)} size={30} pad="9px 20px">RGP · THE SERIES</Chip>
        </div>
        <Lower f={f} at={w('series') - 0.1}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 30 }}>
            {eps.map((e, i) => (
              <div key={e} style={{ padding: '10px 16px', borderRadius: 10, border: `2px solid ${i === 0 ? C.red : C.hair}`, background: i === 0 ? tint(16) : 'rgba(14,14,17,0.9)',
                ...mono(24, C.ink, '0.06em'), fontWeight: 800, opacity: ramp(f, a + i * 0.12, 0.25), transform: `scale(${0.85 + 0.15 * ramp(f, a + i * 0.12, 0.25, EASE.back)})` }}>
                <span style={{ color: C.red }}>EP {i + 2}</span> {e}
              </div>
            ))}
          </div>
        </Lower>
      </S>
    );
  };

  /* ═══ YOUTUBE (off) the real setup as plain files */
  const YouTube: React.FC<SceneProps> = ({ f }) => {
    const w = at('youtube');
    const files = ['CLAUDE.md', 'Knowledge/motion-lexicon.md', 'Knowledge/fx-registry.json', 'learning/videos/*.json', 'tools/type7/reel.py', 'tools/cutout/cutout.swift', 'Reels/rr-reel-template/src/'];
    const plain = ramp(f, w('plain') - 0.1, 0.3);
    const chat = ramp(f, w('chat') - 0.2, 0.3);
    const ais = ['CLAUDE', 'CODEX', 'GEMINI'];
    return (
      <S>
        <Eyebrow f={f} text="ON YOUTUBE · THE ACTUAL CODE" y={EY} at={-0.1} />
        <Window f={f} x={80} y={320} w={920} h={520} label="RR | Video work · my setup" at={w('code') - 0.4}>
          <div style={{ padding: '26px 30px' }}>
            {files.map((fl, i) => (
              <div key={fl} style={{ fontFamily: FONT.mono, fontSize: 30, lineHeight: 1.6, color: plain > 0.5 && fl.match(/\.(md|json)$|\*\.json/) ? C.red : C.ink, opacity: ramp(f, w('code') - 0.2 + i * 0.1, 0.25) }}>
                {fl.endsWith('/') ? '▸ ' : '· '}{fl}
              </div>
            ))}
          </div>
        </Window>
        <div style={{ position: 'absolute', left: 80, top: 880, width: 807, display: 'flex', alignItems: 'center', gap: 22, opacity: chat }}>
          <div style={{ position: 'relative', padding: '18px 26px', borderRadius: 26, background: '#1E1E24', ...mono(30, C.muted, '0.04em'), fontWeight: 700 }}>
            a chat window
            <Strike x={-6} y={38} w={300} t={ramp(f, w('window') - 0.05, 0.3)} sw={5} />
          </div>
          <span style={{ ...mono(26, C.dim, '0.1em') }}>FORGETS</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1010, ...mono(28, C.ink, '0.1em'), fontWeight: 800, opacity: plain }}>PLAIN FILES · ANY AI CAN READ THEM</div>
        <div style={{ position: 'absolute', left: 80, top: 1080, display: 'flex', gap: 14 }}>
          {ais.map((a, i) => <Chip key={a} t={ramp(f, w('AI') - 0.2 + i * 0.12, 0.3, EASE.back)} size={30} pad="10px 20px" bg={i === 0 ? C.red : undefined}>{a}</Chip>)}
        </div>
      </S>
    );
  };

  /* ═══ INSTA (square) */
  const Insta: React.FC<SceneProps> = ({ f }) => (
    <S>
      <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
        <Chip t={ramp(f, 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">ON INSTAGRAM</Chip>
      </div>
      <Lower f={f} at={0.2}>
        <div style={{ ...H1, fontSize: 82, color: C.ink, marginTop: 40 }}>The <span style={{ color: C.red }}>short</span> version</div>
      </Lower>
    </S>
  );

  /* ═══ THE END (wide) */
  const TheEnd: React.FC<SceneProps> = ({ f }) => {
    const w = at('theend');
    return (
      <S>
        <Eyebrow f={f} text="BY THE END" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 20 }}>
          <div style={{ ...H1, fontSize: 96, color: C.ink, ...rise(ramp(f, w('whole') - 0.2, 0.35, EASE.back), 24) }}>My whole setup</div>
          <div style={{ ...H1, fontSize: 70, color: C.muted, marginTop: 18, ...rise(ramp(f, w('files') - 0.2, 0.35, EASE.back), 24) }}>+ the <span style={{ color: C.red }}>files</span> to build your own</div>
        </div>
        <Slam f={f} at={w("let's") - 0.08} x={130} y={BAND.top + 330} size={52} rot={-3}>LET'S GET INTO IT</Slam>
      </S>
    );
  };

  /* ═══ CTA (tall) Instagram only */
  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = at('cta');
    return <S><CommentCta f={f} word="ANYTHING" sendAt={w('comment') - 0.1} note="I'll send you the YouTube walkthrough + the setup files" /></S>;
  };

  return { hook: Hook, count: Count, built: Built, rgp: Rgp, deadair: DeadAir, features: Features, standard: Standard, calc: Calc, perfect: Perfect, memory: Memory, series: Series, youtube: YouTube, insta: Insta, theend: TheEnd, cta: Cta };
};
