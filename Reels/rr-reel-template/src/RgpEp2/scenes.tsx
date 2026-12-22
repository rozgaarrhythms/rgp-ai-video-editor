import React from 'react';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Eyebrow, Strike, mono, ramp } from '../Type7/primitives';
import { BAND, CommentCta, S, Slam, rise, tint, wordAt } from '../Type7/reel';
import { ENV } from './envelope';

/*
 * 073 RGP EPISODE 2, "The music mixes itself". The 011 Apple Design build, same as 072.
 * The two proof graphs are tools/duck_envelope.py run on this video's own voice (envelope.ts), drawn with a
 * playhead in film time, so the words on the graph are the words being said.
 * Safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860. Eyebrows at y 262.
 */
const EY = 262;
type Words = [string, number][];
type Beat = { id: string; start: number };
const H1: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.0 };
const VOICE = '#FFFFFF';

/** A two-lane timeline: voice blocks on top, the music clip below with a volume line drawn by `level(x)`. */
const Timeline: React.FC<{ y: number; level: (x: number) => number; talk: [number, number][]; keys?: number[]; t: number; gapLabel?: number; okLabel?: number }> = ({
  y, level, talk, keys = [], t, gapLabel = 0, okLabel = 0,
}) => {
  const W = 807, X = 80, MH = 220;
  const pts = Array.from({ length: 81 }, (_, i) => { const x = i / 80; return `${(x * W).toFixed(1)},${(MH - level(x) * (MH - 30) - 10).toFixed(1)}`; }).join(' ');
  return (
    <div style={{ position: 'absolute', left: X, top: y, width: W, opacity: t }}>
      <div style={{ ...mono(22, C.muted, '0.14em'), fontWeight: 700 }}>VOICE</div>
      <div style={{ position: 'relative', height: 70, marginTop: 8, borderRadius: 8, background: '#121216' }}>
        {talk.map(([a, b], i) => <div key={i} style={{ position: 'absolute', left: a * W, width: (b - a) * W, top: 12, bottom: 12, borderRadius: 6, background: VOICE, opacity: 0.85 }} />)}
      </div>
      <div style={{ ...mono(22, C.muted, '0.14em'), fontWeight: 700, marginTop: 22 }}>MUSIC</div>
      <div style={{ position: 'relative', height: MH, marginTop: 8, borderRadius: 8, background: tint(10), border: `1.5px solid ${tint(40)}` }}>
        <svg width={W} height={MH} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <polyline points={pts} fill="none" stroke={C.red} strokeWidth={5} strokeLinejoin="round" />
          {keys.map((x, i) => {
            const cy = MH - level(x) * (MH - 30) - 10;
            return <rect key={i} x={x * W - 9} y={cy - 9} width={18} height={18} transform={`rotate(45 ${x * W} ${cy})`} fill={C.ink} stroke={C.red} strokeWidth={3} />;
          })}
        </svg>
        {talk.map(([a, b], i) => (
          <div key={`ok${i}`} style={{ position: 'absolute', left: a * W, width: (b - a) * W, bottom: 8, textAlign: 'center', ...mono(18, C.ink, '0.08em'), fontWeight: 800, opacity: okLabel }}>OK</div>
        ))}
        {talk.slice(0, -1).map(([, b], i) => (
          <div key={`g${i}`} style={{ position: 'absolute', left: b * W, width: (talk[i + 1][0] - b) * W, top: 10, textAlign: 'center', ...mono(18, C.red, '0.06em'), fontWeight: 800, opacity: gapLabel }}>TOO QUIET</div>
        ))}
      </div>
    </div>
  );
};

/** A window of this video's real voice level and duck envelope, with a film-time playhead and a bracket. */
const EnvGraph: React.FC<{ win: { t0: number; rms: readonly number[]; duck: readonly number[] }; now: number; y: number; bracket: [number, number]; label: string; show: number; t: number }> = ({
  win, now, y, bracket, label, show, t,
}) => {
  const W = 807, X = 80, H = 420, n = win.rms.length, dur = n / FPS;
  const x = (sec: number) => ((sec - win.t0) / dur) * W;
  const head = Math.max(0, Math.min(W, x(now)));
  const music = win.duck.map((d, i) => `${((i / n) * W).toFixed(1)},${(60 + d * 0.62 * (H - 140)).toFixed(1)}`).join(' ');
  return (
    <div style={{ position: 'absolute', left: X, top: y, width: W, height: H, borderRadius: 18, background: '#0E0E11', border: `2px solid ${C.faint}`, overflow: 'hidden', opacity: t }}>
      {win.rms.map((r, i) => {
        const h = Math.min(1, r / 0.18) * (H * 0.42);
        return <div key={i} style={{ position: 'absolute', left: (i / n) * W, width: Math.max(2, W / n - 2), top: H * 0.72 - h / 2, height: Math.max(2, h), background: VOICE, opacity: x(win.t0 + i / FPS) <= head ? 0.85 : 0.25, borderRadius: 1 }} />;
      })}
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <polyline points={music} fill="none" stroke={C.red} strokeWidth={5} strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: head, top: 0, bottom: 0, width: 3, background: C.ink, boxShadow: `0 0 12px ${C.ink}` }} />
      <div style={{ position: 'absolute', left: 16, top: 12, ...mono(20, C.red, '0.12em'), fontWeight: 800 }}>MUSIC LEVEL</div>
      <div style={{ position: 'absolute', left: 16, bottom: 12, ...mono(20, C.muted, '0.12em'), fontWeight: 800 }}>MY VOICE</div>
      <div style={{ position: 'absolute', left: x(bracket[0]) - 2, width: Math.max(8, x(bracket[1]) - x(bracket[0]) + 4), top: 40, bottom: 40, border: `3px solid ${C.red}`, borderRadius: 6, opacity: show, boxShadow: `0 0 24px ${tint(50)}` }} />
      <div style={{ position: 'absolute', left: Math.min(W - 220, x(bracket[1]) + 14), top: 50, opacity: show }}>
        <Chip t={show} size={34} pad="8px 16px">{label}</Chip>
      </div>
    </div>
  );
};

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const B = Object.fromEntries(beats.map((b) => [b.id, b.start]));
  const at = (id: string) => wordAt(words, B[id]);

  const Stitch: React.FC<SceneProps> = ({ f }) => {
    const w = at('stitch');
    return (
      <S>
        <Eyebrow f={f} text="RGP · EPISODE 2" y={EY} at={-0.2} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 20 }}>
          <div style={{ ...H1, fontSize: 104, color: C.ink, ...rise(ramp(f, 0, 0.35, EASE.back), 26) }}>This video was</div>
          <div style={{ ...H1, fontSize: 104, color: C.ink, marginTop: 6, ...rise(ramp(f, w('edited') - 0.1, 0.35, EASE.back), 26) }}>edited by</div>
        </div>
        <Slam f={f} at={w('Claude') - 0.08} x={120} y={BAND.top + 250} size={96} rot={-3}>CLAUDE</Slam>
      </S>
    );
  };

  const Ep: React.FC<SceneProps> = ({ f }) => {
    const w = at('ep');
    const steps = ['CUT', 'CROP', 'BACKGROUND', 'TEXT', 'CAPTIONS', 'TRANSITIONS', 'MUSIC'];
    const strip = ramp(f, w('RGP', 1) - 0.2, 0.3);
    const music = ramp(f, w('workflow') - 0.15, 0.3, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="RGP · MY AI VIDEO EDITOR" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330, ...mono(40, C.muted, '0.2em'), fontWeight: 800, ...rise(ramp(f, 0.0, 0.3), 16) }}>EPISODE</div>
        <div style={{ position: 'absolute', left: 70, top: 370, ...H1, fontSize: 420, color: C.red, opacity: ramp(f, w('2') - 0.1, 0.25), transform: `scale(${1.3 - 0.3 * ramp(f, w('2') - 0.1, 0.3, EASE.back)})`, transformOrigin: '0 50%' }}>2</div>
        <div style={{ position: 'absolute', left: 80, top: 900, width: 807, display: 'flex', flexWrap: 'wrap', gap: 12, opacity: strip }}>
          {steps.map((st) => {
            const on = st === 'MUSIC' ? music : 0;
            return (
              <div key={st} style={{ padding: '14px 22px', borderRadius: 12, border: `2px solid ${on > 0.5 ? C.red : C.faint}`, background: on > 0.5 ? tint(20) : 'transparent',
                ...mono(30, on > 0.5 ? C.ink : C.dim, '0.08em'), fontWeight: 800, transform: `scale(${1 + 0.12 * on})` }}>{st}</div>
            );
          })}
        </div>
      </S>
    );
  };

  const Today: React.FC<SceneProps> = ({ f }) => {
    const w = at('today');
    return (
      <S>
        <Eyebrow f={f} text="TODAY" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 20 }}>
          <div style={{ ...H1, fontSize: 110, color: C.ink, ...rise(ramp(f, w('music') - 0.25, 0.35, EASE.back), 26) }}>The music</div>
          <div style={{ ...H1, fontSize: 110, color: C.red, marginTop: 8, ...rise(ramp(f, w('music') + 0.15, 0.35, EASE.back), 26) }}>mixes itself</div>
        </div>
      </S>
    );
  };

  // shared timeline shape: three spoken phrases with gaps between them
  const TALK: [number, number][] = [[0.04, 0.3], [0.4, 0.66], [0.76, 0.96]];
  const inTalk = (x: number) => TALK.some(([a, b]) => x >= a && x <= b);

  const Old: React.FC<SceneProps> = ({ f }) => {
    const w = at('old');
    const s = f / FPS;
    const down = ramp(f, w('down') - 0.2, 0.5, EASE.inOut);
    const up = ramp(f, w('up') - 0.2, 0.5, EASE.inOut);
    // hand-made: the line steps down for each phrase and back up in each gap, keyframe by keyframe
    const k = Math.min(1, down * 0.5 + up * 0.5);
    const level = (x: number) => (inTalk(x) && x <= 0.04 + k * 0.96 ? 0.3 : 0.85);
    const keys = TALK.flatMap(([a, b]) => [a - 0.02, a + 0.02, b - 0.02, b + 0.02]).filter((x) => x <= 0.04 + k * 0.96);
    return (
      <S>
        <Eyebrow f={f} text="THE OLD WAY" y={EY} at={-0.1} />
        <Timeline y={330} level={level} talk={TALK} keys={keys} t={ramp(f, 0, 0.3)} />
        <div style={{ position: 'absolute', left: 80, top: 790, display: 'flex', alignItems: 'baseline', gap: 18, opacity: ramp(f, w('drag') - 0.1, 0.3) }}>
          <span style={{ ...H1, fontSize: 130, color: C.red, fontVariantNumeric: 'tabular-nums' }}>{keys.length}</span>
          <span style={{ ...mono(30, C.muted, '0.1em'), fontWeight: 700 }}>KEYFRAMES, BY HAND</span>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 980, width: 807, ...mono(26, C.dim, '0.08em'), opacity: ramp(f, w('stop') - 0.1, 0.3) }}>FOR EVERY SENTENCE. IN EVERY VIDEO.</div>
        {s > w('drag') - 0.2 ? <div style={{ position: 'absolute', left: 80 + (0.04 + k * 0.9) * 807 - 12, top: 690, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderBottom: `26px solid ${C.ink}`, transform: 'rotate(-30deg)' }} /> : null}
      </S>
    );
  };

  const Flat: React.FC<SceneProps> = ({ f }) => {
    const w = at('flat');
    const strike = ramp(f, w('either') - 0.1, 0.35);
    return (
      <S>
        <Eyebrow f={f} text="ONE FLAT LOW LEVEL" y={EY} at={-0.1} />
        <Timeline y={330} level={() => 0.3} talk={TALK} t={ramp(f, 0, 0.3)} okLabel={ramp(f, w('voice') - 0.15, 0.3)} gapLabel={ramp(f, w('gaps') - 0.15, 0.3)} />
        <div style={{ position: 'absolute', left: 80, top: 790, ...H1, fontSize: 84, color: C.ink, ...rise(ramp(f, w('work') - 0.2, 0.3), 16) }}>Doesn't work <span style={{ color: C.red }}>either</span></div>
        <Strike x={80} y={1000} w={807} t={strike} sw={6} />
      </S>
    );
  };

  const Listen: React.FC<SceneProps> = ({ f }) => {
    const w = at('listen');
    const now = B.listen + f / FPS;
    return (
      <S>
        <Eyebrow f={f} text="PROOF · DUCK_ENVELOPE.PY ON THIS VOICE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 320, ...H1, fontSize: 72, color: C.ink, ...rise(ramp(f, w('listens') - 0.2, 0.3), 16) }}>RGP <span style={{ color: C.red }}>listens</span> to my voice</div>
        <EnvGraph win={ENV.onset} now={now} y={460} bracket={[25.14, 25.22]} label="80 MS" show={ramp(f, w('80') - 0.15, 0.3, EASE.back)} t={ramp(f, w('moment') - 0.6, 0.3)} />
        <div style={{ position: 'absolute', left: 80, top: 920, width: 807, ...mono(26, C.muted, '0.08em'), opacity: ramp(f, w('word') - 0.1, 0.3) }}>FIRST SYLLABLE → MUSIC DROPS</div>
        <Slam f={f} at={w('80') - 0.05} x={120} y={1020} size={70} rot={-3}>80 MILLISECONDS</Slam>
      </S>
    );
  };

  const Release: React.FC<SceneProps> = ({ f }) => {
    const w = at('release');
    const now = B.release + f / FPS;
    return (
      <S>
        <Eyebrow f={f} text="PROOF · DUCK_ENVELOPE.PY ON THIS VOICE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 320, ...H1, fontSize: 72, color: C.ink, ...rise(ramp(f, 0.05, 0.3), 16) }}>When I <span style={{ color: C.red }}>stop</span>, it waits</div>
        <EnvGraph win={ENV.release} now={now} y={460} bracket={[29.6, 30.05]} label="450 MS" show={ramp(f, w('half') - 0.15, 0.3, EASE.back)} t={ramp(f, 0, 0.3)} />
        <Slam f={f} at={w('pumps') - 0.08} x={110} y={1000} size={58} rot={-3}>NEVER PUMPS BETWEEN WORDS</Slam>
      </S>
    );
  };

  const Lift: React.FC<SceneProps> = ({ f }) => {
    const w = at('lift');
    const lift = ramp(f, w('lifts') - 0.1, 0.8, EASE.inOut);
    const H = 560, base = 0.42, top = 0.42 + 0.33 * lift;
    return (
      <S>
        <Eyebrow f={f} text="AFTER THE LAST LINE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330, width: 807, height: H, display: 'flex', gap: 60, alignItems: 'flex-end', justifyContent: 'center' }}>
          {[['VOICE', 0.88, 1 - ramp(f, w('last') - 0.1, 0.5)], ['MUSIC', top, 1]].map(([label, v, op]) => (
            <div key={label as string} style={{ width: 220, textAlign: 'center' }}>
              <div style={{ height: H - 60, position: 'relative', borderRadius: 14, background: '#121216', border: `2px solid ${C.faint}` }}>
                <div style={{ position: 'absolute', left: 10, right: 10, bottom: 10, height: `${(v as number) * (H - 80)}px`, borderRadius: 10, background: label === 'MUSIC' ? C.red : C.ink, opacity: op as number, boxShadow: label === 'MUSIC' ? `0 0 30px ${tint(40)}` : 'none' }} />
              </div>
              <div style={{ ...mono(28, C.muted, '0.14em'), fontWeight: 800, marginTop: 14 }}>{label as string}</div>
            </div>
          ))}
          <div style={{ position: 'absolute', left: 520, bottom: 60 + base * (H - 80), width: 280, borderTop: `2px dashed ${C.hair}`, ...mono(18, C.dim, '0.1em'), paddingTop: 6 }}>UNDER THE VOICE</div>
        </div>
        <Slam f={f} at={w('decibels') - 0.15} x={130} y={960} size={92} rot={-3}>+10 dB</Slam>
        <div style={{ position: 'absolute', left: 80, top: 1140, width: 807, ...mono(28, C.ink, '0.08em'), fontWeight: 700, opacity: ramp(f, w('carries') - 0.1, 0.3) }}>AND CARRIES THE ENDING OUT</div>
      </S>
    );
  };

  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = at('cta');
    return <S><CommentCta f={f} word="ANYTHING" sendAt={w('comment') - 0.1} note="I'll send you the YouTube walkthrough + the setup files" /></S>;
  };

  return { stitch: Stitch, ep: Ep, today: Today, old: Old, flat: Flat, listen: Listen, release: Release, lift: Lift, cta: Cta };
};
