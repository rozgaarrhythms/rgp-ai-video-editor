// 078 Hype Nvidia Comeback. F4 Hype Up Reels #1 (RR Content Repository /Knowledge/goal-formats.md).
// Person 1 (HypeGirl, fictional) hooks, HARD CUT exactly on "happened", Person 2 (Manvendra, @Me) pays off. Both shots are
// true portrait: no crop, no face zoom. Person 1 carries the text hook small at chest height (on frame 0); Person 2
// gets big word-by-word white captions on black pills, a JENSEN HUANG lower third (Flow refused the spoken name),
// the board-vote chip, and two proof flashes: the Nvidia newsroom post and CNBC's "closed up 31%". The CNBC flash
// also covers the part 2 -> 3 cut where the laptop jumps from open to closed. The laptop's logo (below the safe zone)
// gets a soft blur. Audio: reel.py mix (bg-music.mp3), muxed by ffmpeg.
import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BRAND } from '../brand';
import { END_FRAMES, RREndScreenVertical } from '../RREndScreen';
import WORDS from './words.json';

const FPS = 30;
export const HYPE078_S = 22.4166;
export const HYPE078_FRAMES = Math.round(HYPE078_S * FPS) + END_FRAMES;
const FONT = BRAND.fonts.house;
const A = (p: string) => staticFile(`hype078/${p}`);
type Word = { w: string; s: number; e: number };
const W = WORDS as Word[];
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const nrm = (s: string) => s.replace(/[^\w%'-]/g, '').toLowerCase();
const at = (w: string, after = 0) => {
  const hit = W.find((x) => x.s >= after && nrm(x.w) === nrm(w));
  if (!hit) throw new Error(`078: word not found: ${w} after ${after}`);
  return hit.s;
};

// timeline (seconds, measured on the cut): Person 1 ends on "happened", Manvendra's parts 2 / 3 / 4
const CUT = 3.45;
const PART3 = 12.79;
const PART4 = 18.57;

/* Person 1's text hook: small, centred, chest height, already up on frame 0 (the feed thumbnail). */
const TextHook: React.FC<{ t: number }> = ({ t }) => (t >= CUT ? null : (
  <div style={{ position: 'absolute', left: 80, width: 807, top: 1150, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 40, lineHeight: 1.25, color: '#fff',
    textShadow: '0 0 2px rgba(0,0,0,0.9), 0 2px 10px rgba(0,0,0,0.6)' }}>
    when he quits on everyone and<br />comes back like nothing happened
  </div>
));

/* Person 2's captions: 1 to 3 words per pill, big, white on black, centred in the safe column. */
const groups = (() => {
  const g: { s: number; e: number; t: string }[] = [];
  let cur: Word[] = [];
  W.filter((w) => w.s >= CUT - 0.05).forEach((w, i, arr) => {
    cur.push(w);
    const nx = arr[i + 1];
    if (!nx || cur.length === 3 || /[.,?!]$/.test(w.w) || nx.s - w.e > 0.25) {
      g.push({ s: cur[0].s, e: nx ? nx.s : cur[cur.length - 1].e + 0.4, t: cur.map((x) => x.w.replace(/[.,]$/, '')).join(' ') });
      cur = [];
    }
  });
  return g;
})();
const Pills: React.FC<{ t: number }> = ({ t }) => {
  const c = groups.find((g) => t >= g.s && t < g.e);
  if (!c || t >= HYPE078_S) return null;
  const k = interpolate(t, [c.s, c.s + 0.08], [0.86, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
  return (
    <div style={{ position: 'absolute', left: 80, width: 807, top: 1110, display: 'flex', justifyContent: 'center' }}>
      <span style={{ transform: `scale(${k})`, background: 'rgba(0,0,0,0.78)', color: '#fff', fontFamily: FONT, fontWeight: 800, fontSize: 76, letterSpacing: '-0.02em', padding: '10px 26px', borderRadius: 18, whiteSpace: 'nowrap' }}>{c.t}</span>
    </div>
  );
};

const LowerThird: React.FC<{ t: number; from: number; to: number; top: string; sub: string; y?: number }> = ({ t, from, to, top, sub, y = 1290 }) => {
  const o = Math.min(interpolate(t, [from, from + 0.2], [0, 1], clamp), interpolate(t, [to - 0.2, to], [1, 0], clamp));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 80, top: y, opacity: o, transform: `translateX(${(1 - o) * -30}px)` }}>
      <div style={{ display: 'inline-block', background: '#fff', color: '#111', fontFamily: FONT, fontWeight: 800, fontSize: 40, padding: '8px 18px', letterSpacing: '0.01em' }}>{top}</div>
      <div style={{ display: 'block', width: 'fit-content', background: '#E5202B', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '6px 18px', letterSpacing: '0.06em' }}>{sub}</div>
    </div>
  );
};

/* A proof card that fills the frame (CEO QA, 078 V1): the real page, masthead + headline + date, 807 px wide in the
   safe column, centred between y 250 and 1500, key words swept in browser blue, a slow push-in. Blocks stack top to
   bottom; a "..." break marks an excerpt where the page in between is deliberately left out. */
type Block = { src: string; iw: number; ih: number; rects: number[][]; gap?: boolean };
const Card: React.FC<{ t: number; from: number; to: number; blocks: Block[]; tag: string }> = ({ t, from, to, blocks, tag }) => {
  if (t < from || t >= to) return null;
  const CW = 768; // 807 / 1.05: fully pushed in, the card still ends at x 886, inside the 887 rail
  const hs = blocks.map((b) => b.ih * (CW / b.iw) + (b.gap ? 64 : 0));
  const total = hs.reduce((x, y) => x + y, 0) + 70;
  const top = 250 + Math.max(0, (1250 - total) / 2);
  const push = interpolate(t, [from, to], [1, 1.05], clamp);
  const pop = interpolate(t, [from, from + 0.12], [0.96, 1], clamp);
  let n = 0;
  return (
    <AbsoluteFill style={{ background: '#F2F2F0' }}>
      <div style={{ position: 'absolute', left: 80, top, width: CW, transform: `scale(${push * pop})`, transformOrigin: '0% 40%' }}>
        <div style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,0.18)' }}>
          {blocks.map((b, i) => {
            const k = CW / b.iw;
            return (
              <React.Fragment key={i}>
                {b.gap ? <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#B5B5B5', letterSpacing: '0.2em', borderTop: '1px solid #EEE', borderBottom: '1px solid #EEE' }}>···</div> : null}
                <div style={{ position: 'relative', width: CW, height: b.ih * k }}>
                  <Img src={A(b.src)} style={{ width: CW }} />
                  {b.rects.map((r) => {
                    const d = n++ * 0.18;
                    const sw = interpolate(t, [from + 0.15 + d, from + 0.5 + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
                    return <div key={d} style={{ position: 'absolute', left: (r[0] - 6) * k, top: (r[1] - 3) * k, width: (r[2] + 12) * k * sw, height: (r[3] + 6) * k, background: 'rgba(47,107,246,0.30)', borderRadius: 4 }} />;
                  })}
                </div>
              </React.Fragment>
            );
          })}
        </div>
        <div style={{ marginTop: 18, display: 'inline-block', background: '#111', color: '#fff', fontFamily: FONT, fontWeight: 600, fontSize: 30, padding: '10px 18px' }}>{tag}</div>
      </div>
    </AbsoluteFill>
  );
};

/* The laptop's logo (below the safe zone). A blur left a dark smudge (CEO QA), so it is clone-stamped: a feathered
   patch of clean lid from 205 px to its right, taken from the same video, so light and motion match frame by frame. */
const LogoPatch: React.FC<{ t: number }> = ({ t }) => {
  if (t < CUT || t >= HYPE078_S) return null;
  const y = t >= PART4 ? 1777 : t >= PART3 ? 1906 : 1710;
  // logo measured on the raw frames: x 486-594 at y 1710 / 1906 / 1777 (parts 2 / 3 / 4). The solid core of the
  // feathered patch (62% of its radius) must cover all of it, and the source (205 px to the right) must not touch it
  const x = 540, w = 200, h = 150, dx = -205;
  const mask = 'radial-gradient(ellipse at center, #000 62%, transparent 84%)';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, overflow: 'hidden', maskImage: mask, WebkitMaskImage: mask }}>
      <OffthreadVideo src={A('speaker.mp4')} muted style={{ position: 'absolute', left: -(x - w / 2) + dx, top: -(y - h / 2), width: 1080, height: 1920 }} />
    </div>
  );
};

export const Hype078: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const t = f / FPS;
  const main = Math.round(HYPE078_S * FPS);
  const ceo = at('CEO'), nov = at('On', 8), voted = at('voted'), backAt = at('back.', 11), closed = at('closed');
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {f < main ? (
        <>
          <OffthreadVideo src={A('speaker.mp4')} muted style={{ width: '100%', height: '100%' }} />
          <LogoPatch t={t} />
          <TextHook t={t} />
          <LowerThird t={t} from={ceo - 0.05} to={nov - 0.1} top="JENSEN HUANG" sub="NVIDIA CEO" />
          <LowerThird t={t} from={nov - 0.05} to={backAt + 0.35} top="NOV 23 · BOARD VOTE" sub="UNANIMOUS" />
          <Pills t={t} />
          <Card t={t} from={voted - 0.1} to={voted + 1.3} tag="NVIDIA Newsroom · 23 Nov 2026" blocks={[{ src: 'card-nvidia.png', iw: 920, ih: 1065, rects: [[376, 976, 452, 31]] }]} />
          <Card t={t} from={PART3 - 0.24} to={closed + 1.25} tag="CNBC · 23 Nov 2026" blocks={[{ src: 'card-cnbc-top.png', iw: 920, ih: 455, rects: [[367, 252, 434, 57], [42, 318, 107, 45]] }, { src: 'card-cnbc-line.png', iw: 1028, ih: 67, rects: [[274, 14, 224, 39]], gap: true }]} />
        </>
      ) : null}
      <Sequence from={main} durationInFrames={END_FRAMES}><RREndScreenVertical /></Sequence>
    </AbsoluteFill>
  );
};
