import React from 'react';
import { Img, staticFile } from 'remotion';
import { EASE, FONT } from '../Type7/theme';
import { Counter, Typed, ramp } from '../Type7/primitives';
import type { SceneProps } from '../Type7/shell';
import { BigNum, Clip, InkChip, Mono, P, Stamp, type } from '../Print/print';
import { BAND, Bands, CardTag, CommentCta, Panel, Readout, S, Tick, sec } from '../Print/parts';

/*
 * 021 Free LLM APIs, printed. Times inside a scene are WORD time minus beat
 * start (data/transcript.json). Every number is the README's
 * (github.com/mnfst/awesome-free-llm-apis, 6 Oct 2026); each provider plate
 * quotes that provider's own README section, cropped at its measured heading.
 */
const M = (p: string) => `freellm/${p}`;
const REPO = 'github.com/mnfst/awesome-free-llm-apis';
const W860 = (h: number, w: number) => Math.round((h * w) / 860);   // crop height at a given print width
const H = { intro: 605, gemini: 586, mistral: 462, zai: 386, cloudflare: 691, groq: 290, hf: 403, nvidia: 630, ollama: 439, openrouter: 562 };

/** A provider's README section, printed and pasted. */
const Section: React.FC<{ f: number; k: keyof typeof H; x: number; y: number; w: number; h?: number; fig: string; at?: number; tilt?: number }> = ({
  f, k, x, y, w, h, fig, at = 0.05, tilt = 1,
}) => (
  <Clip f={f} x={x} y={y} w={w} h={h ?? W860(H[k], w)} fig={fig} label={`README · ${k}`} at={at} tilt={tilt}>
    <Mono src={M(`${k}.png`)} />
  </Clip>
);

const Row: React.FC<{ y: number; children: React.ReactNode; x?: number; gap?: number }> = ({ y, children, x = 60, gap = 16 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, flexWrap: 'wrap', width: 1080 - 2 * x }}>{children}</div>
);

/* ═══════════════════════════ HOOK 0.00-1.85 (wide) */
/* 'Stop' 0, 'paying' 0.32, 'API keys' 1.06-1.4. */
export const Hook: React.FC<SceneProps> = ({ f }) => {
  const big: React.CSSProperties = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 128, lineHeight: 0.9, letterSpacing: '-0.045em', color: P.ink };
  const strike = ramp(f, 1.1, 0.3, EASE.inOut);
  return (
    <S>
      <div style={{ position: 'absolute', left: 60, top: BAND.top + 20 }}>
        {['STOP', 'PAYING'].map((w, i) => {
          const t = ramp(f, -0.3 + i * 0.32, 0.3, EASE.back);
          return <div key={w} style={{ ...big, color: i ? P.ink : P.red, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 26}px)` }}>{w}</div>;
        })}
      </div>
      <div style={{
        position: 'absolute', left: 600, top: BAND.top + 20, width: 420, padding: '22px 26px', boxSizing: 'border-box',
        background: P.sheet, border: `2.5px solid ${P.ink}`, boxShadow: `10px 10px 0 ${P.ink}`, transform: 'rotate(2deg)',
        opacity: ramp(f, 0.2, 0.25),
      }}>
        <div style={type(20, P.ink2, '0.2em', 800)}>INVOICE · AI API KEYS</div>
        {['MODEL API', 'TOKENS IN', 'TOKENS OUT'].map((l, i) => (
          <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, ...type(24, P.ink, '0.06em', 700), opacity: ramp(f, 0.35 + i * 0.12, 0.2) }}>
            <span>{l}</span><span>$ ···</span>
          </div>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, paddingTop: 12, borderTop: `3px solid ${P.ink}`, ...type(30, P.ink, '0.04em', 800), position: 'relative' }}>
          <span>EVERY MONTH</span><span>$$$</span>
          <div style={{ position: 'absolute', left: -10, top: 30, height: 7, width: `${105 * strike}%`, background: P.red }} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 760, top: BAND.top + 300 }}>
        <Stamp text="$0" t={ramp(f, 1.4, 0.25, EASE.back)} size={86} rot={-9} />
      </div>
    </S>
  );
};

/* ═══════════════════════════ THE REPO 1.85-4.00 (off) */
/* 'GitHub' 0.29, '9,000' 0.97, 'stars' 1.55. 9,271 on 6 Oct 2026. */
export const Repo: React.FC<SceneProps> = ({ f }) => {
  const ring = ramp(f, 0.97, 0.35, EASE.back);
  const wipe = ramp(f, 1.4, 0.7, EASE.inOut);
  return (
    <S>
      <Clip f={f} x={60} y={300} w={960} h={520} fig="FIG. 00" label={REPO} at={-0.1} tilt={-0.8}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 960, transform: `scale(${1 + 0.015 * sec(f)})`, transformOrigin: '92% 8%' }}>
          <Mono src={M('repo-top.png')} />
          <div style={{ position: 'absolute', left: 849, top: 52, width: 96, height: 32, border: `4px solid ${P.red}`, borderRadius: 8, opacity: ring, transform: `scale(${1.5 - 0.5 * ring})` }} />
        </div>
      </Clip>
      <Readout f={f} at={0.97} to={9271} x={60} y={900} size={150} label="GITHUB STARS" />
      <div style={{ position: 'absolute', left: 64, top: 1130 }}>
        <InkChip t={ramp(f, 1.55, 0.3, EASE.back)} hot size={26}>A CURATED LIST · CC0</InkChip>
      </div>
      <Clip f={f} x={600} y={920} w={420} h={300} fig="FIG. 00b" label="star history" at={1.2} tilt={1.2}>
        <Img src={staticFile(M('stars.png'))} style={{
          position: 'absolute', left: 0, top: 0, width: 420, filter: 'grayscale(1) contrast(1.4)', mixBlendMode: 'multiply', clipPath: `inset(0 ${100 - 100 * wipe}% 0 0)`,
        }} />
      </Clip>
    </S>
  );
};

/* ═══════════════════════════ THE LIST 4.00-6.60 (wide) */
/* 'lists' 0.14, 'every' 0.36, 'LLM API' 0.78-1.2, 'free' 2.18. */
export const Lists: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Section f={f} k="intro" x={60} y={BAND.top + 20} w={520} fig="FIG. 00" at={-0.1} tilt={-1} />
    <div style={{ position: 'absolute', left: 630, top: BAND.top + 30, width: 400 }}>
      <div style={{ ...type(22, P.ink2, '0.2em', 800), opacity: ramp(f, 0.1, 0.3) }}>IT LISTS</div>
      {['EVERY', 'LLM API'].map((w, i) => {
        const t = ramp(f, 0.36 + i * 0.4, 0.3, EASE.back);
        return <div key={w} style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 84, lineHeight: 0.95, letterSpacing: '-0.04em', color: P.ink, marginTop: i ? 0 : 10, opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 20}px)` }}>{w}</div>;
      })}
      <div style={{ marginTop: 34 }}><InkChip t={ramp(f, 1.6, 0.3, EASE.back)} size={26}>YOU CAN USE</InkChip></div>
      <div style={{ marginTop: 22, marginLeft: -4 }}><Stamp text="FOR FREE" t={ramp(f, 2.18, 0.28, EASE.back)} size={54} rot={-6} /></div>
    </div>
  </S>
);

/* ═══════════════════════════ THE RULES 6.60-8.95 (square) */
/* 'trials' 0.24, 'permanent free tiers' 0.88-1.4, 'no credit card' 1.8-2.06. */
export const Rules: React.FC<SceneProps> = ({ f }) => (
  <S>
    <CardTag f={f} at={0.05}>THE RULE OF THE LIST</CardTag>
    <Panel f={f} at={0.0} h={190}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Tick f={f} at={0.24} label="TRIALS" cross size={28} />
        <Tick f={f} at={0.95} label="PERMANENT FREE TIERS" size={28} />
      </div>
      <div style={{ position: 'absolute', right: 30, top: 34 }}>
        <Stamp text="NO CREDIT CARD" t={ramp(f, 1.8, 0.28, EASE.back)} size={30} rot={-5} />
      </div>
    </Panel>
  </S>
);

/* ═══════════════════════════ INSIDE 8.95-10.04 (off) */
/* 'inside' 0.41. The README's own two sections. */
export const Inside: React.FC<SceneProps> = ({ f }) => (
  <S>
    <div style={{ position: 'absolute', left: 60, top: 360, ...type(26, P.red, '0.2em', 800), opacity: ramp(f, 0, 0.2) }}>HERE'S WHAT'S</div>
    <div style={{ position: 'absolute', left: 52, top: 400, fontFamily: FONT.sans, fontWeight: 800, fontSize: 210, lineHeight: 0.9, letterSpacing: '-0.05em', color: P.ink, opacity: ramp(f, 0.2, 0.2), transform: `translateY(${(1 - ramp(f, 0.2, 0.3, EASE.back)) * 30}px)` }}>INSIDE</div>
    {[['5', 'PROVIDER APIs', 'the labs themselves'], ['11', 'INFERENCE PROVIDERS', 'hosts of open-weight models']].map(([n, l, s], i) => {
      const t = ramp(f, 0.45 + i * 0.15, 0.3, EASE.back);
      return (
        <div key={l} style={{
          position: 'absolute', left: 60, top: 720 + i * 230, width: 960, height: 190, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px',
          border: `2.5px solid ${P.ink}`, background: P.sheet, boxShadow: `${10 * t}px ${10 * t}px 0 ${i ? P.ink : P.red}`, opacity: Math.min(1, t * 2), transform: `translateX(${(1 - t) * -40}px)`,
        }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 130, letterSpacing: '-0.05em', color: P.red, lineHeight: 1 }}>{n}</span>
          <div>
            <div style={type(40, P.ink, '0.04em', 800)}>{l}</div>
            <div style={{ ...type(22, P.ink2, '0.08em', 600), marginTop: 6 }}>{s}</div>
          </div>
        </div>
      );
    })}
  </S>
);

/* ═══════════════════════════ 01 GOOGLE GEMINI 10.04-13.55 (off) */
/* 'free key' 1.16-1.36, '1 million' 1.86-2.04, 'context window' 2.56-3.0. */
export const Gemini: React.FC<SceneProps> = ({ f }) => {
  const fill = ramp(f, 2.4, 0.9, EASE.inOut);
  return (
    <S>
      <BigNum f={f} n="01" name="GOOGLE GEMINI" sub="AI STUDIO · FREE TIER" y={330} size={180} />
      <Section f={f} k="gemini" x={560} y={310} w={460} fig="FIG. 01" />
      <div style={{ position: 'absolute', left: 60, top: 700 }}>
        <InkChip t={ramp(f, 1.16, 0.3, EASE.back)} hot size={28}>A FREE API KEY · NO CARD</InkChip>
      </div>
      <Readout f={f} at={1.86} to={1} suffix="M" x={60} y={830} size={210} group={false} />
      <div style={{ position: 'absolute', left: 60, top: 1080, width: 960, opacity: ramp(f, 2.3, 0.2) }}>
        <div style={{ ...type(22, P.ink, '0.2em', 800), marginBottom: 12 }}>TOKEN CONTEXT WINDOW</div>
        <div style={{ position: 'relative', height: 56, border: `3px solid ${P.ink}`, background: P.sheet, overflow: 'hidden' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${100 * fill}%`, background: `repeating-linear-gradient(90deg, ${P.ink} 0 3px, transparent 3px 9px)` }} />
          <div style={{ position: 'absolute', left: `${100 * fill}%`, top: 0, bottom: 0, width: 6, marginLeft: -3, background: P.red }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, ...type(18, P.ink2, '0.1em', 700) }}>
          <span>0</span><span>1,000,000 TOKENS</span>
        </div>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 01 · 1,500 A DAY 13.55-15.90 (square) */
/* '1,500' 0.27, 'requests' 0.63, 'a day' 1.07-1.29, 'Flash' 1.57. README: 15 RPM, 1,500 RPD on Flash. */
export const GemRpd: React.FC<SceneProps> = ({ f }) => {
  const c = ramp(f, 0.27, 0.8, EASE.out);
  return (
    <S>
      <CardTag f={f} at={0.05}>01 · GOOGLE GEMINI</CardTag>
      <Panel f={f} at={0.0} h={200}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, letterSpacing: '-0.04em', lineHeight: 1, color: P.ink }}>
            <Counter t={c} to={1500} size={96} color={P.ink} />
          </span>
          <div>
            <div style={type(28, P.ink, '0.06em', 800)}>REQUESTS / DAY</div>
            <div style={{ marginTop: 10 }}><InkChip t={ramp(f, 1.5, 0.3, EASE.back)} hot size={22}>ON FLASH</InkChip></div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 18 }}>
          {Array.from({ length: 15 }, (_, i) => (
            <div key={i} style={{ flex: 1, height: 18, border: `2px solid ${P.ink}`, background: c * 15 > i + 0.5 ? P.ink : 'transparent' }} />
          ))}
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ 02 GROQ 15.90-20.04 (wide) */
/* 'insanely fast' 0.66-1.0, 'free' 2.0, 'OpenAI's open model' 2.9-3.62. README: "Ultra-fast LPU inference", openai/gpt-oss-120b. */
export const Groq: React.FC<SceneProps> = ({ f }) => {
  const go = ramp(f, 0.6, 0.2);
  const t = sec(f);
  return (
    <S>
      <BigNum f={f} n="02" name="GROQ" sub="ULTRA-FAST LPU INFERENCE" y={330} size={160} />
      <Section f={f} k="groq" x={470} y={BAND.top + 20} w={550} fig="FIG. 02" />
      <div style={{ position: 'absolute', left: 60, top: 610, width: 960, height: 40, border: `2.5px solid ${P.ink}`, background: P.sheet, overflow: 'hidden', opacity: go }}>
        {Array.from({ length: 26 }, (_, i) => {
          const x = ((i * 47 + t * 1400) % 1040) - 40;
          return <div key={i} style={{ position: 'absolute', left: x, top: 9, width: 26 + (i % 3) * 10, height: 18, background: i % 7 === 0 ? P.red : P.ink }} />;
        })}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 664, ...type(20, P.ink, '0.2em', 800), opacity: go }}>TOKENS · INSANELY FAST · FREE</div>
      <div style={{ position: 'absolute', left: 60, top: 712 }}>
        <InkChip t={ramp(f, 2.9, 0.3, EASE.back)} hot size={28}>openai/gpt-oss-120b · OPENAI'S OPEN MODEL</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 03 MISTRAL AI 20.04-25.83 (off) */
/* '$10' 1.14, 'free API credit' 1.9-2.42, 'every single month' 2.74-3.36, 'Mistral Large' 3.94-4.3, 'Codestral' 4.7. */
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
export const Mistral: React.FC<SceneProps> = ({ f }) => (
  <S>
    <BigNum f={f} n="03" name="MISTRAL AI" sub="FREE MODE · NO CREDIT CARD" y={330} size={180} />
    <Section f={f} k="mistral" x={560} y={310} w={460} fig="FIG. 03" />
    <Readout f={f} at={1.14} to={10} prefix="$" x={60} y={720} size={220} group={false} />
    <div style={{ position: 'absolute', left: 500, top: 790, ...type(30, P.ink, '0.1em', 800), opacity: ramp(f, 1.9, 0.3) }}>FREE API CREDIT</div>
    <div style={{ position: 'absolute', left: 500, top: 836 }}><Stamp text="/ MONTH" t={ramp(f, 3.3, 0.28, EASE.back)} size={40} rot={-4} /></div>
    <div style={{ position: 'absolute', left: 60, top: 1000, width: 960, display: 'flex', gap: 10 }}>
      {MONTHS.map((m, i) => {
        const on = ramp(f, 2.74 + i * 0.05, 0.15);
        return (
          <div key={i} style={{ flex: 1, height: 70, border: `2.5px solid ${P.ink}`, background: on > 0.5 ? P.ink : P.sheet, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', ...type(18, on > 0.5 ? P.sheet : P.dim, '0.06em', 800) }}>
            <span>{m}</span><span style={{ color: on > 0.5 ? '#FF8A8F' : P.dim }}>$10</span>
          </div>
        );
      })}
    </div>
    <Row y={1150}>
      <InkChip t={ramp(f, 3.94, 0.3, EASE.back)} size={28}>MISTRAL LARGE 3</InkChip>
      <InkChip t={ramp(f, 4.7, 0.3, EASE.back)} hot size={28}>CODESTRAL</InkChip>
    </Row>
  </S>
);

/* ═══════════════════════════ 04 CLOUDFLARE 25.83-29.85 (square) */
/* '60' 1.33, 'models' 1.71, 'free' 2.31, 'every day' 2.59-2.99. README: 60+ models, 10,000 neurons/day. */
export const Cloud: React.FC<SceneProps> = ({ f }) => {
  const c = ramp(f, 1.33, 0.6, EASE.out);
  return (
    <S>
      <CardTag f={f} at={0.05}>04 · CLOUDFLARE WORKERS AI</CardTag>
      <Panel f={f} at={0.0} h={200}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 104, letterSpacing: '-0.04em', lineHeight: 1, color: P.ink, width: 190, opacity: ramp(f, 1.25, 0.12) }}>
            <Counter t={c} to={60} size={104} color={P.ink} group={false} />{c > 0.99 ? '+' : ''}
          </span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, 22px)', gap: 5 }}>
            {Array.from({ length: 60 }, (_, i) => (
              <div key={i} style={{ width: 22, height: 22, border: `2px solid ${P.ink}`, background: c * 60 > i + 0.5 ? (i === 59 ? P.red : P.ink) : 'transparent' }} />
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
          <span style={type(24, P.ink, '0.1em', 800)}>MODELS · <span style={{ color: P.red, opacity: ramp(f, 2.31, 0.2) }}>FREE EVERY DAY</span></span>
          <span style={{ ...type(18, P.ink2, '0.12em', 700), opacity: ramp(f, 2.7, 0.3) }}>10,000 NEURONS / DAY</span>
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ 05 Z AI 29.85-34.54 (off) */
/* 'GLM Flash models' 1.25-1.83, 'free forever' 2.21-2.51, '200' 3.37, 'context window' 3.91. README: GLM-4.7-Flash 200K. */
const GLM = ['GLM-4.7-FLASH', 'GLM-4.5-FLASH', 'GLM-4.6V-FLASH'];
export const Zai: React.FC<SceneProps> = ({ f }) => (
  <S>
    <BigNum f={f} n="05" name="Z AI" sub="ZHIPU · PERMANENT FREE MODELS" y={330} size={180} />
    <Section f={f} k="zai" x={560} y={310} w={460} fig="FIG. 05" />
    <Row y={680} gap={14}>
      {GLM.map((g, i) => <InkChip key={g} t={ramp(f, 1.25 + i * 0.14, 0.3, EASE.back)} size={26}>{g}</InkChip>)}
    </Row>
    <div style={{ position: 'absolute', left: 600, top: 800 }}><Stamp text="FREE FOREVER" t={ramp(f, 2.21, 0.28, EASE.back)} size={50} rot={-7} /></div>
    <Readout f={f} at={3.37} to={200} suffix="K" x={60} y={900} size={210} group={false} label="TOKEN CONTEXT · GLM-4.7-FLASH" />
  </S>
);

/* ═══════════════════════════ 06 ON THE LIST TOO 34.54-36.50 (wide) */
/* 'Hugging Face' 0.1, 'Ollama Cloud' 0.72-0.96, 'list too' 1.56-1.74. */
export const HfOll: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Section f={f} k="hf" x={60} y={BAND.top + 30} w={460} fig="FIG. 06a" at={-0.05} tilt={-1.2} />
    <Section f={f} k="ollama" x={560} y={BAND.top + 50} w={460} fig="FIG. 06b" at={0.72} tilt={1.4} />
    <div style={{ position: 'absolute', left: 250, top: BAND.top + 320, zIndex: 5 }}>
      <Stamp text="ON THE LIST TOO" t={ramp(f, 1.5, 0.28, EASE.back)} size={58} rot={-5} />
    </div>
  </S>
);

/* ═══════════════════════════ 07 NVIDIA NIM 36.50-40.04 (off) */
/* 'a hundred' 0.84-1.26, 'models' 1.46, 'free' 1.84, 'developer program' 2.44-2.72. README: 100+ models. */
export const Nvidia: React.FC<SceneProps> = ({ f }) => {
  const g = ramp(f, 0.84, 0.9, EASE.inOut);
  return (
    <S>
      <BigNum f={f} n="07" name="NVIDIA NIM" sub="BUILD.NVIDIA.COM" y={330} size={180} />
      <Section f={f} k="nvidia" x={560} y={310} w={460} h={360} fig="FIG. 07" />
      <Readout f={f} at={0.84} to={100} suffix="+" x={60} y={750} size={180} group={false} label="MODELS, FREE" />
      <div style={{ position: 'absolute', left: 640, top: 740, display: 'grid', gridTemplateColumns: 'repeat(10, 32px)', gap: 6 }}>
        {Array.from({ length: 100 }, (_, i) => (
          <div key={i} style={{ width: 32, height: 32, border: `2px solid ${P.ink}`, background: g * 100 > i + 0.5 ? (i % 23 === 0 ? P.red : P.ink) : 'transparent' }} />
        ))}
      </div>
      <div style={{ position: 'absolute', left: 60, top: 1080 }}>
        <InkChip t={ramp(f, 2.44, 0.3, EASE.back)} hot size={26}>WITH THE DEVELOPER PROGRAM</InkChip>
      </div>
    </S>
  );
};

/* ═══════════════════════════ 08 OPENROUTER 40.04-43.55 (square) */
/* '17' 0.96, 'free models' 1.42-1.78, 'one single key' 2.46-3.08. README: 17 free models, ':free' suffix. */
export const OpenR: React.FC<SceneProps> = ({ f }) => {
  const wires = ramp(f, 2.3, 0.6, EASE.inOut);
  const key = ramp(f, 2.6, 0.3, EASE.back);
  const c = ramp(f, 0.96, 0.5, EASE.out);
  const KX = 700, KY = 70;
  return (
    <S>
      <CardTag f={f} at={0.05}>08 · OPENROUTER</CardTag>
      <Panel f={f} at={0.0} h={200}>
        <div style={{ position: 'absolute', left: 30, top: 18, opacity: ramp(f, 0.9, 0.12) }}>
          <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 96, letterSpacing: '-0.04em', lineHeight: 1, color: P.ink }}>
            <Counter t={c} to={17} size={96} color={P.ink} group={false} />
          </span>
          <div style={{ ...type(22, P.ink, '0.12em', 800), marginTop: 6 }}>FREE MODELS</div>
        </div>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1} height={1}>
          {Array.from({ length: 17 }, (_, i) => {
            const x = 250 + (i % 9) * 34, y = i < 9 ? 40 : 100;
            const on = c * 17 > i + 0.5;
            return (
              <g key={i}>
                <path d={`M${x} ${y} L${x + (KX - x) * wires} ${y + (KY + 20 - y) * wires}`} stroke={P.ink} strokeWidth={1.5} opacity={wires} />
                <circle cx={x} cy={y} r={11} fill={on ? P.ink : P.sheet} stroke={P.ink} strokeWidth={2} />
              </g>
            );
          })}
        </svg>
        <div style={{
          position: 'absolute', left: KX, top: KY - 18, padding: '12px 22px', background: P.red, border: `2.5px solid ${P.ink}`, boxShadow: `6px 6px 0 ${P.ink}`,
          ...type(28, P.sheet, '0.1em', 800), opacity: Math.min(1, key * 2), transform: `scale(${0.8 + 0.2 * key})`,
        }}>ONE KEY</div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ 16 PROVIDERS 43.55-47.30 (off) */
/* '16' 0.51, 'one list' 1.41-1.57, 'OpenAI SDK' 3.13-3.43. The nine he names are inked. */
const ALL = ['AION LABS', 'COHERE', 'GOOGLE GEMINI', 'MISTRAL AI', 'Z AI', 'CLOUDFLARE', 'GROQ', 'HUGGING FACE',
  'KILO CODE', 'LLM7.IO', 'MODELSCOPE', 'NVIDIA NIM', 'OLLAMA CLOUD', 'OPENROUTER', 'OVHCLOUD', 'SILICONFLOW'];
const NAMED = new Set(['GOOGLE GEMINI', 'GROQ', 'MISTRAL AI', 'CLOUDFLARE', 'Z AI', 'HUGGING FACE', 'OLLAMA CLOUD', 'NVIDIA NIM', 'OPENROUTER']);
export const Count: React.FC<SceneProps> = ({ f }) => (
  <S>
    <BigNum f={f} n="16" name="PROVIDERS, ONE LIST" sub="README · PROVIDER APIs + INFERENCE PROVIDERS" y={330} size={180} at={0.4} />
    <div style={{ position: 'absolute', left: 60, top: 640, width: 960, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
      {ALL.map((n, i) => {
        const t = ramp(f, 0.5 + i * 0.05, 0.25, EASE.back);
        const named = NAMED.has(n);
        return (
          <div key={n} style={{
            height: 92, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', border: `2.5px solid ${P.ink}`,
            background: named ? P.ink : P.sheet, ...type(21, named ? P.sheet : P.ink, '0.06em', 800), opacity: Math.min(1, t * 2), transform: `scale(${0.9 + 0.1 * t})`,
          }}>{n}</div>
        );
      })}
    </div>
    <div style={{ position: 'absolute', left: 170, top: 820, zIndex: 5 }}>
      <Stamp text="OPENAI SDK-COMPATIBLE" t={ramp(f, 3.13, 0.28, EASE.back)} size={50} rot={-6} />
    </div>
    <div style={{ position: 'absolute', left: 60, top: 1100, ...type(18, P.ink2, '0.12em', 700), opacity: ramp(f, 3.4, 0.3) }}>"ALL ENDPOINTS ARE OPENAI SDK-COMPATIBLE UNLESS NOTED" · README</div>
  </S>
);

/* ═══════════════════════════ THE SWAP 47.30-50.00 (square) */
/* 'swap' 0.22, 'base URL' 0.56-0.76, 'runs for free' 1.9-2.26. The new URL is Groq's, from the README. */
export const Swap: React.FC<SceneProps> = ({ f }) => {
  const strike = ramp(f, 0.25, 0.25, EASE.inOut);
  return (
    <S>
      <CardTag f={f} at={0.05}>ONE LINE IN YOUR CODE</CardTag>
      <Panel f={f} at={0.0} h={200}>
        <div style={{ ...type(19, P.ink2, '0.16em', 800) }}>client = OpenAI(base_url=</div>
        <div style={{ position: 'relative', marginTop: 12, ...type(28, P.dim, '0.01em', 700), display: 'inline-block' }}>
          "https://api.openai.com/v1"
          <div style={{ position: 'absolute', left: -6, top: 17, height: 5, width: `${104 * strike}%`, background: P.red }} />
        </div>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 20 }}>
          <span style={{ ...type(28, P.ink, '0.01em', 800) }}><Typed text={'"https://api.groq.com/openai/v1"'} t={ramp(f, 0.5, 0.6)} /></span>
          <InkChip t={ramp(f, 1.9, 0.3, EASE.back)} hot size={22}>RUNS FREE</InkChip>
        </div>
      </Panel>
    </S>
  );
};

/* ═══════════════════════════ USE IT FOR 50.00-56.35 (wide) */
/* 'AI agents' 1.32-1.72, 'side projects' 2.24-2.78, 'learning' 3.86, 'burning money' 4.64-5.02, 'credits' 5.52. */
export const Perfect: React.FC<SceneProps> = ({ f }) => (
  <S>
    <div style={{ position: 'absolute', left: 60, top: BAND.top + 10, ...type(24, P.red, '0.2em', 800), opacity: ramp(f, 0.4, 0.3) }}>PERFECT FOR</div>
    <div style={{ position: 'absolute', left: 60, top: BAND.top + 60, display: 'flex', flexDirection: 'column', gap: 30 }}>
      <Tick f={f} at={1.32} label="AI AGENTS" size={40} />
      <Tick f={f} at={2.24} label="SIDE PROJECTS" size={40} />
      <Tick f={f} at={3.86} label="LEARNING" size={40} />
    </div>
    <div style={{ position: 'absolute', left: 600, top: BAND.top + 40, width: 420, opacity: ramp(f, 4.2, 0.3) }}>
      <div style={type(22, P.ink2, '0.2em', 800)}>CREDITS BURNED</div>
      <div style={{ position: 'relative', marginTop: 8 }}>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 130, letterSpacing: '-0.05em', color: P.red, position: 'absolute', left: 8, top: 6 }}>$0.00</span>
        <span style={{ fontFamily: FONT.sans, fontWeight: 800, fontSize: 130, letterSpacing: '-0.05em', color: P.ink, position: 'relative' }}>$0.00</span>
      </div>
      <Bands f={f} x={0} y={190} w={420} h={140} color={P.ink} op={0.8} />
      <div style={{ position: 'absolute', left: 10, top: 300, whiteSpace: 'nowrap' }}>
        <Stamp text="NOTHING BURNED" t={ramp(f, 5.0, 0.28, EASE.back)} size={36} rot={-6} />
      </div>
    </div>
  </S>
);

/* ═══════════════════════════ CTA 56.35-60.03 (tall) */
/* 'FREE' 0.63, 'send' 1.69. */
export const Cta: React.FC<SceneProps> = ({ f }) => (
  <S>
    <Panel f={f} at={0.0} h={200}>
      <CommentCta f={f} word="FREE" typeAt={0.6} sendAt={1.69} />
    </Panel>
  </S>
);
