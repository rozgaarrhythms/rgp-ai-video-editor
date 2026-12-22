// Dark mode for the 082-family split films: render with --props='{"dark":true}' and the canvas goes black.
// Cards keep their white boxes; only the canvas and text drawn straight on it change.
import { getInputProps } from 'remotion';

export const DARK: boolean = (() => {
  try { return (getInputProps() as { dark?: boolean })?.dark === true; } catch { return false; }
})();

// Calm mode for the faceless reels (Manvendra, 9 Dec 2026, after 126): plain canvas, one idea per screen, a small
// caption sitting right on top of the visual so a muted viewer reads both in one place. --props='{"calm":true}'.
export const CALM: boolean = (() => {
  try { return (getInputProps() as { calm?: boolean })?.calm === true; } catch { return false; }
})();
