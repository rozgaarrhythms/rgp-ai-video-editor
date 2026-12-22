/**
 * BRAND, the only file to change when pointing this kit at a different channel.
 *
 * Everything else is FORMAT, not brand: the safe-zone grid, the scroll easing,
 * the pulse, the stagger. Those live in PromptReveal/index.tsx and are meant to
 * stay put. Change the three colours here and the whole board re-skins.
 *
 * FONTS. Only the red COMMENT bar uses `sans`; every other glyph on the board is
 * Menlo, which ships with macOS and falls back cleanly everywhere else. Naming a
 * font family costs nothing and distributes nothing. Putting a file in
 * `fontFiles` embeds it in every rendered video, so list a face there only if
 * you are licensed to redistribute it.
 *
 * Rozgaar Rhythms renders this bar in licensed Helvetica Neue Black. Those files
 * are deliberately NOT in this kit. To use your own heavy grotesque: drop the
 * file in public/fonts, add it to fontFiles, and point `sans` at its family name.
 */

export type FontFile = {
  family: string;
  weight: string;
  style?: string;
  /** Path inside public/, e.g. "fonts/YourSans-Black.otf" */
  file: string;
};

export const BRAND = {
  name: 'Prompt Reveal',

  colors: {
    /** The one accent. Comment bar, shot numbers, scroll progress. */
    signal: '#F0313D',
    /** The ground everything sits on. */
    stage: '#070707',
    /** Primary text. */
    ink: '#FFFFFF',
    /** Warm off-white, for the trigger word and the PROMPT label. */
    cream: '#F5F0E8',
  },

  fonts: {
    sans: '"Helvetica Neue", Helvetica, "Arial Black", Arial, sans-serif',
    serif: 'Georgia, serif',
  },

  /** Empty on purpose. See the note above before adding anything here. */
  fontFiles: [] as FontFile[],
};
