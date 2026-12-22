/**
 * BRAND — the single file to change when this kit is pointed at a new client.
 *
 * Everything else in the system (bands, timing, motion, layout) is format, not
 * brand, and should be left alone. Change these values and the whole thing
 * re-skins.
 *
 * Fonts: prefer family names that already exist on the machine over bundling
 * font files. "Helvetica Neue" ships with macOS, so naming it costs nothing and
 * avoids redistributing a commercial licence. Only add to `fontFiles` for faces
 * that are genuinely free to embed (Cormorant Garamond is OFL) or that the
 * client has licensed.
 */

export type FontFile = {
  family: string;
  weight: string;
  style?: string;
  /** Path inside public/, e.g. "fonts/CormorantGaramond-BoldItalic.ttf" */
  file: string;
};

export const BRAND = {
  name: 'Rozgaar Rhythms',

  colors: {
    /** The one accent. Used sparingly: chip bar, one word per scene, active states. */
    signal: '#F0313D',
    /** The ground everything sits on. */
    stage: '#070707',
    /** Primary text. */
    ink: '#FFFFFF',
    /** Warm off-white, for editorial moments. */
    cream: '#F5F0E8',
  },

  fonts: {
    /**
     * HOUSE FACE (hard rule, Manvendra, 3 Oct 2026): Plus Jakarta Sans for EVERY
     * piece of type we set on screen: graphics, labels, chips, headings, and
     * every number. Regular, italic, bold, any weight 200 to 800. The only
     * exception is a locked Type's caption style (Types 1 to 6 keep theirs).
     * OFL, so it travels with any kit.
     */
    house: '"PlusJakartaSans", system-ui, sans-serif',
    /**
     * LEGACY: the caption face of the locked Types 1 to 5. Not for new type.
     * Structure: headlines, captions, labels, UI. Wants a heavy grotesque.
     *
     * Note the family here has NO space — it is the name registered by the
     * bundled files below, not the macOS system face. That distinction is
     * load-bearing: the system "Helvetica Neue" has no true 900, so falling
     * back to it renders every headline visibly lighter.
     */
    sans: '"HelveticaNeue", "Helvetica Neue", Helvetica, Arial, sans-serif',
    /** The accent face, for the one word per scene that carries the idea. */
    serif: '"CormorantGaramond", Georgia, serif',
    /** Code and terminal text. */
    mono: 'ui-monospace, \"SF Mono\", Menlo, monospace',
  },

  /**
   * Faces loaded from public/ at render time. Anything listed here is embedded
   * in the output, so only list fonts you are licensed to embed. The three
   * families here are all OFL. If you own a heavy grotesque (Helvetica Neue Black, say), add its files
   * to public/fonts and register it here as 'HelveticaNeue' for the original RR headline weight.
   */
  fontFiles: [
    { family: 'PlusJakartaSans', weight: '200 800', file: 'fonts/PlusJakartaSans-Var.ttf' },
    { family: 'PlusJakartaSans', weight: '200 800', style: 'italic', file: 'fonts/PlusJakartaSans-Italic-Var.ttf' },
    { family: 'CormorantGaramond', weight: '700', style: 'italic', file: 'fonts/CormorantGaramond-BoldItalic.ttf' },
    { family: 'Poppins', weight: '900', file: 'yap/fonts/Poppins-Bold.ttf' },
    { family: 'Poppins', weight: '700', file: 'yap/fonts/Poppins-Bold.ttf' },
    { family: 'Poppins', weight: '600', file: 'yap/fonts/Poppins-SemiBold.ttf' },
    { family: 'Poppins', weight: '600', style: 'italic', file: 'yap/fonts/Poppins-SemiBoldItalic.ttf' },
  ] as FontFile[],
};
