// Faceless Reel card library. Every card is generic: what it says, shows and when, all come from reel.json `props`.
// Times: build.py turns each `say: "<spoken phrase>"` into `at` (seconds after the card came on), and each
// `<name>_say` into `<name>_at`. A missing time falls back to a sensible stagger, so a card never waits forever.
// Docs and the prop list per card: tools/faceless/README.md. Generalised from 124 (Bitcoin124) and 126 (NanoBanana126).
import React from 'react';
import { Img, random } from 'remotion';
import { CALM } from '../theme';
import {
  AT, Abs, AMBER, Avatar, Box, Block, CardProps, Chip, Cross, DIM, Film, GREEN, Head, In, K, Mark, Overlays, P, Proof, RAIL, Rich, Stack,
  Tick, W, Words, Zone, c01, chipsBlock, eOut, filmBlock, filmH, fit, headBlock, kickerBlock, lerp, lines, noteBlock, pairBlock, pop, proofBlock,
  LIGHT, ramp, shadow, src, tail, useW,
} from './kit';

type Card = React.FC<CardProps>;
const ZONE_W = 912;
const arr = <T,>(x: T[] | undefined): T[] => (Array.isArray(x) ? x : []);
/** Elements that share one cue land 80 ms apart instead of all at once. */
const spread = (times: number[]) => { const seen: Record<string, number> = {}; return times.map((a) => { const k = a.toFixed(3); seen[k] = (seen[k] ?? -1) + 1; return a + seen[k] * 0.08; }); };

/* ── Headline: the hook. Big title on frame 0, an optional hero mark that falls / cracks, a big chip, blank slots ── */
export const Headline: Card = ({ t, p }) => {
  const hero: P | undefined = p.hero;
  const blocks: (Block | null)[] = [kickerBlock(t, p.kicker, true), headBlock(t, p.title, { size: p.title_size ?? 100, center: p.center ?? true, max: 3, ink: p.accent })];
  if (p.media) blocks.push(filmBlock(t, p.media));
  if (hero) {
    const size = hero.size ?? 300;
    const fallAt = AT(hero, AT(p.big_chip, 0.9), 'fall_at'), crackAt = AT(hero, 0.55, 'crack_at');
    const crack = hero.crack ? eOut(ramp(t, crackAt, 0.3)) : 0;
    const shake = hero.crack && t > crackAt && t < crackAt + 0.65 ? Math.sin(t * 70) * 6 * (1 - ramp(t, crackAt, 0.65)) : 0;
    const fall = hero.motion === 'fall' ? eOut(ramp(t, fallAt, 1.4)) : 0;
    const bob = hero.motion === 'fall' ? Math.sin(t * 1.4) * 2 : Math.sin(t * 1.6) * 3;
    blocks.push({
      h: () => size + 20, gap: 30,
      node: () => (
        <div style={{ position: 'relative', height: size }}>
          <div style={{ position: 'absolute', left: 30, top: 0, width: size, height: size, transform: `translate(${shake}px, ${fall * 40}px) rotate(${-fall * 14 + bob}deg)` }}>
            {hero.disc ? <div style={{ position: 'absolute', inset: size * 0.02, borderRadius: '50%', background: hero.disc }} /> : null}
            <div style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 24px 40px rgba(0,0,0,0.45))' }}><Mark m={hero.mark} size={size} color={W} /></div>
            {hero.crack ? (
              <svg width={size} height={size} viewBox="0 0 300 300" style={{ position: 'absolute', left: 0, top: 0 }}>
                <path d="M150 6 L132 78 L168 118 L124 176 L160 214 L138 296" stroke="#0D0D0D" strokeWidth={9} fill="none" strokeLinejoin="round" strokeDasharray={420} strokeDashoffset={420 * (1 - crack)} />
              </svg>
            ) : null}
          </div>
          {p.big_chip && t >= AT(p.big_chip, 0.9) ? (
            <div style={{ position: 'absolute', left: 30 + size * 0.73, top: -12, transform: `rotate(-8deg) scale(${pop(t, AT(p.big_chip, 0.9), 0.3)})`, transformOrigin: 'left center' }}>
              <Chip c={{ style: 'red', size: 56, ...p.big_chip }} />
            </div>
          ) : null}
        </div>
      ),
    });
  }
  if (p.slots) {
    const n = p.slots.count ?? 6, at = AT(p.slots, 1);
    blocks.push({
      h: () => 84 + (p.slots.label ? 62 : 0),
      node: () => (
        <div>
          <div style={{ display: 'flex', gap: 14 }}>
            {Array.from({ length: n }).map((_, i) => {
              const q = pop(t, at + i * 0.07, 0.28);
              if (q <= 0) return null;
              return (
                <div key={i} style={{ width: Math.min(120, (RAIL.x - 14 * (n - 1)) / n), height: 84, borderRadius: 16, background: '#fff', boxShadow: shadow, display: 'grid', placeItems: 'center', opacity: Math.min(1, q * 2), transform: `translateY(${(1 - Math.min(1, q)) * 40}px) rotate(${(i % 2 ? 2 : -2) * (1 - Math.min(1, q))}deg)` }}>
                  <div style={{ width: '58%', height: 18, borderRadius: 9, background: '#D2CFC9', opacity: 0.6 + 0.4 * Math.sin(t * 5 + i) }} />
                </div>
              );
            })}
          </div>
          {p.slots.label ? <In t={t} at={at + 0.5} y={12}><div style={{ marginTop: 22, fontWeight: 700, fontSize: 30, color: DIM, textAlign: 'center' }}>{p.slots.label}</div></In> : null}
        </div>
      ),
    });
  }
  blocks.push(...tail(t, p));
  return <Zone><Stack blocks={blocks} /><Overlays t={t} p={p} /></Zone>;
};

/* ── ModelLineup: n contenders. row (tall tiles, over a launch clip if `media`), grid (3 across, lit as named), tiles ── */
const LineTile: React.FC<{ it: P; w: number; h: number; t: number; at: number; lit: number; layout: string; i: number }> = ({ it, w, h, t, at, lit, layout, i }) => {
  const q = pop(t, at, 0.34);
  if (q <= 0) return null;
  const hero = !!it.hero, on = t >= lit;
  const ring = (hero && layout === 'row') || on ? `0 0 0 6px ${K.red}, ${on ? '0 22px 44px rgba(207,32,41,0.35)' : shadow}` : shadow;
  const name = String(it.name ?? '');
  const two = layout === 'row' ? name.replace(/ (\S+)$/, '\n$1').split('\n') : [name];
  const bump = on ? 0.07 * Math.sin(Math.PI * c01((t - lit) / 0.3)) : 0;
  return (
    <div style={{ width: w, height: h, borderRadius: layout === 'grid' ? 24 : 22, background: '#fff', color: K.ink, boxShadow: ring, display: 'flex', flexDirection: layout === 'grid' ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: 16,
      opacity: Math.min(1, q * 1.8), transform: layout === 'grid'
        ? `scale(${(0.4 + 0.6 * Math.min(1.1, q)) * (1 + bump)}) rotate(${(1 - Math.min(1, q)) * (i % 2 ? 10 : -10)}deg)`
        : `translateY(${(1 - Math.min(1, q)) * 60 + Math.sin(t * 2 + at) * 4}px) scale(${(hero ? 1.06 : 1) * (0.9 + 0.1 * q) * (1 + bump)})` }}>
      <Mark m={it.mark} size={layout === 'grid' ? 60 : layout === 'tiles' ? 120 : Math.min(84, w * 0.5)} />
      <div style={{ fontWeight: 800, fontSize: layout === 'grid' ? 30 : layout === 'tiles' ? 30 : Math.min(28, w * 0.165), lineHeight: 1.1, textAlign: 'center', letterSpacing: '-0.02em' }}>
        {two.map((s, k) => <div key={k} style={{ color: k === two.length - 1 && hero && two.length > 1 ? K.red : K.ink }}>{s}</div>)}
      </div>
    </div>
  );
};
export const ModelLineup: Card = ({ t, p }) => {
  const items = arr<P>(p.items);
  const layout = p.layout ?? 'row';
  const n = items.length;
  const base = AT(p, 0.4, 'grid_at');
  const ats = items.map((it, i) => AT(it, layout === 'row' ? base + i * 0.4 : base + 0.15 + i * 0.07));
  const lits = spread(items.map((it) => AT(it, 999, 'lit_at')));
  if (layout === 'row' && p.media) {
    const first = Math.min(...ats, 99);
    const dim = eOut(ramp(t, AT(p.media, first - 0.2, 'dim_at'), 0.5));
    const tw = Math.min(170, (912 - 14 * (n - 1)) / n);
    const mc: P | undefined = p.media.chip;
    return (
      <Zone>
        <Abs x={0} y={0}><div style={{ transform: `scale(${1 - 0.04 * dim})`, transformOrigin: '50% 0', opacity: 1 - 0.62 * dim }}><Film t={t} m={p.media} w={912} /></div></Abs>
        {mc && t >= AT(mc, 1) && t < AT(mc, 99, 'until_at') ? <Abs x={24} y={24}><In t={t} at={AT(mc, 1)} y={-14}><Chip c={{ style: 'red', size: 30, ...mc }} /></In></Abs> : null}
        <Abs x={0} y={80} w={912} style={{ display: 'flex', justifyContent: 'space-between' }}>
          {items.map((it, i) => <div key={i} style={{ width: tw }}><LineTile it={it} w={tw} h={300} t={t} at={ats[i]} lit={lits[i]} layout="row" i={i} /></div>)}
        </Abs>
        <Abs x={0} y={420} w={912} style={{ display: 'flex', justifyContent: 'center' }}>
          {arr<P | string>(p.chips).map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, 2 + i)} y={20}><Chip c={c} size={34} /></In>)}
        </Abs>
        <Abs x={0} y={612} w={800}><Head s={p.title ?? ''} size={fit(p.title ?? '', p.title_size ?? 102, 800, 2)} /></Abs>
        <Overlays t={t} p={p} />
      </Zone>
    );
  }
  const cols = layout === 'grid' ? 3 : layout === 'tiles' ? Math.min(3, n) : n;
  const gap = layout === 'grid' ? 20 : 24;
  const tw = layout === 'grid' ? 284 : layout === 'tiles' ? 288 : Math.min(170, (912 - 14 * (n - 1)) / n);
  const th = layout === 'grid' ? 128 : layout === 'tiles' ? 330 : 300;
  const rows = Math.ceil(n / cols);
  const gridW = cols * tw + (cols - 1) * gap;
  const sw: P | undefined = p.swarm;
  const gk = (w: number) => (CALM ? Math.min(1, w / 912) : 1);   // calm: the 912 px row scales to its column
  const grid: Block = {
    full: true, h: (w) => (rows * th + (rows - 1) * gap) * gk(w),
    node: (w) => (
      <div style={{ position: 'relative', width: 912, height: rows * th + (rows - 1) * gap, transform: gk(w) < 1 ? `scale(${gk(w)})` : undefined, transformOrigin: '0 0' }}>
        {items.map((it, i) => {
          const x = (912 - gridW) / 2 + (i % cols) * (tw + gap), y = Math.floor(i / cols) * (th + gap);
          return (
            <div key={i} style={{ position: 'absolute', left: x, top: y, width: tw, height: th }}>
              <LineTile it={it} w={tw} h={th} t={t} at={ats[i]} lit={lits[i]} layout={layout} i={i} />
              {sw ? Array.from({ length: sw.count ?? 9 }).map((_, j) => {
                const q = pop(t, ats[i] + 0.18 + j * 0.09, 0.25);
                if (q <= 0) return null;
                const px = 6 + random(`px${i}${j}`) * (tw - 52), py = -14 + random(`py${i}${j}`) * (th * 0.58);
                const red = t >= AT(sw, 999, 'red_at');
                return <div key={j} style={{ position: 'absolute', left: px, top: py, transform: `scale(${Math.min(1.1, q)}) rotate(${(random(`pr${i}${j}`) - 0.5) * 30}deg)`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.35))' }}><Mark m={red ? sw.mark_hot ?? sw.mark : sw.mark} size={34 + (j % 3) * 6} color={red ? K.red : '#5E5E5E'} /></div>;
              }) : null}
            </div>
          );
        })}
      </div>
    ),
  };
  return (
    <Zone>
      <Stack blocks={[kickerBlock(t, p.kicker, true), headBlock(t, p.title, { size: p.title_size ?? 70, center: true, at: AT(p, 0, 'title_at'), ink: p.accent }), grid,
        chipsBlock(t, p.chips, { size: p.chip_size ?? 30, center: layout !== 'grid', from: 1.5 }), noteBlock(t, p.note)]} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── DemoClip: a title, a 16:9 clip framed in the safe zone with its credit, chips on the words ─────────────── */
export const DemoClip: Card = ({ t, p }) => (
  <Zone>
    <Stack blocks={[kickerBlock(t, p.kicker), headBlock(t, p.title, { size: p.title_size ?? 62 }), filmBlock(t, p.media), ...tail(t, p, { size: 34, from: 0.3 })]} />
    <Overlays t={t} p={p} />
  </Zone>
);

/* ── ProofPlate (Screenshot): a date stamp, who said it, a real capture with marker highlights, chips, a stamp ─── */
export const ProofPlate: Card = ({ t, p }) => {
  const d: P | undefined = p.date;
  const by: P | undefined = p.by;
  const dateRow: Block | null = d || by ? {
    full: true, h: () => 130, gap: p.gap_after_date ?? p.gap ?? 40,
    node: () => {
      const q = t <= 0.05 ? 1 : eOut(ramp(t, 0, 0.2));
      return (
        <div style={{ position: 'relative', height: 130 }}>
          {d ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <div style={{ transform: `rotate(-4deg) scale(${1.6 - 0.6 * q})`, opacity: Math.min(1, q * 2), background: K.red, color: '#fff', borderRadius: 16, padding: '8px 26px', fontWeight: 800, fontSize: 92, letterSpacing: '0.02em', lineHeight: 1.05, boxShadow: '0 18px 40px rgba(207,32,41,0.45)', border: '6px solid #fff', whiteSpace: 'nowrap' }}>{d.label}</div>
              {d.sub ? <div style={{ fontWeight: 700, fontSize: 34, color: DIM, opacity: eOut(ramp(t, 0.2, 0.3)) }}>{d.sub}</div> : null}
            </div>
          ) : null}
          {by ? <Abs x={d ? 560 : 0} y={30}><In t={t} at={AT(by, 0.35)} x={60} y={0}><div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 46, whiteSpace: 'nowrap' }}><Mark m={by.mark} size={52} color={W} />{by.text}</div></In></Abs> : null}
        </div>
      );
    },
  } : null;
  return (
    <Zone>
      <Stack blocks={[dateRow, kickerBlock(t, p.kicker), headBlock(t, p.title, { size: p.title_size ?? 56 }), proofBlock(t, p.proof), filmBlock(t, p.media), ...tail(t, p, { size: 34, from: 1.5 })]} gap={p.gap ?? 40} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── QuoteCard: posts rebuilt as quote cards (never fake screenshots), labelled with the source ─────────────── */
const QuoteBox: React.FC<{ t: number; q: P; w: number; size?: number }> = ({ t, q, w, size }) => {
  const at = AT(q, 0.3);
  const tickAt = AT(q, -1, 'tick_at');
  const strike = typeof q.strike_at === 'number' ? q.strike_at : undefined;
  const gone = strike !== undefined && t >= strike ? eOut(ramp(t, strike, 0.3)) : 0;
  const z = size ?? q.size ?? (q.word_at || q.reveal ? 42 : 40);
  const ws = String(q.text ?? '').split(/\s+/).filter(Boolean);
  const times: number[] | undefined = q.word_at ?? (q.reveal ? ws.map((_, i) => at + 0.25 + i * (q.reveal_step ?? 0.12)) : undefined);
  const n = times ? times.filter((x) => t >= x).length : 0;
  const tp = tickAt >= 0 ? pop(t, tickAt, 0.35) : 0;
  return (
    <Box style={{ width: w, padding: '24px 28px', boxSizing: 'border-box', filter: `grayscale(${gone})`, opacity: 1 - 0.35 * gone, display: 'flex', gap: 26, alignItems: 'flex-start' }}>
      {tickAt >= 0 ? (
        <div style={{ width: 110, height: 110, borderRadius: 55, background: tp > 0 ? GREEN : '#E6E3DE', flexShrink: 0, display: 'grid', placeItems: 'center', transform: `scale(${tp > 0 ? Math.min(1.15, tp) : 1})`, boxShadow: tp > 0 ? '0 14px 30px rgba(31,166,90,0.4)' : 'none' }}>
          <svg width={64} height={64} viewBox="0 0 24 24"><path d="M5 12.5 L10 17.5 L19 7.5" stroke="#fff" strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={24} strokeDashoffset={24 * (1 - c01(tp))} /></svg>
        </div>
      ) : null}
      <div style={{ flex: 1, minWidth: 0 }}>
        {q.who ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <Avatar a={q.avatar} size={60} letter={q.letter ?? String(q.who).replace(/^@/, '').slice(0, 1).toUpperCase()} bg={q.letter_bg ?? K.ink} />
            <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 28, whiteSpace: 'nowrap' }}>{q.who}</div>{q.handle ? <div style={{ fontWeight: 600, fontSize: 22, color: K.mid, whiteSpace: 'nowrap' }}>{q.handle}</div> : null}</div>
            {q.counter && times ? <div style={{ fontWeight: 800, fontSize: 30, color: n === ws.length ? K.red : K.mid, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{n} / {ws.length} words</div> : null}
          </div>
        ) : null}
        {times ? <Words t={t} text={q.text} times={times} size={z} strike={strike !== undefined ? strike + 0.1 : undefined} />
          : <div style={{ fontWeight: 800, fontSize: z, lineHeight: 1.14, letterSpacing: '-0.02em' }}><Rich s={q.text} t={t} hl={AT(q, at + 1, 'hl_at')} /></div>}
        {q.after ? <div style={{ display: 'inline-block', marginTop: 6, fontWeight: 800, fontSize: z, color: K.red, opacity: t >= AT(q, 99, 'after_at') ? 1 : 0, transform: `rotate(${t >= AT(q, 99, 'after_at') ? Math.sin((t - AT(q, 99, 'after_at')) * 26) * 5 * Math.exp(-(t - AT(q, 99, 'after_at')) * 3) : 0}deg) scale(${Math.min(1.1, pop(t, AT(q, 99, 'after_at'), 0.3) || 0.001)})`, transformOrigin: 'left center' }}>{q.after}</div> : null}
        {q.label ? <div style={{ marginTop: 14, paddingTop: 10, borderTop: `1.5px solid ${K.line}`, fontSize: 21, fontWeight: 600, color: K.mid }}>{q.label}</div> : null}
      </div>
    </Box>
  );
};
const quoteH = (q: P, w: number) => {
  const z = q.size ?? (q.word_at || q.reveal ? 42 : 40);
  const inner = w - 56 - (typeof q.tick_at === 'number' || q.tick ? 136 : 0);
  return 48 + (q.who ? 76 : 0) + lines(q.text, z, inner, 0.55) * z * 1.14 + (q.after ? z * 1.2 : 0) + (q.label ? 52 : 0);
};
export const QuoteCard: Card = ({ t, p }) => {
  const qs = arr<P>(p.quotes);
  const st: P | undefined = p.sticker;
  const head: P | undefined = p.head;
  const headBlk: Block | null = head ? { full: true, h: () => 76, node: () => <In t={t} at={0} y={10}><div style={{ display: 'flex', alignItems: 'center', gap: 16, fontWeight: 800, fontSize: 48, whiteSpace: 'nowrap' }}><Mark m={head.mark} size={72} color={W} />{head.text}</div></In> } : null;
  const badge: Block | null = p.badge ? { h: () => chipsH(p.badge, 40), node: () => <In t={t} at={0} y={10}><Chip c={typeof p.badge === 'string' ? { text: p.badge, style: 'white' } : p.badge} size={40} /></In> } : null;
  if (st && qs.length) {
    // a cut-out on one side, the quote beside it
    const left = (st.pos ?? 'right') === 'left';
    const qx = left ? 384 : 0, qy = left ? 130 : 120, qw = left ? 528 : 560;
    return (
      <Zone>
        <Stack blocks={[headBlk, kickerBlock(t, p.kicker), badge]} />
        <Overlays t={t} p={{ sticker: st }} />
        <Abs x={qx} y={qy} w={qw}><In t={t} at={Math.max(0.3, AT(qs[0], 0.9) - 0.6)} x={left ? 80 : -80} y={0}><QuoteBox t={t} q={qs[0]} w={qw} /></In></Abs>
        <Abs x={0} y={640} w={RAIL.x} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {arr<P | string>(p.chips).map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, 2 + i * 0.6)} y={16}><Chip c={c} size={34} /></In>)}
        </Abs>
        <Overlays t={t} p={{ stamp: p.stamp }} />
      </Zone>
    );
  }
  const ask: P | undefined = p.ask;
  const askBlk: Block | null = ask ? {
    full: true, h: () => 150,
    node: () => {
      const ws = String(ask.text).split(/\s+/);
      const a0 = AT(ask, 0.8);
      return (
        <In t={t} at={0.05} x={-60} y={0}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Avatar size={64} letter="?" />
            <div style={{ background: '#2A2A2A', color: '#fff', borderRadius: '24px 24px 24px 6px', padding: '16px 26px' }}>
              <Words t={t} text={ask.text} times={ask.word_at ?? ws.map((_, i) => a0 - 0.2 + i * 0.22)} size={40} color="#fff" />
            </div>
          </div>
          {ask.note ? <div style={{ marginTop: 8, marginLeft: 80, fontWeight: 600, fontSize: 21, color: DIM }}>{ask.note}</div> : null}
        </In>
      );
    },
  } : null;
  const quoteBlks: Block[] = qs.map((q, i) => {
    const w = q.w ?? (qs.length > 1 ? (i % 2 ? 760 : 900) : 912);
    const x = q.x ?? (qs.length > 1 && i % 2 ? 40 : 0);
    const enter = Math.max(0.3, AT(q, 0.9 + i * 2) - (q.word_at || q.reveal ? 0.6 : 0.5));
    return {
      full: w > RAIL.x, h: (bw) => quoteH(q, CALM ? Math.min(w, bw - x) : w), gap: 30,
      node: (bw) => (
        <div style={{ marginLeft: x }}>
          <In t={t} at={enter} x={qs.length > 1 ? (i % 2 ? 80 : -80) : 0} y={qs.length > 1 ? 0 : 40}>
            <div style={{ transform: qs.length > 1 ? `rotate(${(i % 2 ? 1.2 : -1.2) + Math.sin(t * (1.1 + i * 0.2)) * 0.4}deg)` : undefined }}><QuoteBox t={t} q={q} w={CALM ? Math.min(w, bw - x) : w} /></div>
          </In>
        </div>
      ),
    };
  });
  return (
    <Zone>
      <Stack blocks={[headBlk, kickerBlock(t, p.kicker), badge, headBlock(t, p.title, { size: p.title_size ?? 60 }), askBlk, ...quoteBlks, proofBlock(t, p.proof), ...tail(t, p, { size: 34, from: 2 })]} gap={p.gap ?? 26} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};
const chipsH = (c: P | string, def: number) => (typeof c === 'string' ? def : c.size ?? def) * 1.82;

/* ── StatBoard / PriceTable: pill rows (label · value) or a full table, a timer, a ring on the rows that matter ─ */
const Stopwatch: React.FC<{ t: number; tm: P }> = ({ t, tm }) => {
  const at = AT(tm, 1);
  const to = Number(tm.to ?? 30);
  const v = Math.min(to, Math.floor(to * eOut(ramp(t, at, 0.9))));
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 20, background: '#fff', color: K.ink, borderRadius: 22, padding: '16px 26px', boxShadow: shadow }}>
      <svg width={70} height={70} viewBox="0 0 40 40"><circle cx={20} cy={22} r={16} fill="none" stroke={K.ink} strokeWidth={3.5} /><rect x={17} y={1} width={6} height={4} rx={1} fill={K.ink} />
        <path d={`M20 22 L${20 + 12 * Math.sin((v / 60) * 2 * Math.PI)} ${22 - 12 * Math.cos((v / 60) * 2 * Math.PI)}`} stroke={K.red} strokeWidth={3.5} strokeLinecap="round" /></svg>
      <div>
        <div style={{ fontWeight: 800, fontSize: 40, whiteSpace: 'nowrap' }}>{String(tm.label ?? '{v}').replace('{v}', String(v))}</div>
        {tm.sub ? <div style={{ fontWeight: 600, fontSize: 22, color: K.mid, whiteSpace: 'nowrap' }}>{tm.sub}</div> : null}
      </div>
    </div>
  );
};
const countText = (t: number, c: P, fallback: string) => {
  const at = AT(c, 0);
  if (t < at - 0.3) return fallback || `${c.prefix ?? ''}${Number(c.from ?? 0).toFixed(c.decimals ?? 0)}${c.suffix ?? ''}`;
  const v = Number(c.from ?? 0) + (Number(c.to) - Number(c.from ?? 0)) * eOut(ramp(t, at - 0.3, c.d ?? 0.6));
  const s = v.toFixed(c.decimals ?? 0);
  return `${c.prefix ?? ''}${c.sep ? Number(s).toLocaleString('en-US', { minimumFractionDigits: c.decimals ?? 0, maximumFractionDigits: c.decimals ?? 0 }) : s}${c.suffix ?? ''}`;
};
const VAL_COLOR: Record<string, string> = { green: GREEN, red: K.red, dim: K.mid };
export const StatBoard: Card = ({ t, p }) => {
  const rows = arr<P>(p.rows);
  const ring: P | undefined = p.ring;
  const hp = ring ? eOut(ramp(t, AT(ring, 99), 0.35)) : 0;
  const ringRows: number[] = ring?.rows ?? [];
  const cols = arr<P | string>(p.columns).map((c) => (typeof c === 'string' ? { name: c } : c));
  const table: Block | null = cols.length ? {
    full: true,
    h: () => 54 + rows.length * 70 + (p.foot ? 40 : 0),
    node: (w) => {
      const fixed = cols.reduce((a, c) => a + (c.w ?? 0), 0), flex = cols.filter((c) => !c.w).length;
      const cw = cols.map((c) => c.w ?? (w - fixed) / Math.max(1, flex));
      const heroOn = t >= AT(p, 99, 'hero_at');
      return (
        <div>
          <div style={{ background: '#fff', borderRadius: 22, overflow: 'hidden', boxShadow: shadow, color: K.ink }}>
            <div style={{ display: 'flex', height: 54, alignItems: 'center', background: '#EFEDE9', fontWeight: 800, fontSize: 21, color: K.mid }}>
              {cols.map((c, i) => <div key={i} style={{ width: cw[i], paddingLeft: 20, whiteSpace: 'nowrap' }}>{c.name}</div>)}
            </div>
            {rows.map((r, i) => {
              const q = c01(pop(t, AT(r, 0.1 + i * 0.1), 0.3));
              const cells = arr<string>(r.cells);
              return (
                <div key={i} style={{ display: 'flex', height: 70, alignItems: 'center', borderTop: `1.5px solid ${K.line}`, opacity: q, background: r.hero && heroOn ? 'rgba(207,32,41,0.10)' : 'transparent' }}>
                  {cells.map((c, ci) => (
                    <div key={ci} style={{ width: cw[ci], paddingLeft: 20, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, fontWeight: ci === 0 ? 800 : cols[ci]?.small ? 700 : 800, fontSize: ci === 0 ? 26 : cols[ci]?.small ? 22 : 32, color: ci > 0 && cols[ci]?.small ? K.mid : r.hero && ci > 0 ? K.red : K.ink }}>
                      {ci === 0 && r.mark ? <Mark m={r.mark} size={28} /> : null}{c}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
          {p.foot ? <div style={{ marginTop: 10, fontSize: 20, fontWeight: 600, color: DIM }}>{p.foot}</div> : null}
        </div>
      );
    },
  } : null;
  const pills: Block | null = !cols.length && rows.length ? {
    h: () => rows.length * 72 - 10,
    node: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {rows.map((r, i) => {
          const inRing = ringRows.includes(i) && hp > 0;
          return (
            <In key={i} t={t} at={AT(r, 0.2 + i * 0.8)} x={-60} y={0}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 62, padding: '0 24px', borderRadius: 16, background: r.hero ? K.red : '#fff', color: r.hero ? '#fff' : K.ink, boxShadow: inRing ? `inset 0 0 0 ${4 * hp}px ${r.hero ? '#fff' : K.red}, ${shadow}` : shadow }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 28, whiteSpace: 'nowrap' }}>{r.mark ? <Mark m={r.mark} size={30} color={r.hero ? '#fff' : K.ink} /> : null}{r.label}</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontWeight: 800, fontSize: 40, letterSpacing: '-0.02em', whiteSpace: 'nowrap', color: r.hero ? '#fff' : VAL_COLOR[r.value_style] ?? K.ink }}>{r.count ? countText(t, r.count, '') : r.value}</span>
                  {r.note ? <span style={{ fontWeight: 600, fontSize: 20, opacity: 0.75, whiteSpace: 'nowrap' }}>{r.note}</span> : null}
                </div>
              </div>
            </In>
          );
        })}
      </div>
    ),
  } : null;
  const ringChip = ring?.chip ? chipsBlock(t, [{ style: 'red', size: 30, ...(typeof ring.chip === 'string' ? { text: ring.chip } : ring.chip), at: AT(ring, 99) }]) : null;
  const timer: Block | null = p.timer ? { h: () => 102, node: () => <In t={t} at={AT(p.timer, 1)} x={-60} y={0}><Stopwatch t={t} tm={p.timer} /></In> } : null;
  return (
    <Zone>
      <Stack blocks={[kickerBlock(t, p.kicker), headBlock(t, p.title, { size: p.title_size ?? 56 }), filmBlock(t, p.media), table, pills, ringChip, timer, ...tail(t, p, { size: 30, from: 1 })]} gap={p.gap ?? 22} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── BarRace: labelled bars racing to their values (optionally beside an A → B image wipe) ──────────────────── */
const BarRow: React.FC<{ t: number; at: number; b: P; max: number; fmt: P; hero: boolean; lw: number; ring: number; bw: number }> = ({ t, at, b, max, fmt, hero, lw, ring, bw }) => {
  const q = eOut(ramp(t, at, 0.6));
  const v = Number(b.value);
  const len = Math.max(6, (v / max) * bw * q);
  const txt = `${fmt.prefix ?? ''}${(v * Math.min(1, q * 1.2)).toFixed(fmt.decimals ?? 1)}${fmt.suffix ?? ''}`;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: b.thumb ? 92 : 66, opacity: Math.min(1, ramp(t, at - 0.1, 0.2) * 1.5), borderRadius: 14, boxShadow: ring > 0 ? `0 0 0 ${4 * ring}px ${K.red}` : 'none' }}>
      {b.thumb ? <Img src={src(b.thumb)} style={{ width: 92, height: 86, borderRadius: 10, objectFit: 'cover', boxShadow: hero ? `0 0 0 4px ${K.red}` : '0 0 0 2px #333' }} /> : null}
      <div style={{ width: lw, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 24, color: hero ? W : DIM, whiteSpace: 'nowrap' }}>
        {b.mark ? <div style={{ width: 30, height: 30, borderRadius: 8, background: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Mark m={b.mark} size={22} /></div> : null}{b.label}
      </div>
      <div style={{ flex: 1, position: 'relative', height: 44 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: 44, width: len, borderRadius: 10, background: hero ? K.red : LIGHT ? '#CFCBC4' : '#fff' }} />
        <div style={{ position: 'absolute', left: len + 12, top: 2, fontWeight: 800, fontSize: 32, color: hero ? K.red : '#fff', whiteSpace: 'nowrap', opacity: q }}>{txt}</div>
      </div>
    </div>
  );
};
export const BarRace: Card = ({ t, p }) => {
  const bars = arr<P>(p.bars);
  const max = p.max ?? Math.max(...bars.map((b) => Number(b.value)), 1e-6);
  const fmt: P = p.format ?? {};
  const heroI = Math.max(0, bars.findIndex((b) => b.hero));
  const ringAt = AT(p, 99, 'ring_at');
  const ring = t >= ringAt ? c01(pop(t, ringAt, 0.3)) : 0;
  const from = AT(p, p.image ? 1.4 : 0.3, 'bars_at');
  const step = p.step ?? (p.image ? 0.25 : 0.22);
  const im: P | undefined = p.image;
  const header: Block | null = p.swatch ? {
    full: false, h: () => 120,
    node: () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <In t={t} at={0} y={10}><div style={{ width: 112, height: 112, borderRadius: 22, background: p.swatch, border: '5px solid #fff', boxShadow: shadow }} /></In>
        <div>
          <In t={t} at={0} y={10}><Head s={p.title ?? ''} size={p.title_size ?? 52} ink={p.swatch} /></In>
          {p.sub ? <In t={t} at={AT(p, 0.9, 'sub_at')} y={10}><div style={{ fontWeight: 700, fontSize: 26, color: DIM, marginTop: 6 }}>{p.sub}</div></In> : null}
        </div>
      </div>
    ),
  } : null;
  if (im) {
    // calm: the image + bars pair sits under the IG rail, so it fits the 784 px column there
    const S = CALM ? 330 : 420, colL = S + 30, colW = (CALM ? RAIL.x : 912) - colL;
    const wipe = eOut(ramp(t, AT(im, 1.1) - 0.2, 0.9));
    const bw = colW - 130 - 110;
    const side: Block = {
      full: true, h: () => S + 30,
      node: () => (
        <div style={{ position: 'relative', height: S }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: S, height: S, borderRadius: 20, overflow: 'hidden', boxShadow: `0 0 0 4px #fff, ${shadow}` }}>
            <Img src={src(im.a)} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover', transform: `scale(${1.02 + 0.03 * Math.sin(t * 0.8)})` }} />
            <div style={{ position: 'absolute', left: 0, top: 0, width: S * wipe, height: S, overflow: 'hidden' }}>
              <Img src={src(im.b)} style={{ position: 'absolute', width: S, height: S, objectFit: 'cover', transform: `scale(${1.02 + 0.03 * Math.sin(t * 0.8)})` }} />
            </div>
            {wipe > 0 && wipe < 1 ? <div style={{ position: 'absolute', left: S * wipe - 3, top: 0, width: 6, height: S, background: '#fff' }} /> : null}
            <div style={{ position: 'absolute', left: 12, bottom: 12, background: wipe > 0.5 ? K.red : '#fff', color: wipe > 0.5 ? '#fff' : K.ink, borderRadius: 10, padding: '4px 12px', fontWeight: 800, fontSize: 22, whiteSpace: 'nowrap' }}>{wipe > 0.5 ? im.label_b : im.label_a}</div>
          </div>
          <div style={{ position: 'absolute', left: colL, top: 0, width: colW }}>
            {p.bars_title ? <div style={{ fontWeight: 800, fontSize: 28, color: W, marginBottom: 10, whiteSpace: 'nowrap' }}>{p.bars_title}</div> : null}
            {bars.map((b, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 66 }}>
                <div style={{ width: 118, fontWeight: 800, fontSize: 24, color: i === heroI ? W : DIM, whiteSpace: 'nowrap' }}>{b.label}</div>
                <div style={{ flex: 1, position: 'relative', height: 40 }}>
                  {(() => { const q = eOut(ramp(t, from + i * step, 0.6)); const L = (Number(b.value) / max) * bw * q; return (<>
                    <div style={{ position: 'absolute', left: 0, top: 0, height: 40, width: L, borderRadius: 9, background: i === heroI ? K.red : LIGHT ? '#CFCBC4' : '#fff', boxShadow: i === heroI && ring > 0 ? `0 0 0 ${4 * ring}px #fff` : 'none' }} />
                    <div style={{ position: 'absolute', left: L + 12, top: 0, fontWeight: 800, fontSize: 30, color: i === heroI ? K.red : W, opacity: q, whiteSpace: 'nowrap' }}>{`${fmt.prefix ?? ''}${Number(b.value).toFixed(fmt.decimals ?? 1)}${fmt.suffix ?? ''}`}</div>
                  </>); })()}
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    };
    return (
      <Zone>
        <Stack blocks={[headBlock(t, p.title, { size: p.title_size ?? 58 }), side, ...tail(t, p, { size: 34, from: 3 })]} gap={p.gap ?? 22} />
        <Overlays t={t} p={p} />
      </Zone>
    );
  }
  const list: Block = {
    full: false, h: () => bars.reduce((a, b) => a + (b.thumb ? 92 : 66) + 8, 0),
    node: (w) => (
      <div>
        {bars.map((b, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <BarRow t={t} at={from + i * step} b={b} max={max} fmt={fmt} hero={i === heroI && !!b.hero} lw={p.label_w ?? 150} ring={i === heroI && !!b.hero ? ring : 0} bw={w - (p.label_w ?? 150) - (b.thumb ? 104 : 0) - (CALM ? 190 : 150)} />
          </div>
        ))}
      </div>
    ),
  };
  return (
    <Zone>
      <Stack blocks={[header ?? headBlock(t, p.title, { size: p.title_size ?? 56 }), header ? null : noteBlock(t, p.sub ? { text: p.sub, at: 0.6 } : undefined), list, ...tail(t, p, { size: 34, from: 2.5 })]} gap={p.gap ?? 26} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── Scoreboard: a results grid of ticks, crosses and BEST badges, built row by row, columns lit on their words ── */
const Cell: React.FC<{ c: string }> = ({ c }) => {
  if (c === 'y') return <Tick size={30} />;
  if (c === 'n') return <Cross size={30} />;
  if (c === 'w') return <div style={{ background: K.red, color: '#fff', borderRadius: 8, padding: '2px 8px', fontWeight: 800, fontSize: 22, letterSpacing: '0.04em' }}>BEST</div>;
  if (c === 'warn') return <div style={{ width: 30, height: 30, borderRadius: 15, background: AMBER, color: '#fff', fontWeight: 800, fontSize: 22, display: 'grid', placeItems: 'center' }}>!</div>;
  const win = c.endsWith('!'), worst = c.endsWith('?');
  const s = c.replace(/[!?]$/, '');
  return <div style={{ fontWeight: 800, fontSize: 23, color: win ? '#fff' : worst ? K.red : K.ink, background: win ? K.red : 'transparent', borderRadius: 8, padding: win ? '2px 7px' : 0, whiteSpace: 'nowrap' }}>{s}</div>;
};
export const Scoreboard: Card = ({ t, p }) => {
  const cols = arr<P>(p.columns);
  const rows = arr<P>(p.rows);
  const W0 = RAIL.x;
  const COLW = Math.min(130, (W0 - 220) / Math.max(1, cols.length));
  const LABW = W0 - COLW * cols.length;
  const RH = p.row_h ?? 56;
  const hl = arr<P>(p.highlight);
  const colHi = (ci: number) => hl.filter((h) => h.col === ci).reduce((a, h) => Math.max(a, eOut(ramp(t, AT(h, 99), 0.4)) * (1 - eOut(ramp(t, AT(h, 999, 'until_at'), 0.4)))), 0);
  const board: Block = {
    h: () => 86 + RH * rows.length,
    node: () => (
      <div style={{ background: '#fff', color: K.ink, borderRadius: 22, overflow: 'hidden', boxShadow: shadow, position: 'relative' }}>
        {cols.map((_, ci) => { const v = colHi(ci); return v > 0.01 ? <div key={ci} style={{ position: 'absolute', left: LABW + ci * COLW, top: 0, width: COLW, bottom: 0, background: `rgba(207,32,41,${0.14 * v})`, boxShadow: `inset 0 0 0 ${3 * v}px ${K.red}` }} /> : null; })}
        <div style={{ display: 'flex', height: 86, alignItems: 'center', background: '#EFEDE9', position: 'relative' }}>
          <div style={{ width: LABW, paddingLeft: 18, fontWeight: 800, fontSize: 24, color: K.mid }}>{p.corner ?? ''}</div>
          {cols.map((c, i) => (
            <div key={i} style={{ width: COLW, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <Mark m={c.mark} size={30} /><div style={{ fontWeight: 800, fontSize: 19, color: c.hero ? K.red : K.ink, whiteSpace: 'nowrap' }}>{c.name}</div>
            </div>
          ))}
        </div>
        {rows.map((r, i) => {
          const q = c01(pop(t, AT(r, AT(p, 0.25, 'rows_at') + i * (p.row_step ?? 0.36)), 0.28));
          return (
            <div key={i} style={{ display: 'flex', height: RH, alignItems: 'center', borderTop: `1.5px solid ${K.line}`, opacity: q, transform: `translateX(${(1 - q) * -40}px)`, position: 'relative' }}>
              <div style={{ width: LABW, paddingLeft: 18, fontWeight: 700, fontSize: 22, whiteSpace: 'nowrap' }}>{r.label}</div>
              {arr<string>(r.cells).map((c, ci) => <div key={ci} style={{ width: COLW, display: 'grid', placeItems: 'center' }}><Cell c={String(c)} /></div>)}
            </div>
          );
        })}
      </div>
    ),
  };
  return (
    <Zone>
      <Stack blocks={[headBlock(t, p.title, { size: p.title_size ?? 56 }), board, chipsBlock(t, p.chips, { size: p.chip_size ?? 26, row: p.chips_row ?? true, from: 1 }), noteBlock(t, p.note)]} gap={p.gap ?? 20} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── Counter: a big number counting between two values, with an optional line chart and a proof under it ─────── */
const chartPath = (seed: string, dir: string) => {
  const pts: [number, number][] = [];
  for (let i = 0; i <= 60; i++) {
    const x = i / 60;
    const base = x < 0.18 ? 0.04 * Math.sin(x * 30) : 0.04 + 0.96 * Math.pow((x - 0.18) / 0.82, 0.75);
    const y = Math.min(1, Math.max(0, base + (random(`${seed}${i}`) - 0.5) * 0.07 * (i > 0 && i < 60 ? 1 : 0)));
    pts.push([x, dir === 'up' ? 1 - y : y]);
  }
  return pts;
};
export const Counter: Card = ({ t, p }) => {
  const at = AT(p, 0.5), end = AT(p, at + 1.4, 'end_at');
  const q = eOut(ramp(t, at - 0.2, end - at + 0.5));
  const from = Number(p.from ?? 0), to = Number(p.to ?? 100);
  const round = p.round ?? 1;
  const v = Math.round(lerp(from, to, q) / round) * round;
  const num = `${p.prefix ?? ''}${v.toLocaleString('en-US', { minimumFractionDigits: p.decimals ?? 0, maximumFractionDigits: p.decimals ?? 0 })}${p.suffix ?? ''}`;
  const ch: P | undefined = p.chart;
  const top: Block = {
    full: true, h: () => 128,
    node: () => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        {p.mark ? <div style={{ position: 'relative', width: 92, height: 92, transform: `rotate(${-q * 30}deg)` }}>{p.disc ? <div style={{ position: 'absolute', inset: 2, borderRadius: '50%', background: p.disc }} /> : null}<div style={{ position: 'absolute', inset: 0 }}><Mark m={p.mark} size={92} color={W} /></div></div> : null}
        <div style={{ fontWeight: 800, fontSize: fit(num, 118, 760, 1), letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', color: q > 0.05 ? (p.color === 'green' ? GREEN : K.red) : W, lineHeight: 1, whiteSpace: 'nowrap' }}>{num}</div>
      </div>
    ),
  };
  const chart: Block | null = ch ? {
    full: true, h: () => 420,
    node: (w) => {
      const pts = chartPath(String(p.title ?? 'c'), ch.dir ?? 'down');
      const CW = w - 60, CH = 300, X0 = 30, Y0 = 74;
      const n = Math.max(1, Math.round(q * 60));
      const d = pts.slice(0, n + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${X0 + x * CW} ${Y0 + y * CH}`).join(' ');
      const head = pts[n];
      return (
        <Box style={{ height: 420, position: 'relative', overflow: 'hidden' }}>
          {ch.label ? <div style={{ position: 'absolute', left: 30, top: 22, fontWeight: 800, fontSize: 28 }}>{ch.label}</div> : null}
          {ch.sub ? <div style={{ position: 'absolute', left: 30, top: Y0 + CH + 12, fontWeight: 600, fontSize: 22, color: K.mid }}>{ch.sub}</div> : null}
          <svg width={w} height={420} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={X0} x2={X0 + CW} y1={Y0} y2={Y0} stroke="#D9D6D0" strokeWidth={2} strokeDasharray="8 8" />
            <line x1={X0} x2={X0 + CW} y1={Y0 + CH} y2={Y0 + CH} stroke="#D9D6D0" strokeWidth={2} strokeDasharray="8 8" />
            <path d={`${d} L${X0 + head[0] * CW} ${Y0 + CH + 30} L${X0} ${Y0 + CH + 30} Z`} fill={ch.dir === 'up' ? 'rgba(31,166,90,0.10)' : 'rgba(207,32,41,0.10)'} />
            <path d={d} stroke={ch.dir === 'up' ? GREEN : K.red} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <circle cx={X0 + head[0] * CW} cy={Y0 + head[1] * CH} r={12 + 3 * Math.sin(t * 10)} fill={ch.dir === 'up' ? GREEN : K.red} stroke="#fff" strokeWidth={4} />
          </svg>
          {ch.top ? <div style={{ position: 'absolute', right: 40, top: (ch.dir === 'up' ? Y0 + CH : Y0) - 34, fontWeight: 700, fontSize: 22, color: K.mid }}>{ch.top}</div> : null}
          {ch.bottom ? <div style={{ position: 'absolute', right: 40, top: (ch.dir === 'up' ? Y0 : Y0 + CH) - 34, fontWeight: 700, fontSize: 22, color: K.mid, opacity: q }}>{ch.bottom}</div> : null}
        </Box>
      );
    },
  } : null;
  return (
    <Zone>
      <Stack blocks={[headBlock(t, p.title, { size: p.title_size ?? 56 }), top, chart, proofBlock(t, p.proof), filmBlock(t, p.media), ...tail(t, p, { size: 34, from: end + 0.3 })]} gap={p.gap ?? 22} />
      {p.big_chip && t >= AT(p.big_chip, end) ? <Abs x={p.big_chip.x ?? 600} y={p.big_chip.y ?? 110}><div style={{ transform: `rotate(-6deg) scale(${pop(t, AT(p.big_chip, end), 0.3)})` }}><Chip c={{ style: 'red', size: 52, ...p.big_chip }} /></div></Abs> : null}
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── FailGrid: one subject's jobs as tiles, the failures turn red one by one; the others' records under it ────── */
export const FailGrid: Card = ({ t, p }) => {
  const total = p.total ?? 12;
  const fails: number[] = p.fails ?? [];
  const at = AT(p, 0.5);
  const others = arr<P>(p.others);
  const cols = Math.min(6, total);
  const twAt = (w: number) => (w - 12 * (cols - 1)) / cols;
  const subj: P = p.subject ?? {};
  const counted = t >= at + 0.2 + fails.length * 0.22 ? fails.length : Math.min(fails.length, Math.floor(ramp(t, at - 0.2, 0.7) * (fails.length + 1)));
  const gridB: Block = {
    full: true, h: () => 88 + Math.ceil(total / cols) * 104,
    node: (w) => (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18, height: 70 }}>
          <Mark m={subj.mark} size={52} color={W} /><div style={{ fontWeight: 800, fontSize: 36, whiteSpace: 'nowrap' }}>{subj.name}</div>
          <div style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 64, color: K.red }}>{counted}<span style={{ color: W, fontSize: 44 }}> / {total}</span></div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${twAt(w)}px)`, gap: 12 }}>
          {Array.from({ length: total }).map((_, i) => {
            const q = c01(pop(t, 0.05 + i * 0.04, 0.25));
            const fi = fails.indexOf(i);
            const bad = fi >= 0 && t >= at - 0.2 + fi * 0.22;
            return (
              <div key={i} style={{ height: 92, borderRadius: 14, background: bad ? K.red : '#fff', opacity: q, display: 'grid', placeItems: 'center', transform: `scale(${bad ? 1 + 0.08 * Math.exp(-(t - at - fi * 0.22) * 6) : 1})` }}>
                {bad ? <Cross size={48} color="#8E1218" /> : <Tick size={44} />}
              </div>
            );
          })}
        </div>
      </div>
    ),
  };
  const othersB: Block | null = others.length ? {
    h: () => others.length * 62 - 10,
    node: () => (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {others.map((o, i) => (
          <In key={i} t={t} at={0.5 + i * 0.12} x={-40} y={0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, height: 52, padding: '0 20px', borderRadius: 14, background: '#1A1A1A', boxShadow: '0 0 0 1.5px #333' }}>
              <Mark m={o.mark} size={28} color={W} /><span style={{ color: '#fff', fontWeight: 700, fontSize: 26, whiteSpace: 'nowrap' }}>{o.name}</span>
              <span style={{ marginLeft: 'auto', fontWeight: 800, fontSize: 28, color: o.bad ? K.red : GREEN, whiteSpace: 'nowrap' }}>{o.value}</span>
            </div>
          </In>
        ))}
      </div>
    ),
  } : null;
  return (
    <Zone>
      <Stack blocks={[headBlock(t, p.title, { size: p.title_size ?? 58 }), gridB, othersB, ...tail(t, p, { size: 30, from: 1.6 })]} gap={p.gap ?? 26} />
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── StampCut: their glossy demo, then a hard cut to our own grid of results and a stamp ("OUR TEST") ───────── */
export const StampCut: Card = ({ t, p }) => {
  const st: P = p.stamp ?? { text: 'OUR TEST' };
  const sAt = AT(st, 1.5);
  const cut = AT(p, Math.max(0.6, sAt - 0.35), 'cut_at');
  const before: P = p.before ?? {};
  if (t < cut && (before.title || before.media)) {
    return <Zone><Stack blocks={[headBlock(t, before.title, { size: 62 }), filmBlock(t, before.media)]} /></Zone>;
  }
  const lt = t - cut;
  const imgs = arr<string>(p.grid);
  const cols = p.cols ?? 3;
  const rowsN = Math.ceil(imgs.length / cols);
  // full width only while the panel ends above the IG rail; a taller panel is laid out 803 wide
  const size = (pw: number) => { const gw = (pw - 72 - 18 * (cols - 1)) / cols; const gh = p.cell_h ?? Math.round(gw * 0.89); return { gw, gh, ph: 36 + rowsN * gh + (rowsN - 1) * 18 + 36 + (p.caption ? 70 : 0) }; };
  let PW = 912, g = size(912);
  if (g.ph > RAIL.y) { PW = RAIL.x; g = size(RAIL.x); }
  const { gw, gh, ph: panelH } = g;
  return (
    <Zone>
      <Abs x={0} y={0} w={PW} h={Math.min(880, panelH)} style={{ background: p.bg ?? '#8E8E8E', borderRadius: 22, boxShadow: shadow }} />
      <Abs x={36} y={36} w={PW - 72} style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, ${gw}px)`, gap: 18 }}>
        {imgs.map((im, i) => {
          const q = c01(pop(lt, 0.03 * i, 0.22));
          return <Img key={i} src={src(im)} style={{ width: gw, height: gh, objectFit: 'cover', borderRadius: 10, opacity: 0.35 + 0.65 * q, transform: `scale(${0.96 + 0.04 * q + Math.sin(t * 1.3 + i) * 0.006})` }} />;
        })}
      </Abs>
      <Overlays t={t} p={{ stamp: { x: 170, y: 300, size: 110, rot: -8, ...st, at: sAt } }} />
      {p.caption ? <Abs x={36} y={Math.min(880, panelH) - 60} w={PW - 72}><In t={t} at={sAt + 0.3} y={10}><div style={{ fontWeight: 700, fontSize: 30, color: K.ink, whiteSpace: 'nowrap' }}>{p.caption}</div></In></Abs> : null}
    </Zone>
  );
};

/* ── Flow: A → B is easy, B → A is not, and then something finds the way back (a one-way mechanism) ─────────── */
export const Flow: Card = ({ t, p }) => {
  const nodes = arr<P>(p.nodes);
  const a: P = nodes[0] ?? {}, b: P = nodes[1] ?? {};
  const fw: P = p.forward ?? {}, bk: P | undefined = p.back, atk: P | undefined = p.attack, burst: P | undefined = p.burst;
  const aAt = AT(a, 1), bAt = AT(b, aAt + 0.3);
  const AX0 = 262, AX1 = 650, AY = 330, BY = 450;
  const arrow = eOut(ramp(t, AT(fw, 1.8), 0.5));
  const go = ramp(t, AT(fw, 3.3, 'go_at'), 0.6);
  const back = bk ? ramp(t, AT(bk, 4.7), 0.9) : 0;
  const bx = back < 0.5 ? lerp(AX1, (AX0 + AX1) / 2 + 30, eOut(back * 2)) : lerp((AX0 + AX1) / 2 + 30, AX1 - 40, eOut((back - 0.5) * 2));
  const atkAt = atk ? AT(atk, 6.4) : 99;
  const aiP = atk ? eOut(ramp(t, atkAt, 0.9)) : 0;
  const open = eOut(ramp(t, AT(b, 99, 'open_at') - 0.15, 0.3));
  const hot = t >= atkAt + 0.85;
  const node = (n: P, on: boolean, red: boolean) => (
    <Box style={{ width: 250, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, boxShadow: on ? `0 0 0 6px ${K.red}, ${shadow}` : shadow }}>
      <div style={{ transform: `rotate(${Math.sin(t * 2) * 6}deg)` }}><Mark m={red && n.mark_open ? n.mark_open : n.mark} size={110} color={red ? K.red : K.ink} /></div>
      <div style={{ fontWeight: 800, fontSize: 28, whiteSpace: 'nowrap' }}>{n.label}</div>
    </Box>
  );
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head s={p.title ?? ''} size={fit(p.title ?? '', p.title_size ?? 84, 912, 1)} center ink={p.accent} /></In>
      <Abs x={8} y={206}><In t={t} at={aAt} y={30}>{node(a, hot, hot)}</In></Abs>
      <Abs x={654} y={206}><In t={t} at={bAt} y={30}>{node(b, false, open > 0)}</In></Abs>
      <svg width={912} height={600} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        {arrow > 0 ? <>
          <line x1={AX0} y1={AY} x2={lerp(AX0, AX1, arrow)} y2={AY} stroke={W} strokeWidth={8} strokeLinecap="round" />
          {arrow > 0.9 ? <path d={`M${AX1 - 22} ${AY - 18} L${AX1} ${AY} L${AX1 - 22} ${AY + 18}`} stroke={W} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </> : null}
        {go > 0 && go < 1 ? <circle cx={lerp(AX0, AX1, eOut(go))} cy={AY} r={16} fill={GREEN} stroke="#fff" strokeWidth={4} /> : null}
        {back > 0 && back < 1 ? <circle cx={bx} cy={AY} r={16} fill={K.red} stroke="#fff" strokeWidth={4} /> : null}
        {bk && t >= AT(bk, 4.7) + 0.42 && t < AT(bk, 4.7) + 1.8 ? <g transform={`translate(${(AX0 + AX1) / 2 + 6} ${AY - 60})`} opacity={1 - ramp(t, AT(bk, 4.7) + 1.4, 0.4)}><path d="M-22 -22 L22 22 M22 -22 L-22 22" stroke={K.red} strokeWidth={10} strokeLinecap="round" /></g> : null}
        {aiP > 0 ? <>
          <line x1={AX1} y1={BY} x2={lerp(AX1, AX0, aiP)} y2={BY} stroke={K.red} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 14" strokeDashoffset={-t * 60} />
          {aiP > 0.9 ? <path d={`M${AX0 + 22} ${BY - 18} L${AX0} ${BY} L${AX0 + 22} ${BY + 18}`} stroke={K.red} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
        </> : null}
      </svg>
      {fw.label ? <Abs x={AX0 + 10} y={AY - 82} w={AX1 - AX0 - 20} style={{ display: 'flex', justifyContent: 'center' }}><In t={t} at={AT(fw, 1.8) + 0.15} y={10}><Chip c={fw.label} size={24} /></In></Abs> : null}
      <Abs x={AX0} y={AY + 34} w={AX1 - AX0} style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
        {fw.ok ? <In t={t} at={AT(fw, 3.3, 'go_at') + 0.4} y={10}><Chip c={{ text: fw.ok, style: 'green' }} size={24} /></In> : null}
        {bk?.label ? <In t={t} at={AT(bk, 4.7) + 0.5} y={10}><Chip c={{ text: bk.label, style: 'dark' }} size={24} /></In> : null}
      </Abs>
      {atk && aiP > 0 ? <Abs x={lerp(AX1, AX0, aiP) - 10} y={BY - 30}><Chip c={{ text: atk.tag ?? '!', style: 'red' }} size={26} /></Abs> : null}
      {atk?.label ? <Abs x={AX0} y={BY + 44} w={AX1 - AX0} style={{ display: 'flex', justifyContent: 'center' }}><In t={t} at={atkAt + 0.3} y={10}><div style={{ fontWeight: 800, fontSize: 30, color: K.red, whiteSpace: 'nowrap' }}>{atk.label}</div></In></Abs> : null}
      {burst && t >= AT(burst, 99) ? Array.from({ length: burst.count ?? 12 }).map((_, i) => {
        const tt = t - AT(burst, 99) - i * 0.05;
        if (tt <= 0) return null;
        const vx = -120 - random(`cx${i}`) * 520, vy = -420 - random(`cy${i}`) * 260;
        const x = 787 + vx * tt, y = 330 + vy * tt + 0.5 * 1400 * tt * tt;
        const sz = 64 + (i % 3) * 10;
        if (y + sz > RAIL.y) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: Math.min(x, ZONE_W - 8 - sz), top: y, width: 64 + (i % 3) * 10, height: 64 + (i % 3) * 10, transform: `rotate(${tt * 400 * (i % 2 ? 1 : -1)}deg)`, filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.5))' }}>
            {burst.disc ? <div style={{ position: 'absolute', inset: 2, borderRadius: '50%', background: burst.disc }} /> : null}
            <div style={{ position: 'absolute', inset: 0 }}><Mark m={burst.mark} size={64 + (i % 3) * 10} color={W} /></div>
          </div>
        );
      }) : null}
      <Abs x={0} y={700} w={RAIL.x} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {arr<P | string>(p.chips).map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, 8 + i)} y={16}><Chip c={c} size={38} /></In>)}
      </Abs>
      <Overlays t={t} p={{ stamp: p.stamp }} />
    </Zone>
  );
};

/* ── Verdict: test results dropped onto a coloured stage, each judged with a tick or a cross; groups take turns ─ */
export const Verdict: Card = ({ t, p }) => {
  const ink = useW();
  const groups = arr<P>(p.groups);
  const stage: P = p.stage ?? {};
  const SY = stage.y ?? 330, SH = stage.h ?? 420;
  const lowH = Math.max(0, SY + SH - RAIL.y);
  const enters = groups.map((g, i) => AT(g, i === 0 ? 0.2 : 4 + i * 4));
  let gi = 0;
  enters.forEach((a, i) => { if (i > 0 && t >= a - 0.3) gi = i; });
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head s={p.title ?? ''} size={fit(p.title ?? '', p.title_size ?? 62, 912, 1)} /></In>
      <Abs x={0} y={SY} w={912} h={SH - lowH} style={{ background: stage.color ?? K.red, borderRadius: lowH ? '22px 22px 0 0' : 22, boxShadow: stage.color === 'transparent' ? 'none' : shadow }} />
      {lowH ? <Abs x={0} y={SY + SH - lowH} w={RAIL.x} h={lowH} style={{ background: stage.color ?? K.red, borderRadius: '0 0 22px 22px' }} /> : null}
      {stage.label ? <Abs x={24} y={SY + 18}><div style={{ fontWeight: 700, fontSize: 24, color: '#fff', opacity: 0.85 }}>{stage.label}</div></Abs> : null}
      {groups.map((g, k) => {
        if (k !== gi && !(k === gi - 1 && t < enters[gi])) return null;
        const items = arr<P>(g.items);
        const n = items.length;
        const S = g.size ?? (n === 1 ? 360 : n === 2 ? 330 : Math.floor((880 - 20 * (n - 1)) / n));
        const out = k < gi ? eOut(ramp(t, enters[gi] - 0.3, 0.35)) : 0;
        const dropAt = AT(g, enters[k] + 1, 'drop_at');
        const dropP = k === 0 ? eOut(ramp(t, dropAt, 0.6)) : eOut(ramp(t, enters[k], 0.6));
        const y0 = k === 0 ? 140 : SY - 260, y1 = SY + (g.dy ?? 40);
        return (
          <React.Fragment key={k}>
            {items.map((it, i) => {
              const q = c01(pop(t, Math.max(0.2, enters[k] - (k === 0 ? 0.4 : 0)) + i * 0.25, 0.34));
              const x0 = n === 1 ? (g.x ?? 250) : (912 - n * S - (n - 1) * 40) / 2 + i * (S + 40) + (g.x ?? 0);
              const vAt = AT(it, 99, 'verdict_at');
              return (
                <Abs key={i} x={x0} y={y0 + (y1 - y0) * dropP + (k > 0 ? Math.sin(t * 2.2) * 10 : 0)} style={{ opacity: (k === 0 ? q : dropP) * (1 - out), transform: `scale(${1 - 0.35 * out})` }}>
                  <div style={{ transform: `rotate(${(i % 2 ? 3 : -3) * (1 - dropP) + (k === 0 ? Math.sin(t * 1.5 + i) * 1.2 : 0)}deg)` }}>
                    <Img src={src(it.img)} style={{ width: S, height: S, display: 'block', objectFit: 'contain', boxShadow: it.flat && dropP < 1 ? '0 20px 40px rgba(0,0,0,0.5)' : 'none', filter: it.flat ? undefined : 'drop-shadow(0 22px 22px rgba(0,0,0,0.45))' }} />
                  </div>
                  {it.label ? <div style={{ position: 'absolute', left: 0, top: -44, fontWeight: 800, fontSize: 28, color: ink, whiteSpace: 'nowrap', opacity: 1 - dropP }}>{it.label}</div> : null}
                  {t >= vAt ? <div style={{ position: 'absolute', left: S - (it.verdict === 'y' ? 10 : 70), top: it.verdict === 'y' ? 10 : -30, transform: `scale(${pop(t, vAt + (it.verdict === 'y' ? 0 : i * 0.15), 0.3)})` }}>{it.verdict === 'y' ? <Tick size={110} /> : <Cross size={96} />}</div> : null}
                </Abs>
              );
            })}
            {g.chip && k === gi ? <Abs x={0} y={SY - 60} w={912} style={{ display: 'flex', justifyContent: 'center' }}><In t={t} at={AT(g.chip, enters[k] + 1.5)} y={10}><Chip c={g.chip} size={30} /></In></Abs> : null}
          </React.Fragment>
        );
      })}
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── CommentKeyword: COMMENT + the trigger word typed into a red box, chips for what they get ──────────────── */
export const CommentKeyword: Card = ({ t, p }) => {
  const word = String(p.word ?? 'WORD').toUpperCase();
  const typed = word.slice(0, Math.max(0, Math.floor((t - 0.35) / 0.08)));
  const blink = Math.floor(t * 2.4) % 2 === 0;
  const markW = p.mark ? 152 : 0;
  const size = fit(word, 150, 720 - markW, 1, 60);
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head s={p.title ?? 'COMMENT'} size={120} center /></In>
      <Abs x={56} y={170} w={800}>
        <In t={t} at={0.15} y={30}>
          <div style={{ background: K.red, borderRadius: 30, height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, boxShadow: '0 0 0 6px #fff, 0 30px 60px rgba(207,32,41,0.4)', transform: `rotate(${-2 + Math.sin(t * 2) * 0.8}deg)` }}>
            {p.mark ? <Mark m={p.mark} size={130} color={W} /> : null}
            <div style={{ fontWeight: 800, fontSize: size, letterSpacing: '0.02em', color: '#fff', whiteSpace: 'nowrap' }}>{typed}<span style={{ opacity: typed.length < word.length && blink ? 1 : 0 }}>|</span></div>
          </div>
        </In>
      </Abs>
      <Abs x={0} y={470} w={RAIL.x} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        {arr<P | string>(p.chips).map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, 1.9 + i)} x={-60} y={0}><Chip c={c} size={36} /></In>)}
      </Abs>
      <Overlays t={t} p={p} />
    </Zone>
  );
};

/* ── EndCard: the follow card, held into the RR end screen ─────────────────────────────────────────────────── */
export const EndCard: Card = ({ t, p }) => {
  const press = AT(p, 0.6, 'press_at');
  const on = t >= press;
  const squash = 1 - 0.1 * Math.sin(Math.PI * c01((t - press) / 0.24));
  return (
    <Zone>
      <In t={t} at={0} y={10}><Head s={p.title ?? 'Follow for more'} size={fit(p.title ?? '', 72, 912, 2)} center /></In>
      <Abs x={56} y={250} w={800}>
        <In t={t} at={0.1} y={30}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, background: '#fff', borderRadius: 26, padding: '26px 28px', boxShadow: `0 0 0 3px #fff, 10px 10px 0 ${K.red}` }}>
            <Img src={src(p.avatar ?? 'type8/rr-avatar.jpg')} style={{ width: 110, height: 110, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${K.red}` }} />
            <div style={{ flex: 1, color: K.ink, minWidth: 0 }}>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>{p.handle ?? 'rozgaarrhythms'}</div>
              <div style={{ fontSize: 24, fontWeight: 600, color: K.mid, marginTop: 4, whiteSpace: 'nowrap' }}>{p.name ?? 'Rozgaar Rhythms · RR'}</div>
            </div>
            <div style={{ transform: `scale(${on ? squash : 1})`, height: 76, padding: '0 34px', borderRadius: 38, display: 'flex', alignItems: 'center', background: on ? '#EFEDE9' : K.red, color: on ? K.ink : '#fff', fontSize: 32, fontWeight: 800 }}>{on ? (p.done ?? 'Following') : (p.button ?? 'Follow')}</div>
          </div>
        </In>
      </Abs>
      <Abs x={0} y={470} w={RAIL.x} style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}>
        {arr<P | string>(p.chips).map((c, i) => <In key={i} t={t} at={AT(typeof c === 'string' ? null : c, 1.2 + i)} x={-60} y={0}><Chip c={c} size={34} /></In>)}
      </Abs>
    </Zone>
  );
};

export const CARDS: Record<string, Card> = {
  Headline, ModelLineup, DemoClip, ProofPlate, Screenshot: ProofPlate, QuoteCard, StatBoard, PriceTable: StatBoard, BarRace, Scoreboard,
  Counter, Timer: StatBoard, FailGrid, StampCut, Flow, Verdict, CommentKeyword, EndCard,
};
// filmH is re-exported for cards that size a clip by hand.
export { filmH };
