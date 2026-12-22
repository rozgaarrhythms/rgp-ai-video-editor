import React from 'react';
import {Composition, continueRender, delayRender, staticFile} from 'remotion';
import {Hypercut} from './Hypercut';

// Display and Mono are the two families fx.tsx uses. Swap the files, keep the names.
const FONTS: [string, string, string][] = [
  ['Display', 'fonts/PlusJakartaSans-var.woff2', '200 800'],
  ['Mono', 'fonts/JetBrainsMono-var.woff2', '100 800'],
];
const fontHandle = delayRender('fonts');
Promise.all(FONTS.map(([n, f, w]) => new FontFace(n, `url(${staticFile(f)})`, {weight: w}).load().then((ff) => document.fonts.add(ff)))).then(() => continueRender(fontHandle));

export const Root: React.FC = () => (
  <>
    <Composition id="Hypercut" component={Hypercut} fps={30} width={1080} height={1920} durationInFrames={180} />
  </>
);
