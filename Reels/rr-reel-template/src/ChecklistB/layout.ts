/*
 * CHECKLIST B GEOMETRY. Every box is derived here from the props and checked
 * against the Instagram safe zone (Type 8's SAFE) before the first frame.
 * Text widths come from Plus Jakarta Sans advance widths measured once with
 * PIL (metrics.json, em units per glyph at weights 500/700/800), so tab slots,
 * the cursor's targets and the headline's fit are exact without a DOM pass.
 */
import { SAFE, inSafe, Box } from '../Type8/layout';
import M from './metrics.json';
import type { ChecklistBProps } from './types';

const METRICS = M as Record<string, Record<string, number>>;

export const measure = (text: string, size: number, weight: 500 | 700 | 800, tracking = 0): number => {
  const table = METRICS[String(weight)];
  let em = 0;
  for (const ch of text) em += table[ch] ?? table['n'] ?? 0.6;
  return (em + tracking * text.length) * size;
};

export const C = {
  red: '#E5303B',
  ink: '#0D0D0D',
  white: '#FFFFFF',
  dim: 'rgba(255,255,255,0.66)',
};

// Window: right edge stays left of the IG button column (887) because its lower
// half sits below y 860; bottom edge just inside the 1500 line.
export const WIN = { x: 86, w: 798, bottom: 1488, radius: 30 };
const TITLE_H = 62;
const TABBAR_H = 70;
const TAB_PAD_X = 13;
const TAB_GAP = 4;
const TAB_INSET = 14;
const ROWS_TOP_GAP = 10;
const ROW_PAD_Y = 19;
const TILE = 76;
const TEXT_X = 22 + TILE + 22;
const TEXT_R = 26;
const CTA_H = 112;
const CTA_INSET = 14;

const HEAD = { x: 122, top: 300, maxW: 820, rotate: -4, gap: 34 };

export type TabSlot = { label: string; x: number; w: number; cx: number };
export type Row = { name: string; why?: string; nameLines: string[]; y: number; h: number; index: number };
export type HeadLine = { text: string; size: number; y: number; w: number; big: boolean };

const wrap = (text: string, size: number, weight: 500 | 700 | 800, maxW: number, tracking: number): string[] => {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (measure(next, size, weight, tracking) <= maxW || !cur) cur = next;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
};

export const buildLayout = (p: ChecklistBProps) => {
  const innerW = WIN.w - TAB_INSET * 2;
  const textW = WIN.w - TEXT_X - TEXT_R;

  // Tabs: one row, slot width proportional to the label. Font fits the bar, capped at 26.
  const TAB_TRACK = 0.06;
  const labelEm = p.tabs.map((t) => measure(t.label, 1, 700, TAB_TRACK));
  const fixed = p.tabs.length * TAB_PAD_X * 2 + (p.tabs.length - 1) * TAB_GAP;
  const tabSize = Math.min(26, Math.floor((innerW - fixed) / labelEm.reduce((a, b) => a + b, 0)));
  const used = labelEm.reduce((a, b) => a + b, 0) * tabSize + fixed;
  const spare = (innerW - used) / p.tabs.length;
  let x = TAB_INSET;
  const tabs: TabSlot[] = p.tabs.map((t, i) => {
    const w = labelEm[i] * tabSize + TAB_PAD_X * 2 + spare;
    const slot = { label: t.label, x, w, cx: x + w / 2 };
    x += w + TAB_GAP;
    return slot;
  });

  // Rows: one name size for the whole video (largest that fits every name on one line, floor 34; wrap below that).
  const NAME_TRACK = -0.012;
  const widest = Math.max(...p.tabs.flatMap((t) => t.items.map((it) => measure(it.name, 1, 800, NAME_TRACK))));
  const nameSize = Math.max(34, Math.min(40, Math.floor(textW / widest)));
  const whySize = Math.round(nameSize * 0.74);
  const nameLH = Math.round(nameSize * 1.12);
  const whyLH = Math.round(whySize * 1.3);
  const rowsTop = TITLE_H + TABBAR_H + ROWS_TOP_GAP;
  let n = 0;
  const pages: Row[][] = p.tabs.map((t) => {
    let y = rowsTop;
    return t.items.map((it) => {
      const nameLines = wrap(it.name, nameSize, 800, textW, NAME_TRACK);
      const whyLines = it.why ? wrap(it.why, whySize, 500, textW, 0) : [];
      const h = Math.max(TILE, nameLines.length * nameLH + whyLines.length * whyLH + 2) + ROW_PAD_Y * 2;
      const row = { name: it.name, why: it.why, nameLines, y, h, index: n++ };
      y += h;
      return row;
    });
  });
  const rowsH = Math.max(...pages.map((rows) => rows.reduce((a, r) => a + r.h, 0)));
  const winH = rowsTop + rowsH + 14 + CTA_H + CTA_INSET;
  const winY = WIN.bottom - winH;

  // Headline: big lines share one size, small lines are 0.6 of it; fit to maxW.
  const HEAD_TRACK = -0.035;
  const bigEm = Math.max(...p.headline.lines.filter((l) => l.size === 'big').map((l) => measure(l.text, 1, 800, HEAD_TRACK) + 0.3));
  const smallEm = Math.max(0, ...p.headline.lines.filter((l) => l.size === 'small').map((l) => measure(l.text, 1, 800, HEAD_TRACK)));
  const big = Math.min(104, Math.floor(HEAD.maxW / Math.max(bigEm, smallEm * 0.6)));
  const small = Math.round(big * 0.6);
  let hy = 0;
  const head: HeadLine[] = p.headline.lines.map((l) => {
    const size = l.size === 'big' ? big : small;
    const line = { text: l.text, size, y: hy, w: measure(l.text, size, 800, HEAD_TRACK), big: l.size === 'big' };
    hy += Math.round(size * (l.size === 'big' ? 1.0 : 1.02));
    return line;
  });
  const headH = hy;
  const headW = Math.max(...head.map((l) => l.w)) + big * 0.3;
  // Centre the headline in the band between the safe top and the window.
  const headTop = Math.max(SAFE.top + 40, Math.round((SAFE.top + winY - HEAD.gap - headH) / 2));

  return {
    tabs, tabSize, tabTrack: TAB_TRACK, pages, nameSize, whySize, nameLH, whyLH, nameTrack: NAME_TRACK,
    winY, winH, rowsTop, textX: TEXT_X, tile: TILE, titleH: TITLE_H, tabbarH: TABBAR_H,
    cta: { x: CTA_INSET, y: winH - CTA_INSET - CTA_H, w: WIN.w - CTA_INSET * 2, h: CTA_H },
    head, headTop, headX: HEAD.x, headW, headH, headRotate: HEAD.rotate, headTrack: HEAD_TRACK,
  };
};

export type Layout = ReturnType<typeof buildLayout>;

// Rotated headline: check all four corners of its box after the rotation (origin left-centre).
const rotatedBox = (x: number, y: number, w: number, h: number, deg: number): Box => {
  const a = (deg * Math.PI) / 180;
  const ox = x, oy = y + h / 2;
  const pts = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([px, py]) => [
    ox + (px - ox) * Math.cos(a) - (py - oy) * Math.sin(a),
    oy + (px - ox) * Math.sin(a) + (py - oy) * Math.cos(a),
  ]);
  const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
  return { name: 'headline', x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

export const checkLayout = (p: ChecklistBProps, L: Layout): void => {
  const errs: string[] = [];
  const count = p.tabs.reduce((a, t) => a + t.items.length, 0);
  if (p.count && count !== p.count) errs.push(`items ${count} != headline count ${p.count}`);
  const names = p.tabs.flatMap((t) => t.items.map((i) => i.name));
  const dup = names.filter((n, i) => names.indexOf(n) !== i);
  if (dup.length) errs.push(`duplicate items: ${dup.join(', ')}`);
  const boxes: Box[] = [
    { name: 'window', x: WIN.x, y: L.winY, w: WIN.w, h: L.winH },
    rotatedBox(L.headX - 0.12 * L.head[0].size, L.headTop, L.headW, L.headH, L.headRotate),
  ];
  for (const b of boxes) {
    const e = inSafe(b);
    if (e) errs.push(`${b.name}: ${e}`);
  }
  const hb = boxes[1];
  if (hb.y + hb.h > L.winY - 8) errs.push(`headline bottom ${Math.round(hb.y + hb.h)} runs into window top ${L.winY}`);
  if (L.tabSize < 18) errs.push(`tab labels too small to read (${L.tabSize}px); shorten them`);
  if (errs.length) throw new Error(`ChecklistB layout check failed:\n  ${errs.join('\n  ')}`);
};
