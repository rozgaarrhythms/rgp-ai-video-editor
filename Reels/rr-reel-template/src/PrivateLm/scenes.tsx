import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Eyebrow, Strike, Window, ramp } from '../Type7/primitives';
import { BAND, CommentCta, S, Slam, rise, wordAt } from '../Type7/reel';

/*
 * 074 PRIVATELM, AI on your phone with no internet. The 011 Apple Design build, under 20 s.
 * Plates: live captures of github.com/orailnoor/cross-platform-llm-client (Main Files- RR/PrivateLM Offline AI (074)/tools/capture.py).
 * The keyword OFFLINE is on screen only; the voice says "leave a comment below" (Manvendra, 23 Nov).
 * Safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860. Eyebrows at y 262.
 */
const P = (p: string) => staticFile(`privatelm/plates/${p}`);
const EY = 262;
type Words = [string, number][];
type Beat = { id: string; start: number };
const H1: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.0 };

/** A 920 px live capture in a titled window, scrolled so image row `top` sits at the window top, drifting slowly. */
const Plate: React.FC<{ f: number; src: string; y: number; h: number; top: number; at?: number }> = ({ f, src, y, h, top, at = -0.1 }) => (
  <Window f={f} x={80} y={y} w={920} h={h} label="github.com/orailnoor/cross-platform-llm-client" at={at} bg="#FFFFFF">
    <Img src={P(src)} style={{ position: 'absolute', left: 0, top: -(top + (f / FPS) * 6), width: 920 }} />
  </Window>
);

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const B = Object.fromEntries(beats.map((b) => [b.id, b.start]));
  const at = (id: string) => wordAt(words, B[id]);

  const Hook: React.FC<SceneProps> = ({ f }) => {
    const w = at('hook');
    return (
      <S>
        <Eyebrow f={f} text="OFFLINE AI · FREE" y={EY} at={-0.2} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 20 }}>
          <div style={{ ...H1, fontSize: 108, color: C.ink, ...rise(ramp(f, 0, 0.3, EASE.back), 26) }}>AI on your phone</div>
          <div style={{ ...H1, fontSize: 108, color: C.red, marginTop: 8, ...rise(ramp(f, w('internet') - 0.2, 0.3, EASE.back), 26) }}>No internet</div>
        </div>
        <Slam f={f} at={w('free') - 0.08} x={130} y={BAND.top + 290} size={72} rot={-4}>FREE</Slam>
      </S>
    );
  };

  const Name: React.FC<SceneProps> = ({ f }) => {
    const w = at('name');
    return (
      <S>
        <Eyebrow f={f} text="PROOF · GITHUB README" y={EY} at={-0.1} />
        <Plate f={f} src="gh-top.png" y={320} h={760} top={200} />
        <div style={{ position: 'absolute', left: 80, top: 1120, display: 'flex', gap: 12, flexWrap: 'wrap', width: 807 }}>
          {['OPEN SOURCE', 'MIT', '2.5K ★ ON GITHUB'].map((c, i) => (
            <Chip key={c} t={ramp(f, w('open') - 0.2 + i * 0.15, 0.3, EASE.back)} size={30} pad="10px 20px" bg={i === 2 ? C.red : undefined}>{c}</Chip>
          ))}
        </div>
      </S>
    );
  };

  const Offline: React.FC<SceneProps> = ({ f }) => {
    const w = at('offline');
    return (
      <S>
        <Eyebrow f={f} text="PROOF · README" y={EY} at={-0.1} />
        <Plate f={f} src="gh-offline.png" y={320} h={700} top={180} />
        <Slam f={f} at={w('offline') - 0.08} x={120} y={1080} size={74} rot={-3}>FULLY OFFLINE</Slam>
        <div style={{ position: 'absolute', left: 80, top: 1240, width: 807, fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.muted, letterSpacing: '0.08em', opacity: ramp(f, w('model') - 0.1, 0.3) }}>ANY OPEN MODEL · RUNS ON THE PHONE</div>
      </S>
    );
  };

  const Catch: React.FC<SceneProps> = ({ f }) => {
    const w = at('catch');
    const strike = ramp(f, w('stores') - 0.1, 0.3);
    return (
      <S>
        <Eyebrow f={f} text="THE CATCH" y={EY} at={-0.1} />
        <Plate f={f} src="gh-catch.png" y={320} h={640} top={460} at={-0.15} />
        <div style={{ position: 'absolute', left: 80, top: 1020, ...H1, fontSize: 80, color: C.ink, ...rise(ramp(f, w("it's") - 0.15, 0.3, EASE.back), 18) }}>
          Not in the <span style={{ color: C.red }}>app stores</span>
        </div>
        <Strike x={80} y={1065} w={720} t={strike} sw={6} />
        <div style={{ position: 'absolute', left: 80, top: 1140, width: 807, fontFamily: FONT.sans, fontWeight: 700, fontSize: 28, color: C.muted, letterSpacing: '0.08em', opacity: strike }}>ANDROID: BUILD FROM GITHUB · iOS: SIDELOAD</div>
      </S>
    );
  };

  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = at('cta');
    return <S><CommentCta f={f} word="OFFLINE" sendAt={w('comment') - 0.1} note="Comment OFFLINE · I'll DM you the link + the setup sheet" /></S>;
  };

  return { hook: Hook, name: Name, offline: Offline, catch: Catch, cta: Cta };
};
