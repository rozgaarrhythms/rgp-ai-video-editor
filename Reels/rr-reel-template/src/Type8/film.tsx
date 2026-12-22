import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import { EASE, FONT, FPS } from '../Type7/theme';
import { ramp } from '../Type7/primitives';
import { P, PaperStage } from '../Print/print';
import { ICONS } from './icons';
import { CARD, FRAME, HEAD, LIST, SAFE, SPK, checkLayout, chipBox, listGeom, speakerBox } from './layout';

/*
 * TYPE 8, CHECKLIST. Green screen read of a list. Him keyed into the bottom
 * half of the ground (print beige, or near-black with theme: 'dark'), every item a floating chip above him: red on
 * the item's first word, green tick on its last. The headline holds the top
 * until the CTA, then a follow card lands in its box.
 *
 * Per video only a data file changes (tools/type8/checklist.py writes it).
 * Geometry lives in layout.ts and is checked against the Instagram safe zone
 * before the first frame renders.
 */
export type CheckItem = { label: string; icon: string; on: number; done: number };
export type ChecklistData = {
  pub: string;              // public/<pub>/speaker_key.webm + mix.wav
  total: number;            // seconds of film before the end screen
  headline: [string, string]; // *red* and _verb_ (turns green at the end) marks
  items: CheckItem[];
  cta: number;              // first word of the CTA: headline out, card in
  follow?: number;          // the word "follow": button presses
  headTop?: number;         // y of the top of his hair on the frame (default SPK.headTop)
  speakerScale?: number;    // default SPK.scale; chest must land above SAFE.bottom
  card?: { handle: string; sub: string };
  comment?: { word: string; note: string }; // he says a trigger word: a comment field replaces the follow card
  send?: number;            // the word that presses SEND
  unit?: string;            // progress label after NN/NN (default FIXED)
  theme?: 'light' | 'dark'; // default light (print beige). Dark: Manvendra, 13 Oct, first on 032/033
};

export const checklistFrames = (d: ChecklistData) => Math.round(d.total * FPS) + END_FRAMES;

/*
 * Two palettes, one set of roles. Light is the print kit (ink + #CF2029 on beige). Dark is RR's own
 * stage: #F0313D reads on near-black (it fails on beige, see Type 1.2), green brightens to #3DDC84
 * so "done" still reads, and chips are lifted glass instead of paper.
 */
type Theme = {
  ground: string; ink: string; ink2: string; dim: string; hair: string; faint: string; sheet: string; live: string;
  red: string; gFill: string; gLine: string; gText: string; card: string; cardEdge: string; chipShadow: string; doneShadow: string; spkShadow: string;
};
const LIGHT: Theme = {
  ground: P.paper, ink: P.ink, ink2: P.ink2, dim: P.dim, hair: P.hair, faint: P.faint, sheet: P.sheet, live: '#FFFFFF', red: P.red,
  gFill: '#E2F3E7', gLine: '#1E9A50', gText: '#137A3D', card: '#FFFFFF', cardEdge: P.ink,
  chipShadow: '0 4px 14px rgba(13,13,13,0.06)', doneShadow: '0 6px 18px rgba(19,122,61,0.16)', spkShadow: 'drop-shadow(0 14px 32px rgba(60,40,20,0.2))',
};
const DARK: Theme = {
  ground: '#0A0A0C', ink: '#F5F2EC', ink2: 'rgba(245,242,236,0.74)', dim: 'rgba(245,242,236,0.46)', hair: 'rgba(245,242,236,0.16)',
  faint: 'rgba(245,242,236,0.12)', sheet: 'rgba(255,255,255,0.045)', live: '#1A1A1F', red: '#F0313D',
  gFill: 'rgba(61,220,132,0.13)', gLine: '#2FBF6B', gText: '#3DDC84', card: '#141418', cardEdge: '#F5F2EC',
  chipShadow: '0 4px 18px rgba(0,0,0,0.5)', doneShadow: '0 0 22px rgba(61,220,132,0.18)', spkShadow: 'drop-shadow(0 0 40px rgba(0,0,0,0.55))',
};
const ThemeCtx = React.createContext<Theme>(LIGHT);
const useT = () => React.useContext(ThemeCtx);

/** Near-black stage: the paper's grid in faint white, a soft top light, no grain. */
const DarkStage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: DARK.ground, overflow: 'hidden' }}>
    <AbsoluteFill style={{
      backgroundImage: [
        `repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 135px)`,
        `repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0 1px, transparent 1px 135px)`,
        `repeating-linear-gradient(0deg, rgba(255,255,255,0.018) 0 1px, transparent 1px 27px)`,
        `repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0 1px, transparent 1px 27px)`,
      ].join(','),
    }} />
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 45% at 50% 30%, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 70%)' }} />
    {children}
  </AbsoluteFill>
);

const Icon: React.FC<{ name: string; size: number; color: string; w?: number }> = ({ name, size, color, w = 2 }) => {
  const d = ICONS[name];
  if (!d) throw new Error(`Type 8: no icon "${name}" in src/Type8/icons.ts`);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {d.map((p, i) => {
        const n = p.slice(1).trim().split(/\s+/).map(Number);
        if (p[0] === 'C') return <circle key={i} cx={n[0]} cy={n[1]} r={n[2]} />;
        if (p[0] === 'R') return <rect key={i} x={n[0]} y={n[1]} width={n[2]} height={n[3]} rx={2} />;
        return <path key={i} d={p} />;
      })}
    </svg>
  );
};

/* ═══════════════════════════ the list */
const Chip: React.FC<{ item: CheckItem; i: number; n: number; f: number }> = ({ item, i, n, f }) => {
  const s = f / FPS;
  const T = useT();
  const g = listGeom(n);
  const b = chipBox(i, n, g);
  const enter = ramp(f, 0.02 * i, 0.35, EASE.back);
  const on = s >= item.on, done = s >= item.done;
  const lit = ramp(f, item.on, 0.18, EASE.back);
  const tick = ramp(f, item.done, 0.3, EASE.back);
  const burst = ramp(f, item.done, 0.5, EASE.out);
  const pop = done ? 1 + (LIST.pop - 1) * Math.sin(Math.PI * Math.min(1, (s - item.done) / 0.3)) : on ? 1 + 0.6 * (LIST.pop - 1) * lit : 1;
  const bob = Math.sin((s * 1.6 + i * 0.83) * Math.PI * 0.5) * LIST.bob;
  const active = on && !done;
  const tileSize = g.tile;
  const badge = Math.round(g.chipH * 0.52);
  return (
    <div style={{
      position: 'absolute', left: b.x, top: b.y, width: b.w, height: b.h,
      transform: `translateY(${bob + (1 - enter) * 30}px) scale(${pop})`, opacity: Math.min(1, enter * 1.5),
      background: done ? T.gFill : active ? T.live : T.sheet,
      border: done ? `2px solid ${T.gLine}` : active ? `2.5px solid ${T.red}` : `1.5px solid ${T.hair}`,
      boxShadow: done ? T.doneShadow : active ? `5px 5px 0 ${T.red}` : T.chipShadow,
      borderRadius: 14, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 12, padding: '0 12px 0 7px',
      zIndex: active ? 3 : done ? 2 : 1,
    }}>
      <div style={{
        width: tileSize, height: tileSize, borderRadius: 10, flexShrink: 0, boxSizing: 'border-box',
        background: done ? T.gLine : active ? T.red : 'transparent', border: done || active ? 'none' : `1.5px solid ${T.hair}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={item.icon} size={Math.round(tileSize * 0.58)} color={done || active ? '#FFFFFF' : T.dim} />
      </div>
      <div style={{
        fontFamily: FONT.sans, fontSize: g.font, fontWeight: done || active ? 700 : 600, letterSpacing: '-0.015em',
        whiteSpace: 'nowrap', overflow: 'hidden', color: done || active ? T.ink : T.ink2, flex: 1,
      }}>{item.label}</div>
      <div style={{ width: badge, height: badge, position: 'relative', flexShrink: 0 }}>
        {done && <div style={{ position: 'absolute', inset: -8 * burst, borderRadius: '50%', border: `2px solid ${T.gLine}`, opacity: 1 - burst }} />}
        <div style={{
          position: 'absolute', inset: 0, borderRadius: '50%', boxSizing: 'border-box',
          border: done ? 'none' : `1.5px dashed ${active ? T.red : T.hair}`, background: done ? T.gLine : 'transparent',
          transform: `scale(${done ? tick : 1})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {done && <Icon name="check" size={Math.round(badge * 0.62)} color="#FFFFFF" w={3.2} />}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════ headline, then the follow card in its box */
const marked = (line: string, verb: string, red: string) =>
  line.split(/(\*[^*]+\*|_[^_]+_)/).filter(Boolean).map((t, i) =>
    t[0] === '*' ? <span key={i} style={{ color: red }}>{t.slice(1, -1)}</span>
      : t[0] === '_' ? <span key={i} style={{ color: verb }}>{t.slice(1, -1)}</span>
        : <span key={i}>{t}</span>);

const Headline: React.FC<{ d: ChecklistData; f: number }> = ({ d, f }) => {
  const s = f / FPS;
  const T = useT();
  const out = ramp(f, d.cta - 0.05, 0.25, EASE.inOut);
  if (out >= 1) return null;
  const n = d.items.filter((it) => s >= it.done).length;
  const all = n === d.items.length;
  const line: React.CSSProperties = {
    fontFamily: FONT.sans, fontWeight: 800, fontSize: HEAD.size, lineHeight: `${HEAD.lineH}px`, letterSpacing: '-0.035em',
    wordSpacing: '0.14em', color: T.ink, whiteSpace: 'nowrap',
  };
  return (
    <div style={{ position: 'absolute', left: SAFE.left, width: HEAD.maxW, top: HEAD.top, height: HEAD.progressTop + HEAD.progressH - HEAD.top, textAlign: 'center', opacity: 1 - out, transform: `translateY(${-24 * out}px)` }}>
      {d.headline.map((l, i) => <div key={i} style={line}>{marked(l, all ? T.gText : T.red, T.red)}</div>)}
      <div style={{ position: 'absolute', left: 0, right: 0, top: HEAD.progressTop - HEAD.top, height: HEAD.progressH, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{ width: 280, height: 8, borderRadius: 4, background: T.faint, overflow: 'hidden' }}>
          <div style={{ width: `${(n / d.items.length) * 100}%`, height: '100%', background: all ? T.gLine : T.red, borderRadius: 4 }} />
        </div>
        <div style={{ fontFamily: FONT.sans, fontSize: 23, fontWeight: 700, color: all ? T.gText : T.ink2, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
          {String(n).padStart(2, '0')}/{d.items.length} {d.unit ?? 'FIXED'}
        </div>
      </div>
    </div>
  );
};

const FollowCard: React.FC<{ d: ChecklistData; f: number }> = ({ d, f }) => {
  const s = f / FPS;
  const T = useT();
  const t = ramp(f, d.cta + 0.05, 0.35, EASE.back);
  if (t <= 0) return null;
  const at = d.follow ?? d.cta + 0.2;
  const press = s >= at + 0.12;
  const squash = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - at) / 0.24)));
  const card = d.card ?? { handle: 'rozgaarrhythms', sub: 'More checklists like this' };
  return (
    <div style={{
      position: 'absolute', left: CARD.x, width: CARD.w, top: CARD.y, height: CARD.h, boxSizing: 'border-box',
      background: T.card, border: `3px solid ${T.cardEdge}`, borderRadius: 22, boxShadow: `${CARD.shadow}px ${CARD.shadow}px 0 ${T.red}`,
      display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px',
      opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 40}px) scale(${0.9 + 0.1 * t})`,
    }}>
      <Img src={staticFile('type8/rr-avatar.jpg')} style={{ width: 94, height: 94, borderRadius: '50%', objectFit: 'cover', border: `3px solid ${T.red}` }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: FONT.sans, fontSize: 34, fontWeight: 800, letterSpacing: '-0.03em', color: T.ink }}>{card.handle}</div>
        <div style={{ fontFamily: FONT.sans, fontSize: 22, fontWeight: 600, color: T.ink2, marginTop: 4 }}>{card.sub}</div>
      </div>
      <div style={{
        transform: `scale(${squash})`, height: 64, padding: '0 28px', borderRadius: 32, display: 'flex', alignItems: 'center', gap: 8,
        background: press ? T.sheet : T.red, border: press ? `2px solid ${T.hair}` : 'none', boxSizing: 'border-box',
        fontFamily: FONT.sans, fontSize: 27, fontWeight: 800, color: press ? T.ink : '#FFFFFF',
      }}>
        {press && <Icon name="check" size={22} color={T.gText} w={3.2} />}
        {press ? 'Following' : 'Follow'}
      </div>
    </div>
  );
};

/* A trigger word replaces the follow card: the comment field types it, SEND presses on his "send". */
const CommentCard: React.FC<{ d: ChecklistData; f: number }> = ({ d, f }) => {
  const s = f / FPS;
  const T = useT();
  const t = ramp(f, d.cta + 0.05, 0.35, EASE.back);
  if (t <= 0 || !d.comment) return null;
  const word = d.comment.word;
  const typed = word.slice(0, Math.round(word.length * ramp(f, d.cta + 0.2, 0.35, (x) => x)));
  const at = d.send ?? d.cta + 0.8;
  const press = s >= at + 0.1;
  const squash = 1 - 0.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - at) / 0.24)));
  return (
    <div style={{
      position: 'absolute', left: CARD.x, width: CARD.w, top: CARD.y, height: CARD.h, boxSizing: 'border-box',
      background: T.card, border: `3px solid ${T.cardEdge}`, borderRadius: 22, boxShadow: `${CARD.shadow}px ${CARD.shadow}px 0 ${T.red}`,
      display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, padding: '0 22px',
      opacity: Math.min(1, t * 2), transform: `translateY(${(1 - t) * 40}px) scale(${0.9 + 0.1 * t})`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          flex: 1, height: 66, borderRadius: 33, boxSizing: 'border-box', border: `2px solid ${press ? T.red : T.hair}`, background: T.sheet,
          display: 'flex', alignItems: 'center', padding: '0 26px', fontFamily: FONT.sans, fontSize: 36, fontWeight: 800, letterSpacing: '0.04em', color: T.ink,
        }}>
          {typed}<span style={{ color: T.red, opacity: typed.length < word.length || Math.floor(s * 2.5) % 2 ? 1 : 0 }}>|</span>
        </div>
        <div style={{
          transform: `scale(${squash})`, height: 66, padding: '0 30px', borderRadius: 33, display: 'flex', alignItems: 'center', gap: 8,
          background: press ? T.sheet : T.red, border: press ? `2px solid ${T.hair}` : 'none', boxSizing: 'border-box',
          fontFamily: FONT.sans, fontSize: 27, fontWeight: 800, color: press ? T.ink : '#FFFFFF',
        }}>
          {press && <Icon name="check" size={22} color={T.gText} w={3.2} />}
          {press ? 'Sent' : 'Send'}
        </div>
      </div>
      <div style={{ fontFamily: FONT.sans, fontSize: 23, fontWeight: 600, color: T.ink2, paddingLeft: 8 }}>{d.comment.note}</div>
    </div>
  );
};

/* ═══════════════════════════ him, keyed */
const Speaker: React.FC<{ d: ChecklistData; f: number }> = ({ d, f }) => {
  const scale = d.speakerScale ?? SPK.scale;
  const b = speakerBox(d.headTop ?? SPK.headTop, scale);
  const T = useT();
  const push = 1 + 0.02 * (f / (d.total * FPS));
  const fadeFrom = ((SPK.h - SPK.fade) / SPK.h) * 100;
  return (
    <>
    <div style={{
      position: 'absolute', left: b.left, top: b.top, width: b.w, height: b.h,
      transform: `scale(${push})`, transformOrigin: `50% ${SPK.head * scale}px`, filter: T.spkShadow,
      WebkitMaskImage: `linear-gradient(to bottom, #000 ${fadeFrom}%, transparent 100%)`, maskImage: `linear-gradient(to bottom, #000 ${fadeFrom}%, transparent 100%)`,
    }}>
      <OffthreadVideo src={staticFile(`${d.pub}/speaker_key.webm`)} transparent muted style={{ width: b.w, height: b.h }} />
    </div>
    {/* Ground-coloured blend over the frame bottom: his cut edge dissolves into the ground. Starts below
        SAFE.bottom (1500), so his chest in the safe area is untouched. */}
    <div style={{ position: 'absolute', left: 0, right: 0, top: SAFE.bottom + 60, bottom: 0,
      background: `linear-gradient(to bottom, transparent 0%, ${T.ground} 70%, ${T.ground} 100%)` }} />
    </>
  );
};

/** Instagram's overlay and the phone crop, for review stills only. */
const Guides: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 50 }}>
    {[
      { left: 0, top: 0, width: FRAME.w, height: SAFE.top },
      { left: 0, top: SAFE.bottom, width: FRAME.w, height: FRAME.h - SAFE.bottom },
      { left: 0, top: 0, width: 51, height: FRAME.h },
      { left: FRAME.w - 51, top: 0, width: 51, height: FRAME.h },
      { left: SAFE.rightLow, top: SAFE.split, width: FRAME.w - SAFE.rightLow, height: SAFE.bottom - SAFE.split },
    ].map((r, i) => <div key={i} style={{ position: 'absolute', ...r, background: 'rgba(30,110,220,0.28)' }} />)}
    <div style={{ position: 'absolute', left: SAFE.left, top: SAFE.top, width: SAFE.right - SAFE.left, height: SAFE.bottom - SAFE.top, outline: '2px dashed rgba(30,110,220,0.9)' }} />
  </AbsoluteFill>
);

const Film: React.FC<{ d: ChecklistData; guides?: boolean }> = ({ d, guides }) => {
  const f = useCurrentFrame();
  const body = (
    <>
      <Speaker d={d} f={f} />
      {d.items.map((it, i) => <Chip key={i} item={it} i={i} n={d.items.length} f={f} />)}
      <Headline d={d} f={f} />
      {d.comment ? <CommentCard d={d} f={f} /> : <FollowCard d={d} f={f} />}
      {guides && <Guides />}
    </>
  );
  return (
    <ThemeCtx.Provider value={d.theme === 'dark' ? DARK : LIGHT}>
      {d.theme === 'dark' ? <DarkStage>{body}</DarkStage> : <PaperStage>{body}</PaperStage>}
    </ThemeCtx.Provider>
  );
};

export const ChecklistFilm: React.FC<{ data: ChecklistData; audio?: boolean; guides?: boolean }> = ({ data, audio = true, guides = false }) => {
  useFonts();
  checkLayout(data.items.map((it) => it.label), data.headline, data.headTop ?? SPK.headTop, data.speakerScale ?? SPK.scale);
  const main = Math.round(data.total * FPS);
  return (
    <AbsoluteFill style={{ background: data.theme === 'dark' ? DARK.ground : P.paper }}>
      <Sequence durationInFrames={main}><Film d={data} guides={guides} /></Sequence>
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
      {audio && <Audio src={staticFile(`${data.pub}/mix.wav`)} />}
    </AbsoluteFill>
  );
};
