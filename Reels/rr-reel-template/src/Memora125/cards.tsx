// 125 Memora V2 (Build with AI Ep 2) cards. Same language as 122: black grid canvas, white cards, Plus Jakarta Sans,
// red #CF2029 rationed. Reuses 122's Zone / Pop / TopChip / icons; only Ep 2's own beats are new here.
// Every card takes t = film seconds (absolute), so beats land on the words the film looks up.
import React from 'react';
import { OffthreadVideo, Sequence, staticFile } from 'remotion';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';
import { SeriesCard } from '../BuildWithAI/SeriesCard';
import { IC, Pop, TopChip, Zone } from '../Memora122/cards';

const S = (p: string) => staticFile(`memora125/${p}`);
const shadow = '0 0 0 1.5px #E6E3DE, 0 24px 60px rgba(0,0,0,0.35)';

const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 22, boxShadow: shadow, color: K.ink, fontFamily: FONT, ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.82 }}>{children}</div>
);
const I: React.FC<{ d: React.ReactNode; size?: number; color?: string; sw?: number }> = ({ d, size = 72, color = K.ink, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const IC2 = {
  share: <><path d="M12 3v12" /><path d="M7.5 7.5L12 3l4.5 4.5" /><path d="M5 12.5V20h14v-7.5" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h13l-2.5 4L18 12H5" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2.2" /><path d="M9 7V5h6v2M3 12.5h18" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  arrowUR: <path d="M7 17L17 7M9 7h8v8" />,
  tag: <><path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z" /><circle cx="8" cy="8.5" r="1.4" /></>,
  filter: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />,
};

/* ── 1. hook: headline drawn on frame 0, picker teaser at the chest ───────────────────────── */
export const HookHeadline: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const o = 1 - ramp(t, out - 0.2, 0.2);
  const m = eOut(ramp(t, 0.35, 0.35));
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 266, display: 'flex', justifyContent: 'center', opacity: o }}>
      <Box style={{ padding: '18px 34px 22px', textAlign: 'center', fontWeight: 800, fontSize: 60, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        <div>Memora V2:</div>
        <div>it{' '}
          <span style={{ position: 'relative', display: 'inline-block', padding: '0 12px' }}>
            <span style={{ position: 'absolute', left: 0, top: '6%', bottom: '2%', width: `${m * 100}%`, background: K.red, borderRadius: 12 }} />
            <span style={{ position: 'relative', color: m > 0.5 ? '#fff' : K.ink }}>sorts</span>
          </span>{' '}what you save
        </div>
      </Box>
    </div>
  );
};

export const TeaserFlash: React.FC<{ t: number; until: number }> = ({ t, until }) => {
  if (t > until + 0.3) return null;
  const p = Math.min(1, pop(t, -0.25, 0.34));
  const o = 1 - ramp(t, until, 0.25);
  const w = 560, h = Math.round(560 * 930 / 1180);
  return (
    <div style={{ position: 'absolute', left: (1080 - w) / 2, top: 1395 - h, width: w, height: h, opacity: o, transform: `translateY(${(1 - p) * 20 + ramp(t, until, 0.25) * 30}px) scale(${0.96 + 0.04 * p}) rotate(-2deg)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 0 0 3px #fff, 0 30px 70px rgba(0,0,0,0.55)' }}>
      <OffthreadVideo src={S('teaser.mp4')} muted style={{ width: w, height: h, display: 'block' }} />
    </div>
  );
};

/* ── 2. series card, Ep 02 ─────────────────────────────────────────────────────────────── */
export const SeriesBeat: React.FC<{ t: number; at: number; title: number }> = ({ t, at, title }) => (
  <Zone><SeriesCard t={t} ep={2} at={at} title="MEMORA V2" titleAt={title} /></Zone>
);

/* ── 3. what is Memora: iPhone shortcut -> Share to -> saved + sorted -> Notion page ──────── */
export const WhatCard: React.FC<{ t: number; k: { at: number; steps: number[] } }> = ({ t, k }) => {
  const steps: [React.ReactNode, string, string][] = [
    [IC.phone, 'iPhone', 'shortcut'], [IC2.share, 'Share to', 'one tap'], [IC.bookmark, 'Saved', 'auto'], [IC2.layers, 'Sorted', 'by topic'],
  ];
  return (
    <Zone>
      <Pop t={t} at={k.at} y={12}><Label>What is Memora</Label></Pop>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 34 }}>
        {steps.map(([ic, a, b], i) => {
          const on = t >= k.steps[i];
          const last = i === 3 && on;
          return (
            <React.Fragment key={a}>
              {i ? <div style={{ color: '#fff', opacity: on ? 0.75 : 0.2, fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>→</div> : null}
              <Pop t={t} at={k.steps[i]}>
                <Box style={{ width: 190, height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: last ? K.red : '#fff', color: last ? '#fff' : K.ink }}>
                  <I d={ic} size={84} color={last ? '#fff' : K.ink} />
                  <div style={{ fontWeight: 800, fontSize: 34, marginTop: 16, letterSpacing: '-0.02em' }}>{a}</div>
                  <div style={{ fontWeight: 600, fontSize: 22, color: last ? '#fff' : K.mid, opacity: last ? 0.85 : 1, marginTop: 2 }}>{b}</div>
                </Box>
              </Pop>
            </React.Fragment>
          );
        })}
      </div>
    </Zone>
  );
};

/* ── 4. "into a Notion page": the Research Bank list on his phone ───────────────────────── */
export const NotionFlash: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const h = 520, w = Math.round(520 * 1180 / 1420);
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <Pop t={t} at={at} y={12}>
          <div style={{ color: '#fff', fontFamily: FONT }}>
            <I d={IC.notion} size={86} color="#fff" />
            <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1.02 }}>Notion<br />page</div>
            <div style={{ fontWeight: 600, fontSize: 28, opacity: 0.7, marginTop: 10 }}>Research Bank</div>
          </div>
        </Pop>
        <Pop t={t} at={at + 0.06}>
          <div style={{ width: w, height: h, borderRadius: 26, overflow: 'hidden', boxShadow: '0 0 0 3px #fff, 0 30px 70px rgba(0,0,0,0.55)' }}>
            <Sequence from={Math.round(at * 30)} layout="none"><OffthreadVideo src={S('nflash.mp4')} muted style={{ width: w, height: h, display: 'block', objectFit: 'cover' }} /></Sequence>
          </div>
        </Pop>
      </div>
    </Zone>
  );
};

/* ── 5. Ep 1 chip and the big "V2?" (full-frame beats, top strip) ───────────────────────── */
export const Ep1Chip: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => (
  <TopChip t={t} at={at} until={until}>
    <span style={{ background: K.red, color: '#fff', borderRadius: 12, padding: '4px 14px' }}>Ep 1</span>
    <I d={IC2.arrowUR} size={44} sw={2.6} />on my page
  </TopChip>
);

export const V2Q: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => {
  if (t < at || t > until + 0.25) return null;
  const p = pop(t, at, 0.4), o = 1 - ramp(t, until, 0.22);
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 262, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * o }}>
      <div style={{ background: K.red, color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 210, lineHeight: 1, letterSpacing: '-0.05em', padding: '14px 54px 30px', borderRadius: 36, boxShadow: '0 24px 50px rgba(207,32,41,0.4)', transform: `scale(${0.7 + 0.3 * p}) rotate(${(1 - Math.min(1, p)) * -6}deg)` }}>V2?</div>
    </div>
  );
};

/* ── 6. one messy pile -> Travel / Motorsport / Work ────────────────────────────────────── */
export const SortCard: React.FC<{ t: number; k: { at: number; split: number; travel: number; motor: number } }> = ({ t, k }) => {
  const tiles: [React.ReactNode, string][] = [[IC.plane, 'Travel'], [IC2.flag, 'Motorsport'], [IC2.briefcase, 'Work']];
  const sp = (i: number) => { const x = ramp(t, k.split + i * 0.1, 0.55); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const hot = t >= k.motor ? 1 : t >= k.travel ? 0 : -1;
  const pileO = 1 - ramp(t, k.split, 0.3);
  const W = 280, H = 330, gap = 36, x0 = (912 - 3 * W - 2 * gap) / 2;
  const pileRot = [-8, 5, -2];
  return (
    <Zone justify="flex-start">
      <div style={{ position: 'relative', width: 912, height: 60, marginTop: 6 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, pop(t, k.at, 0.3) * 1.6) * pileO }}><Label>V1: one pile</Label></div>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: eOut(ramp(t, k.split + 0.2, 0.3)) }}><Label>V2: sorted on save</Label></div>
      </div>
      <div style={{ position: 'relative', width: 912, height: H + 40, marginTop: 24 }}>
        {tiles.map(([ic, l], i) => {
          const s = sp(i);
          const x = (912 - W) / 2 + ((x0 + i * (W + gap)) - (912 - W) / 2) * s;
          const rot = pileRot[i] * (1 - s);
          const on = hot === i;
          const p = Math.min(1, pop(t, k.at + i * 0.08, 0.32));
          return (
            <div key={l} style={{ position: 'absolute', left: x, top: 20 + (1 - s) * i * 10, width: W, height: H, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.6), zIndex: 3 - i }}>
              <Box style={{ width: W, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: on ? K.red : '#fff', color: on ? '#fff' : K.ink, transform: `scale(${on ? 1 + 0.05 * Math.min(1, pop(t, i ? k.motor : k.travel, 0.3)) : 1})` }}>
                <div style={{ opacity: s }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}><I d={ic} size={104} color={on ? '#fff' : K.ink} /></div>
                  <div style={{ fontWeight: 800, fontSize: 40, marginTop: 20, letterSpacing: '-0.02em', textAlign: 'center' }}>{l}</div>
                </div>
              </Box>
            </div>
          );
        })}
        {pileO > 0 ? (
          <div style={{ position: 'absolute', left: (912 - W) / 2, top: 20, width: W, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 5, opacity: pileO * Math.min(1, pop(t, k.at + 0.2, 0.3) * 1.6), fontFamily: FONT, color: K.ink }}>
            <I d={IC2.layers} size={104} />
            <div style={{ fontWeight: 800, fontSize: 44, marginTop: 18, letterSpacing: '-0.02em' }}>Everything</div>
            <div style={{ fontWeight: 600, fontSize: 24, color: K.mid, marginTop: 4 }}>every link, one list</div>
          </div>
        ) : null}
      </div>
    </Zone>
  );
};

/* ── 7. 2,000 saves later: tags cut the search down ─────────────────────────────────────── */
export const ScaleCard: React.FC<{ t: number; k: { at: number; hard: number; tags: number } }> = ({ t, k }) => {
  const n = t < k.tags ? 2000 : Math.round(2000 - (2000 - 12) * eOut(ramp(t, k.tags + 0.45, 0.6)));
  const tags: [string, string][] = [['Page', 'Travel'], ['Note', 'winter trip'], ['Bucket', 'Ideas']];
  return (
    <Zone>
      <Pop t={t} at={k.at} y={12}><Label>2,000 saves later</Label></Pop>
      <Pop t={t} at={k.at + 0.1} style={{ marginTop: 26 }}>
        <Box style={{ width: 912, padding: '24px 28px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 80, borderRadius: 16, background: '#F1F0EC', padding: '0 22px' }}>
            <I d={IC.search} size={42} color={K.mid} />
            <div style={{ fontWeight: 600, fontSize: 34, color: K.soft, flex: 1 }}>Search your saves</div>
            <div style={{ fontWeight: 800, fontSize: 34, color: t >= k.tags + 0.4 ? K.red : K.ink }}>{n.toLocaleString('en-US')} results</div>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 22, height: 74, alignItems: 'center' }}>
            <I d={IC2.filter} size={40} color={t >= k.tags ? K.ink : '#D9D6D0'} />
            {t < k.tags ? (
              <Pop t={t} at={k.hard} y={8}><div style={{ fontWeight: 700, fontSize: 32, color: K.mid }}>Scrolling forever…</div></Pop>
            ) : tags.map(([a, b], i) => (
              <Pop key={a} t={t} at={k.tags + i * 0.14} y={8}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 30, padding: '12px 18px', borderRadius: 14, background: K.ink, color: '#fff' }}>
                  <I d={IC2.tag} size={30} color="#fff" sw={2.2} /><span style={{ opacity: 0.65 }}>{a}:</span>{b}
                </div>
              </Pop>
            ))}
          </div>
        </Box>
      </Pop>
    </Zone>
  );
};

/* ── 8. COMMENT MEMORA ─────────────────────────────────────────────────────────────────── */
export const CommentCard: React.FC<{ t: number; k: { at: number; repo: number } }> = ({ t, k }) => (
  <Zone>
    <Pop t={t} at={k.at}>
      <Box style={{ width: 912, padding: '30px 40px 36px', textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: '0.2em', color: K.mid }}>COMMENT</div>
        <div style={{ display: 'inline-block', marginTop: 10, background: K.red, color: '#fff', fontWeight: 800, fontSize: 150, letterSpacing: '-0.035em', lineHeight: 1, padding: '14px 40px 22px', borderRadius: 26, transform: `scale(${pop(t, k.at + 0.2, 0.4)})` }}>MEMORA</div>
        <Pop t={t} at={k.repo} y={10} style={{ marginTop: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 38, letterSpacing: '-0.015em' }}>I'll send you the GitHub repo</div>
        </Pop>
      </Box>
    </Pop>
  </Zone>
);

/* ── 9. the repo: V1 + V2 inside, star + fork ──────────────────────────────────────────── */
export const RepoCard: React.FC<{ t: number; k: { at: number; v2: number; v1: number; star: number; fork: number } }> = ({ t, k }) => {
  const btn = (ic: React.ReactNode, l: string, at: number) => {
    const on = t >= at;
    const p = pop(t, at, 0.34);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 30, padding: '10px 18px', borderRadius: 14, border: on ? 'none' : '1.5px solid #D9D6D0', background: on ? K.ink : '#F6F5F2', color: on ? '#fff' : K.ink, transform: `scale(${on ? 0.9 + 0.1 * Math.min(1.25, p) : 1})` }}>
        <I d={ic} size={34} color={on ? '#fff' : K.ink} sw={2.2} />{l}
      </div>
    );
  };
  const rows: [string, string, number][] = [['Version 2', 'pages · one-liner · your filters', k.v2], ['Version 1', 'save to Notion in one tap', k.v1]];
  return (
    <Zone>
      <Pop t={t} at={k.at}>
        <Box style={{ width: 912, padding: '26px 32px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <I d={IC.repo} size={46} />
            <div style={{ fontWeight: 800, fontSize: 38, letterSpacing: '-0.02em', flex: 1 }}>rozgaarrhythms / memora</div>
            {btn(IC.star, 'Star', k.star)}
            {btn(IC.fork, 'Fork', k.fork)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6, marginLeft: 60 }}>
            <div style={{ fontWeight: 600, fontSize: 26, color: K.mid }}>github.com/rozgaarrhythms/memora</div>
            <div style={{ fontWeight: 800, fontSize: 24, padding: '5px 12px', borderRadius: 10, background: K.red, color: '#fff', transform: `scale(${Math.min(1, pop(t, k.at + 0.3, 0.34))})` }}>V1 + V2 inside</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
            {rows.map(([a, b, at]) => {
              const p = eOut(ramp(t, at, 0.3));
              return (
                <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 84, padding: '0 20px', borderRadius: 16, background: '#F6F5F2', opacity: 0.35 + 0.65 * p }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: p > 0.5 ? K.ink : '#E6E3DE', display: 'grid', placeItems: 'center' }}>
                    <I d={IC.check} size={30} color="#fff" sw={3} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.015em' }}>{a}</div>
                  <div style={{ fontWeight: 600, fontSize: 26, color: K.mid }}>{b}</div>
                </div>
              );
            })}
          </div>
        </Box>
      </Pop>
    </Zone>
  );
};

/* ── 10. see you next time -> follow ───────────────────────────────────────────────────── */
export const FollowCard: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <Zone><SeriesCard t={t} ep={3} at={at} title="FOLLOW" sub="EP 03 NEXT" titleAt={at + 0.15} /></Zone>
);

/** A tag under the phone UI, as 122's "Saved in one tap". */
export const PhoneTag: React.FC<{ t: number; at: number; until: number; red?: boolean; children: React.ReactNode }> = ({ t, at, until, red, children }) => {
  if (t < at || t > until + 0.25) return null;
  const p = eOut(ramp(t, at, 0.3)), o = 1 - ramp(t, until, 0.2);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 1236, display: 'flex', justifyContent: 'center', opacity: p * o, transform: `translateY(${(1 - p) * 14}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '12px 26px', borderRadius: 18, boxShadow: red ? '0 16px 34px rgba(207,32,41,0.4)' : shadow }}>
        {children}
      </div>
    </div>
  );
};
