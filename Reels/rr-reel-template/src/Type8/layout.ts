/*
 * TYPE 8 GEOMETRY. Every position in the format is derived from SAFE, and
 * assertSafe() throws at render time if a box crosses it.
 *
 * Why this file exists: 029 V1 (12 Oct 2026) put the headline at y 150 and the
 * chips at x 46 to 1034. On Manvendra's phone Instagram drew its header over the
 * headline and trimmed the chips at both edges. Two separate losses:
 *
 *   1. UI overlay, from `Safeguarding Rules/04-Safe-zone-guide.png`:
 *      top 250 (Reels header, camera), bottom 420 (handle, caption),
 *      right 55 above y 860 and right 193 below it (like, comment, share).
 *   2. Phone crop: a 19.5:9 phone scales the 9:16 frame to its height and cuts
 *      the sides. Measured on Manvendra's screenshot: 51 px gone on EACH side.
 *
 * So text and chips live in x 80 to 1000 (side crop + margin, symmetric so the
 * stack stays centred), y 250 to 1500, and nothing right of 887 below y 860.
 */
export const FRAME = { w: 1080, h: 1920 };

export const SAFE = {
  top: 250,
  bottom: 1500,
  left: 80,
  right: 1000,
  rightLow: 887,   // right edge below `split`, where the IG button column sits
  split: 860,
};

export type Box = { name: string; x: number; y: number; w: number; h: number };

export const inSafe = (b: Box): string | null => {
  const r = b.x + b.w, bot = b.y + b.h;
  if (b.x < SAFE.left) return `left ${b.x} < ${SAFE.left}`;
  if (b.y < SAFE.top) return `top ${b.y} < ${SAFE.top}`;
  if (bot > SAFE.bottom) return `bottom ${bot} > ${SAFE.bottom}`;
  const lim = bot > SAFE.split ? SAFE.rightLow : SAFE.right;
  if (r > lim) return `right ${r} > ${lim} (bottom edge ${bot})`;
  return null;
};

export const assertSafe = (boxes: Box[]) => {
  const bad = boxes.map((b) => [b.name, inSafe(b)]).filter(([, e]) => e);
  if (bad.length) throw new Error(`Type 8 safe zone violated:\n${bad.map(([n, e]) => `  ${n}: ${e}`).join('\n')}`);
};

/* ---------------------------------------------------------------- the stack */

// Headline: two lines centred, then the progress row. The follow card takes the same box at the CTA.
export const HEAD = { top: 268, lineH: 52, size: 46, progressTop: 392, progressH: 30, maxW: SAFE.right - SAFE.left };
export const CARD = { x: SAFE.left, y: 268, w: SAFE.right - SAFE.left - 12, h: 150, shadow: 12 };

// The list: two columns. The right column must end above SAFE.split (the IG buttons); the left one,
// clear of the buttons, runs down to 40 px above his head. Inset 16 px inside SAFE so a chip at its
// tick pop still clears the edge.
const GAP_X = 20, INSET = 16;
const L0 = SAFE.left + INSET, R0 = SAFE.right - INSET;
export const LIST = {
  top: 444,
  chipH: 50,        // the size every list gets if it fits; longer lists step down (see listGeom)
  minChipH: 40,     // below this the labels stop reading on a phone: cut items instead
  colW: (R0 - L0 - GAP_X) / 2,
  x: [L0, L0 + (R0 - L0 + GAP_X) / 2],
  maxLabel: 26,     // characters; a longer label must be rewritten, never shrunk
  bob: 4,
  pop: 1.04,        // peak scale on tick; the box check below includes it
  headGap: 40,
};

export type ListGeom = { chipH: number; gap: number; pitch: number; font: number; tile: number; left: number; right: number };

/** Largest chip that fits n items. 15 = 8+7 and 16 = 9+7 at 50 px (030, 031); 19 = 11+8 at 44 px (032); 20 = 12+8 at 42 px (035). */
export const listGeom = (n: number, headTop: number = SPK.headTop): ListGeom => {
  for (let h = LIST.chipH; h >= LIST.minChipH; h--) {
    const gap = Math.max(6, Math.round(h * 0.16)), pitch = h + gap;
    const pad = (h * (LIST.pop - 1)) / 2 + LIST.bob;
    const rightFit = Math.floor((SAFE.split - pad - LIST.top - h) / pitch) + 1;
    const right = Math.min(Math.floor(n / 2), rightFit), left = n - right;
    if (LIST.top + (left - 1) * pitch + h + LIST.headGap <= headTop)
      return { chipH: h, gap, pitch, font: Math.round(h * 0.46), tile: h - 14, left, right };
  }
  throw new Error(`Type 8: ${n} items do not fit above his head even at ${LIST.minChipH} px chips; cut items`);
};

export const chipBox = (i: number, n: number, g: ListGeom = listGeom(n)): Box => {
  const col = i < g.left ? 0 : 1, row = col ? i - g.left : i;
  return { name: `chip ${i + 1}`, x: LIST.x[col], y: LIST.top + row * g.pitch, w: LIST.colW, h: g.chipH };
};

// Grown by the pop and the bob, so the check covers the chip at its largest.
const grown = (b: Box): Box => {
  const dx = (b.w * (LIST.pop - 1)) / 2, dy = (b.h * (LIST.pop - 1)) / 2 + LIST.bob;
  return { ...b, x: b.x - dx, y: b.y - dy, w: b.w + 2 * dx, h: b.h + 2 * dy };
};

/* ---------------------------------------------------------------- him */

// Keyed source crop is 1200x1080 (tools/type8/key.py), measured in crop pixels on
// 029: head top 128, chin 470, mid-chest 640, head centre x 578. Manvendra, 12 Oct:
// "reduce the size of me ... crop it till my chest and bring it down". So he is
// scaled to 0.75 and dropped until the CHEST, not the neck, sits above SAFE.bottom.
// The source ends at his waist, above the frame bottom, so his lower 200 px fade
// into the paper; the check keeps that fade under the caption overlay.
// Fade: Manvendra, 13 Oct: "blend in my crop from bottom". 260 source px, plus a ground-coloured gradient over
// the frame bottom in film.tsx, so his cut edge dissolves into the ground (black in dark, beige in light).
export const SPK = { w: 1200, h: 1080, head: 128, chin: 470, chest: 640, cx: 578, scale: 0.75, headTop: 1070, fade: 260 };

export const speakerBox = (headTop: number, scale: number) => ({
  left: FRAME.w / 2 - SPK.cx * scale,
  top: headTop - SPK.head * scale,
  w: SPK.w * scale,
  h: SPK.h * scale,
});

// 46 px Jakarta 800 runs ~25 px a character; 34 characters stay inside the 920 px column.
export const MAX_HEADLINE = 34;

export const checkLayout = (labels: string[], headline: string[], headTop: number, scale: number) => {
  const wide = headline.map((l) => l.replace(/[*_]/g, '')).filter((l) => l.length > MAX_HEADLINE);
  if (wide.length) throw new Error(`Type 8 headline lines over ${MAX_HEADLINE} chars, rewrite them: ${wide.join(' | ')}`);
  const long = labels.filter((l) => l.length > LIST.maxLabel);
  if (long.length) throw new Error(`Type 8 labels over ${LIST.maxLabel} chars, rewrite them: ${long.join(' | ')}`);
  const g = listGeom(labels.length, headTop);   // throws if the list cannot fit
  assertSafe([
    { name: 'headline', x: SAFE.left, y: HEAD.top, w: HEAD.maxW, h: HEAD.progressTop + HEAD.progressH - HEAD.top },
    { name: 'follow card (with offset shadow)', x: CARD.x, y: CARD.y, w: CARD.w + CARD.shadow, h: CARD.h + CARD.shadow },
    ...labels.map((_, i) => grown(chipBox(i, labels.length, g))),
    { name: 'face and chest (head top to mid-chest)', x: 380, y: headTop, w: 320, h: (SPK.chest - SPK.head) * scale },
  ]);
  const sp = speakerBox(headTop, scale);
  const fadeStart = sp.top + (SPK.h - SPK.fade) * scale;
  if (sp.top + sp.h < FRAME.h && fadeStart < SAFE.bottom)
    throw new Error(`Type 8: his bottom edge fades from y ${Math.round(fadeStart)}, inside the safe area; scale up or move him down`);
};
