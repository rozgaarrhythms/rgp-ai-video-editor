// Faceless Reel: composition `Faceless`, rendered by tools/faceless/build.py with --props <folder>/work/props.json.
// One full-frame card per beat on the dark grid canvas, word captions at chest height, the RR end screen after.
// Same stage motion as Motion Builder fullCards (124, 126): the incoming card slides in from the right, rises, or
// pushes in (rotating by beat), the outgoing card leaves the other way in 0.3 s, and every card pushes in slowly.
import React from 'react';
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, getRemotionEnvironment, staticFile, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { RREndScreenVertical } from '../RREndScreen';
import { GridCanvas } from '../Harness082';
import { CALM, DARK } from '../theme';
import { CARDS } from './cards';
import { CALM_CAP, CalmCap, CalmStage, OnRed, FONT, GREEN, K, P, ZONE, eOut, pop, ramp } from './kit';

// Calm mode (reel.json "calm": true). One idea per screen: the extras every card can carry are dropped, and the
// title goes too where the card has its own visual (the caption above it carries the words).
const CALM_DROP = ['chips', 'chips_row', 'stamp', 'stamps', 'sticker', 'stickers', 'note', 'pair', 'kicker', 'big_chip', 'badge'];
const CALM_KEEP_TITLE = new Set(['Headline', 'Flow', 'Verdict', 'StampCut', 'FailGrid', 'CommentKeyword', 'EndCard']);
const CALM_KEEP_CHIPS = new Set(['CommentKeyword', 'EndCard']);
const CALM_STAGE = new Set(['DemoClip', 'ModelLineup', 'Headline']);
const CALM_NO_STACK = new Set(['Flow', 'Verdict', 'CommentKeyword', 'EndCard']);
const calmProps = (card: string, p: P): P => {
  const q: P = { ...p };
  for (const k of CALM_DROP) if (!(k === 'chips' && CALM_KEEP_CHIPS.has(card))) if (!(k === 'stamp' && card === 'StampCut')) delete q[k];
  if (!CALM_KEEP_TITLE.has(card)) { delete q.title; delete q.title_say; }
  if (card === 'QuoteCard' || card === 'Counter') delete q.proof;
  if (q.theme === 'red' && q.stage) q.stage = { ...q.stage, color: 'transparent' };
  return q;
};
// Calm background (Manvendra, 9 Dec, after the Gold Family reel): not flat white. Pale brand tints (green, red, cream)
// drift through soft windows round the frame and a blurred conic slowly revolves, kept light so content stays crisp.
const TAU = Math.PI * 2;
const CalmAurora: React.FC<{ t: number }> = ({ t }) => {
  if (DARK) return <AbsoluteFill style={{ background: '#000' }} />;
  const blob = (x: number, y: number, r: number, c: string) => `radial-gradient(circle ${r}px at ${x}% ${y}%, ${c} 0%, rgba(255,255,255,0) 100%)`;
  const b1 = blob(50 + 42 * Math.cos(TAU * (t / 18) - 1.9), 50 + 46 * Math.sin(TAU * (t / 18) - 1.9), 900, 'rgba(14,138,95,0.16)');
  const b2 = blob(50 + 46 * Math.cos(-TAU * (t / 25) + 1.2), 50 + 40 * Math.sin(-TAU * (t / 25) + 1.2), 1000, 'rgba(207,32,41,0.10)');
  const b3 = blob(50 + 36 * Math.sin(TAU * (t / 11) + 0.6), 50 + 42 * Math.sin(TAU * (t / 15) + 2.4), 760, 'rgba(232,196,120,0.18)');
  const spin = t * 8;
  const conic = `conic-gradient(from ${spin}deg at 50% 50%, #FFFFFF, #EEF7F2 20%, #FFFFFF 38%, #FBEFEF 58%, #FFFFFF 76%, #F7F1E4 90%, #FFFFFF)`;
  return (
    <AbsoluteFill style={{ background: '#FFFFFF' }}>
      <div style={{ position: 'absolute', inset: -200, backgroundImage: conic, filter: 'blur(80px)', opacity: 0.9 }} />
      <AbsoluteFill style={{ backgroundImage: [b1, b2, b3].join(', ') }} />
    </AbsoluteFill>
  );
};
const RedCanvas: React.FC<{ t: number; op: number }> = ({ t, op }) => (
  <AbsoluteFill style={{ opacity: op, background: K.red, backgroundImage: `radial-gradient(ellipse 70% 55% at ${50 + 20 * Math.cos(TAU * (t / 14))}% ${45 + 15 * Math.sin(TAU * (t / 17))}%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 70%), radial-gradient(ellipse 60% 50% at ${50 - 25 * Math.cos(TAU * (t / 21))}% ${60 + 20 * Math.sin(TAU * (t / 19))}%, rgba(80,0,8,0.25) 0%, rgba(80,0,8,0) 70%)` }} />
);
const CalmCaption: React.FC<{ c: FacelessCaption; t: number; first: boolean }> = ({ c, t, first }) => {
  const ws = c.w ?? c.t.split(' ').map((w) => ({ w, s: c.s }));
  const chars = ws.reduce((a, w) => a + w.w.length, 0) + ws.length - 1;
  const size = chars <= 26 ? 52 : chars <= 34 ? 44 : 38;
  const onRed = React.useContext(OnRed);
  return (
    <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'baseline', columnGap: size * 0.28, height: CALM_CAP.h, fontFamily: FONT, fontWeight: 600, fontSize: size, lineHeight: 1.2, letterSpacing: '-0.015em', whiteSpace: 'nowrap' }}>
      {ws.map((w, i) => {
        const on = first ? 1 : eOut(ramp(t, w.s - 0.04, 0.18));
        if (on <= 0) return null;
        const hot = i === c.hot;
        if (onRed) return <span key={i} style={{ opacity: on, transform: `translateY(${(1 - on) * 8}px)`, color: hot ? K.red : '#FFFFFF', background: hot ? '#FFFFFF' : 'transparent', borderRadius: 10, padding: hot ? '0 12px 2px' : 0, fontWeight: hot ? 800 : 600 }}>{w.w}</span>;
        return <span key={i} style={{ opacity: on, transform: `translateY(${(1 - on) * 8}px)`, color: hot ? GREEN : DARK ? '#F2F2F2' : '#3A3A3A', fontWeight: hot ? 800 : 600 }}>{w.w}</span>;
      })}
    </div>
  );
};

const FPS = 30, END = 108;
const SWAP = 0.3;
type Kind = 'right' | 'up' | 'push';
const KINDS: Kind[] = ['right', 'up', 'push'];
export type FacelessBeat = { n: number; card: string; s: number; e: number; props: P };
export type FacelessCaption = { t: string; s: number; e: number; w?: { w: string; s: number }[]; hot?: number };
export type FacelessProps = { id: string; total_s: number; dark?: boolean; mix?: string; beats: FacelessBeat[]; captions: FacelessCaption[] };

export const defaultFacelessProps: FacelessProps = {
  id: 'demo', total_s: 4, dark: true, beats: [{ n: 1, card: 'Headline', s: 0, e: 4, props: { title: 'Faceless *Reel*\ntemplate', chips: [{ text: 'fill reel.json', at: 1 }] } }],
  captions: [{ t: 'Faceless reel template', s: 0, e: 4, w: [{ w: 'Faceless', s: 0 }, { w: 'reel', s: 0.4 }, { w: 'template', s: 0.8 }], hot: 1 }],
};
export const calculateFacelessMetadata: CalculateMetadataFunction<FacelessProps> = ({ props }) => ({
  durationInFrames: Math.round(props.total_s * FPS) + END, fps: FPS, width: 1080, height: 1920,
});

const OX = ZONE.x + ZONE.w / 2, OY = ZONE.y + ZONE.h / 2;
type Slot = FacelessBeat & { kind: Kind };

const CardLayer: React.FC<{ slot: Slot; t: number; next?: Slot; cap?: React.ReactNode }> = ({ slot, t, next, cap }) => {
  const C = CARDS[slot.card];
  if (!C) throw new Error(`Faceless: no card "${slot.card}". Cards: ${Object.keys(CARDS).join(', ')}`);
  const lt = t - slot.s;
  const dur = Math.max(0.5, slot.e - slot.s);
  if (CALM) {
    // One gentle move per change: the new card rises 30 px and fades in, the old one fades out where it is.
    const p = slot.n === 1 ? 1 : eOut(ramp(lt, 0, 0.36));
    let op = p;
    if (next && t >= next.s) op *= 1 - eOut(ramp(t, next.s, 0.22));
    const hold = Math.max(0, Math.min(1, lt / dur));
    const sc = 0.985 + 0.015 * hold;
    const noStack = CALM_NO_STACK.has(slot.card);
    const pr = slot.props ?? {};
    // A media beat becomes a stage (no box, the camera moves). ModelLineup hands over to its lineup on `dim_say`.
    const stageM: P | null = pr.media?.src && CALM_STAGE.has(slot.card) ? pr.media : null;
    const handAt = stageM && slot.card === 'ModelLineup' && typeof stageM.dim_at === 'number' ? stageM.dim_at : null;
    const stageOp = stageM ? (handAt === null ? 1 : 1 - eOut(ramp(lt, handAt, 0.35))) : 0;
    const cardOp = stageM ? 1 - stageOp : 1;
    const cardP = stageM ? { ...calmProps(slot.card, pr), media: undefined } : calmProps(slot.card, pr);
    const NS_TOP = 200;   // non-stack cards: caption at y 490, the card (scaled 0.88) under it, centred on the safe zone
    return (
      <OnRed.Provider value={pr.theme === 'red'}>
      {pr.theme === 'red' ? <RedCanvas t={t} op={op} /> : null}
      <AbsoluteFill style={{ opacity: op, transform: `translateY(${(1 - p) * 30}px) scale(${sc})`, transformOrigin: `${OX}px ${OY}px` }}>
        {stageOp > 0.001 ? <AbsoluteFill style={{ opacity: stageOp }}><CalmStage t={lt} m={stageM as P} dur={handAt ?? dur} cap={cap} /></AbsoluteFill> : null}
        {cardOp > 0.001 ? (
          <AbsoluteFill style={{ opacity: cardOp }}>
            <CalmCap.Provider value={noStack ? null : cap}>
              {noStack && cap ? <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y + NS_TOP }}>{cap}</div> : null}
              <div style={{ position: 'absolute', inset: 0, transform: noStack ? `translateY(${NS_TOP + CALM_CAP.h + CALM_CAP.gap}px) scale(0.88)` : undefined, transformOrigin: `${ZONE.x}px ${ZONE.y}px` }}>
                <C t={lt} p={cardP} dur={dur} />
              </div>
            </CalmCap.Provider>
          </AbsoluteFill>
        ) : null}
      </AbsoluteFill>
      </OnRed.Provider>
    );
  }
  const p = slot.n === 1 ? 1 : pop(lt, 0, 0.46);
  const o = slot.n === 1 ? 1 : eOut(Math.max(0, Math.min(1, (lt - 0.06) / 0.24)));
  let tx = 0, ty = 0, sc = 1;
  if (slot.kind === 'right') tx = (1 - p) * 240;
  if (slot.kind === 'up') ty = (1 - p) * 200;
  if (slot.kind === 'push') sc = 0.8 + 0.2 * p;
  const hold = Math.max(0, Math.min(1, lt / dur));
  sc *= 0.965 + 0.035 * (hold < 0.5 ? 4 * hold ** 3 : 1 - Math.pow(-2 * hold + 2, 3) / 2);
  let op = o;
  if (next && t >= next.s) {
    const q = eOut(Math.min(1, (t - next.s) / SWAP));
    if (next.kind === 'right') tx -= q * 260;
    if (next.kind === 'up') ty -= q * 220;
    if (next.kind === 'push') sc *= 1 + 0.12 * q;
    op *= 1 - Math.min(1, q * 1.5);
  }
  return (
    <AbsoluteFill style={{ opacity: op, transform: `translate(${tx}px, ${ty}px) scale(${sc})`, transformOrigin: `${OX}px ${OY}px` }}>
      <C t={lt} p={slot.props ?? {}} dur={dur} />
    </AbsoluteFill>
  );
};

const CAP = { x: 80, y: 1190, w: 807, h: 290 };
const Caption: React.FC<{ c: FacelessCaption; t: number; first: boolean }> = ({ c, t, first }) => {
  const ws = c.w ?? c.t.split(' ').map((w) => ({ w, s: c.s }));
  const chars = ws.reduce((a, w) => a + w.w.length, 0) + ws.length - 1;
  const size = chars <= 14 ? 92 : chars <= 20 ? 80 : 68;
  return (
    <div style={{ position: 'absolute', left: CAP.x, top: CAP.y, width: CAP.w, height: CAP.h, display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', columnGap: size * 0.26, rowGap: 4 }}>
      {ws.map((w, i) => {
        const on = first ? 1 : pop(t, w.s - 0.04, 0.24);
        if (on <= 0) return null;
        const hot = i === c.hot;
        return (
          <span key={i} style={{ display: 'inline-block', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: '-0.03em', color: hot ? '#fff' : DARK ? '#fff' : K.ink, background: hot ? K.red : 'transparent', padding: hot ? '0 16px 6px' : 0, borderRadius: hot ? 16 : 0, transform: `scale(${0.7 + 0.3 * on}) translateY(${(1 - on) * 18}px)`, opacity: Math.min(1, on * 1.8), boxShadow: hot ? '0 12px 26px rgba(207,32,41,0.28)' : 'none', textShadow: hot ? 'none' : DARK ? '0 0 18px #000, 0 0 6px #000, 0 4px 14px rgba(0,0,0,0.8)' : '0 0 18px #FBFAF7, 0 0 6px #FBFAF7' }}>{w.w}</span>
        );
      })}
    </div>
  );
};

const Stage: React.FC<{ v: FacelessProps }> = ({ v }) => {
  const t = useCurrentFrame() / FPS;
  const slots: Slot[] = v.beats.map((b, i) => ({ ...b, kind: KINDS[i % 3] }));
  let cur = slots.findIndex((s, i) => t >= s.s && (i === slots.length - 1 || t < slots[i + 1].s));
  if (cur < 0) cur = 0;
  const prev = cur > 0 && t - slots[cur].s < SWAP ? cur - 1 : -1;
  const caps = v.captions ?? [];
  const ci = caps.findIndex((c) => t >= c.s - 0.04 && t < c.e);
  const cap = ci >= 0 ? caps[ci] : t < (caps[0]?.s ?? 0) ? caps[0] : undefined;
  if (CALM) {
    const node = cap ? <CalmCaption c={cap} t={t} first={cap === caps[0] && t < 0.05} /> : null;
    return (
      <AbsoluteFill>
        <CalmAurora t={t} />
        {prev >= 0 ? <CardLayer key={`p${prev}`} slot={slots[prev]} t={t} next={slots[cur]} cap={node} /> : null}
        <CardLayer key={`c${cur}`} slot={slots[cur]} t={t} next={slots[cur + 1]} cap={node} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <GridCanvas />
      {prev >= 0 ? <CardLayer key={`p${prev}`} slot={slots[prev]} t={t} next={slots[cur]} /> : null}
      <CardLayer key={`c${cur}`} slot={slots[cur]} t={t} next={slots[cur + 1]} />
      {cap ? <Caption c={cap} t={t} first={cap === caps[0] && t < 0.05} /> : null}
    </AbsoluteFill>
  );
};

export const Faceless: React.FC<FacelessProps> = (v) => {
  useFonts();
  const body = Math.round(v.total_s * FPS);
  const { isRendering } = getRemotionEnvironment();
  return (
    <AbsoluteFill style={{ background: K.paper }}>
      <Sequence durationInFrames={body}><Stage v={v} /></Sequence>
      <Sequence from={body} durationInFrames={END}><RREndScreenVertical /></Sequence>
      {/* Studio preview only: the delivered audio is mix.wav, muxed by ffmpeg in build.py (Remotion AAC lands late). */}
      {!isRendering && v.mix ? <Audio src={staticFile(v.mix)} /> : null}
    </AbsoluteFill>
  );
};
