// Build with AI card library. Each card is one `card` value in episode.json; its fields are documented in
// tools/bwai/README.md. Ported from 122 (Memora Ep 1) and 125 (Memora V2 Ep 2), made data-driven.
import React from 'react';
import { OffthreadVideo, Sequence } from 'remotion';
import { SeriesCard } from './SeriesCard';
import { Box, FONT, Hi, I, K, Label, Pop, Zone, eOut, lerp, pop, ramp, shadow } from './kit';
import type { Beat } from './types';

type CP = { t: number; b: Beat; S: (p: string) => string };
const at0 = (b: Beat) => b.card_at ?? b.at;

/* hook: headline drawn on frame 0, optional teaser clip at the chest */
export const HookHeadline: React.FC<CP> = ({ t, b }) => {
  const o = 1 - ramp(t, b.end - 0.2, 0.2);
  const m = eOut(ramp(t, b.hi_at ?? 0.35, 0.35));
  const lines: string[] = b.lines ?? [];
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 266, display: 'flex', justifyContent: 'center', opacity: o }}>
      <Box style={{ padding: '18px 34px 22px', textAlign: 'center', fontWeight: 800, fontSize: b.size ?? 60, letterSpacing: '-0.03em', lineHeight: 1.1 }}>
        {lines.map((l, i) => <div key={i}><Hi text={l} m={m} /></div>)}
      </Box>
    </div>
  );
};

export const Teaser: React.FC<CP> = ({ t, b, S }) => {
  const tz = b.teaser;
  if (!tz || t > tz.until + 0.3) return null;
  const p = Math.min(1, pop(t, -0.25, 0.34));
  const o = 1 - ramp(t, tz.until, 0.25);
  const w = tz.w ?? 560, h = Math.round(w / tz.aspect);
  return (
    <div style={{ position: 'absolute', left: (1080 - w) / 2, top: (tz.bottom ?? 1395) - h, width: w, height: h, opacity: o, transform: `translateY(${(1 - p) * 20 + ramp(t, tz.until, 0.25) * 30}px) scale(${0.96 + 0.04 * p}) rotate(${tz.rotate ?? -2}deg)`, borderRadius: 26, overflow: 'hidden', boxShadow: '0 0 0 3px #fff, 0 30px 70px rgba(0,0,0,0.55)' }}>
      <OffthreadVideo src={S(tz.file)} muted style={{ width: w, height: h, display: 'block' }} />
    </div>
  );
};

/* series: BUILD WITH AI · EP NN, then the title band */
export const Series: React.FC<CP> = ({ t, b }) => (
  <Zone><SeriesCard t={t} ep={b.ep} at={at0(b)} title={b.title} titleAt={b.title_at ?? at0(b) + 0.6} sub={b.sub} /></Zone>
);

export const Follow: React.FC<CP> = ({ t, b }) => (
  <Zone><SeriesCard t={t} ep={b.ep} at={at0(b)} title={b.title ?? 'FOLLOW'} sub={b.sub ?? `EP ${String(b.ep).padStart(2, '0')} NEXT`} titleAt={b.title_at ?? at0(b) + 0.15} /></Zone>
);

/* title: kicker, big title, optional sub line */
export const Title: React.FC<CP> = ({ t, b }) => {
  const a = at0(b);
  return (
    <Zone>
      {b.kicker ? <Pop t={t} at={a} y={12}><Label>{b.kicker}</Label></Pop> : null}
      <Pop t={t} at={a + 0.08} style={{ marginTop: 22 }}>
        <Box style={{ width: 912, padding: '30px 40px 36px', textAlign: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: b.size ?? 96, letterSpacing: '-0.035em', lineHeight: 1.04 }}><Hi text={b.title ?? ''} m={eOut(ramp(t, b.hi_at ?? a + 0.3, 0.35))} /></div>
          {b.sub ? <div style={{ fontWeight: 600, fontSize: 32, color: K.mid, marginTop: 14 }}>{b.sub}</div> : null}
        </Box>
      </Pop>
    </Zone>
  );
};

/* tiles: icon tiles with arrows, each popping on its word; the last one goes red */
export const Tiles: React.FC<CP> = ({ t, b }) => {
  const items: { icon: string; label: string; sub?: string; at: number }[] = b.items ?? [];
  const n = items.length;
  const w = Math.min(220, Math.floor((912 - (n - 1) * (b.arrows === false ? 20 : 60)) / n));
  return (
    <Zone>
      {b.label ? <Pop t={t} at={at0(b)} y={12}><Label>{b.label}</Label></Pop> : null}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 34 }}>
        {items.map((it, i) => {
          const on = t >= it.at;
          const red = on && (b.last_red !== false) && i === n - 1;
          return (
            <React.Fragment key={i}>
              {i && b.arrows !== false ? <div style={{ color: '#fff', opacity: on ? 0.75 : 0.2, fontFamily: FONT, fontWeight: 800, fontSize: 40 }}>→</div> : null}
              <Pop t={t} at={it.at}>
                <Box style={{ width: w, height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: red ? K.red : '#fff', color: red ? '#fff' : K.ink }}>
                  <I d={it.icon} size={84} color={red ? '#fff' : K.ink} />
                  <div style={{ fontWeight: 800, fontSize: 34, marginTop: 16, letterSpacing: '-0.02em', textAlign: 'center' }}>{it.label}</div>
                  {it.sub ? <div style={{ fontWeight: 600, fontSize: 22, color: red ? '#fff' : K.mid, opacity: red ? 0.85 : 1, marginTop: 2 }}>{it.sub}</div> : null}
                </Box>
              </Pop>
            </React.Fragment>
          );
        })}
      </div>
    </Zone>
  );
};

/* flow: nodes left to right, packets travelling between them; a node with `tools` becomes the wide middle box */
const Packet: React.FC<{ t: number; at: number; x0: number; x1: number; y: number }> = ({ t, at, x0, x1, y }) => {
  const p = ramp(t, at, 0.9);
  if (p <= 0 || p >= 1) return null;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  return <div style={{ position: 'absolute', left: x0 + (x1 - x0) * e - 15, top: y - 15, width: 30, height: 30, borderRadius: 15, background: K.red, boxShadow: '0 0 0 6px rgba(207,32,41,0.25)' }} />;
};
export const Flow: React.FC<CP> = ({ t, b }) => {
  const nodes: { icon: string; label: string; sub?: string; at?: number; tools?: { text: string; at: number }[]; badge?: string; badge_at?: number }[] = b.nodes ?? [];
  const wide = nodes.map((n) => (n.tools?.length ? 416 : 186));
  const gap = Math.max(30, (912 - wide.reduce((a, x) => a + x, 0)) / Math.max(1, nodes.length - 1));
  const xs: number[] = []; let x = 0;
  wide.forEach((w) => { xs.push(x); x += w + gap; });
  const H = 400, cy = 200;
  return (
    <Zone>
      {b.label ? <Pop t={t} at={at0(b)} y={12}><Label>{b.label}</Label></Pop> : null}
      <div style={{ position: 'relative', width: 912, height: H, marginTop: 26 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width="912" height={H}>
          {nodes.slice(1).map((_, i) => <path key={i} d={`M${xs[i] + wide[i]} ${cy} H ${xs[i + 1]}`} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="8 8" />)}
        </svg>
        {nodes.map((n, i) => {
          const na = n.at ?? at0(b) + i * 0.15;
          if (n.tools?.length) {
            const bd = eOut(ramp(t, n.badge_at ?? 99999, 0.35));
            return (
              <div key={i} style={{ position: 'absolute', left: xs[i], top: 0 }}>
                <Pop t={t} at={na}>
                  <Box style={{ width: 416, height: H, padding: '26px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                      <I d={n.icon} size={70} />
                      <div style={{ fontWeight: 800, fontSize: 38 }}>{n.label}</div>
                      {n.badge ? <div style={{ fontWeight: 700, fontSize: 24, padding: '6px 12px', borderRadius: 10, background: bd > 0.5 ? K.red : '#F1F0EC', color: bd > 0.5 ? '#fff' : K.mid, transform: `scale(${0.9 + 0.1 * bd})` }}>{n.badge}</div> : null}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 26, width: '100%' }}>
                      {n.tools.map((x) => (
                        <Pop key={x.text} t={t} at={x.at} y={10}>
                          <div style={{ height: 96, borderRadius: 16, background: K.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 34, letterSpacing: '-0.01em' }}>{x.text}</div>
                        </Pop>
                      ))}
                    </div>
                  </Box>
                </Pop>
              </div>
            );
          }
          return (
            <div key={i} style={{ position: 'absolute', left: xs[i], top: cy - 125 }}>
              <Pop t={t} at={na}>
                <Box style={{ width: 186, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <I d={n.icon} size={92} />
                  <div style={{ fontWeight: 800, fontSize: 32, marginTop: 14, textAlign: 'center' }}>{n.label}</div>
                  {n.sub ? <div style={{ fontWeight: 600, fontSize: 22, color: K.mid, marginTop: 2 }}>{n.sub}</div> : null}
                </Box>
              </Pop>
            </div>
          );
        })}
        {(b.packets ?? []).map((p: { at: number; from: number; to: number }, i: number) => (
          <Packet key={i} t={t} at={p.at} x0={xs[p.from] + wide[p.from] - 36} x1={xs[p.to] + 36} y={cy} />
        ))}
      </div>
    </Zone>
  );
};

/* chips: a label and a row of chips, each going red on its word */
export const Chips: React.FC<CP> = ({ t, b }) => (
  <Zone>
    {b.label ? <Pop t={t} at={at0(b)} y={12}><Label>{b.label}</Label></Pop> : null}
    {b.title ? <Pop t={t} at={at0(b) + 0.05} style={{ marginTop: 18 }}><div style={{ color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 72, letterSpacing: '-0.03em', textAlign: 'center' }}>{b.title}</div></Pop> : null}
    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 16, marginTop: 30, width: 912 }}>
      {(b.items ?? []).map((c: { text: string; icon?: string; at: number }, i: number) => {
        const on = t >= c.at + 0.25;
        return (
          <Pop key={i} t={t} at={c.at} y={10}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 800, fontSize: 40, padding: '16px 26px', borderRadius: 18, background: on && b.red !== false ? K.red : '#fff', color: on && b.red !== false ? '#fff' : K.ink, boxShadow: shadow, fontFamily: FONT }}>
              {c.icon ? <I d={c.icon} size={42} color={on && b.red !== false ? '#fff' : K.ink} sw={2.2} /> : null}{c.text}
            </div>
          </Pop>
        );
      })}
    </div>
  </Zone>
);

/* split: one pile that splits into N tiles on `split_at`; a tile goes red at its `at` */
export const Split: React.FC<CP> = ({ t, b }) => {
  const a = at0(b);
  const items: { icon: string; label: string; at?: number }[] = b.items ?? [];
  const n = items.length;
  const sp = (i: number) => { const x = ramp(t, b.split_at + i * 0.1, 0.55); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  let hot = -1;
  items.forEach((it, i) => { if (it.at !== undefined && t >= it.at && (hot < 0 || it.at >= (items[hot].at ?? 0))) hot = i; });
  const pileO = 1 - ramp(t, b.split_at, 0.3);
  const gap = 36, W = Math.min(280, (912 - (n - 1) * gap) / n), H = 330, x0 = (912 - n * W - (n - 1) * gap) / 2;
  return (
    <Zone justify="flex-start">
      <div style={{ position: 'relative', width: 912, height: 60, marginTop: 6 }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: Math.min(1, pop(t, a, 0.3) * 1.6) * pileO }}><Label>{b.before ?? ''}</Label></div>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: eOut(ramp(t, b.split_at + 0.2, 0.3)) }}><Label>{b.after ?? ''}</Label></div>
      </div>
      <div style={{ position: 'relative', width: 912, height: H + 40, marginTop: 24 }}>
        {items.map((it, i) => {
          const s = sp(i);
          const x = (912 - W) / 2 + ((x0 + i * (W + gap)) - (912 - W) / 2) * s;
          const rot = [-8, 5, -2, 7][i % 4] * (1 - s);
          const on = hot === i;
          const p = Math.min(1, pop(t, a + i * 0.08, 0.32));
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: 20 + (1 - s) * i * 10, width: W, height: H, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.6), zIndex: n - i }}>
              <Box style={{ width: W, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: on ? K.red : '#fff', color: on ? '#fff' : K.ink, transform: `scale(${on ? 1 + 0.05 * Math.min(1, pop(t, it.at ?? 0, 0.3)) : 1})` }}>
                <div style={{ opacity: s }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}><I d={it.icon} size={104} color={on ? '#fff' : K.ink} /></div>
                  <div style={{ fontWeight: 800, fontSize: 40, marginTop: 20, letterSpacing: '-0.02em', textAlign: 'center' }}>{it.label}</div>
                </div>
              </Box>
            </div>
          );
        })}
        {pileO > 0 && b.pile ? (
          <div style={{ position: 'absolute', left: (912 - W) / 2, top: 20, width: W, height: H, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 9, opacity: pileO * Math.min(1, pop(t, a + 0.2, 0.3) * 1.6), fontFamily: FONT, color: K.ink }}>
            <I d={b.pile.icon ?? 'layers'} size={104} />
            <div style={{ fontWeight: 800, fontSize: 44, marginTop: 18, letterSpacing: '-0.02em' }}>{b.pile.label}</div>
            {b.pile.sub ? <div style={{ fontWeight: 600, fontSize: 24, color: K.mid, marginTop: 4 }}>{b.pile.sub}</div> : null}
          </div>
        ) : null}
      </div>
    </Zone>
  );
};

/* search: a search box whose count falls from `from` to `to` as the filter tags land */
export const Search: React.FC<CP> = ({ t, b }) => {
  const a = at0(b);
  const from = b.from ?? 2000, to = b.to ?? 12, ta = b.tags_at ?? a + 1;
  const n = t < ta ? from : Math.round(from - (from - to) * eOut(ramp(t, ta + 0.45, 0.6)));
  return (
    <Zone>
      {b.label ? <Pop t={t} at={a} y={12}><Label>{b.label}</Label></Pop> : null}
      <Pop t={t} at={a + 0.1} style={{ marginTop: 26 }}>
        <Box style={{ width: 912, padding: '24px 28px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 80, borderRadius: 16, background: '#F1F0EC', padding: '0 22px' }}>
            <I d="search" size={42} color={K.mid} />
            <div style={{ fontWeight: 600, fontSize: 34, color: K.soft, flex: 1 }}>{b.placeholder ?? 'Search'}</div>
            <div style={{ fontWeight: 800, fontSize: 34, color: t >= ta + 0.4 ? K.red : K.ink }}>{n.toLocaleString('en-US')} {b.unit ?? 'results'}</div>
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 22, height: 74, alignItems: 'center' }}>
            <I d="filter" size={40} color={t >= ta ? K.ink : '#D9D6D0'} />
            {t < ta ? (
              b.hard ? <Pop t={t} at={b.hard.at} y={8}><div style={{ fontWeight: 700, fontSize: 32, color: K.mid }}>{b.hard.text}</div></Pop> : null
            ) : (b.tags ?? []).map(([k, v]: [string, string], i: number) => (
              <Pop key={k} t={t} at={ta + i * 0.14} y={8}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 30, padding: '12px 18px', borderRadius: 14, background: K.ink, color: '#fff', whiteSpace: 'nowrap' }}>
                  <I d="tag" size={30} color="#fff" sw={2.2} /><span style={{ opacity: 0.65 }}>{k}:</span>{v}
                </div>
              </Pop>
            ))}
          </div>
        </Box>
      </Pop>
    </Zone>
  );
};

/* clip: an icon + title beside a short clip (phone flash) */
export const Clip: React.FC<CP> = ({ t, b, S }) => {
  const a = at0(b);
  const h = b.h ?? 520, w = Math.round(h * b.aspect);
  return (
    <Zone>
      <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
        <Pop t={t} at={a} y={12}>
          <div style={{ color: '#fff', fontFamily: FONT }}>
            {b.icon ? <I d={b.icon} size={86} color="#fff" /> : null}
            <div style={{ fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', marginTop: 10, lineHeight: 1.02, whiteSpace: 'pre-line' }}>{b.title}</div>
            {b.sub ? <div style={{ fontWeight: 600, fontSize: 28, opacity: 0.7, marginTop: 10 }}>{b.sub}</div> : null}
          </div>
        </Pop>
        <Pop t={t} at={a + 0.06}>
          <div style={{ width: w, height: h, borderRadius: 26, overflow: 'hidden', boxShadow: '0 0 0 3px #fff, 0 30px 70px rgba(0,0,0,0.55)' }}>
            <Sequence from={Math.round(b.media_at * 30)} layout="none"><OffthreadVideo src={S(b.file)} muted style={{ width: w, height: h, display: 'block', objectFit: 'cover' }} /></Sequence>
          </div>
        </Pop>
      </div>
    </Zone>
  );
};

/* band: a 16:9 desktop capture in a window on top, Manvendra below; chips along its bottom, optional zoom */
export const Band: React.FC<CP> = ({ t, b, S }) => {
  const a = at0(b);
  const zs: { at: number; until: number; scale: number; ox?: number; oy?: number }[] = b.zoom ?? [];
  let sc = 1, ox = 50, oy = 50;
  zs.forEach((z) => {
    const zi = eOut(ramp(t, z.at, 0.6)) * (1 - eOut(ramp(t, z.until, 0.5)));
    if (zi > 0) { sc = lerp(1, z.scale, zi); ox = z.ox ?? 50; oy = z.oy ?? 50; }
  });
  const H = Math.round(912 / (b.aspect ?? 16 / 9));
  return (
    <Zone>
      <Pop t={t} at={a}>
        <div style={{ width: 912, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff', position: 'relative' }}>
          <div style={{ height: 42, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#F1F0EC', borderBottom: '1px solid #E6E3DE' }}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
            <div style={{ marginLeft: 10, flex: 1, height: 26, borderRadius: 13, background: '#fff', fontSize: 16, color: K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12, fontFamily: FONT }}>{b.label ?? ''}</div>
          </div>
          <div style={{ position: 'relative', width: 912, height: H, overflow: 'hidden' }}>
            <div style={{ width: 912, height: H, transform: `scale(${sc})`, transformOrigin: `${ox}% ${oy}%` }}>
              <Sequence from={Math.round(b.media_at * 30)} layout="none"><OffthreadVideo src={S(b.file)} muted style={{ width: 912, height: H, display: 'block' }} /></Sequence>
            </div>
            {b.chips?.length ? (
              <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: 'linear-gradient(transparent, rgba(13,13,13,0.78))', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10, paddingBottom: 12 }}>
                {b.chips.map((c: { text: string; at: number }) => {
                  const on = t >= c.at;
                  return <div key={c.text} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, padding: '7px 14px', borderRadius: 10, background: on ? K.red : 'rgba(255,255,255,0.92)', color: on ? '#fff' : K.ink, transform: `scale(${on ? 0.92 + 0.08 * Math.min(1.2, pop(t, c.at, 0.3)) : 1})` }}>{c.text}</div>;
                })}
              </div>
            ) : null}
          </div>
        </div>
      </Pop>
    </Zone>
  );
};

/* COMMENT <KEYWORD> */
export const Comment: React.FC<CP> = ({ t, b }) => {
  const a = at0(b);
  const kw: string = b.keyword ?? '';
  return (
    <Zone>
      <Pop t={t} at={a}>
        <Box style={{ width: 912, padding: '30px 40px 36px', textAlign: 'center' }}>
          <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: '0.2em', color: K.mid }}>COMMENT</div>
          <div style={{ display: 'inline-block', marginTop: 10, background: K.red, color: '#fff', fontWeight: 800, fontSize: kw.length > 8 ? Math.round(150 * 8 / kw.length) : 150, letterSpacing: '-0.035em', lineHeight: 1, padding: '14px 40px 22px', borderRadius: 26, transform: `scale(${pop(t, a + 0.2, 0.4)})` }}>{kw}</div>
          {b.sub ? (
            <Pop t={t} at={b.sub_at ?? a + 0.6} y={10} style={{ marginTop: 22 }}>
              <div style={{ fontWeight: 700, fontSize: 38, letterSpacing: '-0.015em' }}>{b.sub}</div>
            </Pop>
          ) : null}
        </Box>
      </Pop>
    </Zone>
  );
};

/* GitHub repo card: name, url, badge, Star/Fork chips, tick rows */
export const Repo: React.FC<CP> = ({ t, b }) => {
  const a = at0(b);
  const btn = (ic: string, l: string, at: number) => {
    const on = t >= at;
    const p = pop(t, at, 0.34);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 30, padding: '10px 18px', borderRadius: 14, border: on ? 'none' : '1.5px solid #D9D6D0', background: on ? K.ink : '#F6F5F2', color: on ? '#fff' : K.ink, transform: `scale(${on ? 0.9 + 0.1 * Math.min(1.25, p) : 1})` }}>
        <I d={ic} size={34} color={on ? '#fff' : K.ink} sw={2.2} />{l}
      </div>
    );
  };
  const url: string = b.url ?? '';
  const name: string = b.name ?? url.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace('/', ' / ');
  return (
    <Zone>
      <Pop t={t} at={a}>
        <Box style={{ width: 912, padding: '26px 32px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <I d="repo" size={46} />
            <div style={{ fontWeight: 800, fontSize: name.length > 26 ? 32 : 38, letterSpacing: '-0.02em', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden' }}>{name}</div>
            {btn('star', 'Star', b.star_at ?? a + 0.6)}
            {btn('fork', 'Fork', b.fork_at ?? a + 0.9)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 6, marginLeft: 60 }}>
            <div style={{ fontWeight: 600, fontSize: 26, color: K.mid }}>{url.replace(/^https?:\/\/(www\.)?/, '')}</div>
            {b.badge ? <div style={{ fontWeight: 800, fontSize: 24, padding: '5px 12px', borderRadius: 10, background: K.red, color: '#fff', transform: `scale(${Math.min(1, pop(t, a + 0.3, 0.34))})` }}>{b.badge}</div> : null}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
            {(b.rows ?? []).map((r: { label: string; sub?: string; at: number }) => {
              const p = eOut(ramp(t, r.at, 0.3));
              return (
                <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 84, padding: '0 20px', borderRadius: 16, background: '#F6F5F2', opacity: 0.35 + 0.65 * p }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: p > 0.5 ? K.ink : '#E6E3DE', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <I d="check" size={30} color="#fff" sw={3} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>{r.label}</div>
                  {r.sub ? <div style={{ fontWeight: 600, fontSize: 26, color: K.mid, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.sub}</div> : null}
                </div>
              );
            })}
          </div>
        </Box>
      </Pop>
    </Zone>
  );
};

export const CARDS: Record<string, React.FC<CP>> = {
  series: Series, follow: Follow, title: Title, tiles: Tiles, flow: Flow, chips: Chips, split: Split, search: Search,
  clip: Clip, band: Band, comment: Comment, repo: Repo,
};
