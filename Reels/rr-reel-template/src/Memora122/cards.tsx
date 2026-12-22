// 122 Memora cards. 121's dark card language: black grid canvas, white cards, Plus Jakarta Sans, red #CF2029 rationed.
// Top cards live in ZONE (x 84-996, y 262-800) while Manvendra's whole 9:16 frame sits scaled below; chips for the
// full-frame beats sit in the top strip (y 262-400, over the pillow, clear of his eyes).
// Every card takes t = film seconds (absolute), so beats land on the words the film looks up.
import React from 'react';
import { OffthreadVideo, Sequence, staticFile } from 'remotion';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';
import { Moon, SeriesCard } from '../BuildWithAI/SeriesCard';

export const ZONE = { x: 84, y: 262, w: 912, h: 540 };
const S = (p: string) => staticFile(`memora122/${p}`);
const shadow = '0 0 0 1.5px #E6E3DE, 0 24px 60px rgba(0,0,0,0.35)';

export const Zone: React.FC<{ children: React.ReactNode; justify?: string }> = ({ children, justify = 'center' }) => (
  <div style={{ position: 'absolute', left: ZONE.x, top: ZONE.y, width: ZONE.w, height: ZONE.h, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: justify, fontFamily: FONT }}>{children}</div>
);

/** Pops in at `at` (absolute film seconds) with a small overshoot. */
export const Pop: React.FC<{ t: number; at: number; y?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, y = 22, style, children }) => {
  const p = pop(t, at, 0.34);
  if (p <= 0) return <div style={{ ...style, visibility: 'hidden' }}>{children}</div>;
  return <div style={{ ...style, opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - Math.min(1, p)) * y}px) scale(${0.94 + 0.06 * p})` }}>{children}</div>;
};

const Box: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ background: '#fff', borderRadius: 22, boxShadow: shadow, color: K.ink, fontFamily: FONT, ...style }}>{children}</div>
);

const Label: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 30 }) => (
  <div style={{ color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', opacity: 0.82 }}>{children}</div>
);

/* ── icons (stroke, 24 grid) ─────────────────────────────────────────────────────────────── */
const I: React.FC<{ d: React.ReactNode; size?: number; color?: string; sw?: number }> = ({ d, size = 72, color = K.ink, sw = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
export const IC = {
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
  plane: <path d="M3 13.5l18-8-6.5 15-2.8-6.2z M11.7 14.3L21 5.5" />,
};

/* ── 1. hook headline (full frame, top strip; drawn on frame 0) ─────────────────────────── */
export const HookHeadline: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const o = 1 - ramp(t, out - 0.2, 0.2);
  const m = eOut(ramp(t, 0.45, 0.35));
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 268, display: 'flex', justifyContent: 'center', opacity: o }}>
      <Box style={{ padding: '20px 34px 24px', textAlign: 'center', fontWeight: 800, fontSize: 64, letterSpacing: '-0.03em', lineHeight: 1.08 }}>
        <div>You saved it.</div>
        <div>Can you{' '}
          <span style={{ position: 'relative', display: 'inline-block', padding: '0 12px' }}>
            <span style={{ position: 'absolute', left: 0, top: '6%', bottom: '2%', width: `${m * 100}%`, background: K.red, borderRadius: 12 }} />
            <span style={{ position: 'relative', color: m > 0.5 ? '#fff' : K.ink }}>find it?</span>
          </span>
        </div>
      </Box>
    </div>
  );
};

/** A top-strip chip for full-frame beats. */
export const TopChip: React.FC<{ t: number; at: number; until: number; red?: boolean; children: React.ReactNode }> = ({ t, at, until, red, children }) => {
  if (t < at || t > until + 0.25) return null;
  const p = pop(t, at, 0.34), o = 1 - ramp(t, until, 0.22);
  return (
    <div style={{ position: 'absolute', left: 84, width: 912, top: 280, display: 'flex', justifyContent: 'center', opacity: Math.min(1, p * 1.6) * o, transform: `translateY(${(1 - Math.min(1, p)) * 18}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: red ? K.red : '#fff', color: red ? '#fff' : K.ink, fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: '-0.02em', padding: '16px 30px', borderRadius: 22, boxShadow: red ? '0 16px 34px rgba(207,32,41,0.35)' : shadow }}>{children}</div>
    </div>
  );
};

/* ── window (desktop capture) ──────────────────────────────────────────────────────────── */
const Window: React.FC<{ label: string; src: string; at: number; zoom?: React.CSSProperties; children?: React.ReactNode }> = ({ label, src, at, zoom, children }) => (
  <div style={{ width: 912, borderRadius: 18, overflow: 'hidden', boxShadow: shadow, background: '#fff', position: 'relative' }}>
    <div style={{ height: 42, display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px', background: '#F1F0EC', borderBottom: '1px solid #E6E3DE' }}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
      <div style={{ marginLeft: 10, flex: 1, height: 26, borderRadius: 13, background: '#fff', fontSize: 16, color: K.mid, display: 'flex', alignItems: 'center', paddingLeft: 12, fontFamily: FONT }}>{label}</div>
    </div>
    <div style={{ position: 'relative', width: 912, height: 463 }}>
      <div style={{ width: 912, height: 463, overflow: 'hidden' }}><div style={{ width: 912, height: 463, ...zoom }}><Sequence from={Math.round(at * 30)} layout="none"><OffthreadVideo src={src} muted style={{ width: 912, height: 463, display: 'block' }} /></Sequence></div></div>
      {children}
    </div>
  </div>
);

/* ── 2. hook teaser: the Research Bank table, fast ──────────────────────────────────────── */
export const TeaserCard: React.FC<{ t: number; at: number }> = ({ t, at }) => (
  <Zone>
    <Pop t={t} at={at}><Window label="notion.so  /  RESEARCH-BANK" src={S('teaser.mp4')} at={at} /></Pop>
  </Zone>
);

/* ── 3. lost: Instagram saved, places, WhatsApp group ───────────────────────────────────── */
export const LostCard: React.FC<{ t: number; k: { title: number; tiles: number[]; lost: number } }> = ({ t, k }) => {
  const tiles: [React.ReactNode, string, string][] = [[IC.bookmark, 'Instagram', 'Saved reels'], [IC.pin, 'Places', 'Saved spots'], [IC.chat, 'WhatsApp', 'Group chat']];
  return (
    <Zone>
      <Pop t={t} at={k.title} y={12}><Label>Where your saves go</Label></Pop>
      <div style={{ display: 'flex', gap: 30, marginTop: 34 }}>
        {tiles.map(([ic, a, b], i) => {
          const s = pop(t, k.lost + i * 0.16, 0.3);
          return (
            <Pop key={a} t={t} at={k.tiles[i]}>
              <Box style={{ width: 270, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', opacity: 1 - 0.35 * Math.min(1, s) }}>
                <I d={ic} size={108} />
                <div style={{ fontWeight: 800, fontSize: 40, marginTop: 22, letterSpacing: '-0.02em' }}>{a}</div>
                <div style={{ fontWeight: 600, fontSize: 26, color: K.mid, marginTop: 4 }}>{b}</div>
              </Box>
              {s > 0 ? (
                <div style={{ position: 'absolute', left: 0, right: 0, top: 128, display: 'flex', justifyContent: 'center', transform: `rotate(-11deg) scale(${1.5 - 0.5 * Math.min(1, s)})`, opacity: Math.min(1, s * 2) }}>
                  <div style={{ border: `6px solid ${K.red}`, color: K.red, background: 'rgba(255,255,255,0.92)', fontWeight: 800, fontSize: 52, letterSpacing: '0.12em', padding: '4px 18px', borderRadius: 12 }}>LOST</div>
                </div>
              ) : null}
            </Pop>
          );
        })}
      </div>
    </Zone>
  );
};

/* ── 4. series card + MEMORA title ──────────────────────────────────────────────────────── */
export const SeriesBeat: React.FC<{ t: number; k: { at: number; title: number } }> = ({ t, k }) => (
  <Zone><SeriesCard t={t} ep={1} at={k.at} title="MEMORA" titleAt={k.title} /></Zone>
);

/* ── 6. desktop Notion with the fields he names ─────────────────────────────────────────── */
export const NotionCard: React.FC<{ t: number; at: number; zin: number; zout: number; chips: [string, number][] }> = ({ t, at, zin, zout, chips }) => {
  // camera on the recording: whole table, then into the opened row's fields (right panel), back out at the end
  const z = (zin > 0 ? Math.min(1, Math.max(0, (t - zin) / 0.6)) : 0) * (1 - Math.min(1, Math.max(0, (t - zout) / 0.5)));
  const e = z < 0.5 ? 4 * z * z * z : 1 - Math.pow(-2 * z + 2, 3) / 2;
  return (
  <Zone>
    <Pop t={t} at={at}>
      <Window label="notion.so  /  RESEARCH-BANK" src={S('notion.mp4')} at={at - 0.05} zoom={{ transform: `scale(${1 + 0.8 * e})`, transformOrigin: '96% 6%' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 70, background: 'linear-gradient(transparent, rgba(13,13,13,0.78))', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10, paddingBottom: 12 }}>
          {chips.map(([c, a]) => {
            const on = t >= a;
            const p = pop(t, a, 0.3);
            return (
              <div key={c} style={{ fontFamily: FONT, fontWeight: 700, fontSize: 22, padding: '7px 14px', borderRadius: 10, background: on ? K.red : 'rgba(255,255,255,0.92)', color: on ? '#fff' : K.ink, transform: `scale(${on ? 0.92 + 0.08 * Math.min(1.2, p) : 1})` }}>{c}</div>
            );
          })}
        </div>
      </Window>
    </Pop>
  </Zone>
  );
};

/* ── 7. customize it: Notion -> Excel, notebook, your own app ───────────────────────────── */
export const OutputsCard: React.FC<{ t: number; k: { title: number; src: number; outs: number[] } }> = ({ t, k }) => {
  const outs: [React.ReactNode, string][] = [[IC.grid, 'Excel sheet'], [IC.book, 'Notebook'], [IC.app, 'Your own app']];
  return (
    <Zone>
      <Pop t={t} at={k.title} y={12}><Label>Customize it</Label></Pop>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: 30 }}>
        <Pop t={t} at={k.src}>
          <Box style={{ width: 250, height: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <I d={IC.notion} size={110} />
            <div style={{ fontWeight: 800, fontSize: 36, marginTop: 18 }}>Notion</div>
            <div style={{ fontWeight: 600, fontSize: 24, color: K.mid, marginTop: 4 }}>Research Bank</div>
          </Box>
        </Pop>
        <svg width="90" height="330" viewBox="0 0 90 330">
          {[55, 165, 275].map((y, i) => {
            const p = eOut(ramp(t, k.outs[i] - 0.25, 0.3));
            return <path key={y} d={`M4 165 C 45 165, 45 ${y}, ${4 + 82 * p} ${y}`} stroke="#fff" strokeOpacity={0.75} strokeWidth={3} fill="none" strokeDasharray="7 7" opacity={p > 0 ? 1 : 0} />;
          })}
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {outs.map(([ic, l], i) => (
            <Pop key={l} t={t} at={k.outs[i]}>
              <Box style={{ width: 470, height: 98, display: 'flex', alignItems: 'center', gap: 22, padding: '0 26px', background: i === 2 && t >= k.outs[2] + 0.4 ? K.red : '#fff', color: i === 2 && t >= k.outs[2] + 0.4 ? '#fff' : K.ink }}>
                <I d={ic} size={56} color={i === 2 && t >= k.outs[2] + 0.4 ? '#fff' : K.ink} />
                <div style={{ fontWeight: 800, fontSize: 40, letterSpacing: '-0.02em' }}>{l}</div>
              </Box>
            </Pop>
          ))}
        </div>
      </div>
    </Zone>
  );
};

/* ── 8. how it works: iPhone -> laptop (server) -> Notion ───────────────────────────────── */
const Packet: React.FC<{ t: number; at: number; x0: number; x1: number; y: number }> = ({ t, at, x0, x1, y }) => {
  const p = ramp(t, at, 0.9);
  if (p <= 0 || p >= 1) return null;
  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  return <div style={{ position: 'absolute', left: x0 + (x1 - x0) * e - 15, top: y - 15, width: 30, height: 30, borderRadius: 15, background: K.red, boxShadow: '0 0 0 6px rgba(207,32,41,0.25)' }} />;
};
export const FlowCard: React.FC<{ t: number; k: { at: number; tools: number[]; server: number; copy: number; upload: number } }> = ({ t, k }) => {
  const tools = ['Whisper', 'yt-dlp', 'FFmpeg', 'local AI'];
  const node = (ic: React.ReactNode, l: string, sub: string) => (
    <Box style={{ width: 186, height: 250, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <I d={ic} size={92} />
      <div style={{ fontWeight: 800, fontSize: 32, marginTop: 14 }}>{l}</div>
      <div style={{ fontWeight: 600, fontSize: 22, color: K.mid, marginTop: 2 }}>{sub}</div>
    </Box>
  );
  const srv = eOut(ramp(t, k.server, 0.35));
  return (
    <Zone>
      <Pop t={t} at={k.at} y={12}><Label>How it works</Label></Pop>
      <div style={{ position: 'relative', width: 912, height: 400, marginTop: 26 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width="912" height="400">
          <path d="M186 200 H 248" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="8 8" />
          <path d="M664 200 H 726" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} strokeDasharray="8 8" />
        </svg>
        <div style={{ position: 'absolute', left: 0, top: 75 }}><Pop t={t} at={k.at}>{node(IC.phone, 'iPhone', 'one tap')}</Pop></div>
        <div style={{ position: 'absolute', left: 248, top: 0 }}>
          <Pop t={t} at={k.at + 0.15}>
            <Box style={{ width: 416, height: 400, padding: '26px 28px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <I d={IC.laptop} size={70} />
                <div style={{ fontWeight: 800, fontSize: 38 }}>Laptop</div>
                <div style={{ fontWeight: 700, fontSize: 24, padding: '6px 12px', borderRadius: 10, background: srv > 0.5 ? K.red : '#F1F0EC', color: srv > 0.5 ? '#fff' : K.mid, transform: `scale(${0.9 + 0.1 * srv})` }}>= server</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 26, width: '100%' }}>
                {tools.map((x, i) => (
                  <Pop key={x} t={t} at={k.tools[i]} y={10}>
                    <div style={{ height: 96, borderRadius: 16, background: K.ink, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 34, letterSpacing: '-0.01em' }}>{x}</div>
                  </Pop>
                ))}
              </div>
            </Box>
          </Pop>
        </div>
        <div style={{ position: 'absolute', left: 726, top: 75 }}><Pop t={t} at={k.at + 0.3}>{node(IC.notion, 'Notion', 'Research Bank')}</Pop></div>
        <Packet t={t} at={k.copy} x0={150} x1={300} y={200} />
        <Packet t={t} at={k.upload} x0={620} x1={770} y={200} />
      </div>
    </Zone>
  );
};

/* ── 9. one tap (full frame) ────────────────────────────────────────────────────────────── */
export const OneTapChip: React.FC<{ t: number; at: number; done: number; until: number }> = ({ t, at, done, until }) => {
  const d = t >= done;
  return (
    <TopChip t={t} at={at} until={until}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: K.ink, color: '#fff', padding: '8px 18px', borderRadius: 14, fontSize: 40 }}>
        <I d={IC.bookmark} size={38} color="#fff" sw={2.2} />Save to Memora
      </span>
      <span style={{ fontSize: 44, color: K.mid }}>→</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: d ? K.red : '#F1F0EC', color: d ? '#fff' : K.mid, padding: '8px 18px', borderRadius: 14 }}>
        {d ? <I d={IC.check} size={40} color="#fff" sw={3} /> : null}Done
      </span>
    </TopChip>
  );
};

/* ── 10. agent: give Claude Code / Codex the Notion link ────────────────────────────────── */
export const AgentCard: React.FC<{ t: number; k: { at: number; claude: number; codex: number; link: number; custom: number; topics: number } }> = ({ t, k }) => {
  const tags = ['Travel', 'Recipes', 'Fitness', 'AI tools'];
  return (
    <Zone>
      <Pop t={t} at={k.at} y={12}><Label>Make it yours</Label></Pop>
      <div style={{ display: 'flex', gap: 24, marginTop: 28 }}>
        {[['Claude Code', k.claude], ['Codex', k.codex]].map(([l, a]) => (
          <Pop key={l as string} t={t} at={a as number}>
            <Box style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '22px 30px' }}>
              <I d={IC.agent} size={60} /><div style={{ fontWeight: 800, fontSize: 44, letterSpacing: '-0.02em' }}>{l}</div>
            </Box>
          </Pop>
        ))}
      </div>
      <Pop t={t} at={k.link} style={{ marginTop: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 24px', borderRadius: 16, border: '2px dashed rgba(255,255,255,0.6)', color: '#fff', fontWeight: 700, fontSize: 32 }}>
          <I d={IC.link} size={38} color="#fff" />your Notion page link
        </div>
      </Pop>
      <Pop t={t} at={k.custom} style={{ marginTop: 22 }}>
        <Box style={{ padding: '20px 26px', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ fontWeight: 800, fontSize: 34, marginRight: 6 }}>Your topics:</div>
          {tags.map((x, i) => {
            const on = t >= k.topics + i * 0.14;
            return <div key={x} style={{ fontWeight: 700, fontSize: 28, padding: '8px 16px', borderRadius: 12, background: on ? (i === 0 ? K.red : K.ink) : '#F1F0EC', color: on ? '#fff' : K.soft }}>{x}</div>;
          })}
        </Box>
      </Pop>
    </Zone>
  );
};

/* ── 11. travel example: find the Spiti reel ────────────────────────────────────────────── */
export const TravelCard: React.FC<{ t: number; k: { at: number; travel: number; type: number; spiti: number } }> = ({ t, k }) => {
  const q = 'best time for Spiti in winter';
  const n = Math.round(q.length * Math.max(0, Math.min(1, (t - k.type) / 1.3)));
  const found = t >= k.spiti;
  const rows: [string, string][] = [['Packing list for 7 days', 'Travel'], ['Spiti in winter: when to go', 'Travel'], ['Cheap flight search trick', 'Travel']];
  return (
    <Zone>
      <Pop t={t} at={k.at}>
        <Box style={{ width: 912, padding: '24px 28px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, height: 76, borderRadius: 16, background: '#F1F0EC', padding: '0 22px' }}>
            <I d={IC.search} size={40} color={K.mid} />
            <div style={{ fontWeight: 600, fontSize: 34, color: n ? K.ink : K.soft }}>{n ? q.slice(0, n) : 'Search your saves'}{n && n < q.length ? '|' : ''}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
            {rows.map(([title, b], i) => {
              const hit = i === 1;
              const dim = found && !hit;
              return (
                <Pop key={title} t={t} at={k.travel + i * 0.18} y={10}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 84, padding: '0 20px', borderRadius: 16, border: hit && found ? `4px solid ${K.red}` : '1.5px solid #E6E3DE', opacity: dim ? 0.35 : 1 }}>
                    <I d={IC.plane} size={38} />
                    <div style={{ flex: 1, fontWeight: 800, fontSize: 34, letterSpacing: '-0.015em' }}>{title}</div>
                    <div style={{ fontWeight: 700, fontSize: 24, padding: '6px 12px', borderRadius: 10, background: '#F1F0EC', color: K.mid }}>{b}</div>
                    {hit ? <div style={{ fontWeight: 700, fontSize: 24, padding: '6px 12px', borderRadius: 10, background: found ? K.red : '#F1F0EC', color: found ? '#fff' : K.mid }}>Winter</div> : null}
                  </div>
                </Pop>
              );
            })}
          </div>
        </Box>
      </Pop>
    </Zone>
  );
};

/* ── 12. COMMENT MEMORA ─────────────────────────────────────────────────────────────────── */
export const CommentCard: React.FC<{ t: number; k: { at: number; repo: number; agent: number } }> = ({ t, k }) => (
  <Zone>
    <Pop t={t} at={k.at}>
      <Box style={{ width: 912, padding: '30px 40px 34px', textAlign: 'center' }}>
        <div style={{ fontWeight: 800, fontSize: 44, letterSpacing: '0.2em', color: K.mid }}>COMMENT</div>
        <div style={{ display: 'inline-block', marginTop: 10, background: K.red, color: '#fff', fontWeight: 800, fontSize: 150, letterSpacing: '-0.035em', lineHeight: 1, padding: '14px 40px 22px', borderRadius: 26, transform: `scale(${pop(t, k.at + 0.2, 0.4)})` }}>MEMORA</div>
        <Pop t={t} at={k.repo} y={10} style={{ marginTop: 22 }}>
          <div style={{ fontWeight: 700, fontSize: 38, letterSpacing: '-0.015em' }}>I'll send you the GitHub repo</div>
        </Pop>
        <Pop t={t} at={k.agent} y={10} style={{ marginTop: 14 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 30, padding: '10px 20px', borderRadius: 14, background: K.ink, color: '#fff' }}>
            <I d={IC.agent} size={36} color="#fff" />Give it to Claude Code. It installs everything.
          </div>
        </Pop>
      </Box>
    </Pop>
  </Zone>
);

/* ── 13. the repo: code, iPhone shortcut, Notion setup, star + fork ─────────────────────── */
export const RepoCard: React.FC<{ t: number; k: { at: number; ticks: number[]; caveat: number; star: number; fork: number } }> = ({ t, k }) => {
  const items = ['Code base', 'iPhone shortcut', 'Notion setup'];
  const btn = (ic: React.ReactNode, l: string, at: number) => {
    const on = t >= at;
    const p = pop(t, at, 0.34);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, fontSize: 30, padding: '10px 18px', borderRadius: 14, border: on ? 'none' : '1.5px solid #D9D6D0', background: on ? K.red : '#F6F5F2', color: on ? '#fff' : K.ink, transform: `scale(${on ? 0.9 + 0.1 * Math.min(1.25, p) : 1})` }}>
        <I d={ic} size={34} color={on ? '#fff' : K.ink} sw={2.2} />{l}
      </div>
    );
  };
  return (
    <Zone>
      <Pop t={t} at={k.at}>
        <Box style={{ width: 912, padding: '26px 32px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <I d={IC.repo} size={46} />
            <div style={{ fontWeight: 800, fontSize: 38, letterSpacing: '-0.02em', flex: 1 }}>rozgaarrhythms / <span style={{ color: K.ink }}>memora</span></div>
            {btn(IC.star, 'Star', k.star)}
            {btn(IC.fork, 'Fork', k.fork)}
          </div>
          <div style={{ fontWeight: 600, fontSize: 26, color: K.mid, marginTop: 6, marginLeft: 60 }}>github.com/rozgaarrhythms/memora</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
            {items.map((x, i) => {
              const p = eOut(ramp(t, k.ticks[i], 0.3));
              return (
                <div key={x} style={{ display: 'flex', alignItems: 'center', gap: 18, height: 74, padding: '0 20px', borderRadius: 16, background: '#F6F5F2', opacity: 0.35 + 0.65 * p }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: p > 0.5 ? K.ink : '#E6E3DE', display: 'grid', placeItems: 'center' }}>
                    <I d={IC.check} size={30} color="#fff" sw={3} />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 36, letterSpacing: '-0.015em' }}>{x}</div>
                </div>
              );
            })}
          </div>
          <Pop t={t} at={k.caveat} y={8} style={{ marginTop: 18 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, fontWeight: 700, fontSize: 28, padding: '10px 18px', borderRadius: 14, border: '1.5px solid #D9D6D0', color: K.ink }}>
              <I d={IC.phone} size={32} />iPhone only for now · Android not yet
            </div>
          </Pop>
        </Box>
      </Pop>
    </Zone>
  );
};

/* ── 14. next episode ───────────────────────────────────────────────────────────────────── */
export const NextCard: React.FC<{ t: number; k: { at: number; title: number } }> = ({ t, k }) => (
  <Zone>
    <SeriesCard t={t} ep={2} at={k.at} title="NEXT" sub="MORE AUTOMATIONS" titleAt={k.title} />
  </Zone>
);

export const FollowChip: React.FC<{ t: number; at: number; until: number }> = ({ t, at, until }) => (
  <TopChip t={t} at={at} until={until}>
    <Moon size={44} />Follow for Ep 02
  </TopChip>
);
