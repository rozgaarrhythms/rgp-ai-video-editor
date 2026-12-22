import React, { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C } from "./look";

const TAU = Math.PI * 2;
type Blob = { x: number; y: number; r: number; a: number };
const blobMask = (b: Blob) =>
  `radial-gradient(circle ${b.r}px at ${b.x}% ${b.y}%, rgba(0,0,0,${b.a}) 0%, rgba(0,0,0,${b.a * 0.55}) 26%, rgba(0,0,0,${b.a * 0.16}) 58%, rgba(0,0,0,0) 100%)`;

// Gold Family's GoldAurora in YourBrand colours: a deep-ink canvas, a revolving teal/gold conic
// field seen through three soft windows orbiting the frame edges. No grid.
export const Aurora: React.FC<{ pulse?: number; centerDim?: number }> = ({ pulse = 0, centerDim = 0.5 }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const k = 1 + 0.12 * pulse;
  const blobs: Blob[] = [
    { x: 50 + 46 * Math.cos(TAU * (t / 16) - 1.9), y: 50 + 50 * Math.sin(TAU * (t / 16) - 1.9), r: 1150, a: 0.95 },
    { x: 50 + 50 * Math.cos(-TAU * (t / 23) + 1.2), y: 50 + 44 * Math.sin(-TAU * (t / 23) + 1.2), r: 1300, a: 0.7 },
    { x: 50 + 40 * Math.sin(TAU * (t / 9.5) + 0.6), y: 50 + 46 * Math.sin(TAU * (t / 13) + 2.4), r: 860, a: 0.55 },
  ].map((b) => ({ ...b, a: Math.min(1, b.a * k) }));
  const spin = 40 + t * 9;
  const cx = 50 + 8 * Math.sin(TAU * (t / 19));
  const cy = 50 + 6 * Math.cos(TAU * (t / 15));
  const conic = `conic-gradient(from ${spin}deg at ${cx}% ${cy}%, ${C.teal}, ${C.accent} 14%, #0b3a46 27%, ${C.deep} 40%, ${C.gold} 50%, #f0cf74 56%, ${C.teal} 68%, ${C.accent} 82%, ${C.teal})`;
  const mask = blobs.map(blobMask).join(", ");
  return (
    <AbsoluteFill style={{ backgroundColor: C.deep }}>
      <AbsoluteFill style={{ maskImage: mask, WebkitMaskImage: mask, opacity: 0.85 }}>
        <div style={{ position: "absolute", inset: -200, backgroundImage: conic, filter: "blur(64px)" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(ellipse 70% 60% at ${50 - 30 * Math.cos(TAU * (t / 27))}% ${50 + 34 * Math.sin(TAU * (t / 27))}%, rgba(31,138,155,0.22) 0%, rgba(31,138,155,0) 70%)`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(ellipse 58% 52% at 50% 50%, rgba(6,26,32,${centerDim}) 0%, rgba(6,26,32,${centerDim * 0.6}) 45%, rgba(6,26,32,0) 80%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// Film grain + vignette (Gold Family Finish).
export const Finish: React.FC<{ vignette?: number; grain?: number }> = ({ vignette = 0.55, grain = 0.08 }) => {
  const frame = useCurrentFrame();
  const tile = useMemo(() => {
    const s = 256;
    const c = document.createElement("canvas");
    c.width = s;
    c.height = s;
    const g = c.getContext("2d")!;
    const img = g.createImageData(s, s);
    for (let i = 0; i < s * s; i++) {
      const v = Math.floor(random(`grain-${i}`) * 255);
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c.toDataURL();
  }, []);
  const ox = Math.floor(random(`gx-${frame}`) * 256);
  const oy = Math.floor(random(`gy-${frame}`) * 256);
  return (
    <>
      <AbsoluteFill style={{ backgroundImage: `url(${tile})`, backgroundPosition: `${ox}px ${oy}px`, mixBlendMode: "overlay", opacity: grain }} />
      <AbsoluteFill style={{ backgroundImage: `radial-gradient(ellipse 85% 78% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)` }} />
    </>
  );
};
