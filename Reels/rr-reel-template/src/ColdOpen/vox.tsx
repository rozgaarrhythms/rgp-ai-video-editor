import React, { useMemo } from 'react';
import { Img, staticFile } from 'remotion';
import { geoNaturalEarth1, geoPath, geoCentroid } from 'd3-geo';
import { feature } from 'topojson-client';
import world from 'world-atlas/countries-110m.json';
import { C, EASE, FONT, hash, ramp } from './theme';

/**
 * The Vox documentary-collage vocabulary, rebuilt as code (after Sergio Gil's
 * Calliope prompt pack): aged paper, halftone cutouts with a white keyline and a
 * red offset stroke, typewriter strips, rubber stamps, brass pins, red string.
 * Physical rules only: paper springs and settles, strips type on, pins drop and
 * wobble once, stamps slam. Paper never fades in.
 */

/** Spring with one overshoot, for paper landing. */
const settle = (s: number, at: number, dur = 0.5) => EASE.spring(Math.min(1, Math.max(0, (s - at) / dur)));

/** Jagged polygon for a torn edge. `amp` in px. */
export const torn = (w: number, h: number, seed: number, amp = 7, step = 18): string => {
  const pts: string[] = [];
  for (let x = 0; x <= w; x += step) pts.push(`${x}px ${Math.abs(hash(seed + x)) * amp}px`);
  for (let y = 0; y <= h; y += step) pts.push(`${w - Math.abs(hash(seed + 900 + y)) * amp}px ${y}px`);
  for (let x = w; x >= 0; x -= step) pts.push(`${x}px ${h - Math.abs(hash(seed + 1800 + x)) * amp}px`);
  for (let y = h; y >= 0; y -= step) pts.push(`${Math.abs(hash(seed + 2700 + y)) * amp}px ${y}px`);
  return `polygon(${pts.join(',')})`;
};

/** SVG defs used by every paper element: fibre texture and a rough stamp edge. */
export const PaperDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: 'absolute' }}>
    <defs>
      <filter id="paperTex" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.29  0 0 0 0 0.18  0 0 0 0.22 0" result="fib" />
        <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="9" result="m" />
        <feColorMatrix in="m" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.2  0 0 0 0.28 0" result="stain" />
        <feMerge><feMergeNode in="stain" /><feMergeNode in="fib" /></feMerge>
      </filter>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" result="t" />
        <feDisplacementMap in="SourceGraphic" in2="t" scale="4" />
      </filter>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
        <circle cx="3.5" cy="3.5" r="1.7" fill="#6f675a" />
      </pattern>
      <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="4" height="9" fill={C.paperRed} />
      </pattern>
    </defs>
  </svg>
);

/** A sheet of aged paper with a torn edge and a soft drop shadow. Peels in. */
export const Paper: React.FC<{
  s: number; at: number; x: number; y: number; w: number; h: number; rot?: number; seed?: number;
  tone?: string; out?: number; children?: React.ReactNode; from?: 'left' | 'right' | 'up' | 'down';
}> = ({ s, at, x, y, w, h, rot = 0, seed = 1, tone = C.paper, out, children, from = 'up' }) => {
  const k = settle(s, at, 0.55);
  const leave = out ? EASE.in(Math.min(1, Math.max(0, (s - out) / 0.4))) : 0;
  if (s < at || leave >= 1) return null;
  const d = (1 - k) * 90 + leave * -1400;
  const tx = from === 'left' ? -d : from === 'right' ? d : 0;
  const ty = from === 'up' ? d : from === 'down' ? -d : 0;
  return (
    <div style={{
      position: 'absolute', left: x, top: y, width: w, height: h,
      transform: `translate(${tx}px, ${ty}px) rotate(${rot + (1 - k) * 3}deg)`,
      filter: 'drop-shadow(0 18px 30px rgba(0,0,0,0.45))',
    }}>
      <div style={{ position: 'absolute', inset: 0, clipPath: torn(w, h, seed), background: tone }}>
        <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}><rect width={w} height={h} filter="url(#paperTex)" /></svg>
        {children}
      </div>
    </div>
  );
};

/** Halftone cutout PNG (built by tools/halftone.py). Springs up with overshoot. */
export const Cutout: React.FC<{ s: number; at: number; src: string; x: number; y: number; h: number; rot?: number }> = ({
  s, at, src, x, y, h, rot = 0,
}) => {
  if (s < at) return null;
  const k = settle(s, at, 0.5);
  const drift = (s - at) * 3;
  return (
    <Img src={staticFile(src)} style={{
      position: 'absolute', left: x, top: y, height: h,
      transform: `translateY(${(1 - k) * 70 - drift}px) scale(${0.9 + 0.1 * k}) rotate(${rot}deg)`,
      transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 14px rgba(0,0,0,0.35))',
    }} />
  );
};

/** Typewriter strip: a paper label that slides in, then types on character by character. */
export const Strip: React.FC<{
  s: number; at: number; text: string; x: number; y: number; size?: number; cps?: number; rot?: number;
  color?: string; bg?: string; font?: string; weight?: number;
}> = ({ s, at, text, x, y, size = 30, cps = 28, rot = -1, color = C.paperInk, bg = '#EFE7D4', font = FONT.type, weight = 400 }) => {
  if (s < at) return null;
  const k = ramp(s, at, 0.28);
  const n = Math.floor(Math.max(0, s - at - 0.12) * cps);
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translateX(${(1 - k) * -40}px) rotate(${rot}deg)`,
      clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`, background: bg, padding: `${size * 0.28}px ${size * 0.5}px`,
      boxShadow: '0 4px 10px rgba(0,0,0,0.25)', whiteSpace: 'nowrap',
    }}>
      <span style={{ fontFamily: font, fontSize: size, color, fontWeight: weight, letterSpacing: '0.04em' }}>
        {text.slice(0, n)}<span style={{ opacity: 0 }}>{text.slice(n)}</span>
      </span>
    </div>
  );
};

/** Rubber stamp: slams down from 1.6x, rough ink edge. */
export const Stamp: React.FC<{ s: number; at: number; text: string; x: number; y: number; size?: number; rot?: number; color?: string }> = ({
  s, at, text, x, y, size = 64, rot = -8, color = C.paperRed,
}) => {
  if (s < at) return null;
  const k = EASE.out(Math.min(1, (s - at) / 0.16));
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${1.6 - 0.6 * k})`,
      opacity: Math.min(1, k * 1.4) * 0.92, filter: 'url(#rough)', mixBlendMode: 'multiply',
    }}>
      <div style={{
        border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.12, padding: `${size * 0.08}px ${size * 0.3}px`,
        fontFamily: FONT.sans, fontWeight: 900, fontSize: size, color, letterSpacing: '0.06em', lineHeight: 1.05, whiteSpace: 'nowrap',
      }}>{text}</div>
    </div>
  );
};

/** Brass map pin: drops, wobbles once. (x, y) is the point. */
export const Pin: React.FC<{ s: number; at: number; x: number; y: number }> = ({ s, at, x, y }) => {
  if (s < at) return null;
  const t = s - at;
  const drop = t < 0.22 ? -160 * (1 - EASE.in(t / 0.22)) : 0;
  const wob = t >= 0.22 ? Math.sin((t - 0.22) * 28) * 9 * Math.exp(-(t - 0.22) * 7) : 0;
  return (
    <svg style={{ position: 'absolute', left: x - 30, top: y - 72 + drop, overflow: 'visible' }} width={60} height={80}>
      <g transform={`rotate(${wob} 30 72)`}>
        <line x1={30} y1={30} x2={30} y2={72} stroke="#5a5040" strokeWidth={3} />
        <circle cx={30} cy={24} r={15} fill="#C9A23A" stroke="#6d5620" strokeWidth={2} />
        <circle cx={25} cy={19} r={5} fill="#F3DE93" opacity={0.8} />
      </g>
    </svg>
  );
};

/** Red string between two points, sagging slightly, drawn on. */
export const RedString: React.FC<{ s: number; at: number; a: [number, number]; b: [number, number]; dur?: number; sag?: number }> = ({
  s, at, a, b, dur = 0.55, sag = 60,
}) => {
  if (s < at) return null;
  const k = ramp(s, at, dur, EASE.inOut);
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + sag;
  const d = `M${a[0]},${a[1]} Q${mx},${my} ${b[0]},${b[1]}`;
  return (
    <svg style={{ position: 'absolute', inset: 0, overflow: 'visible' }} width={1920} height={1080}>
      <path d={d} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={5} pathLength={1} strokeDasharray={`${k} 1`} transform="translate(3,5)" />
      <path d={d} fill="none" stroke={C.paperRed} strokeWidth={4} pathLength={1} strokeDasharray={`${k} 1`} strokeLinecap="round" />
    </svg>
  );
};

/** Red marker swipe under a word, left to right. */
export const Swipe: React.FC<{ s: number; at: number; x: number; y: number; w: number; h?: number }> = ({ s, at, x, y, w, h = 12 }) => {
  const k = ramp(s, at, 0.35, EASE.inOut);
  if (k <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * k, height: h, background: C.paperRed, borderRadius: 3, transform: 'rotate(-0.8deg)' }} />;
};

/** Natural Earth projection on paper: halftone land, ink borders, one country lit in red hatch. */
export const WorldMap: React.FC<{
  w: number; h: number; lit: { id: string; at: number }[]; s: number;
  onProject?: (p: (lonlat: [number, number]) => [number, number]) => void;
}> = ({ w, h, lit, s }) => {
  const { paths, byId } = useMemo(() => {
    const fc = feature(world as any, (world as any).objects.countries) as any;
    const proj = geoNaturalEarth1().fitExtent([[20, 20], [w - 20, h - 20]], fc);
    const gp = geoPath(proj);
    const byId: Record<string, string> = {};
    const paths = fc.features.map((f: any) => {
      const d = gp(f) ?? '';
      byId[f.id] = d;
      return d;
    });
    return { paths, byId };
  }, [w, h]);
  return (
    <svg width={w} height={h} style={{ position: 'absolute', inset: 0 }}>
      {paths.map((d: string, i: number) => <path key={i} d={d} fill="url(#dots)" stroke={C.paperInk} strokeOpacity={0.55} strokeWidth={0.9} />)}
      {lit.map(({ id, at }) => {
        const k = ramp(s, at, 0.3);
        return k > 0 ? (
          <g key={id} opacity={k}>
            <path d={byId[id]} fill="url(#hatch)" stroke={C.paperRed} strokeWidth={2.5} />
          </g>
        ) : null;
      })}
    </svg>
  );
};

/** Projected pixel position of a lon/lat on the same map extent. */
export const useProject = (w: number, h: number) =>
  useMemo(() => {
    const fc = feature(world as any, (world as any).objects.countries) as any;
    const proj = geoNaturalEarth1().fitExtent([[20, 20], [w - 20, h - 20]], fc);
    const centroid = (id: string) => {
      const f = fc.features.find((x: any) => x.id === id);
      return proj(geoCentroid(f)) as [number, number];
    };
    return { proj: (ll: [number, number]) => proj(ll) as [number, number], centroid };
  }, [w, h]);
