import React from 'react';
import { Img, staticFile } from 'remotion';
import { C, CARD, EASE, FONT, FPS } from '../Type7/theme';
import type { SceneProps } from '../Type7/shell';
import { Chip, Eyebrow, Window, mono, ramp } from '../Type7/primitives';
import { BAND, CommentCta, Lower, S, SQ_TOP, Slam, rise, tint, wordAt } from '../Type7/reel';

/*
 * 070 MCP CODE MODE. AI clone (Flow), the 011 Apple Design build: his 16:9 take as the band, mechanisms and
 * live proof plates around it. Every number is Cloudflare's own table (blog.cloudflare.com/code-mode-mcp):
 * native MCP 1,170,523 tokens = 585% of a 200K window; Code Mode 1,069 tokens = 0.5%.
 *
 * Safe zone: x 80-1000, y 250-1500, nothing right of 887 below y 860. Eyebrows at y 262.
 */
const P = (p: string) => staticFile(`codemode/plates/${p}`);
const EY = 262;
type Words = [string, number][];
type Beat = { id: string; start: number };

const num = (n: number) => Math.round(n).toLocaleString('en-US');
const H1: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.045em', lineHeight: 1.02 };

/** A live page capture (920 px wide) in a titled window, scrolled so `y` (image px) is at the window top. */
const Plate: React.FC<{ f: number; src: string; label: string; x?: number; y: number; w?: number; h: number; top: number; at?: number; to?: number; moveAt?: number }> = ({
  f, src, label, x = 80, y, w = 920, h, top, at = -0.1, to, moveAt = 0,
}) => {
  const k = to === undefined ? 0 : ramp(f, moveAt, 0.7, EASE.inOut);
  const sy = top + ((to ?? top) - top) * k + (f / FPS) * 4;
  return (
    <Window f={f} x={x} y={y} w={w} h={h} label={label} at={at} bg="#FFFFFF">
      <Img src={P(src)} style={{ position: 'absolute', left: 0, top: -sy * (w / 920), width: w }} />
    </Window>
  );
};

/** A token bar: label, number, fill against a fixed 1.2M scale (log would lie about the gap). */
const Bar: React.FC<{ y: number; label: string; value: number; k: number; color: string; note: string; t: number }> = ({ y, label, value, k, color, note, t }) => {
  const MAX = 1_200_000;
  const w = Math.max(6, (820 * value * k) / MAX);
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: 920, ...rise(t, 16) }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ ...mono(30, C.muted, '0.12em'), fontWeight: 700 }}>{label}</span>
        <span style={{ ...mono(26, C.dim, '0.1em') }}>{note}</span>
      </div>
      <div style={{ ...H1, fontSize: 104, color, marginTop: 6, fontVariantNumeric: 'tabular-nums' }}>{num(value * k)}</div>
      <div style={{ position: 'relative', height: 34, marginTop: 10, borderRadius: 8, background: C.faint, width: 820 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: w, borderRadius: 8, background: color, boxShadow: color === C.red ? `0 0 30px ${tint(50)}` : 'none' }} />
      </div>
    </div>
  );
};

const ToolCard: React.FC<{ name: string; t: number; lit?: boolean; size?: number }> = ({ name, t, lit, size = 26 }) => (
  <div style={{
    display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 10,
    border: `2px solid ${lit ? C.red : C.hair}`, background: lit ? tint(16) : 'rgba(14,14,17,0.95)',
    opacity: Math.min(1, t * 2), transform: `scale(${0.8 + 0.2 * Math.min(1, t)})`,
  }}>
    <span style={{ fontFamily: FONT.mono, fontWeight: 700, fontSize: size, color: C.ink }}>{name}</span>
  </div>
);

export const makeScenes = (beats: Beat[], words: Words): Record<string, React.FC<SceneProps>> => {
  const B = Object.fromEntries(beats.map((b) => [b.id, b.start]));
  const at = (id: string) => wordAt(words, B[id]);

  /* ═══ HOOK (wide) */
  const Hook: React.FC<SceneProps> = ({ f }) => {
    const a = ramp(f, 0.0, 0.35, EASE.back), b = ramp(f, 0.45, 0.35, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="CODE MODE" y={EY} at={-0.2} />
        <div style={{ position: 'absolute', left: 80, width: 920, top: BAND.top + 30 }}>
          <div style={{ ...H1, fontSize: 98, color: C.ink, ...rise(a, 26) }}>MCP as you know it is done</div>
          <div style={{ ...H1, fontSize: 84, color: C.red, marginTop: 26, fontVariantNumeric: 'tabular-nums', ...rise(b, 26) }}>1.17M tokens → 1,000</div>
        </div>
      </S>
    );
  };

  /* ═══ TOKENS (off) the two bars */
  const Tokens: React.FC<SceneProps> = ({ f }) => {
    const w = at('tokens');
    const cm = ramp(f, w('thousand') - 0.2, 0.6, EASE.out);
    const nm = ramp(f, w('instead') - 0.1, 1.3, EASE.out);
    return (
      <S>
        <Eyebrow f={f} text="TOKEN COST · CLOUDFLARE API" y={EY} at={-0.1} />
        <Bar y={420} label="CODE MODE" note="0.5% OF 200K" value={1069} k={cm} color={C.red} t={ramp(f, 0.2, 0.35)} />
        <Bar y={760} label="NORMAL MCP" note="585% OF 200K" value={1170523} k={nm} color={C.ink} t={ramp(f, w('instead') - 0.2, 0.35)} />
        <div style={{ position: 'absolute', left: 80, top: 1130, ...mono(24, C.dim, '0.1em'), opacity: ramp(f, 0.6, 0.4) }}>SOURCE · CLOUDFLARE BLOG, MEASURED WITH TIKTOKEN</div>
        <Slam f={f} at={w('million') - 0.05} x={150} y={1240} size={66} rot={-4}>1,095x SMALLER</Slam>
      </S>
    );
  };

  /* ═══ INDUSTRY (square) */
  const Industry: React.FC<SceneProps> = ({ f }) => {
    const w = at('industry');
    const names = [['CLOUDFLARE', 0.1], ['ANTHROPIC', w('industry')], ['GOOSE', w('moving')]] as const;
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, 0.05, 0.3, EASE.back)} size={30} pad="9px 20px">THE WHOLE INDUSTRY</Chip>
        </div>
        <Lower f={f} at={0.05}>
          <div style={{ display: 'flex', gap: 16, marginTop: 40, flexWrap: 'wrap' }}>
            {names.map(([n, t]) => <ToolCard key={n} name={n} t={ramp(f, t, 0.3, EASE.back)} lit size={34} />)}
          </div>
          <div style={{ ...mono(28, C.muted, '0.08em'), marginTop: 24, opacity: ramp(f, w('way') - 0.2, 0.3) }}>AGENTS WRITE CODE INSTEAD OF CALLING TOOLS</div>
        </Lower>
      </S>
    );
  };

  /* ═══ NORMAL (off) the context window fills, then round trips */
  const Normal: React.FC<SceneProps> = ({ f }) => {
    const w = at('normal');
    const s = f / FPS;
    const fill0 = w('every') - 0.1, fill1 = w('anything');
    const n = 24;
    const k = Math.min(1, Math.max(0, (s - fill0) / Math.max(0.3, fill1 - fill0)));
    const shown = Math.floor(k * n);
    const rt = s >= w('two') - 0.1 ? 2 : s >= w('one') - 0.1 ? 1 : 0;
    const ping = (s * 1.6) % 1;
    const trips = s >= w('Then') - 0.2;
    return (
      <S>
        <Eyebrow f={f} text="NORMAL MCP" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 330, width: 920, height: 560, borderRadius: 20, border: `2px solid ${k >= 1 ? C.red : C.hair}`, background: 'rgba(14,14,17,0.92)', boxSizing: 'border-box', padding: 24, ...rise(ramp(f, 0, 0.35), 16) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...mono(26, C.muted, '0.14em'), fontWeight: 700 }}>
            <span>CONTEXT WINDOW</span><span style={{ color: k >= 1 ? C.red : C.muted }}>{Math.round(k * 100)}% FULL</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 20 }}>
            {Array.from({ length: n }).map((_, i) => (
              <div key={i} style={{ width: 202, height: 72, borderRadius: 8, border: `1.5px solid ${C.faint}`, background: i < shown ? '#1A1A20' : 'transparent', padding: '10px 12px', boxSizing: 'border-box', opacity: i < shown ? 1 : 0.25 }}>
                {i < shown ? <>
                  <div style={{ ...mono(18, C.ink, '0.02em'), fontWeight: 700 }}>tool_{String(i + 1).padStart(2, '0')}</div>
                  <div style={{ height: 6, width: 150, background: C.faint, borderRadius: 3, marginTop: 10 }} />
                </> : null}
              </div>
            ))}
          </div>
        </div>
        {/* round trips */}
        <div style={{ position: 'absolute', left: 80, top: 950, width: 807, height: 300, opacity: trips ? 1 : 0 }}>
          <div style={{ position: 'absolute', left: 0, top: 70, width: 220, height: 120, borderRadius: 18, border: `2px solid ${C.hair}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(32, C.ink, '0.1em'), fontWeight: 800 }}>AGENT</div>
          <div style={{ position: 'absolute', right: 0, top: 70, width: 220, height: 120, borderRadius: 18, border: `2px solid ${C.hair}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(32, C.ink, '0.1em'), fontWeight: 800 }}>MODEL</div>
          <div style={{ position: 'absolute', left: 240, right: 240, top: 128, height: 4, background: C.faint }} />
          <span style={{ position: 'absolute', left: `calc(240px + ${(ping < 0.5 ? ping * 2 : 2 - ping * 2)} * (100% - 498px))`, top: 119, width: 22, height: 22, borderRadius: 11, background: C.red, boxShadow: `0 0 14px ${tint(70)}` }} />
          <div style={{ position: 'absolute', left: 0, width: 807, top: 0, textAlign: 'center', ...mono(30, C.red, '0.12em'), fontWeight: 800 }}>{rt ? `CALL TOOL ${rt === 1 ? 'ONE' : 'TWO'} · WAIT` : 'WAIT'}</div>
          <div style={{ position: 'absolute', left: 0, width: 807, top: 230, textAlign: 'center', ...mono(26, C.muted, '0.14em'), fontVariantNumeric: 'tabular-nums' }}>ROUND TRIPS · {Math.max(1, rt)}</div>
        </div>
      </S>
    );
  };

  /* ═══ ENDPOINTS (off) Cloudflare's own post */
  const Endpoints: React.FC<SceneProps> = ({ f }) => {
    const w = at('endpoints');
    const swap = w("that's") - 0.15;
    const s = f / FPS;
    return (
      <S>
        <Eyebrow f={f} text="PROOF · CLOUDFLARE BLOG" y={EY} at={-0.1} />
        {s < swap
          ? <Plate f={f} src="cf-endpoints.png" label="blog.cloudflare.com/code-mode-mcp" y={322} h={620} top={1080} />
          : <Plate f={f - Math.round(swap * FPS)} src="cf-117m.png" label="blog.cloudflare.com/code-mode-mcp" y={322} h={620} top={0} at={-1} />}
        <Slam f={f} at={w("More") - 0.05} x={90} y={1040} size={42} rot={-3}>585% OF A 200K WINDOW</Slam>
        <div style={{ position: 'absolute', left: 80, top: 1200, width: 807, ...mono(28, C.muted, '0.06em'), opacity: ramp(f, w('More'), 0.3) }}>
          MORE THAN MOST MODELS CAN HOLD
        </div>
      </S>
    );
  };

  /* ═══ CODEMODE (off) two tools, one script, a sandbox */
  const CodeMode: React.FC<SceneProps> = ({ f }) => {
    const w = at('codemode');
    const s = f / FPS;
    const t1 = ramp(f, w('search') - 0.15, 0.3, EASE.back), t2 = ramp(f, w('execute') - 0.15, 0.3, EASE.back);
    const lines = ["const eps = search('firewall rules')", 'for (const e of eps) {', '  results.push(await execute(e))', '}', 'return results'];
    const typed = ramp(f, w('writes') - 0.1, w('endpoints') - w('writes') + 0.4);
    const box = ramp(f, w('sandbox') - 0.2, 0.35, EASE.back);
    const chain = ramp(f, w('chains') - 0.1, 1.2);
    return (
      <S>
        <Eyebrow f={f} text="CODE MODE" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 320 }}>
          <Chip t={ramp(f, w('two') - 0.1, 0.3, EASE.back)} size={30} pad="9px 20px">JUST TWO TOOLS</Chip>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 400, display: 'flex', gap: 20 }}>
          <ToolCard name="search()" t={t1} lit size={44} />
          <ToolCard name="execute()" t={t2} lit size={44} />
        </div>
        <div style={{ position: 'absolute', left: 80, top: 540, width: 920, borderRadius: 18, border: `2px solid ${box > 0.5 ? C.red : C.hair}`, background: '#0E0E11', padding: '22px 26px', boxSizing: 'border-box', boxShadow: box > 0.5 ? `0 0 50px ${tint(28)}` : 'none', opacity: ramp(f, w('model') - 0.2, 0.3) }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', ...mono(22, box > 0.5 ? C.red : C.dim, '0.16em'), fontWeight: 700 }}>
            <span>ONE SCRIPT</span><span style={{ opacity: box }}>INSIDE A SANDBOX</span>
          </div>
          <div style={{ marginTop: 14 }}>
            {lines.map((l, i) => {
              const n = Math.round(l.length * Math.min(1, Math.max(0, typed * lines.length - i)));
              return <div key={i} style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: 30, lineHeight: 1.5, color: C.ink, whiteSpace: 'pre' }}>{l.slice(0, n)}</div>;
            })}
          </div>
        </div>
        {/* the chain of calls, inside the box */}
        <div style={{ position: 'absolute', left: 80, top: 960, width: 807, display: 'flex', alignItems: 'center', gap: 0, opacity: ramp(f, w('chains') - 0.2, 0.3) }}>
          {['GET', 'PATCH', 'GET', 'POST'].map((m, i) => {
            const on = chain * 4 > i;
            return (
              <React.Fragment key={i}>
                <div style={{ width: 150, height: 74, borderRadius: 12, border: `2px solid ${on ? C.red : C.faint}`, background: on ? tint(14) : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(26, on ? C.ink : C.dim, '0.06em'), fontWeight: 800 }}>{m}</div>
                {i < 3 ? <div style={{ width: 69, height: 4, background: chain * 4 > i + 0.5 ? C.red : C.faint }} /> : null}
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1060, ...mono(24, C.dim, '0.12em'), opacity: ramp(f, w('chains'), 0.3) }}>CALLS CHAINED · NO MODEL ROUND TRIPS</div>
        <Slam f={f} at={w('sandbox') - 0.05} x={160} y={1180} size={64} rot={-4}>SANDBOX</Slam>
      </S>
    );
  };

  /* ═══ SAME (off) about a thousand tokens, Cloudflare's line */
  const Same: React.FC<SceneProps> = ({ f }) => (
    <S>
      <Eyebrow f={f} text="PROOF · CLOUDFLARE BLOG" y={EY} at={-0.1} />
      <Plate f={f} src="cf-1000.png" label="blog.cloudflare.com/code-mode-mcp" y={322} h={620} top={330} to={830} moveAt={0.9} at={-0.15} />
      <div style={{ position: 'absolute', left: 80, top: 1010, ...H1, fontSize: 120, color: C.red, fontVariantNumeric: 'tabular-nums', ...rise(ramp(f, at('same')('thousand') - 0.15, 0.35, EASE.back), 20) }}>1,069</div>
      <div style={{ position: 'absolute', left: 80, top: 1150, ...mono(30, C.muted, '0.1em'), opacity: ramp(f, at('same')('tokens') - 0.1, 0.3) }}>TOKENS · SAME API</div>
    </S>
  );

  /* ═══ MISS (square) it still runs over MCP */
  const Miss: React.FC<SceneProps> = ({ f }) => {
    const w = at('miss');
    return (
      <S>
        <div style={{ position: 'absolute', left: CARD.x + 40, top: SQ_TOP - 24, zIndex: 5 }}>
          <Chip t={ramp(f, w('miss') - 0.2, 0.3, EASE.back)} size={30} pad="9px 20px">THE PART PEOPLE MISS</Chip>
        </div>
        <Lower f={f} at={w('still') - 0.2}>
          <div style={{ ...H1, fontSize: 76, color: C.ink, marginTop: 40 }}>It still runs over <span style={{ color: C.red }}>MCP</span></div>
        </Lower>
      </S>
    );
  };

  /* ═══ CODE (off) the same pipe: one by one vs one script */
  const Code: React.FC<SceneProps> = ({ f }) => {
    const w = at('code');
    const strike = ramp(f, w('calling') - 0.1, 0.4);
    const good = ramp(f, w('code') - 0.15, 0.35, EASE.back);
    return (
      <S>
        <Eyebrow f={f} text="SAME MCP, NEW CALLER" y={EY} at={-0.1} />
        <div style={{ position: 'absolute', left: 80, top: 340, width: 920, height: 70, borderRadius: 35, border: `2px solid ${C.hair}`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...mono(30, C.ink, '0.2em'), fontWeight: 800, ...rise(ramp(f, 0, 0.3), 14) }}>MCP SERVER</div>
        <div style={{ position: 'absolute', left: 80, top: 470, width: 430 }}>
          <div style={{ ...mono(26, C.dim, '0.14em'), fontWeight: 700 }}>BEFORE</div>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ marginTop: 18, position: 'relative', opacity: Math.max(0.35, 1 - strike * 0.65) }}>
              <ToolCard name={`call tool ${i + 1} · wait`} t={ramp(f, 0.1 + i * 0.15, 0.3)} size={28} />
              <div style={{ position: 'absolute', left: -6, top: 30, height: 4, width: `${strike * 380}px`, background: C.red }} />
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 560, top: 470, width: 440 }}>
          <div style={{ ...mono(26, C.red, '0.14em'), fontWeight: 800, opacity: good }}>CODE MODE</div>
          <div style={{ marginTop: 18, borderRadius: 14, border: `2px solid ${C.red}`, background: tint(12), padding: '18px 20px', ...rise(good, 16) }}>
            {['tools.search()', 'tools.execute()', 'tools.execute()'].map((l, i) => (
              <div key={i} style={{ fontFamily: FONT.mono, fontWeight: 600, fontSize: 28, lineHeight: 1.55, color: C.ink }}>{l}</div>
            ))}
          </div>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 900, width: 807 }}>
          <Chip t={ramp(f, w('one', 1) - 0.1, 0.3, EASE.back)} size={34} pad="12px 24px">THE AGENT WRITES CODE</Chip>
        </div>
        <div style={{ position: 'absolute', left: 80, top: 1000, ...mono(28, C.muted, '0.06em'), opacity: ramp(f, w('writes'), 0.3) }}>NOT ONE TOOL CALL AT A TIME</div>
      </S>
    );
  };

  /* ═══ OTHERS (off) Anthropic and Goose ship it too */
  const Others: React.FC<SceneProps> = ({ f }) => {
    const w = at('others');
    const g = w('Goose') - 0.25;
    return (
      <S>
        <Eyebrow f={f} text="PROOF · NOT JUST CLOUDFLARE" y={EY} at={-0.1} />
        <Plate f={f} src="claude-ptc.png" label="platform.claude.com · programmatic tool calling" y={322} h={430} top={150} at={w('Claude') - 0.45} />
        <Plate f={f} src="goose-code-mode.png" label="goose-docs.ai · Code Mode" y={800} w={807} h={480} top={330} at={g} />
      </S>
    );
  };

  /* ═══ CTA (tall) */
  const Cta: React.FC<SceneProps> = ({ f }) => {
    const w = at('cta');
    return <S><CommentCta f={f} word="SANDBOX" sendAt={w("I'll") - 0.1} note="I'll DM you Cloudflare's full breakdown" /></S>;
  };

  return { hook: Hook, tokens: Tokens, industry: Industry, normal: Normal, endpoints: Endpoints, codemode: CodeMode, same: Same, miss: Miss, code: Code, others: Others, cta: Cta };
};
