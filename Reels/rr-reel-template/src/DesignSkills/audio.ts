/**
 * Sound design for Type 1.
 *
 * Two layers. A music bed running the whole way at low level, and one cue per
 * thing that actually happens on screen. The rule for cues is that a sound only
 * exists if something moved: an entrance, a strike, a snap, a stamp, a section
 * change. Nothing is decorative.
 *
 * Levels are relative to each file, which is normalised to 0.85 peak. The voice
 * peaks around 0.5, so a cue at 0.30 sits under it and a tick at 0.14 is felt
 * more than heard.
 *
 * PROPOSED, not yet approved. Every line has a note saying what it marks so it
 * can be argued with individually.
 */

export type Cue = { at: number; sfx: string; vol: number; note: string };

/**
 * The bed is sidechained to the voice. It runs at OPEN in the gaps, which is
 * where the energy has to come from, and pulls down to DUCKED under speech.
 *
 * A single flat level cannot do both jobs: quiet enough to sit under the voice
 * is too quiet to be felt at all, which is exactly what the first pass sounded
 * like. The envelope is precomputed by tools/duck_envelope.py.
 */
export const BED = {
  file: 'audio/bed.mp3',
  open: 0.30,
  ducked: 0.11,
};

export const CUES: Cue[] = [
  // ── hook ──────────────────────────────────────────────────────────────────
  { at: 0.10, sfx: 'riser', vol: 0.26, note: 'title rises in' },
  { at: 0.95, sfx: 'pop', vol: 0.20, note: 'skill card 1 drops' },
  { at: 1.11, sfx: 'pop', vol: 0.20, note: 'skill card 2' },
  { at: 1.27, sfx: 'pop', vol: 0.20, note: 'skill card 3' },
  { at: 3.10, sfx: 'swish', vol: 0.34, note: 'red strike sweeps the three cards' },
  { at: 3.58, sfx: 'tick', vol: 0.16, note: 'NOT INSTALLED lands' },

  // ── 1. Impeccable ─────────────────────────────────────────────────────────
  { at: 6.94, sfx: 'whoosh', vol: 0.30, note: 'section change to Impeccable' },
  { at: 7.50, sfx: 'tick', vol: 0.13, note: 'command grid filling' },
  { at: 7.82, sfx: 'tick', vol: 0.13, note: 'grid' },
  { at: 8.14, sfx: 'tick', vol: 0.13, note: 'grid' },
  { at: 8.46, sfx: 'tick', vol: 0.13, note: 'grid' },
  { at: 8.78, sfx: 'tick', vol: 0.13, note: 'grid' },
  { at: 9.10, sfx: 'tick', vol: 0.13, note: 'grid' },
  { at: 9.42, sfx: 'confirm', vol: 0.22, note: 'counter lands on 23' },

  { at: 10.74, sfx: 'swish', vol: 0.19, note: '/audit slides in' },
  { at: 11.34, sfx: 'swish', vol: 0.19, note: '/polish' },
  { at: 12.10, sfx: 'swish', vol: 0.19, note: '/bolder' },
  { at: 12.64, sfx: 'swish', vol: 0.19, note: '/quieter' },
  { at: 13.24, sfx: 'swish', vol: 0.22, note: '/animate, the last one' },
  { at: 13.82, sfx: 'pop', vol: 0.24, note: 'brace closes into EVERYTHING IN ONE' },

  { at: 14.62, sfx: 'tick', vol: 0.15, note: 'page mock appears' },
  { at: 15.86, sfx: 'pop', vol: 0.22, note: 'command palette opens' },
  { at: 16.26, sfx: 'keyboard', vol: 0.13, note: 'typing /polish' },

  { at: 17.16, sfx: 'tick', vol: 0.15, note: 'compare cards appear' },
  { at: 18.06, sfx: 'swish', vol: 0.26, note: 'PROTOTYPE struck through' },
  { at: 18.32, sfx: 'confirm', vol: 0.24, note: 'PRODUCTION wins' },

  // ── 2. Taste ──────────────────────────────────────────────────────────────
  { at: 19.50, sfx: 'whoosh', vol: 0.30, note: 'section change to Taste' },
  { at: 22.84, sfx: 'swish', vol: 0.32, note: 'red strike across the slop wall' },
  { at: 23.04, sfx: 'stamp', vol: 0.36, note: 'ANTI-SLOP stamp lands' },

  { at: 25.34, sfx: 'pop', vol: 0.21, note: 'Codex tile' },
  { at: 26.10, sfx: 'pop', vol: 0.21, note: 'Claude Code tile' },
  { at: 26.88, sfx: 'pop', vol: 0.21, note: 'GLM tile' },
  { at: 28.00, sfx: 'pop', vol: 0.21, note: 'Any LLM tile' },
  { at: 28.42, sfx: 'swish', vol: 0.22, note: 'tiles gather into a row' },

  { at: 30.96, sfx: 'sweep', vol: 0.20, note: 'scan line reads the brief' },
  { at: 33.52, sfx: 'tick', vol: 0.15, note: 'a brief line lights up' },
  { at: 33.68, sfx: 'confirm', vol: 0.19, note: 'reading hits 100 percent' },

  { at: 37.14, sfx: 'swish', vol: 0.17, note: 'connectors draw out' },
  { at: 37.40, sfx: 'pop', vol: 0.19, note: 'tone: editorial' },
  { at: 37.80, sfx: 'pop', vol: 0.19, note: 'spacing: generous' },
  { at: 38.20, sfx: 'pop', vol: 0.19, note: 'colour: restrained' },

  { at: 41.94, sfx: 'tick', vol: 0.14, note: 'hallucinated blocks appear' },
  { at: 44.14, sfx: 'snap', vol: 0.34, note: 'blocks snap into an ordered grid' },

  { at: 47.06, sfx: 'pop', vol: 0.19, note: 'Figma link card' },
  { at: 47.42, sfx: 'pop', vol: 0.19, note: 'URL card' },
  { at: 47.78, sfx: 'pop', vol: 0.19, note: 'screenshot card' },
  { at: 48.82, sfx: 'swish', vol: 0.23, note: 'all three flow into the moodboard' },

  // ── 3. Emil Kowalski ──────────────────────────────────────────────────────
  { at: 51.90, sfx: 'whoosh', vol: 0.27, note: 'hero cut across the section change' },
  { at: 55.74, sfx: 'riser', vol: 0.20, note: 'the name reveals' },
  { at: 56.74, sfx: 'pop', vol: 0.17, note: 'emilkowal.ski chip' },
  { at: 57.32, sfx: 'tick', vol: 0.15, note: 'his UI plate' },

  { at: 60.92, sfx: 'sweep', vol: 0.19, note: 'the years bar fills' },
  { at: 62.52, sfx: 'swish', vol: 0.21, note: 'arrow draws to the LLM' },
  { at: 63.12, sfx: 'confirm', vol: 0.22, note: 'LLM node lights up' },

  { at: 67.06, sfx: 'pop', vol: 0.20, note: 'banner focus ring' },
  { at: 67.76, sfx: 'tick', vol: 0.15, note: 'the question appears' },
  { at: 70.30, sfx: 'confirm', vol: 0.26, note: 'YES selected, banner animates' },

  { at: 73.44, sfx: 'tick', vol: 0.14, note: 'alignment guides appear' },
  { at: 73.76, sfx: 'snap', vol: 0.30, note: 'element snaps to the grid' },

  { at: 76.42, sfx: 'tick', vol: 0.12, note: 'spacing counts down' },
  { at: 77.10, sfx: 'tick', vol: 0.12, note: 'spacing' },
  { at: 77.80, sfx: 'tick', vol: 0.12, note: 'spacing' },
  { at: 78.72, sfx: 'confirm', vol: 0.19, note: 'spacing settles' },

  { at: 80.44, sfx: 'swish', vol: 0.21, note: 'hero cut on and so forth' },

  // ── in short ──────────────────────────────────────────────────────────────
  { at: 81.16, sfx: 'whoosh', vol: 0.28, note: 'section change to the summary' },
  { at: 82.14, sfx: 'stamp', vol: 0.30, note: 'Impeccable: BUILDS IT' },
  { at: 84.40, sfx: 'stamp', vol: 0.34, note: 'Taste: KILLS GENERIC' },
  { at: 86.64, sfx: 'stamp', vol: 0.40, note: 'Emil: FEELS EXPENSIVE, the payoff' },

  // ── the ask ───────────────────────────────────────────────────────────────
  { at: 87.90, sfx: 'whoosh', vol: 0.26, note: 'hero cut into the CTA' },
  { at: 89.62, sfx: 'riser', vol: 0.25, note: 'the word design reveals' },
  { at: 90.32, sfx: 'pop', vol: 0.17, note: 'Impeccable chip' },
  { at: 90.46, sfx: 'pop', vol: 0.17, note: 'Taste chip' },
  { at: 90.60, sfx: 'pop', vol: 0.17, note: 'Emil chip' },

  { at: 91.72, sfx: 'pop', vol: 0.21, note: 'YouTube mark' },
  { at: 92.28, sfx: 'tick', vol: 0.15, note: 'the plate lands' },
  { at: 93.62, sfx: 'swish', vol: 0.19, note: 'final hero cut' },
];
