import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Clip, Counter, Node, Packets, Phone, Pill, RepoStamp, Typed, Window, Wire, mono, ramp } from '../Type7/primitives';
import { elbow } from '../Type7/geometry';
import { BAND, Reel, Ring, S, Slam, big, reelFrames, rise, wordAt } from '../Type7/reel';
import { BEATS, CAPS, FACE, TOTAL_SECONDS, WORDS } from './beats';
import { EY, L, Mark, Pop, R } from '../Thirty/parts';

/*
 * 061 Clean Your TV. Type 7 dark on the AI-clone NYC night walk (kept, no matte).
 * Beat sheet: Main Files- RR/Clean Your TV (061)/tools/scenes.py. Proofs are the
 * visual researcher's clips, cut into public/cleantv/. Band graphics end above
 * y 800; off-beat graphics below y 860 stay left of x 887.
 */
export const CLEANTV_FRAMES = reelFrames(TOTAL_SECONDS);

const P = (n: string) => `cleantv/${n}`;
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

/** A clip that starts playing when it appears, `at` seconds into the beat. */
const Play: React.FC<{ f: number; src: string; at?: number; style?: React.CSSProperties }> = ({ f, src, at = 0, style }) =>
  f >= at * FPS ? <Clip src={P(src)} f={f - at * FPS} style={style} /> : null;

const Band: React.FC<{ f: number; label: string; children: React.ReactNode }> = ({ f, label, children }) => (
  <Window f={f} x={BW.x} y={BW.y} w={BW.w} h={BW.h} label={label} at={-0.1}>{children}</Window>
);

const Tag: React.FC<{ f: number; at: number; y: number; ink?: boolean; out?: number; children: React.ReactNode }> = ({ f, at, y, ink, out, children }) => (
  <Pop f={f} at={at} x={BW.x + 30} y={y} out={out}><Chip size={28} bg={ink ? C.ink : C.red} style={{ fontWeight: 800 }}>{children}</Chip></Pop>
);

/* ═══════════════ HOOK (wide): Manvendra's headline, a hacked TV, then a clean one */
const Hook: React.FC<SceneProps> = ({ f }) => {
  const w = W('hook');
  const swap = w('home') - 0.1;
  const after = f >= swap * FPS;
  const t = ramp(f, -0.3, 0.3);
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 296, width: R - L, textAlign: 'center', ...rise(t, 14) }}>
        <div style={{ ...big(60), lineHeight: 1.06 }}>People are hacking their TVs</div>
        <div style={{ ...big(60), lineHeight: 1.06, display: 'inline-block', position: 'relative', marginTop: 6 }}>
          with Claude Code
          <div style={{ position: 'absolute', left: 0, bottom: -10, height: 8, width: `${ramp(f, w('Claude'), 0.35) * 100}%`, background: C.red, borderRadius: 4 }} />
        </div>
      </div>
      <Window f={f} x={250} y={452} w={580} h={348} label={after ? "YOUTUBE · TRISTEN O'BRIEN" : 'X · CLEAN YOUR TV SHOWCASE'} at={-0.4}>
        {after ? <Play f={f} src="after.mp4" at={swap} /> : <Play f={f} src="tvface.mp4" />}
      </Window>
      <Slam f={f} at={w('Apple')} x={560} y={712} size={34} rot={-4}>APPLE TV LOOK</Slam>
    </S>
  );
};

/* ═══════════════ REPO (off): the repo page, free, 56,000 stars */
const Repo: React.FC<SceneProps> = ({ f }) => {
  const w = W('repo');
  const n = w('56,000');
  return (
    <S>
      <Eye f={f} text="FREE ON GITHUB" />
      <Window f={f} x={L} y={300} w={R - L} h={540} label="GITHUB.COM/GATHIN23/CLEANYOURTV">
        <Img src={staticFile(P('repo.png'))} style={{ position: 'absolute', left: 0, top: 0, width: R - L }} />
      </Window>
      <Pop f={f} at={w('free')} x={L} y={878}><Chip size={30} style={{ fontWeight: 800 }}>FREE</Chip></Pop>
      <RepoStamp f={f} x={L + 140} y={874} w={660} owner="Gathin23" repo="cleanyourtv" at={w('Clean')} />
      <div style={{ position: 'absolute', left: L, top: 980, ...rise(ramp(f, n - 0.25, 0.3), 14) }}>
        <Counter t={ramp(f, n - 0.15, 0.9)} to={56000} size={128} />
        <div style={{ ...mono(28, C.muted, '0.16em'), marginTop: 10, fontWeight: 700, opacity: ramp(f, w('starred'), 0.3) }}>PEOPLE STARRED IT</div>
      </div>
    </S>
  );
};

/* ═══════════════ USB (wide): the real toggle on a real TV */
const Usb: React.FC<SceneProps> = ({ f }) => {
  const w = W('usb');
  return (
    <S>
      <Band f={f} label="TV SETTINGS · DEVELOPER OPTIONS"><Play f={f} src="usb.mp4" /></Band>
      <Tag f={f} at={w('USB')} y={716}>USB DEBUGGING · ON</Tag>
    </S>
  );
};

/* ═══════════════ LAPTOP (off): laptop and TV on one WiFi, one prompt */
const Laptop: React.FC<SceneProps> = ({ f }) => {
  const w = W('laptop');
  const wire = elbow({ x: 410, y: 395 }, { x: 670, y: 395 }, 'hv');
  const net = w('WiFi');
  const pt = ramp(f, w('paste') - 0.15, 0.4);
  return (
    <S>
      <Eye f={f} text="STEP 2" />
      <Node x={L} y={320} w={330} h={150} label="LAPTOP" sub="CLAUDE CODE" strong accent={C.ink} t={ramp(f, 0, 0.35)} size={30} />
      <Node x={670} y={320} w={330} h={150} label="YOUR TV" sub="ANDROID / GOOGLE TV" strong accent={C.ink} t={ramp(f, w('laptop') - 0.2, 0.35)} size={30} />
      <Wire path={wire} t={ramp(f, w('same') - 0.2, 0.4)} color={C.ink} sw={2} />
      <Packets path={wire} f={f} t={ramp(f, net, 0.3)} n={3} />
      <div style={{ position: 'absolute', left: 448, top: 424, opacity: ramp(f, net, 0.3) }}><Pill size={22} color={C.ink}>SAME WIFI</Pill></div>
      {pt > 0 ? (
        <Window f={f} x={L} y={520} w={R - L} h={340} label="CLEANYOURTV / PROMPT.MD" at={w('paste') - 0.15}>
          <Img src={staticFile(P('prompt.png'))} style={{ position: 'absolute', left: -290, top: -322, width: 1320 }} />
        </Window>
      ) : null}
      <Pop f={f} at={w('model')} x={L} y={900}><Chip size={30} bg={C.ink} style={{ fontWeight: 800 }}>+ YOUR TV MODEL</Chip></Pop>
    </S>
  );
};

/* ═══════════════ FINDS (wide): the session, the question */
const Finds: React.FC<SceneProps> = ({ f }) => {
  const w = W('finds');
  return (
    <S>
      <Band f={f} label="CLAUDE CODE · THE SESSION"><Play f={f} src="session.mp4" /></Band>
      <Tag f={f} at={w('finds')} y={656}>TV FOUND ON WIFI</Tag>
      <Tag f={f} at={w('asks')} y={716} ink>WHICH APPS DO YOU USE?</Tag>
    </S>
  );
};

/* ═══════════════ OFF (wide): the stock home greys out, the sponsored row is ringed */
const Off: React.FC<SceneProps> = ({ f }) => {
  const w = W('off');
  const g = ramp(f, w('switches'), 0.6);
  return (
    <S>
      <Band f={f} label="STOCK GOOGLE TV HOME">
        <Play f={f} src="ads.mp4" style={{ filter: `grayscale(${g}) brightness(${1 - 0.3 * g})` }} />
      </Band>
      <Ring f={f} at={w('sponsored')} x={BW.x + 98} y={CY + 26} w={624} h={222} r={8} />
      <Tag f={f} at={w('sponsored')} y={656}>SPONSORED ROWS · OFF</Tag>
      <Tag f={f} at={w('tracking')} y={716}>TRACKING · OFF</Tag>
    </S>
  );
};

/* ═══════════════ PHONE (off): the apps it came with, finally gone */
const Phone_: React.FC<SceneProps> = ({ f }) => {
  const w = W('phone');
  const del = w('deleting');
  const keep = new Set([16, 17, 18, 19]);
  const px = 360, py = 300, pw = 360, ph = 640;
  return (
    <S>
      <Eye f={f} text="LIKE A NEW PHONE" />
      <Phone x={px} y={py} w={pw} h={ph} t={ramp(f, 0, 0.4)}>
        {Array.from({ length: 20 }, (_, i) => {
          const c = i % 4, r = Math.floor(i / 4);
          const k = keep.has(i);
          const gone = k ? 0 : ramp(f, del + (i % 7) * 0.06, 0.3);
          return (
            <div key={i} style={{ position: 'absolute', left: 36 + c * 76, top: 90 + r * 96, width: 60, height: 60, borderRadius: 16, boxSizing: 'border-box',
              border: `1.5px solid ${k ? C.ink : C.hair}`, background: k ? 'rgba(255,255,255,0.12)' : C.panel,
              opacity: (ramp(f, 0.15 + i * 0.03, 0.25)) * (1 - 0.8 * gone), transform: `scale(${1 - 0.25 * gone})` }}>
              {gone > 0 ? (
                <svg width={60} height={60} viewBox="0 0 60 60" style={{ position: 'absolute', left: -1.5, top: -1.5 }}>
                  <path d={`M16 16 L${16 + 28 * gone} ${16 + 28 * gone}`} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
                  <path d={`M44 16 L${44 - 28 * gone} ${16 + 28 * gone}`} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
                </svg>
              ) : null}
            </div>
          );
        })}
      </Phone>
      <Pop f={f} at={w('came')} x={L} y={990}><Chip size={30} style={{ fontWeight: 800 }}>THE APPS IT CAME WITH · GONE</Chip></Pop>
    </S>
  );
};

/* ═══════════════ HOME (wide): a real clean launcher */
const Home: React.FC<SceneProps> = ({ f }) => {
  const w = W('home');
  return (
    <S>
      <Band f={f} label="A REAL TV · THE NEW HOME SCREEN"><Play f={f} src="launcher.mp4" /></Band>
      <Tag f={f} at={w('clean')} y={716}>APPLE TV STYLE</Tag>
    </S>
  );
};

/* ═══════════════ RESTORE (wide): README, one line puts it back */
const Restore: React.FC<SceneProps> = ({ f }) => {
  const w = W('restore');
  return (
    <S>
      <Band f={f} label="CLEANYOURTV · README · RESTORING YOUR TV">
        <Img src={staticFile(P('restore.png'))} style={{ position: 'absolute', left: -80, top: -20, width: 1150 }} />
      </Band>
      <Ring f={f} at={w('command')} x={BW.x + 18} y={CY + 78} w={700} h={64} r={6} />
      <Tag f={f} at={w('Nothing')} y={656} ink>NOTHING UNINSTALLED</Tag>
      <Tag f={f} at={w('command')} y={716}>ONE COMMAND PUTS IT BACK</Tag>
    </S>
  );
};

/* ═══════════════ THEMES (wide): a custom TV menu, always possible */
const Themes: React.FC<SceneProps> = ({ f }) => {
  const w = W('themes');
  return (
    <S>
      <Band f={f} label="A CUSTOM TV MENU"><Play f={f} src="themes.mp4" /></Band>
      <Pop f={f} at={w('themes')} x={BW.x + 30} y={716}><Chip size={28} bg={C.ink} style={{ fontWeight: 800 }}>THEMES</Chip></Pop>
      <Pop f={f} at={w('UI')} x={BW.x + 200} y={716}><Chip size={28} bg={C.ink} style={{ fontWeight: 800 }}>UI</Chip></Pop>
    </S>
  );
};

/* ═══════════════ POWER (off): ads off, memory freed, anything custom */
const Power: React.FC<SceneProps> = ({ f }) => {
  const w = W('power');
  const tRam = w('RAM') - 0.25, tCus = w('customize') - 0.15;
  const s = f / FPS;
  const seg = s < tRam ? 0 : s < tCus ? 1 : 2;
  const labels = ['BEFORE · AFTER · A REAL TV', "ONE USER'S RESULT · FREE MEMORY", 'COMMUNITY ADD-ON · SALON'];
  const rows: [string, number][] = [['ADS · OFF', w('ads')], ['FREE MEMORY · 469 → 835 MB', w('RAM')], ['CUSTOMIZE · ANYTHING', w('customize')]];
  return (
    <S>
      <Eye f={f} text="WITH CODE IN YOUR HANDS" />
      <Window f={f} x={L} y={300} w={R - L} h={540} label={labels[seg]}>
        {seg === 0 ? <Img src={staticFile(P('beforeafter.png'))} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
        {seg === 1 ? <Play f={f} src="ram.mp4" at={tRam} style={{ objectFit: 'cover', objectPosition: 'left top' }} /> : null}
        {seg === 2 ? <Play f={f} src="addon.mp4" at={tCus} /> : null}
      </Window>
      {rows.map(([text, at], i) => {
        const t = ramp(f, at, 0.3);
        return (
          <div key={text} style={{ position: 'absolute', left: L, top: 900 + i * 92, display: 'flex', alignItems: 'center', gap: 18, ...rise(t, 12) }}>
            <Mark ok={t} size={40} />
            <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 40, color: C.ink, letterSpacing: '-0.01em' }}>{text}</span>
          </div>
        );
      })}
    </S>
  );
};

/* ═══════════════ CTA (wide): comment CLEAN, the three things he sends */
const Cta: React.FC<SceneProps> = ({ f }) => {
  const w = W('cta');
  const sent = ramp(f, w('send'), 0.25, EASE.back);
  const items: [string, number][] = [['THE REPO', w('repo')], ['THE PROMPT', w('prompt')], ['THE ONE SETTING TO SWITCH OFF AFTER', w('setting')]];
  return (
    <S>
      <div style={{ position: 'absolute', left: L, top: 314, ...mono(28, C.muted, '0.16em'), opacity: ramp(f, 0, 0.3) }}>COMMENT</div>
      <div style={{ position: 'absolute', left: L, top: 364, width: R - L, height: 140, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 70,
        background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 20px 0 46px', opacity: ramp(f, 0, 0.3) }}>
        <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 66, fontWeight: 800, color: C.ink, letterSpacing: '0.04em' }}>
          <Typed text="CLEAN" t={ramp(f, w('CLEAN') - 0.1, 0.4)} /></span>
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
  hook: Hook, repo: Repo, usb: Usb, laptop: Laptop, finds: Finds, off: Off, phone: Phone_,
  home: Home, restore: Restore, themes: Themes, power: Power, cta: Cta,
};

export const CleanTv: React.FC = () => (
  <Reel pub="cleantv" total={TOTAL_SECONDS} face={FACE} caps={CAPS} beats={BEATS} scenes={SCENES} />
);
