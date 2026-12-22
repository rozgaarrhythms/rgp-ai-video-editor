import { continueRender, delayRender, staticFile } from 'remotion';
import { useEffect, useState } from 'react';

/** Plus Jakarta Sans, digits and number punctuation only (OFL, variable 200-800). */
export const useNumFont = (): void => {
  const [handle] = useState(() => delayRender('Loading RRNum'));
  useEffect(() => {
    const face = new FontFace('RRNum', `url(${staticFile('fonts/PlusJakartaSans-Var.ttf')})`, {
      weight: '200 900',
      unicodeRange: 'U+0030-0039, U+0025, U+0024, U+20B9, U+002B',
    });
    face.load().then((f) => { document.fonts.add(f); continueRender(handle); })
      .catch(() => continueRender(handle));
  }, [handle]);
};
