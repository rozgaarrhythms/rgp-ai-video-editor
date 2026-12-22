import { Scene } from './types';

// ─────────────────────────────────────────────────────────────────
// DROP YOUR SPEAKER VIDEO into /public/ and update the name below
// ─────────────────────────────────────────────────────────────────
export const SPEAKER_VIDEO = 'speaker.mp4';

// ─────────────────────────────────────────────────────────────────
// SCENE BUILDER — edit this array to build your reel
//
// MODES:
//   'split'   — card on top 60%, speaker shows at bottom 40% (highest impact)
//               use for: hook, key stats, product intro, CTA
//   'speaker' — full frame talking head, no overlay
//               use for: context, narration, emotional lines
//   'motion'  — full screen card (Elements Based) or B-roll (Real Life Imaginary)
//               use for: stat reveals, product shots, proof moments
//
// SPLIT POSITION:
//   position: 'top'    — card on top, speaker face at bottom (default)
//   position: 'bottom' — card on bottom, speaker at top (rare)
//
// B-ROLL WORKFLOW (Real Life Imaginary format only):
//   1. Write the `description` field — what this scene should visually show
//   2. Use that description as your Higgsfield prompt to generate the clip
//   3. Drop the generated clip into /public/broll/
//   4. Set src to the filename
//
// RULES FROM REFERENCE REELS:
//   - Keep each scene 2–4 seconds
//   - Speaker face every 3–4 scenes minimum
//   - First 5 seconds = hook window. Lead with split + boldest claim.
//   - CTA = last 3–5 seconds only. One line. No more.
// ─────────────────────────────────────────────────────────────────

export const scenes: Scene[] = [

  // ── HOOK (0–3s) — card top, speaker at bottom ─────────────────
  {
    mode: 'split',
    duration: 3,
    content: {
      type: 'text-card',
      tag: 'THE TRUTH',
      headline: 'You\'re doing\nthis wrong.',
      bg: '#F0313D',
      textColor: '#ffffff',
      position: 'top',
    },
  },

  // ── CONTEXT (3–7s) — speaker delivers the setup ───────────────
  {
    mode: 'speaker',
    duration: 4,
    content: null,
  },

  // ── PROBLEM STAT (7–10s) — full screen dark card ──────────────
  {
    mode: 'motion',
    duration: 3,
    content: {
      type: 'text-card',
      tag: 'THE REALITY',
      headline: '3 hours.\n1 reel.',
      sub: 'That\'s not a content strategy.',
      bg: '#0D0D0D',
      textColor: '#ffffff',
    },
  },

  // ── SPEAKER (10–14s) ──────────────────────────────────────────
  {
    mode: 'speaker',
    duration: 4,
    content: null,
  },

  // ── SOLUTION (14–17s) — card top, dark ────────────────────────
  {
    mode: 'split',
    duration: 3,
    content: {
      type: 'text-card',
      tag: 'THE FIX',
      headline: 'Automate\nyour edits.',
      bg: '#0D0D0D',
      textColor: '#ffffff',
      position: 'top',
    },
  },

  // ── SPEAKER (17–21s) ──────────────────────────────────────────
  {
    mode: 'speaker',
    duration: 4,
    content: null,
  },

  // ── BENEFIT (21–24s) — full screen cream card ─────────────────
  {
    mode: 'motion',
    duration: 3,
    content: {
      type: 'text-card',
      tag: 'THE RESULT',
      headline: 'Same reel.\n20 minutes.',
      sub: 'Every time.',
      bg: '#F5F0E8',
      textColor: '#0D0D0D',
    },
  },

  // ── SPEAKER (24–27s) ──────────────────────────────────────────
  {
    mode: 'speaker',
    duration: 3,
    content: null,
  },

  // ── CTA (27–30s) — card top, red, brand close ─────────────────
  {
    mode: 'split',
    duration: 3,
    content: {
      type: 'text-card',
      tag: 'FOLLOW FOR MORE',
      headline: 'Rozgaar\nRhythms.',
      sub: 'AI × Content × Growth',
      bg: '#F0313D',
      textColor: '#ffffff',
      position: 'top',
    },
  },

];
