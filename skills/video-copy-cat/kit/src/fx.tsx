import React, {useId} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, Easing} from 'remotion';

// Hypercut effect kit, lifted from the eyewear app-intro edits and made brand-neutral.
// Every effect reads its own local frame, so drop it inside <S f={[a, b]}> and it plays from frame 0 of that shot.

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const DISPLAY = 'Display, sans-serif';
export const MONO = 'Mono, monospace';

/** Sequence by [start, end) frames, matching the storyboard's shot table. */
export const S: React.FC<{f: [number, number]; children: React.ReactNode}> = ({f, children}) => (
  <Sequence from={f[0]} durationInFrames={f[1] - f[0]}>{children}</Sequence>
);

/** Back-to-back sub-cuts: runs [6,6,5...] each get their own child render. `offset` = frames since the run began. */
export const Run: React.FC<{at: number; runs: number[]; render: (i: number, len: number, offset: number) => React.ReactNode}> = ({at, runs, render}) => {
  let t = at;
  return (
    <>
      {runs.map((len, i) => {
        const from = t;
        t += len;
        return (
          <Sequence key={i} from={from} durationInFrames={len}>
            {render(i, len, from - at)}
          </Sequence>
        );
      })}
    </>
  );
};

const cover: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover'};

/**
 * A clip or still. Source frame = map(local frame), so one clip can be ramped (x * 2), frozen (() => 40),
 * or continued across a cut (offset + f). `push` is a scale ramp over `dur` frames. Clips must be conformed
 * to 30 fps all-intra (scripts/conform.sh) or seeking drifts.
 */
export const Media: React.FC<{src: string; map?: (f: number) => number; push?: [number, number]; dur?: number; origin?: string; maxFrame?: number; style?: React.CSSProperties}> = ({src, map, push = [1, 1], dur = 30, origin = '50% 40%', maxFrame = 148, style}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], push, {extrapolateRight: 'clamp'});
  const isVideo = src.endsWith('.mp4');
  const m = Math.max(0, Math.min(maxFrame, Math.round(map ? map(f) : f)));
  return (
    <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: origin, ...style}}>
      {isVideo ? (
        <Sequence from={f} durationInFrames={1} layout="none">
          <OffthreadVideo src={staticFile(src)} trimBefore={m} muted style={cover} />
        </Sequence>
      ) : (
        <Img src={staticFile(src)} style={cover} />
      )}
    </AbsoluteFill>
  );
};

/** Film grain, re-seeded every frame. Put one on top of the whole edit. */
export const Grain: React.FC<{o?: number}> = ({o = 0.16}) => {
  const f = useCurrentFrame();
  const id = `grain${useId().replace(/:/g, '')}`;
  return (
    <AbsoluteFill style={{mixBlendMode: 'overlay', opacity: o, pointerEvents: 'none'}}>
      <svg width={W} height={H}>
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Real channel split: red right, blue left, by `a` px. */
export const RGB: React.FC<{a: number; children: React.ReactNode}> = ({a, children}) => {
  const id = `rgb${useId().replace(/:/g, '')}`;
  if (Math.abs(a) < 0.3) return <AbsoluteFill>{children}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
          <feOffset in="r" dx={a} dy={a * 0.25} result="r2" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="b" />
          <feOffset in="b" dx={-a} dy={-a * 0.25} result="b2" />
          <feBlend in="r2" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="b2" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** RGB split that hits on frame 0 of its shot and decays. The default "cut lands" accent. */
export const HitRGB: React.FC<{peak?: number; decay?: number; children: React.ReactNode}> = ({peak = 22, decay = 4, children}) => {
  const f = useCurrentFrame();
  return <RGB a={interpolate(f, [0, decay], [peak, 0], {extrapolateRight: 'clamp'})}>{children}</RGB>;
};

/** Camera shake that decays; give each shot its own seed. */
export const Shake: React.FC<{amt: number; decay?: number; seed?: string; children: React.ReactNode}> = ({amt, decay = 6, seed = 's', children}) => {
  const f = useCurrentFrame();
  const k = amt * interpolate(f, [0, decay], [1, 0], {extrapolateRight: 'clamp'});
  const x = (random(`${seed}x${f}`) - 0.5) * 2 * k;
  const y = (random(`${seed}y${f}`) - 0.5) * 2 * k;
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) scale(${1 + k / 400})`}}>{children}</AbsoluteFill>;
};

/** Handheld drift for footage that came out locked off. */
export const Drift: React.FC<{amt?: number; children: React.ReactNode}> = ({amt = 6, children}) => {
  const f = useCurrentFrame();
  const x = Math.sin(f / 7.3) * amt + Math.sin(f / 2.9) * amt * 0.3;
  const y = Math.cos(f / 8.1) * amt * 0.8;
  return <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${Math.sin(f / 11) * 0.25}deg) scale(1.03)`}}>{children}</AbsoluteFill>;
};

/** Full-frame flash; `o` is the opacity per frame. */
export const Flash: React.FC<{o?: number[]; color?: string}> = ({o = [1, 0.85], color = '#fff'}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: color, opacity: o[Math.min(f, o.length - 1)]}} />;
};

/** Soft-light tint plus vignette, layered over footage so every world shares one grade. */
export const Grade: React.FC<{tint?: string; o?: number}> = ({tint = '#0f5b66', o = 0.22}) => (
  <>
    <AbsoluteFill style={{background: tint, mixBlendMode: 'soft-light', opacity: o}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.55) 100%)'}} />
  </>
);

export const Scanlines: React.FC<{o?: number}> = ({o = 0.25}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.6) 0 2px, transparent 2px 5px)',
        backgroundPositionY: f * 3,
        mixBlendMode: 'multiply',
      }}
    />
  );
};

/** Typed text: reveals one character every `cps` frames from `start`. */
export const Type: React.FC<{text: string; start?: number; cps?: number; style?: React.CSSProperties}> = ({text, start = 0, cps = 0.6, style}) => {
  const f = useCurrentFrame();
  const n = Math.max(0, Math.floor((f - start) / cps));
  const cursor = n < text.length && f >= start && f % 4 < 2 ? '█' : '';
  return <span style={style}>{text.slice(0, n)}{cursor}</span>;
};

/** Margin HUD: vertical spec text down both edges, REC + timecode top, hairline frame. The "tiny edge text" layer. */
export const HUD: React.FC<{left?: string; right?: string; top?: string; o?: number; color?: string}> = ({left = 'BRAND // SYSTEM', right = 'PRODUCT // DETAIL', top, o = 0.85, color = '#fff'}) => {
  const f = useCurrentFrame();
  const base: React.CSSProperties = {position: 'absolute', fontFamily: MONO, fontSize: 22, letterSpacing: 3, color, opacity: o, whiteSpace: 'nowrap'};
  const tc = `00:00:${String(Math.floor(f / 30)).padStart(2, '0')}:${String(f % 30).padStart(2, '0')}`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{...base, left: 34, top: 520, transform: 'rotate(-90deg)', transformOrigin: 'left top'}}>
        <Type text={left} cps={0.5} />
      </div>
      <div style={{...base, right: 34, top: 420, transform: 'rotate(90deg)', transformOrigin: 'right top'}}>
        <Type text={right} cps={0.5} start={3} />
      </div>
      <div style={{...base, left: 60, top: 70, display: 'flex', gap: 18, alignItems: 'center'}}>
        <span style={{width: 16, height: 16, borderRadius: 8, background: f % 20 < 12 ? '#ff2b2b' : 'transparent'}} />
        <span>REC</span>
        <span>{tc}</span>
      </div>
      {top ? (
        <div style={{...base, right: 60, top: 70}}>
          <Type text={top} cps={0.45} start={2} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 46, border: `2px solid ${color}`, opacity: 0.18}} />
    </AbsoluteFill>
  );
};

/** Black, a white line grows from the centre, flickers, opens to picture. A 4-frame cold open. */
export const CRTOn: React.FC<{dur: number}> = ({dur}) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, dur * 0.5], [0, W], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const h = interpolate(f, [dur * 0.5, dur], [4, H], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return (
    <AbsoluteFill style={{background: '#000', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: w, height: h, background: '#fff', boxShadow: '0 0 40px 12px rgba(160,220,255,0.9)', opacity: f % 2 ? 0.85 : 1}} />
    </AbsoluteFill>
  );
};

/** Pulsing glow at points of the frame (lenses, a screen, a logo). Positions are fractions of the frame. */
export const Glow: React.FC<{spots?: [number, number][]; r?: number; o?: number; color?: string}> = ({spots = [[0.4, 0.335], [0.61, 0.335]], r = 120, o = 1, color = '80,230,255'}) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'}) * (0.85 + 0.15 * Math.sin(f / 2));
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o * k}}>
      {spots.map(([x, y], i) => (
        <div
          key={i}
          style={{position: 'absolute', left: x * W - r, top: y * H - r * 0.7, width: r * 2, height: r * 1.4, borderRadius: '45%', background: `radial-gradient(ellipse, rgba(${color},0.95) 0%, rgba(${color},0.45) 40%, transparent 70%)`}}
        />
      ))}
    </AbsoluteFill>
  );
};

/** Product vocabulary falling in columns (spec values, prices, sizes). */
export const CodeRain: React.FC<{words: string[]; o?: number; color?: string}> = ({words, o = 0.75, color = '#5ff0ff'}) => {
  const f = useCurrentFrame();
  const cols = 14;
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, overflow: 'hidden'}}>
      {Array.from({length: cols}).map((_, c) => {
        const speed = 18 + random(`rs${c}`) * 26;
        const y0 = random(`ry${c}`) * -H;
        return (
          <div key={c} style={{position: 'absolute', left: (c + 0.3) * (W / cols), top: ((y0 + f * speed) % (H + 600)) - 300, fontFamily: MONO, fontSize: 24, color, lineHeight: '34px', textShadow: `0 0 10px ${color}`, writingMode: 'vertical-rl'}}>
            {Array.from({length: 6}).map((__, k) => words[(c * 5 + k) % words.length]).join('  ')}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Jagged polygon path for paper edges. */
const jag = (pts: [number, number][], seed: string, amp = 10, step = 22) => {
  const out: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.floor(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const nx = -(y2 - y1) / len;
      const ny = (x2 - x1) / len;
      const d = (random(`${seed}${i}-${k}`) - 0.5) * 2 * amp;
      out.push(`${x1 + (x2 - x1) * t + nx * d},${y1 + (y2 - y1) * t + ny * d}`);
    }
  }
  return out.join(' ');
};

const PaperTexture: React.FC<{id: string}> = ({id}) => (
  <filter id={id}>
    <feTurbulence type="fractalNoise" baseFrequency="0.04 0.9" numOctaves={3} seed={4} result="n" />
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 -0.9 0.32" result="tex" />
    <feComposite in="tex" in2="SourceGraphic" operator="in" result="t" />
    <feMerge>
      <feMergeNode in="SourceGraphic" />
      <feMergeNode in="t" />
    </feMerge>
  </filter>
);

/** Torn white paper shapes fluttering in front of the shot, plus hand-drawn warning doodles. */
export const PaperCutouts: React.FC<{doodles?: boolean}> = ({doodles = true}) => {
  const f = useCurrentFrame();
  const id = `pc${useId().replace(/:/g, '')}`;
  const pieces = [
    {x: 80, y: 260, w: 260, h: 180, r: -14},
    {x: 760, y: 420, w: 220, h: 300, r: 11},
    {x: 120, y: 1320, w: 300, h: 200, r: 8},
    {x: 700, y: 1500, w: 280, h: 170, r: -9},
    {x: 430, y: 120, w: 160, h: 120, r: 22},
  ];
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <defs>
          <PaperTexture id={id} />
        </defs>
        {pieces.map((p, i) => {
          const s = spring({frame: f - i * 2, fps: FPS, config: {damping: 12, stiffness: 160}});
          const fl = Math.sin((f + i * 9) / 3.2) * 6;
          const pts = jag([[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]], `p${i}`, 9, 18);
          return (
            <g key={i} transform={`translate(${p.x + (1 - s) * (i % 2 ? 300 : -300)} ${p.y + fl}) rotate(${p.r + fl * 0.8})`} opacity={s}>
              <polygon points={pts} fill="rgba(0,0,0,0.35)" transform="translate(10 14)" />
              <polygon points={pts} fill="#f4f1ea" filter={`url(#${id})`} />
            </g>
          );
        })}
        {doodles
          ? [
              {x: 780, y: 300, t: '⚠', s: 120},
              {x: 140, y: 1180, t: '!', s: 150},
              {x: 860, y: 1360, t: '!!', s: 110},
            ].map((d, i) => {
              const k = interpolate(f, [3 + i * 2, 7 + i * 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
              return (
                <text key={i} x={d.x} y={d.y} fontSize={d.s} fontFamily={DISPLAY} fontWeight={800} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray={600} strokeDashoffset={600 * (1 - k)} transform={`rotate(${(i - 1) * 8} ${d.x} ${d.y})`}>
                  {d.t}
                </text>
              );
            })
          : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Full-frame sheet showing `from` rips along a diagonal and both halves fly off, revealing `to`. */
export const PaperTear: React.FC<{from: React.ReactNode; to: React.ReactNode; dur: number; seed?: string}> = ({from, to, dur, seed = 't'}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [0, dur], [0, 1], {extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)});
  const edge: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    edge.push([W * 1.1 * t - 50, H * 0.25 + H * 0.5 * t + (random(`${seed}${i}`) - 0.5) * 60]);
  }
  const top = `polygon(0 0, ${W}px 0, ${edge
    .slice()
    .reverse()
    .map(([x, y]) => `${x}px ${y}px`)
    .join(', ')})`;
  const bot = `polygon(${edge.map(([x, y]) => `${x}px ${y}px`).join(', ')}, ${W}px ${H}px, 0 ${H}px)`;
  const half = (clip: string, dx: number, dy: number, rot: number) => (
    <AbsoluteFill style={{clipPath: clip, transform: `translate(${dx * p}px, ${dy * p}px) rotate(${rot * p}deg)`, filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.55))'}}>
      <AbsoluteFill style={{clipPath: clip}}>{from}</AbsoluteFill>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {to}
      {half(top, -380, -900, -12)}
      {half(bot, 420, 1000, 10)}
      <svg width={W} height={H} style={{position: 'absolute', opacity: 1 - p}}>
        <polyline points={edge.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#f4f1ea" strokeWidth={10 + 30 * p} />
      </svg>
    </AbsoluteFill>
  );
};

/** Bracket that rotates 45 deg and locks on a target, with a typed two-line label. */
export const Bracket: React.FC<{cx?: number; cy?: number; w?: number; h?: number; label?: string[]; color?: string; labelY?: number}> = ({cx = 0.505, cy = 0.335, w = 600, h = 260, label = ['TARGET · LOCKED', 'MATCH 98%'], color = '#fff', labelY = 1240}) => {
  const f = useCurrentFrame();
  const s = spring({frame: f, fps: FPS, config: {damping: 14, stiffness: 180}});
  const rot = interpolate(s, [0, 1], [45, 0]);
  const sc = interpolate(s, [0, 1], [1.6, 1]);
  const c = 46;
  const corner = (st: React.CSSProperties) => <div style={{position: 'absolute', width: c, height: c, borderColor: color, borderStyle: 'solid', borderWidth: 0, ...st}} />;
  const locked = f > 7;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: cx * W - w / 2, top: cy * H - h / 2, width: w, height: h, transform: `rotate(${rot}deg) scale(${sc})`}}>
        {corner({left: 0, top: 0, borderLeftWidth: 5, borderTopWidth: 5})}
        {corner({right: 0, top: 0, borderRightWidth: 5, borderTopWidth: 5})}
        {corner({left: 0, bottom: 0, borderLeftWidth: 5, borderBottomWidth: 5})}
        {corner({right: 0, bottom: 0, borderRightWidth: 5, borderBottomWidth: 5})}
        <div style={{position: 'absolute', left: '50%', top: '50%', width: 18, height: 18, marginLeft: -9, marginTop: -9, border: `3px solid ${color}`, borderRadius: 9, opacity: locked ? 1 : 0.4}} />
      </div>
      <div style={{position: 'absolute', left: cx * W - w / 2, top: labelY, fontFamily: MONO, fontSize: 30, color, letterSpacing: 2, lineHeight: '44px'}}>
        {label.map((l, i) => (
          <div key={l} style={{background: i === 1 && locked ? color : color === '#fff' ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.8)', color: i === 1 && locked ? (color === '#fff' ? '#000' : '#fff') : color, padding: '2px 12px', display: 'inline-block', marginBottom: 6}}>
            <Type text={l} start={4 + i * 4} cps={0.4} />
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export type Print = {src: string; title: string; sub?: string};

/** Bordered prints slamming in, one every `every` frames, a title on each border. every={-100} shows them all at once. */
export const Collage: React.FC<{prints: Print[]; every?: number}> = ({prints, every = 3}) => {
  const f = useCurrentFrame();
  const spots = [
    {x: 80, y: 220, r: -7},
    {x: 470, y: 520, r: 6},
    {x: 110, y: 930, r: 4},
    {x: 440, y: 1180, r: -5},
  ];
  return (
    <AbsoluteFill>
      {prints.map((p, i) => {
        const lf = f - i * every;
        if (lf < 0) return null;
        const s = interpolate(lf, [0, 2], [1.5, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
        const sp = spots[i % spots.length];
        return (
          <div key={i} style={{position: 'absolute', left: sp.x, top: sp.y, width: 520, padding: '18px 18px 70px', background: '#f4f1ea', transform: `rotate(${sp.r}deg) scale(${s})`, boxShadow: '0 30px 50px rgba(0,0,0,0.5)'}}>
            <Img src={staticFile(p.src)} style={{width: '100%', height: 560, objectFit: 'cover', objectPosition: '50% 28%', display: 'block'}} />
            <div style={{position: 'absolute', left: 22, bottom: 16, fontFamily: DISPLAY, fontWeight: 800, fontSize: 40, color: '#111', letterSpacing: 1}}>{p.title}</div>
            {p.sub ? <div style={{position: 'absolute', right: 22, bottom: 22, fontFamily: MONO, fontSize: 20, color: '#111'}}>{p.sub}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** A torn strip of paper in `color` rips across with `name` on it. 4 frames each, in a Run, is a brand roll. */
export const BrandStrip: React.FC<{name: string; color: string; ink?: string; angle?: number; seed?: string}> = ({name, color, ink = '#111', angle = -8, seed = 'strip'}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 1], [-W * 0.3, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const id = `bs${useId().replace(/:/g, '')}`;
  const pts = jag([[-100, 0], [W + 100, 0], [W + 100, 300], [-100, 300]], seed, 14, 26);
  return (
    <AbsoluteFill style={{transform: `translateX(${x}px) rotate(${angle}deg)`, justifyContent: 'center'}}>
      <svg width={W + 200} height={340} style={{position: 'absolute', left: -100, top: H * 0.56 - 150}}>
        <defs>
          <PaperTexture id={id} />
        </defs>
        <polygon points={pts} transform="translate(100 24)" fill="rgba(0,0,0,0.4)" />
        <polygon points={pts} transform="translate(100 10)" fill={color} filter={`url(#${id})`} />
      </svg>
      <div style={{position: 'absolute', top: H * 0.56 - 60, width: W, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 800, fontSize: name.length > 7 ? 104 : 150, color: ink, letterSpacing: -2, lineHeight: 1, whiteSpace: 'nowrap'}}>
        {name}
      </div>
    </AbsoluteFill>
  );
};

/** Corner tag: name plus a mono sub line. Sits bottom-left, inside the safe zone. */
export const Tag: React.FC<{name: string; sub?: string}> = ({name, sub}) => (
  <div style={{position: 'absolute', left: 80, bottom: 440, display: 'flex', flexDirection: 'column', gap: 6}}>
    <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 52, color: '#fff', letterSpacing: -1, textShadow: '0 2px 18px rgba(0,0,0,0.5)'}}>{name}</div>
    {sub ? <div style={{fontFamily: MONO, fontSize: 22, color: '#fff', opacity: 0.85, letterSpacing: 3}}>{sub}</div> : null}
  </div>
);

/** Huge word that slams for `big` frames (difference blend), then shrinks to a corner Tag. */
export const WordSlam: React.FC<{name: string; sub?: string; big?: number; tagOnly?: boolean}> = ({name, sub, big = 3, tagOnly}) => {
  const f = useCurrentFrame();
  const isBig = !tagOnly && f < big;
  return isBig ? (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: name.length > 7 ? 128 : name.length > 6 ? 180 : 230, color: '#fff', lineHeight: 0.86, textAlign: 'center', letterSpacing: -4, mixBlendMode: 'difference', transform: `scale(${f === 0 ? 1.12 : 1})`, width: W - 60}}>
        {name}
      </div>
    </AbsoluteFill>
  ) : (
    <Tag name={name} sub={sub} />
  );
};

/** A product cutout (transparent PNG) as a flat neon icon: the "product becomes a graphic" rule. */
export const NeonIcon: React.FC<{src: string; color: string; w?: number; style?: React.CSSProperties}> = ({src, color, w = 760, style}) => (
  <Img
    src={staticFile(src)}
    style={{width: w, filter: `brightness(0) invert(1) drop-shadow(0 0 6px ${color}) drop-shadow(0 0 22px ${color}) drop-shadow(0 0 48px ${color})`, ...style}}
  />
);

/** 2 frames of test bars, sliced diagonally. */
export const NoSignal: React.FC<{text?: string}> = ({text = 'NO SIGNAL'}) => {
  const f = useCurrentFrame();
  const bars = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {[0, 1, 2].map((k) => (
        <AbsoluteFill key={k} style={{clipPath: `polygon(0 ${k * 33}%, 100% ${k * 33 - 12}%, 100% ${k * 33 + 21}%, 0 ${k * 33 + 33}%)`, transform: `translateX(${(k - 1) * (f ? -60 : 60)}px)`, display: 'flex'}}>
          {bars.map((c) => (
            <div key={c} style={{flex: 1, background: c}} />
          ))}
        </AbsoluteFill>
      ))}
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{fontFamily: MONO, fontSize: 70, color: '#fff', background: '#000', padding: '10px 30px', letterSpacing: 8}}>{text}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Chrome-like displacement that ramps up and melts the child away, revealing whatever is underneath. */
export const LiquidPeel: React.FC<{dur: number; children: React.ReactNode}> = ({dur, children}) => {
  const f = useCurrentFrame();
  const id = `lq${useId().replace(/:/g, '')}`;
  const k = interpolate(f, [0, dur], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="turbulence" baseFrequency="0.006 0.012" numOctaves={2} seed={7} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={k * 900} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`, opacity: 1 - k * k, transform: `translateY(${-k * 500}px)`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Zoom blur: stacked scaled copies, cheap and close to AE's radial blur. */
export const ZoomBlur: React.FC<{amt: number; children: React.ReactNode; origin?: string}> = ({amt, children, origin = '50% 40%'}) => {
  if (amt < 0.005) return <AbsoluteFill>{children}</AbsoluteFill>;
  const n = 5;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      {Array.from({length: n}).map((_, i) => (
        <AbsoluteFill key={i} style={{transform: `scale(${1 + (amt * (i + 1)) / n})`, transformOrigin: origin, opacity: 0.32}}>
          {children}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/** Logo assembled from torn paper pieces flying in; RGB split decays to clean. `settled` = the final hold. */
export const LogoPaper: React.FC<{src: string; aspect?: number; width?: number; settled?: boolean; bg?: string; glint?: boolean}> = ({src, aspect = 80 / 113, width = 640, settled, bg = '#000042', glint}) => {
  const f = useCurrentFrame();
  const LW = width;
  const LH = LW * aspect;
  const cols = 4;
  const rows = 3;
  const pieces: {clip: string; i: number}[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = (c / cols) * 100;
      const x1 = ((c + 1) / cols) * 100;
      const y0 = (r / rows) * 100;
      const y1 = ((r + 1) / rows) * 100;
      const j = (k: string, v: number, lo: number, hi: number) => (v <= lo || v >= hi ? v : v + (random(k) - 0.5) * 6);
      pieces.push({
        i: r * cols + c,
        clip: `polygon(${j(`a${r}${c}`, x0, 0, 100)}% ${j(`b${r}${c}`, y0, 0, 100)}%, ${j(`a${r}${c + 1}`, x1, 0, 100)}% ${j(`b${r}${c + 1}`, y0, 0, 100)}%, ${j(`a${r + 1}${c + 1}`, x1, 0, 100)}% ${j(`b${r + 1}${c + 1}`, y1, 0, 100)}%, ${j(`a${r + 1}${c}`, x0, 0, 100)}% ${j(`b${r + 1}${c}`, y1, 0, 100)}%)`,
      });
    }
  }
  const rgb = settled ? 0 : interpolate(f, [4, 11], [26, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: bg}}>
      <RGB a={rgb}>
        <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
          <div style={{position: 'relative', width: LW, height: LH}}>
            {pieces.map(({clip, i}) => {
              const s = settled || glint ? 1 : spring({frame: f - (i % 5), fps: FPS, config: {damping: 13, stiffness: 210, mass: 0.6}});
              const dx = (random(`lx${i}`) - 0.5) * 1400 * (1 - s);
              const dy = (random(`ly${i}`) - 0.5) * 1800 * (1 - s);
              const rot = (random(`lr${i}`) - 0.5) * 120 * (1 - s);
              return (
                <div key={i} style={{position: 'absolute', inset: 0, clipPath: clip, transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`}}>
                  <Img src={staticFile(src)} style={{width: LW, height: LH}} />
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      </RGB>
      {glint ? (
        <AbsoluteFill style={{mixBlendMode: 'screen', opacity: interpolate(f, [0, 3, 10], [1, 0.8, 0], {extrapolateRight: 'clamp'}), background: 'radial-gradient(circle at 50% 50%, #fff 0%, rgba(180,220,255,0.6) 18%, transparent 45%)'}} />
      ) : null}
    </AbsoluteFill>
  );
};

/** Light streak that sweeps across black and flares on a point. A product reveal cold open. */
export const Glint: React.FC<{dur: number; at?: [number, number]}> = ({dur, at = [0.5, 0.45]}) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, dur], [-0.3, 1.3]);
  const flare = interpolate(Math.abs(x - at[0]), [0, 0.25], [1, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: x * W - 300, top: 0, width: 600, height: H, background: 'linear-gradient(100deg, transparent 35%, rgba(255,255,255,0.22) 50%, transparent 65%)', transform: 'skewX(-18deg)'}} />
      <div style={{position: 'absolute', left: at[0] * W - 500, top: at[1] * H - 8, width: 1000, height: 16, background: 'radial-gradient(ellipse, #fff 0%, rgba(160,210,255,0.6) 30%, transparent 70%)', opacity: flare}} />
      <div style={{position: 'absolute', left: at[0] * W - 160, top: at[1] * H - 160, width: 320, height: 320, borderRadius: 160, background: 'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(140,200,255,0.35) 30%, transparent 70%)', opacity: flare}} />
    </AbsoluteFill>
  );
};

/** Recursive zoom into a point; nested copies make the infinite-tunnel read. Ends on a white flash. */
export const Recursive: React.FC<{dur: number; at: [number, number]; strobe?: boolean; children: React.ReactNode}> = ({dur, at, strobe = true, children}) => {
  const f = useCurrentFrame();
  const z = Math.pow(1.32, f);
  const origin = `${at[0] * 100}% ${at[1] * 100}%`;
  const mono = strobe && Math.floor(f / 2) % 2 === 1;
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter: mono ? 'grayscale(1) contrast(1.4)' : undefined}}>
      {[1, 1 / 6, 1 / 36].map((k, i) => (
        <AbsoluteFill key={i} style={{transform: `scale(${z * k})`, transformOrigin: origin, opacity: i === 0 ? 1 : interpolate(z * k, [0.9, 1.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
          {children}
        </AbsoluteFill>
      ))}
      <AbsoluteFill style={{background: '#fff', opacity: interpolate(f, [dur - 3, dur], [0, 0.8], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />
    </AbsoluteFill>
  );
};

/** Shutter-style flash on the first frame of a cut. */
export const CutFlash: React.FC<{o?: number}> = ({o = 0.45}) => {
  const f = useCurrentFrame();
  return f === 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

/** Warm leak that fires on the cut and fades in 5 frames. Softens a match-cut run. */
export const LightLeak: React.FC<{seed: string}> = ({seed}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 1, 5], [0.9, 0.6, 0], {extrapolateRight: 'clamp'});
  const x = 20 + random(seed) * 60;
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: o, background: `radial-gradient(ellipse at ${x}% 30%, rgba(255,170,80,0.95) 0%, rgba(255,80,40,0.5) 30%, transparent 65%)`}} />;
};

/** 2-frame hit: one frozen frame, inverted on frame 0, then high-contrast mono. */
export const Invert: React.FC<{src: string; at?: number}> = ({src, at = 40}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{filter: f === 0 ? 'grayscale(1) invert(1) contrast(1.6)' : 'grayscale(1) contrast(1.4)'}}>
      <Media src={src} map={() => at} />
    </AbsoluteFill>
  );
};
