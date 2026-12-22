import { continueRender, delayRender, staticFile } from 'remotion';
import { useEffect, useState } from 'react';
import { BRAND, FontFile } from '../brand';

/**
 * Only faces the brand declares are loaded. Families that already exist on the
 * machine (macOS ships Helvetica Neue) are named in brand.fonts and need no
 * file, which keeps commercial fonts out of the bundle.
 */
const FONTS: FontFile[] = BRAND.fontFiles;

export const useFonts = (): void => {
  const [handle] = useState(() => delayRender('Loading RR fonts'));

  useEffect(() => {
    Promise.all(
      FONTS.map(({ family, weight, style = 'normal', file }) => {
        const face = new FontFace(family, `url(${staticFile(file)})`, { weight, style });
        return face.load().then((f) => document.fonts.add(f));
      })
    )
      .then(() => continueRender(handle))
      .catch((err) => {
        console.warn('Font load error (falling back to system fonts):', err);
        continueRender(handle);
      });
  }, [handle]);
};
