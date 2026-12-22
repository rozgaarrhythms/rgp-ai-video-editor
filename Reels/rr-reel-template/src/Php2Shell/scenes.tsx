import React from 'react';
import { C, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Counter, DimLine, Eyebrow, PageScroll, Pill, Strike, Typed, Window, mono, ramp } from '../Type7/primitives';
import { Lower, Ring, S, Slam, rise, tint, wordAt } from '../Type7/reel';

/*
 * 041 / 042 PHP2Shell. Type 7 dark on the AI-clone pink-room render (kept, no
 * matte). A patch notice, not an explainer of the attack: every claim is the
 * reporting or PHP's own advisory held up in a Window, and the motion carries
 * the facts and the fix steps. Two films, one body: Hook A and Hook B differ
 * only in their first two beats; makeScenes() binds the shared scenes to each
 * film's own word timings.
 *
 * Proof captures (24 Oct 2026) in public/php2shell/. Safe zone: x 80-1000,
 * y 250-1500, nothing right of 887 below y 860, so any Window that crosses
 * y 860 is 807 wide. Eyebrow at y 262. No pip.
 */
const M = (p: string) => `php2shell/${p}`;
const EY = 262;
const L = 80, R = 1000, RL = 887;
const LW = RL - L;

type Beat = { id: string; start: number };
type Words = [string, number][];

const Note: React.FC<{ x: number; y: number; w: number; t: number; color?: string; children: React.ReactNode }> = ({ x, y, w, t, color = C.amber, children }) => (
  <div style={{
    position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', borderRadius: 10, padding: '14px 20px',
    border: `2px solid ${color}`, background: 'rgba(8,8,10,0.9)', ...mono(24, color, '0.08em'), lineHeight: 1.45, ...rise(t, 14),
  }}>{children}</div>
);

const Site: React.FC<{ f: number; x: number; y: number; name: string; sub: string; at: number; off: number }> = ({ f, x, y, name, sub, at, off }) => {
  const t = ramp(f, at, 0.3, EASE.back);
  const down = ramp(f, off, 0.28, EASE.back);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: 390, height: 200, boxSizing: 'border-box', borderRadius: 12,
      border: `2px solid ${down > 0.5 ? C.red : C.hair}`, background: down > 0.5 ? tint(8) : C.panel, opacity: t,
      transform: `scale(${0.92 + 0.08 * t})`, overflow: 'hidden',
    }}>
      <div style={{ display: 'flex', gap: 7, padding: '12px 16px', borderBottom: `1.5px solid ${C.faint}` }}>
        {[0, 1, 2].map((k) => <div key={k} style={{ width: 10, height: 10, borderRadius: 5, border: `1.5px solid ${C.dim}` }} />)}
      </div>
      <div style={{ padding: '18px 22px', opacity: 1 - 0.6 * down }}>
        <div style={{ fontFamily: FONT.sans, fontSize: 38, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>{name}</div>
        <div style={{ ...mono(22, C.muted, '0.1em'), marginTop: 6 }}>{sub}</div>
      </div>
      {down > 0 ? (
        <div style={{ position: 'absolute', right: 18, bottom: 18, transform: `rotate(-7deg) scale(${1.5 - 0.5 * down})`, opacity: Math.min(1, down * 2) }}>
          <Chip size={28} style={{ fontWeight: 800 }}>OFFLINE</Chip>
        </div>
      ) : null}
    </div>
  );
};

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const W = (id: string) => wordAt(words, beats.find((b) => b.id === id)?.start ?? 0);

  /* ═══════════════════════════ HOOK A (wide): php.net, 7 in 10 */
  const HookA: React.FC<SceneProps> = ({ f }) => {
    const w = W('hookA');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="7 IN 10 WEBSITES" />
        <Window f={f} x={L} y={300} w={R - L} h={420} label="php.net" at={0}>
          <PageScroll src={M('phpnet.png')} f={f} w={R - L} from={60} to={150} a={0.4} b={2.6} />
        </Window>
        <Slam f={f} at={w('php') - 0.08} x={560} y={600} size={40} rot={-5}>7 IN 10 SITES</Slam>
        <div style={{ position: 'absolute', left: L, top: 752, ...mono(22, C.amber, '0.1em'), opacity: ramp(f, w('php'), 0.3) }}>
          W3TECHS · SITES WITH A KNOWN SERVER-SIDE LANGUAGE
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ NEWS (off): The Hacker News */
  const News: React.FC<SceneProps> = ({ f }) => {
    const w = W('news');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THIS WEEK" />
        <Window f={f} x={L} y={320} w={LW} h={690} label="thehackernews.com · 21 Oct 2026" at={0}>
          <PageScroll src={M('thn.png')} f={f} w={LW} from={0} to={40} a={0.5} b={4} />
        </Window>
        <Slam f={f} at={w('critical') - 0.06} x={110} y={1040} size={40} rot={-4}>CRITICAL · CVSS 9.2</Slam>
        <div style={{ position: 'absolute', left: L, top: 1150, opacity: ramp(f, w('bugs') - 0.05, 0.3) }}>
          <Pill size={24} color={C.ink}>CVE-2026-109618 · CVE-2026-109619</Pill>
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ HOOK B (wide): The Hacker News */
  const HookB: React.FC<SceneProps> = ({ f }) => {
    const w = W('hookB');
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THIS WEEK" />
        <Window f={f} x={L} y={300} w={R - L} h={470} label="thehackernews.com · 21 Oct 2026" at={0}>
          <PageScroll src={M('thn.png')} f={f} w={R - L} from={0} to={50} a={0.6} b={4} />
        </Window>
        <Slam f={f} at={w('attack') - 0.06} x={540} y={650} size={42} rot={-5}>UNDER ATTACK</Slam>
      </S>
    );
  };

  /* ═══════════════════════════ AUDIT (off): who found it */
  const Audit: React.FC<SceneProps> = ({ f }) => {
    const w = W('audit');
    const who = [['Wiz Research', 'security research'], ['Calif', 'security research'], ['OpenAI', 'Codex Security team']];
    return (
      <S>
        <Eyebrow f={f} y={EY} text="WHO FOUND IT" />
        {who.map(([n, s], i) => {
          const t = ramp(f, w('audit') - 0.15 + i * 0.22, 0.3, EASE.back);
          return (
            <div key={n} style={{
              position: 'absolute', left: L, top: 330 + i * 150, width: LW, height: 128, boxSizing: 'border-box', borderRadius: 12,
              border: `2px solid ${i === 2 ? C.red : C.hair}`, background: C.panel, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px',
              ...rise(t, 20),
            }}>
              <span style={{ fontFamily: FONT.sans, fontSize: 46, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>{n}</span>
              <span style={{ ...mono(24, C.muted, '0.1em'), marginLeft: 'auto' }}>{s}</span>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: L, top: 800, ...mono(22, C.dim, '0.1em'), opacity: ramp(f, w('found'), 0.3) }}>
          CREDITED BY THE HACKER NEWS AND SANSEC
        </div>
        <div style={{ position: 'absolute', left: L, top: 880 }}>
          <Chip t={ramp(f, w('two') - 0.05, 0.3, EASE.back)} size={30} pad="10px 20px" style={{ fontWeight: 800 }}>2 CRITICAL BUGS</Chip>
        </div>
        <div style={{ position: 'absolute', left: L, top: 980, opacity: ramp(f, w('most') - 0.1, 0.3) }}>
          <Pill size={26} color={C.ink}>IN PHP · RUNS ~7 IN 10 SITES</Pill>
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ NAME (wide): watchTowr FAQ */
  const Name: React.FC<SceneProps> = ({ f }) => (
    <S>
      <Eyebrow f={f} y={EY} text="PHP2SHELL" />
      <Window f={f} x={L} y={300} w={R - L} h={480} label="watchtowr.com · PHP2Shell FAQ" at={0}>
        <PageScroll src={M('watchtowr.png')} f={f} w={R - L} from={70} to={130} a={0.5} b={2.6} push={0} />
      </Window>
    </S>
  );

  /* ═══════════════════════════ LAYERS (off): where the bugs live */
  const Layers: React.FC<SceneProps> = ({ f }) => {
    const w = W('layers');
    const php = ramp(f, w('inside') - 0.1, 0.3);
    const ok = ramp(f, w('not') - 0.05, 0.3, EASE.back);
    const row = (y: number, h: number, label: string, sub: string, live: number, t: number) => (
      <div style={{
        position: 'absolute', left: L, top: y, width: LW, height: h, boxSizing: 'border-box', borderRadius: 12,
        border: `2px solid ${live > 0.5 ? C.red : C.hair}`, background: live > 0.5 ? tint(10) : C.panel,
        boxShadow: live > 0.5 ? `0 0 30px ${tint(35)}` : undefined, padding: '22px 28px', ...rise(t, 18),
      }}>
        <div style={{ ...mono(30, C.ink, '0.14em'), fontWeight: 800 }}>{label}</div>
        <div style={{ ...mono(22, C.muted, '0.08em'), marginTop: 10 }}>{sub}</div>
      </div>
    );
    return (
      <S>
        <Eyebrow f={f} y={EY} text="WHERE THE BUGS LIVE" />
        {row(330, 160, 'YOUR CODE', 'WordPress · Laravel · WooCommerce · your app', 0, ramp(f, 0, 0.3))}
        {row(520, 160, 'PHP ITSELF', 'the engine that runs your code', php, ramp(f, 0.1, 0.3))}
        {row(710, 120, 'SERVER', 'Apache · PHP-FPM · nginx', 0, ramp(f, 0.2, 0.3))}
        <div style={{ position: 'absolute', left: 560, top: 548, zIndex: 5 }}>
          <Chip t={php} size={26} style={{ fontWeight: 800 }}>THE BUGS ARE HERE</Chip>
        </div>
        <div style={{ position: 'absolute', left: 520, top: 358, zIndex: 5 }}>
          <Chip t={ok} size={26} bg={C.ink} style={{ fontWeight: 800 }}>NOT THE PROBLEM</Chip>
        </div>
        <Note x={L} y={900} w={LW} t={ramp(f, w('code') - 0.05, 0.3)}>CLEAN CODE WON'T PROTECT YOU. THE PATCH GOES INTO PHP.</Note>
      </S>
    );
  };

  /* ═══════════════════════════ RISK (off): Sansec, in its own words */
  const Risk: React.FC<SceneProps> = ({ f, dur }) => (
    <S>
      <Eyebrow f={f} y={EY} text="THE WORST CASE" color={C.amber} />
      <Window f={f} x={L} y={310} w={LW} h={800} label="sansec.io · PHP2Shell research" at={0}>
        <PageScroll src={M('sansec.png')} f={f} w={LW} from={0} to={560} a={0.8} b={Math.max(1.5, dur - 0.6)} />
      </Window>
      <Note x={L} y={1140} w={LW} t={ramp(f, 1.2, 0.3)}>SANSEC: NEEDS SPECIFIC CONDITIONS ON THE SERVER. UPDATE PHP ANYWAY.</Note>
    </S>
  );

  /* ═══════════════════════════ SECRETS (square): what is at risk */
  const Secrets: React.FC<SceneProps> = ({ f }) => {
    const w = W('secrets');
    return (
      <S>
        <Lower f={f}>
          <div style={{ width: 790 }}>
            <div style={{ ...mono(24, C.amber, '0.16em'), marginTop: 30 }}>WORST CASE · WHAT'S AT RISK</div>
            <div style={{ display: 'flex', gap: 18, marginTop: 22, alignItems: 'center' }}>
              <Chip t={ramp(f, w('passwords') - 0.08, 0.28, EASE.back)} size={34} pad="12px 22px" style={{ fontWeight: 800 }}>PASSWORDS</Chip>
              <Chip t={ramp(f, w('api') - 0.08, 0.28, EASE.back)} size={34} pad="12px 22px" style={{ fontWeight: 800 }}>API KEYS</Chip>
            </div>
          </div>
        </Lower>
      </S>
    );
  };

  /* ═══════════════════════════ DECADE (wide): 2012 to 2026 */
  const Decade: React.FC<SceneProps> = ({ f }) => {
    const w = W('decade');
    const x0 = 120, x1 = 960, y = 560;
    const span = ramp(f, w('sat') - 0.1, w('decade') - w('sat') + 0.2, EASE.inOut);
    const xr = (yr: number) => x0 + ((yr - 2012) / 14) * (x1 - x0);
    return (
      <S>
        <Eyebrow f={f} y={EY} text="SINCE PHP 5.4" />
        <div style={{ position: 'absolute', left: L, top: 310, display: 'flex', alignItems: 'baseline', gap: 18 }}>
          <Counter t={span} to={14} size={110} color={C.red} />
          <span style={{ ...mono(32, C.ink, '0.16em'), fontWeight: 800 }}>YEARS IN THE CODE</span>
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <path d={`M${x0} ${y} L${x1} ${y}`} stroke={C.hair} strokeWidth={2} />
          {Array.from({ length: 8 }, (_, i) => 2012 + i * 2).map((yr) => (
            <path key={yr} d={`M${xr(yr)} ${y - 10} L${xr(yr)} ${y + 10}`} stroke={C.dim} strokeWidth={2} />
          ))}
          <path d={`M${x0} ${y} L${x0 + (x1 - x0) * span} ${y}`} stroke={C.red} strokeWidth={8} strokeLinecap="round" />
        </svg>
        {Array.from({ length: 8 }, (_, i) => 2012 + i * 2).map((yr) => (
          <div key={yr} style={{ position: 'absolute', left: xr(yr) - 40, top: y + 20, width: 80, textAlign: 'center', ...mono(22, C.dim, '0.04em') }}>{yr}</div>
        ))}
        <div style={{ position: 'absolute', left: L, top: 650, opacity: ramp(f, 0.1, 0.3) }}><Pill size={24} color={C.ink}>PHP 5.4 · 2012</Pill></div>
        <div style={{ position: 'absolute', left: 640, top: 650, opacity: ramp(f, w('decade'), 0.3) }}>
          <Chip size={24} style={{ fontWeight: 800 }}>PATCHED · 21 OCT 2026</Chip>
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ EARLY (off): attempts before the patch */
  const Early: React.FC<SceneProps> = ({ f }) => {
    const w = W('early');
    const hx = (h: number) => L + (h / 24) * (R - L);
    const a = hx(7 + 43 / 60), p = hx(14);
    const ty = 400;
    const ws = { y: 600, scroll: 150 };
    return (
      <S>
        <Eyebrow f={f} y={EY} text="21 OCT 2026 · UTC" />
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          <path d={`M${L} ${ty} L${R} ${ty}`} stroke={C.hair} strokeWidth={2} opacity={ramp(f, 0, 0.3)} />
          {[0, 6, 12, 18, 24].map((h) => <path key={h} d={`M${hx(h)} ${ty - 8} L${hx(h)} ${ty + 8}`} stroke={C.dim} strokeWidth={2} />)}
        </svg>
        {[0, 6, 12, 18].map((h) => (
          <div key={h} style={{ position: 'absolute', left: hx(h) + 6, top: ty + 14, ...mono(20, C.dim, '0.04em') }}>{String(h).padStart(2, '0')}:00</div>
        ))}
        <DimLine x1={a} x2={p} y={ty - 50} label="6 H 17 M EARLY" t={ramp(f, w('before') - 0.1, 0.4)} />
        {[[a, w('attack') - 0.1, C.red, '07:43 · ATTEMPTS SEEN', 450], [p, w('fix') - 0.1, C.ink, '14:00 · PATCH OUT', 510]].map(([x, at, col, lab, y]) => (
          <React.Fragment key={lab as string}>
            <div style={{
              position: 'absolute', left: (x as number) - 10, top: ty - 10, width: 20, height: 20, borderRadius: 10, background: col as string,
              opacity: ramp(f, at as number, 0.25), boxShadow: col === C.red ? `0 0 16px ${tint(70)}` : undefined,
            }} />
            <div style={{ position: 'absolute', left: Math.min(x as number, 700) - 10, top: y as number }}>
              <Chip t={ramp(f, at as number, 0.28, EASE.back)} size={24} bg={col as string} style={{ fontWeight: 800 }}>{lab as string}</Chip>
            </div>
          </React.Fragment>
        ))}
        <Window f={f} x={L} y={ws.y} w={LW} h={560} label="watchtowr.com · status" at={0.4}>
          <PageScroll src={M('watchtowr.png')} f={f} w={LW} from={0} to={ws.scroll} a={0.7} b={1.5} push={0} />
        </Window>
        <Ring f={f} at={1.55} x={L + 331 - 8} y={ws.y + 48 + 369 - ws.scroll - 8} w={147 + 16} h={104 + 16} />
        <div style={{ position: 'absolute', left: L, top: 1190, ...mono(22, C.dim, '0.1em'), opacity: ramp(f, 1, 0.3) }}>
          CLOUDFLARE VIA SANSEC · NO CONFIRMED BREAK-INS AS OF 23 OCT
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ NL (off): taken offline as a precaution */
  const Nl: React.FC<SceneProps> = ({ f }) => {
    const w = W('nl');
    const g = w('government') - 0.1, o = w('offline');
    const step = Math.max(0.2, (o - g) / 4);
    const sites = [['DigiD', 'government login'], ['MijnOverheid', 'citizen portal'], ['Tweede Kamer', 'house of representatives'], ['NCSC', 'cyber security centre']];
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THE NETHERLANDS" />
        {sites.map(([n, s], i) => (
          <Site key={n} f={f} x={i % 2 ? RL - 390 : L} y={330 + Math.floor(i / 2) * 230} name={n} sub={s} at={g - 0.3 + i * 0.08} off={g + i * step} />
        ))}
        <div style={{ position: 'absolute', left: L, top: 820, opacity: ramp(f, w('safe') - 0.1, 0.3, EASE.back) }}>
          <Chip size={30} bg={C.ink} pad="10px 20px" style={{ fontWeight: 800 }}>JUST TO BE SAFE</Chip>
        </div>
        <div style={{ position: 'absolute', left: L, top: 910, ...mono(22, C.dim, '0.1em'), opacity: ramp(f, 0.4, 0.3) }}>
          PER NOS, VIA THE HACKER NEWS
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ FIX (wide): WordPress updates aren't it */
  const Fix: React.FC<SceneProps> = ({ f }) => {
    const w = W('fix');
    const press = ramp(f, w('updating') - 0.05, 0.2);
    const no = ramp(f, w("won't") - 0.05, 0.3);
    return (
      <S>
        <Eyebrow f={f} y={EY} text="THE FIX" />
        <div style={{
          position: 'absolute', left: L, top: 320, width: R - L, height: 170, boxSizing: 'border-box', borderRadius: 12,
          border: `2px solid ${C.hair}`, background: C.panel, display: 'flex', alignItems: 'center', padding: '0 30px', gap: 24,
          opacity: (1 - 0.45 * no) * ramp(f, 0, 0.3),
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ ...mono(22, C.dim, '0.12em') }}>DASHBOARD · UPDATES</div>
            <div style={{ fontFamily: FONT.sans, fontSize: 36, fontWeight: 700, color: C.ink, marginTop: 8 }}>Update WordPress</div>
          </div>
          <div style={{ transform: `scale(${1 - 0.08 * Math.sin(Math.PI * press)})` }}>
            <Chip size={28} bg={press > 0.5 ? C.ink : C.dead} fg="#0A0A0A" pad="14px 26px" style={{ fontWeight: 800 }}>UPDATE NOW</Chip>
          </div>
        </div>
        <Strike x={L + 10} y={405} w={R - L - 20} t={no} sw={6} />
        <Slam f={f} at={w("won't") - 0.05} x={430} y={520} size={46} rot={-5}>WON'T SAVE YOU</Slam>
        <div style={{ position: 'absolute', left: L, top: 690, opacity: ramp(f, w('save') + 0.1, 0.3) }}>
          <Pill size={26} color={C.ink}>THE BUGS ARE IN PHP, NOT WORDPRESS</Pill>
        </div>
      </S>
    );
  };

  /* ═══════════════════════════ UPDATE (off): php.net, versions, restart */
  const Update: React.FC<SceneProps> = ({ f }) => {
    const w = W('update');
    const rs = w('restart') - 0.1;
    const s = f / FPS;
    const v = ['8.5.12', '8.4.27', '8.3.36', '8.2.35'];
    const st2 = s >= rs;
    return (
      <S>
        {st2 ? <Eyebrow f={f} y={EY} at={rs} text="STEP 2 · RESTART" /> : <Eyebrow f={f} y={EY} text="STEP 1 · UPDATE PHP" />}
        <Window f={f} x={L} y={310} w={R - L} h={450} label="php.net · security advisory, 21 Oct 2026" at={0}>
          <PageScroll src={M('phpnet.png')} f={f} w={R - L} from={330} to={790} a={0.3} b={1.8} />
        </Window>
        <div style={{ position: 'absolute', left: L, top: 790, display: 'flex', gap: 16 }}>
          {v.map((x, i) => (
            <Chip key={x} t={ramp(f, w('october') - 0.1 + i * 0.12, 0.28, EASE.back)} size={30} pad="10px 18px" style={{ fontWeight: 800 }}>{x}</Chip>
          ))}
        </div>
        {['APACHE', 'PHP-FPM', 'WORKERS'].map((x, i) => {
          const t = ramp(f, rs + i * 0.1, 0.3, EASE.back);
          const ang = st2 ? (s - rs) * 360 : 0;
          return (
            <div key={x} style={{
              position: 'absolute', left: L + i * 270, top: 900, width: 250, height: 110, boxSizing: 'border-box', borderRadius: 12,
              border: `2px solid ${t > 0.5 ? C.red : C.hair}`, background: C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14,
              opacity: Math.max(0.25, t),
            }}>
              <span style={{ display: 'inline-block', fontSize: 36, color: C.red, transform: `rotate(${ang}deg)` }}>&#8635;</span>
              <span style={{ ...mono(26, C.ink, '0.12em'), fontWeight: 800 }}>{x}</span>
            </div>
          );
        })}
        <Note x={L} y={1060} w={LW} t={ramp(f, w('server') - 0.1, 0.3)}>PHP 8.1 OR OLDER: NO NEW RELEASE. GET THE BACKPORTED PACKAGE FROM YOUR DISTRO OR HOST.</Note>
      </S>
    );
  };

  /* ═══════════════════════════ HOST (square): message your host */
  const Host: React.FC<SceneProps> = ({ f }) => {
    const w = W('host');
    const msg = 'Have you patched PHP2Shell yet?';
    const sent = ramp(f, w('host') - 0.05, 0.25, EASE.back);
    return (
      <S>
        <Lower f={f}>
          <div style={{ width: 790 }}>
            <div style={{
              marginTop: 24, height: 96, boxSizing: 'border-box', border: `2px solid ${sent > 0.5 ? C.red : C.hair}`, borderRadius: 48,
              background: 'rgba(8,8,10,0.9)', display: 'flex', alignItems: 'center', padding: '0 14px 0 30px', gap: 16,
            }}>
              <span style={{ flex: 1, fontFamily: FONT.sans, fontSize: 32, fontWeight: 600, color: C.ink, whiteSpace: 'nowrap', overflow: 'hidden' }}>
                <Typed text={msg} t={ramp(f, w('message') - 0.15, 0.55, (x) => x)} />
              </span>
              <Chip t={Math.max(0.35, sent)} size={24} pad="12px 20px" bg={sent > 0.5 ? C.red : C.dead} style={{ fontWeight: 800 }}>SEND</Chip>
            </div>
            <div style={{ display: 'flex', gap: 16, marginTop: 20, alignItems: 'center' }}>
              <span style={{ ...mono(24, C.muted, '0.14em') }}>TO YOUR HOST</span>
              <Chip t={ramp(f, w('today') - 0.08, 0.28, EASE.back)} size={26} style={{ fontWeight: 800 }}>TODAY</Chip>
            </div>
          </div>
        </Lower>
      </S>
    );
  };

  /* ═══════════════════════════ FOLLOW (wide) */
  const Follow: React.FC<SceneProps> = ({ f }) => {
    const w = W('follow');
    const on = ramp(f, w('follow') + 0.1, 0.2, EASE.back);
    const s = f / FPS;
    const ring = s >= w('next') - 0.1 ? Math.sin((s - w('next')) * 30) * 16 * Math.max(0, 1 - (s - w('next')) * 1.2) : 0;
    return (
      <S>
        <div style={{ position: 'absolute', left: L, top: 330, display: 'flex', alignItems: 'center', gap: 24, ...rise(ramp(f, 0, 0.3)) }}>
          <div style={{
            width: 120, height: 120, borderRadius: 60, border: `4px solid ${C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT.sans, fontSize: 48, fontWeight: 800, color: C.ink, background: C.panel,
          }}>RR</div>
          <div>
            <div style={{ fontFamily: FONT.sans, fontSize: 44, fontWeight: 800, color: C.ink, letterSpacing: '-0.02em' }}>Rozgaar Rhythms</div>
            <div style={{ ...mono(24, C.muted, '0.06em'), marginTop: 6 }}>@rozgaarrhythms</div>
          </div>
        </div>
        <div style={{
          position: 'absolute', left: 740, top: 348, width: 260, height: 84, boxSizing: 'border-box', borderRadius: 14,
          background: on > 0.5 ? C.panel : C.red, border: `2px solid ${on > 0.5 ? C.hair : C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
          ...mono(26, on > 0.5 ? C.ink : '#0A0A0A', '0.1em'), fontWeight: 800, transform: `scale(${1 + 0.08 * Math.sin(Math.PI * on)})`,
        }}>{on > 0.5 ? 'FOLLOWING' : 'FOLLOW'}</div>
        <div style={{ position: 'absolute', left: L, top: 540, display: 'flex', alignItems: 'center', gap: 22, opacity: ramp(f, w('next') - 0.2, 0.3) }}>
          <svg width={64} height={64} viewBox="0 0 24 24" style={{ transform: `rotate(${ring}deg)`, transformOrigin: '50% 10%' }}>
            <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z M10 20a2 2 0 0 0 4 0" fill="none" stroke={C.red} strokeWidth={2} strokeLinejoin="round" />
          </svg>
          <span style={{ ...mono(30, C.ink, '0.12em'), fontWeight: 800 }}>HEAR ABOUT THE NEXT ONE FIRST</span>
        </div>
      </S>
    );
  };

  return {
    hookA: HookA, news: News, hookB: HookB, audit: Audit, name: Name, layers: Layers, risk: Risk, secrets: Secrets,
    decade: Decade, early: Early, nl: Nl, fix: Fix, update: Update, host: Host, follow: Follow,
  };
};
