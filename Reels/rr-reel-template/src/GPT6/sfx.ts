/**
 * Sound design for 004. Sparse on purpose.
 *
 * The 001 pass put a cue on everything that moved, 76 of them, and Manvendra's verdict
 * was that they were bad. The lesson taken: a cue on every element is texture,
 * not design. These land on STRUCTURE only, the moments the eye is already
 * being asked to jump:
 *
 *   flash  the hook's asset cuts, one per switch
 *   swish  a beat boundary, the visual layer changing
 *   thud   a headline number arriving, and only the three that matter
 *   stamp  a document landing: the surface table, and the closing card
 *   tick   a row building inside a card
 *   page   a quiet bed under the scroll, the only continuous sound
 *
 * Nothing is placed under the head beats. When his face is the whole frame the
 * voice carries it, and a sound there is decoration.
 *
 * Levels are baked into the files (see public/sfx004) at a deliberate
 * hierarchy: page -28dB up to thud -15dB, against a voice peaking at -0.8.
 */
import { BEATS } from './beats';

export type Cue = { sfx: string; at: number; vol?: number };

const cues: Cue[] = [];
const push = (sfx: string, at: number, vol = 1) => cues.push({ sfx, at: Math.max(0, at), vol });

for (const b of BEATS) {
  // the hook cuts assets every 0.62s; each switch gets its own hit
  if (b.mode === 'hook') {
    for (let t = 0; t < b.end - b.start; t += 0.62) push('flash', b.start + t);
    continue;
  }
  if (b.mode === 'head') continue;          // his voice owns these
  push('swish', b.start - 0.06);            // a hair early, so it leads the cut

  switch (b.id) {
    case 'launch':  push('thud', b.start + 0.16); break;
    case 'arc':     push('thud', b.start + 0.30); break;
    case 'gap':     push('thud', b.start + 0.02, 1.15); break;
    case 'access':  push('stamp', b.start + 0.30); break;
    case 'close':   push('stamp', b.start + 0.34); break;
    case 'pro':
    case 'design':
      for (let i = 0; i < 4; i++) push('tick', b.start + 0.24 + i * 0.13);
      break;
    case 'bench':
      for (let t = 0.3; t < b.end - b.start - 0.4; t += 2.9) push('page', b.start + t);
      break;
  }
}

export const CUES: Cue[] = cues.sort((a, b) => a.at - b.at);
