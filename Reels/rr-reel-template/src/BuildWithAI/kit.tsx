// Build with AI template kit: the 122/125 card language (dark grid canvas, white cards, Plus Jakarta Sans,
// red #CF2029 rationed). Every component takes t = film seconds (absolute) and times already resolved to
// cut seconds by tools/bwai/build.py, so nothing here looks up words.
import React from 'react';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';

export { FONT, K, eOut, pop, ramp };
export const ZONE = { x: 84, y: 262, w: 912, h: 540 };
export const shadow = '0 0 0 1.5px #E6E3DE, 0 24px 60px rgba(0,0,0,0.35)';
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export const Zone: React.FC<{ children: React.ReactNode; justify?: string }> = ({ children, justify = 'center' }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: justify, fontFamily: FONT }}>{children}</div>
);

export const Pop: React.FC<{ t: number; at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 22, style, children }) => {
  const p = pop(t, at, 0.34);
  if (p <= 0) return <div style={{ ...style, visibility: 'hidden' }}>{children}</div>;
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * y}px) scale(${0.94 + 0.06 * p})` }}>{children}</div>;
};

export const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 22, boxShadow: shadow, color: K.ink, fontFamily: FONT, ...style }}>{children}</div>
);

export const Label: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.82 }}>{children}</div>
);

/* stroke icons, 24 grid. episode.json names them by key. */
export const IC: Record<string, React.ReactNode> = {
  insta: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" /></>,
  bookmark: <path d="M6 3h12v18l-6-4.5L6 21z" />,
  pin: <><path d="M12 21s-7-6.3-7-11.5A7 7 0 0 1 19 9.5C19 14.7 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.6" /></>,
  chat: <><path d="M4 5h16v10H9l-5 4z" /><path d="M8 9h8M8 12h5" /></>,
  phone: <><rect x="6.5" y="2.5" width="11" height="19" rx="2.6" /><path d="M10.5 18.5h3" /></>,
  laptop: <><rect x="4" y="4.5" width="16" height="11" rx="1.6" /><path d="M2 19.5h20" /></>,
  notion: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><path d="M8.5 16.5v-9l7 9v-9" /></>,
  grid: <><rect x="3.5" y="3.5" width="17" height="17" rx="2.5" /><path d="M3.5 9.5h17M3.5 15h17M9.5 3.5v17" /></>,
  book: <><path d="M4 4.5h6a2 2 0 0 1 2 2V20a1.6 1.6 0 0 0-1.6-1.6H4z" /><path d="M20 4.5h-6a2 2 0 0 0-2 2V20a1.6 1.6 0 0 1 1.6-1.6H20z" /></>,
  app: <><rect x="6" y="2.5" width="12" height="19" rx="3" /><rect x="9" y="7" width="6" height="6" rx="1.5" /></>,
  link: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" />,
  fork: <><circle cx="6.5" cy="5" r="2" /><circle cx="17.5" cy="5" r="2" /><circle cx="12" cy="19" r="2" /><path d="M6.5 7v1.5a3 3 0 0 0 3 3h5a3 3 0 0 0 3-3V7M12 11.5V17" /></>,
  repo: <><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5z" /><path d="M5 19.5A1.5 1.5 0 0 0 6.5 21H19v-3" /></>,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  agent: <><rect x="4" y="5" width="16" height="13" rx="3" /><path d="M8.5 10.5l2 1.8-2 1.8M13 14.2h3" /></>,
  terminal: <><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="M7 9.5l3 2.5-3 2.5M12.5 15h4" /></>,
  plane: <path d="M3 13.5l18-8-6.5 15-2.8-6.2z M11.7 14.3L21 5.5" />,
  share: <><path d="M12 3v12" /><path d="M7.5 7.5L12 3l4.5 4.5" /><path d="M5 12.5V20h14v-7.5" /></>,
  flag: <><path d="M5 21V4" /><path d="M5 4h13l-2.5 4L18 12H5" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2.2" /><path d="M9 7V5h6v2M3 12.5h18" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  arrowUR: <path d="M7 17L17 7M9 7h8v8" />,
  tag: <><path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z" /><circle cx="8" cy="8.5" r="1.4" /></>,
  filter: <path d="M4 5h16l-6 7.5V19l-4 1.5v-8z" />,
  bolt: <path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12z" />,
  cloud: <path d="M7 18.5h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.7-1A4.5 4.5 0 0 0 7 18.5z" />,
  code: <path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5" />,
  doc: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>,
  mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></>,
  video: <><rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10.5l5-3v9l-5-3z" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>,
  sparkle: <path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z" />,
  moon: <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z" />,
};

export const I: React.FC<{ d: string | React.ReactNode; size?: number; color?: string; sw?: number }> = ({ d, size = 72, color = K.ink, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
    {typeof d === 'string' ? (IC[d] ?? IC.sparkle) : d}
  </svg>
);

/** Top-strip chip for full-frame beats (y 280). */
export const TopChip: React.FC<{ t: number; at: number; until: number; red?: boolean; children: React.ReactNode }> = ({ t, at, until, red, children }) => {
  if (t < at || t > until + 0.25) return null;
  const p = pop(t, at, 0.34), o = 1 - ramp(t, until, 0.22);
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 280, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * o, transform: `translateY(${(1 - Math.min(1, p)) * 18}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em', padding: '16px 30px', borderRadius: 22, boxShadow: red ? '0 16px 34px rgba(207,32,41,0.35)' : shadow, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

/** A tag under the phone UI. */
export const PhoneTag: React.FC<{ t: number; at: number; until: number; red?: boolean; y?: number; children: React.ReactNode }> = ({ t, at, until, red, y = 1236, children }) => {
  if (t < at || t > until + 0.25) return null;
  const p = eOut(ramp(t, at, 0.3)), o = 1 - ramp(t, until, 0.2);
  return (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: p * o, transform: `translateY(${(1 - p) * 14}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontFamily: FONT, fontWeight: 800, fontSize: 42, padding: '12px 26px', borderRadius: 18, boxShadow: red ? '0 16px 34px rgba(207,32,41,0.4)' : shadow, whiteSpace: 'nowrap' }}>
        {children}
      </div>
    </div>
  );
};

/** "it {sorts} what you save": braces mark the one red word, wiped in red at `at`. */
export const Hi: React.FC<{ text: string; m: number }> = ({ text, m }) => {
  const parts = text.split(/(\{[^}]+\})/);
  return (
    <>
      {parts.map((p, i) => p.startsWith('{') ? (
        <span key={i} style={{ position: 'relative', display: 'inline-block', padding: '0 12px' }}>
          <span style={{ position: 'absolute', left: 0, top: '6%', bottom: '2%', width: `${m * 100}%`, background: K.red, borderRadius: 12 }} />
          <span style={{ position: 'relative', color: m > 0.5 ? '#fff' : K.ink }}>{p.slice(1, -1)}</span>
        </span>
      ) : <React.Fragment key={i}>{p}</React.Fragment>)}
    </>
  );
};
