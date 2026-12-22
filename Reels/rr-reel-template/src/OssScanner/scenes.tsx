import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, Eyebrow, Node, Packets, PageScroll, Reticle, Strike, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { poly } from '../Type7/geometry';
import { S, Slam, rise, tint, wordAt } from '../Type7/reel';

/*
 * 045 / 046 OSS Scanner. Type 7 dark on the AI-clone NYC walk (kept, no matte).
 * Two films, one body: Hook A and Hook B differ only in their opening beats;
 * makeScenes() binds the shared scenes to each film's own word timings.
 *
 * Proofs (26 Oct 2026) in public/oss/. Safe zone: x 80-1000, y 250-1500,
 * nothing right of 887 below y 860, so anything crossing y 860 is 807 wide.
 * No Lower and no pip: the kit's versions cross x 887.
 */
const M = (p: string) => `oss/${p}`;
const EY = 262;
const L = 80, R = 1000, RL = 887;
const LW = RL - L;

type Beat = { id: string; start: number };
type Words = [string, number][];

const Quote: React.FC<{ y: number; t: number; src: string; children: React.ReactNode }> = ({ y, t, src, children }) => (
  <div style={{ position: 'absolute', left: L, top: y, width: LW, boxSizing: 'border-box', borderRadius: 12, padding: '18px 24px',
    border: `2px solid ${C.amber}`, background: 'rgba(8,8,10,0.92)', ...rise(t, 14) }}>
    <div style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 700, color: C.ink, lineHeight: 1.3 }}>{children}</div>
    <div style={{ ...mono(20, C.amber, '0.14em'), marginTop: 10 }}>{src}</div>
  </div>
);

const Tick: React.FC<{ t: number; ok?: boolean }> = ({ t, ok = true }) => (
  <svg width="40" height="40" viewBox="0 0 24 24" style={{ opacity: t, transform: `scale(${0.6 + 0.4 * t})`, flex: 'none' }}>
    <circle cx="12" cy="12" r="11" fill={ok ? C.teal : C.red} />
    {ok ? <path d="M7 12.5l3.2 3.2L17 9" stroke="#06140C" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M8 8l8 8M16 8l-8 8" stroke="#1A0507" strokeWidth="2.6" strokeLinecap="round" />}
  </svg>
);

/** model -> human review -> you. `skip` is when review is bypassed, `you` when YOU lights. */
const Pipeline: React.FC<{ f: number; y: number; skip: number; you: number; note: string; noteAt: number }> = ({ f, y, skip, you, note, noteAt }) => {
  const nodes = [
    { x: L, label: 'MODEL', sub: 'finds it' },
    { x: 380, label: 'HUMAN', sub: 'reviews it' },
    { x: 680, label: 'YOU', sub: 'get it' },
  ];
  const w = 220, h = 140, cy = y + h / 2;
  const cut = ramp(f, skip, 0.3);
  const lit = ramp(f, you, 0.3);
  const via = poly([{ x: L + w, y: cy }, { x: 380, y: cy }]);
  const via2 = poly([{ x: 380 + w, y: cy }, { x: 680, y: cy }]);
  const bypass = poly([{ x: L + w / 2, y }, { x: L + w / 2, y: y - 70 }, { x: 680 + w / 2, y: y - 70 }, { x: 680 + w / 2, y }]);
  return (
    <>
      <Wire path={via} t={ramp(f, 0.1, 0.4)} color={cut > 0.5 ? C.dead : C.hair} sw={2} />
      <Wire path={via2} t={ramp(f, 0.3, 0.4)} color={cut > 0.5 ? C.dead : C.hair} sw={2} arrow />
      {cut < 0.5 ? <><Packets path={via} f={f} n={2} color={C.ink} /><Packets path={via2} f={f} n={2} color={C.ink} /></> : null}
      <Wire path={bypass} t={cut} color={C.red} sw={3} arrow />
      <Packets path={bypass} f={f} n={3} t={cut} speed={0.9} />
      {nodes.map((n, i) => (
        <Node key={n.label} x={n.x} y={y} w={w} h={h} label={n.label} sub={n.sub} size={34} strong={i === 2 && lit > 0.5}
          accent={i === 2 && lit > 0.5 ? C.red : i === 1 && cut > 0.5 ? C.dead : C.hair}
          t={ramp(f, 0.05 + i * 0.12, 0.3)} />
      ))}
      <Strike x={380 + 20} y={cy} w={w - 40} t={cut} sw={5} />
      <div style={{ position: 'absolute', left: 380, top: y + h + 18, width: w, textAlign: 'center', ...mono(22, C.red, '0.12em'), opacity: cut }}>SKIPPED</div>
      <div style={{ position: 'absolute', left: L, top: y - 150, ...mono(26, C.ink, '0.12em'), opacity: ramp(f, noteAt, 0.3) }}>
        <Chip size={26} style={{ fontWeight: 800 }}>{note}</Chip></div>
    </>
  );
};

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const W = (id: string) => wordAt(words, beats.find((b) => b.id === id)?.start ?? 0);

  /* ═══════════════ HOOK A (wide): free audit, the fix by email */
  const HookA: React.FC<SceneProps> = ({ f }) => {
    const w = W('hookA');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="ANTHROPIC · OSS SCANNER" at={-0.4} />
        <Window f={f} x={L} y={300} w={R - L} h={470} label="red.anthropic.com/oss-scanner" at={-0.4}>
          <PageScroll src={M('red-intro.png')} f={f} w={R - L} from={0} to={40} a={0.2} b={5} />
        </Window>
        <Reticle x={130} y={470} w={560} h={150} f={f} t={ramp(f, w('hunt'), 0.3) * (1 - ramp(f, w('free'), 0.2))} />
        <Slam f={f} at={w('free') - 0.05} x={620} y={560} size={64} rot={-6}>FREE</Slam>
        <div style={{ position: 'absolute', left: L + 30, top: 680, opacity: ramp(f, w('email'), 0.3), ...rise(ramp(f, w('email'), 0.3), 12) }}>
          <Chip size={30} bg={C.ink} pad="10px 22px" style={{ fontWeight: 800 }}>THE FIX, IN YOUR INBOX</Chip>
        </div>
      </S>
    );
  };

  /* ═══════════════ HOOK B (wide): 6,000 reports by hand, too slow */
  const HookB: React.FC<SceneProps> = ({ f }) => {
    const w = W('hookB');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="BY OCTOBER 2026" at={-0.4} />
        <Window f={f} x={L} y={300} w={R - L} h={300} label="red.anthropic.com/oss-scanner" at={-0.4}>
          <PageScroll src={M('red-intro.png')} f={f} w={R - L} from={330} to={360} a={0.2} b={4} />
        </Window>
        <div style={{ position: 'absolute', left: L, top: 618 }}>
          <Counter t={ramp(f, w('6000') - 0.5, 1.0)} to={6000} size={124} />
          <div style={{ ...mono(26, C.muted, '0.14em'), marginTop: -4 }}>BUG REPORTS · REVIEWED BY HAND</div>
        </div>
        <Slam f={f} at={w('slow')} x={600} y={650} size={52} rot={-6} bg={C.amber}>TOO SLOW</Slam>
      </S>
    );
  };

  /* ═══════════════ RAW (off): review bypassed */
  const Raw: React.FC<SceneProps> = ({ f }) => {
    const w = W('raw');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THE FAST TRACK" />
        <Pipeline f={f} y={760} skip={w('raw')} you={w('straight')} note="RAW · STRAIGHT FROM THE MODEL" noteAt={w('straight')} />
      </S>
    );
  };

  /* ═══════════════ NAME (wide): the repo */
  const Name: React.FC<SceneProps> = ({ f }) => {
    const w = W('name');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="OSS SCANNER" />
        <Window f={f} x={L} y={300} w={R - L} h={470} label="github.com/anthropics/oss-scanner" at={-0.1}>
          <PageScroll src={M('gh-repo.png')} f={f} w={R - L} from={0} to={60} a={0} b={1.6} />
        </Window>
        <Slam f={f} at={w('OSS') - 0.05} x={560} y={660} size={46} rot={-5}>BY ANTHROPIC</Slam>
      </S>
    );
  };

  /* ═══════════════ JOIN (off): one pull request */
  const Join: React.FC<SceneProps> = ({ f }) => {
    const w = W('join');
    const rows: [string, string, number][] = [
      ['projects/', '', w('pull')],
      ['  your-project/', '', w('pull') + 0.25],
      ['    project.yaml', 'the config', w('config')],
      ['    Dockerfile', 'how to build it', w('Dockerfile')],
    ];
    return (
      <S>
        <Eyebrow f={f} y={EY} text="HOW TO JOIN" />
        <div style={{ position: 'absolute', left: L, top: 300, ...mono(26, C.muted, '0.12em'), opacity: ramp(f, w('maintain'), 0.3) }}>IF YOU MAINTAIN AN OPEN SOURCE PROJECT</div>
        <Window f={f} x={L} y={350} w={R - L} h={420} label="Pull request · anthropics/oss-scanner" at={w('open', 0) - 0.1}>
          <div style={{ padding: '26px 34px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, opacity: ramp(f, w('pull'), 0.3) }}>
              <Chip size={24} bg={C.teal} style={{ fontWeight: 800 }}>OPEN</Chip>
              <span style={{ fontFamily: FONT.sans, fontSize: 40, fontWeight: 800, color: C.ink }}>Add my project</span>
            </div>
            <div style={{ marginTop: 22, display: 'grid', gap: 10 }}>
              {rows.map(([name, what, at]) => {
                const t = ramp(f, at, 0.3);
                return <div key={name} style={{ display: 'flex', alignItems: 'baseline', gap: 22, opacity: t, transform: `translateX(${(1 - t) * 16}px)` }}>
                  <span style={{ fontFamily: 'Menlo, monospace', whiteSpace: 'pre', fontSize: 34, color: what ? C.ink : C.muted }}><span style={{ color: C.teal }}>+ </span>{name}</span>
                  {what ? <span style={{ ...mono(24, C.red, '0.12em') }}>{what.toUpperCase()}</span> : null}
                </div>;
              })}
            </div>
          </div>
        </Window>
        <Slam f={f} at={w('one') - 0.05} x={650} y={742} size={40} rot={-5}>ONE PR</Slam>
        <Window f={f} x={L} y={820} w={LW} h={370} label="README · How to sign up" at={w('config') - 0.2}>
          <PageScroll src={M('gh-signup.png')} f={f} w={LW} from={0} to={70} a={w('config')} b={w('config') + 3} />
        </Window>
      </S>
    );
  };

  /* ═══════════════ VM (off): locked VM, no internet, strongest models hunt */
  const Vm: React.FC<SceneProps> = ({ f }) => {
    const w = W('vm');
    const box = { x: L, y: 470, w: LW, h: 560 };
    const net = ramp(f, 0.2, 0.3);
    const cut = ramp(f, w('no'), 0.25);
    const hunt = ramp(f, w('hunt'), 0.3);
    const found = ramp(f, w('vulnerabilities'), 0.3, EASE.back);
    const rows = 11;
    const scanY = box.y + 140 + ((Math.sin((f / FPS) * 2.2) + 1) / 2) * (rows - 1) * 34;
    const wire = poly([{ x: 760, y: 390 }, { x: 760, y: box.y }]);
    return (
      <S>
        <Eyebrow f={f} y={EY} text="INSIDE THE SCAN" />
        <Node x={640} y={300} w={240} h={90} label="INTERNET" size={28} t={net} accent={cut > 0.5 ? C.dead : C.hair} />
        <Wire path={wire} t={net} color={cut > 0.5 ? C.red : C.hair} sw={3} dashed={cut > 0.5} />
        <div style={{ position: 'absolute', left: 735, top: 410, width: 50, height: 50, opacity: cut, transform: `scale(${1.4 - 0.4 * cut})` }}>
          <svg width="50" height="50" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke={C.red} strokeWidth="3.4" strokeLinecap="round" /></svg>
        </div>
        <div style={{ position: 'absolute', left: 470, top: 404, opacity: cut }}><Chip size={26} style={{ fontWeight: 800 }}>NO INTERNET</Chip></div>
        <div style={{ position: 'absolute', left: box.x, top: box.y, width: box.w, height: box.h, boxSizing: 'border-box', borderRadius: 18,
          border: `2px solid ${C.hair}`, background: 'rgba(255,255,255,0.03)', opacity: ramp(f, 0, 0.3) }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '22px 28px', borderBottom: `1.5px solid ${C.faint}` }}>
            <svg width="34" height="34" viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke={C.ink} strokeWidth="2" />
              <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke={C.ink} strokeWidth="2" /></svg>
            <span style={{ ...mono(28, C.ink, '0.14em'), fontWeight: 800 }}>LOCKED VM</span>
            <span style={{ ...mono(22, C.muted, '0.12em'), marginLeft: 'auto' }}>YOUR CODE, BUILT</span>
          </div>
          {Array.from({ length: rows }, (_, i) => {
            const bad = i === 6 && found > 0.4;
            return <div key={i} style={{ position: 'absolute', left: 40, top: 120 + i * 34, height: 12, borderRadius: 6,
              width: `${42 + ((i * 37) % 48)}%`, background: bad ? C.red : 'rgba(255,255,255,0.22)', boxShadow: bad ? `0 0 18px ${tint(70)}` : undefined }} />;
          })}
          {found > 0 ? <div style={{ position: 'absolute', left: 520, top: 106 + 6 * 34, transform: `scale(${found})`, transformOrigin: 'left center' }}>
            <Chip size={26} style={{ fontWeight: 800 }}>FINDING</Chip></div> : null}
        </div>
        <div style={{ position: 'absolute', left: box.x + 24, width: box.w - 48, top: scanY, height: 3, background: C.red, opacity: hunt * (1 - found), boxShadow: `0 0 16px ${C.red}` }} />
        <div style={{ position: 'absolute', left: L, top: box.y + box.h + 26, opacity: ramp(f, w('strongest'), 0.3), ...rise(ramp(f, w('strongest'), 0.3), 10) }}>
          <Chip size={30} bg={C.ink} pad="10px 22px" style={{ fontWeight: 800 }}>ANTHROPIC'S STRONGEST MODELS</Chip>
        </div>
        <div style={{ position: 'absolute', left: L, top: box.y + box.h + 96, ...mono(22, C.amber, '0.1em'), opacity: ramp(f, w('hunt'), 0.3) }}>
          README · "AN ISOLATED VM … NO INTERNET ACCESS"</div>
      </S>
    );
  };

  /* ═══════════════ EMAIL (wide): the report */
  const Email: React.FC<SceneProps> = ({ f }) => {
    const w = W('email');
    const item = (label: string, at: number, note?: string) => {
      const t = ramp(f, at, 0.3, EASE.back);
      return <div style={{ display: 'flex', alignItems: 'center', gap: 18, opacity: 0.3 + 0.7 * Math.min(1, t) }}>
        <Tick t={Math.min(1, t)} />
        <span style={{ fontFamily: FONT.sans, fontSize: 40, fontWeight: 800, color: C.ink }}>{label}</span>
        {note ? <span style={{ ...mono(20, C.amber, '0.1em'), opacity: Math.min(1, t) }}>{note}</span> : null}
      </div>;
    };
    return (
      <S>
        <Eyebrow f={f} y={EY} text="IN YOUR INBOX" />
        <Window f={f} x={L} y={300} w={R - L} h={450} label="Inbox · security@your-project.org" at={0}>
          <div style={{ padding: '24px 34px' }}>
            <div style={{ ...mono(22, C.muted, '0.1em') }}>FROM  OSS SCANNER</div>
            <div style={{ fontFamily: FONT.sans, fontSize: 42, fontWeight: 800, color: C.ink, marginTop: 8, opacity: ramp(f, w('finding'), 0.3) }}>New security finding</div>
            <div style={{ height: 1.5, background: C.faint, margin: '20px 0 24px' }} />
            <div style={{ display: 'grid', gap: 22 }}>
              {item('Steps to reproduce it', w('steps'))}
              {item('A proposed patch', w('proposed'), 'WHERE AVAILABLE')}
            </div>
          </div>
        </Window>
        <Slam f={f} at={w('free') - 0.05} x={650} y={600} size={64} rot={-6}>FREE</Slam>
      </S>
    );
  };

  /* ═══════════════ CATCH (off): nobody reads them first */
  const Catch: React.FC<SceneProps> = ({ f }) => {
    const w = W('catch');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THE CATCH" />
        <Pipeline f={f} y={640} skip={w('nobody')} you={w('checks')} note="NOBODY READS THEM FIRST" noteAt={w('nobody')} />
        <div style={{ position: 'absolute', left: 660, top: 830, width: 240, textAlign: 'center', opacity: ramp(f, w('checks'), 0.3) }}>
          <Chip size={26} style={{ fontWeight: 800 }}>YOU CHECK THEM</Chip></div>
        <Quote y={940} t={ramp(f, w('reports'), 0.35)} src="OSS SCANNER README">
          “Reports are model-generated and are not reviewed by a human.”</Quote>
      </S>
    );
  };

  /* ═══════════════ WHO (wide): established projects */
  const Who: React.FC<SceneProps> = ({ f }) => {
    const w = W('who');
    const ok = ramp(f, w('established'), 0.3, EASE.back);
    const no = ramp(f, w('weekend'), 0.3, EASE.back);
    return (
      <S>
        <Eyebrow f={f} y={EY} text="WHO IT'S FOR" />
        <Window f={f} x={L} y={300} w={R - L} h={360} label="red.anthropic.com · What projects are eligible?" at={0}>
          <PageScroll src={M('red-elig.png')} f={f} w={R - L} from={20} to={90} a={0.2} b={2.6} />
        </Window>
        <div style={{ position: 'absolute', left: L, top: 690, display: 'flex', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 14, border: `2px solid ${C.teal}`, background: 'rgba(8,8,10,0.92)', opacity: Math.min(1, ok) }}>
            <Tick t={Math.min(1, ok)} /><span style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 800, color: C.ink }}>Established projects</span></div>
          <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 14, border: `2px solid ${C.red}`, background: 'rgba(8,8,10,0.92)', opacity: Math.min(1, no) }}>
            <Tick t={Math.min(1, no)} ok={false} /><span style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 800, color: C.muted }}>Your weekend app</span></div>
        </div>
      </S>
    );
  };

  /* ═══════════════ COUNT (off): 184 projects */
  const Count: React.FC<SceneProps> = ({ f }) => {
    const w = W('count');
    const t = ramp(f, w('200') - 0.3, 1.1);
    const n = 184, cols = 23;
    return (
      <S>
        <Eyebrow f={f} y={EY} text="ALREADY IN" />
        <div style={{ position: 'absolute', left: L, top: 320 }}>
          <Counter t={t} to={184} size={190} />
          <div style={{ ...mono(28, C.muted, '0.14em'), marginTop: -6 }}>PROJECTS ENROLLED · 26 OCT 2026</div>
        </div>
        <div style={{ position: 'absolute', left: L, top: 620, display: 'grid', gridTemplateColumns: `repeat(${cols}, 26px)`, gap: 9 }}>
          {Array.from({ length: n }, (_, i) => <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: i / n < t ? C.red : C.faint }} />)}
        </div>
      </S>
    );
  };

  /* ═══════════════ CTA (wide): comment SCANNER */
  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = W('cta');
    const sent = ramp(f, w('send'), 0.25, EASE.back);
    return (
      <S>
        <div style={{ position: 'absolute', left: L, top: 330, ...mono(28, C.muted, '0.16em'), opacity: ramp(f, 0, 0.3) }}>COMMENT</div>
        <div style={{ position: 'absolute', left: L, top: 380, width: R - L, height: 140, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 70,
          background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 20px 0 46px', opacity: ramp(f, 0, 0.3) }}>
          <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 66, fontWeight: 800, color: C.ink, letterSpacing: '0.04em' }}>
            <Typed text="SCANNER" t={ramp(f, w('scanner') - 0.1, 0.5)} /></span>
          <Chip t={Math.max(0.35, sent)} size={32} pad="18px 34px" bg={sent > 0.5 ? C.red : C.dead}>SEND</Chip>
        </div>
        <div style={{ position: 'absolute', left: L, top: 560, ...mono(30, C.ink, '0.14em'), opacity: ramp(f, w('send') + 0.1, 0.3) }}>I'LL SEND YOU THE LINK</div>
      </S>
    );
  };

  return { hookA: HookA, hookB: HookB, raw: Raw, name: Name, join: Join, vm: Vm, email: Email, catch: Catch, who: Who, count: Count, cta: Cta };
};
