import React from "react";
import { useCurrentFrame } from "remotion";
import { ease, prog } from "../lib/motion";
import { C, GOLD_GLOW, GOLD_GRAD, JAKARTA, f } from "./look";
import CAPS from "./caps.json";

// Caption style from Manvendra's reference (Caption style.mp4): one big key word, small white words
// tucked at its corners. Every word of a page is laid out from its first frame (hidden until
// spoken), so the block never re-centres as words arrive; tucked at its corners (top-left, top-right, bottom-right). Small words fade up out of a blur;
// the big word drops from 1.16x scale and a blur into place, then glows. Lime → YourBrand gold.
export type W = { w: string; at: number };
export type Page = { t0: number; t1: number; graphic?: string | null; theme?: string; strike?: number | null; tl: W[]; big: W[]; br: W[]; tr: W[] };
// On the white insert ground the small words go ink and the key word goes teal (gold stays for dark frames).
const TEAL_GRAD = `linear-gradient(180deg, ${C.accent} 0%, ${C.teal} 100%)`;
export const PAGES = CAPS as Page[];

export const SMALL = 46;
export const BIG = 128;

export const SmallWord: React.FC<{ w: W; last?: boolean; color?: string }> = ({ w, last, color = C.white }) => {
  const fr = useCurrentFrame();
  const a = f(w.at);
  const p = fr < a ? 0 : prog(fr, a, 6, ease.expoOut);
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: last ? 0 : "0.26em",
        opacity: Math.min(1, p * 1.6),
        filter: p < 0.98 ? `blur(${(1 - p) * 9}px)` : undefined,
        transform: `translateY(${(1 - p) * 10}px)`,
        color,
      }}
    >
      {w.w}
    </span>
  );
};

const BigWord: React.FC<{ w: W; last?: boolean; light?: boolean }> = ({ w, last, light }) => {
  const fr = useCurrentFrame();
  const a = f(w.at);
  const p = fr < a ? 0 : prog(fr, a, 7, ease.expoOut);
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: last ? 0 : "0.22em",
        opacity: Math.min(1, p * 1.5),
        transform: `scale(${1.16 - 0.16 * p})`,
        filter: p < 0.98 ? `blur(${(1 - p) * 12}px)` : undefined,
        backgroundImage: light ? TEAL_GRAD : GOLD_GRAD,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        paddingBottom: 8,
      }}
    >
      {w.w}
    </span>
  );
};

const smallStyle: React.CSSProperties = {
  position: "absolute",
  whiteSpace: "nowrap",
  fontFamily: JAKARTA,
  fontWeight: 600,
  fontSize: SMALL,
  letterSpacing: -0.5,
  lineHeight: 1,
  textShadow: "0 2px 14px rgba(0,0,0,0.55)",
};

const Stack: React.FC<{ p: Page; y: number }> = ({ p, y }) => {
  const fr = useCurrentFrame();
  const out = prog(fr, f(p.t1) - 5, 5, ease.expoIn);
  const bigLen = p.big.map((w) => w.w).join(" ").length;
  const size = Math.min(BIG, 900 / (0.6 * bigLen));
  const light = p.theme === "light";
  const ink = light ? C.ink : C.white;
  const sh = light ? "none" : "0 2px 14px rgba(0,0,0,0.55)";
  const strike = p.strike ? prog(fr, f(p.strike), 8, ease.expoOut) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        display: "flex",
        justifyContent: "center",
        opacity: 1 - out,
        filter: out > 0.01 ? `blur(${out * 14}px)` : undefined,
        transform: `scale(${1 - out * 0.04})`,
      }}
    >
      <div style={{ position: "relative" }}>
        {p.tl.length > 0 && (
          <div style={{ ...smallStyle, textShadow: sh, left: 8, bottom: "100%", marginBottom: -size * 0.1 }}>
            {p.tl.map((w, i) => <SmallWord key={i} w={w} last={i === p.tl.length - 1} color={ink} />)}
          </div>
        )}
        {p.tr.length > 0 && (
          <div style={{ ...smallStyle, textShadow: sh, right: 8, bottom: "100%", marginBottom: -size * 0.1 }}>
            {p.tr.map((w, i) => <SmallWord key={i} w={w} last={i === p.tr.length - 1} color={ink} />)}
          </div>
        )}
        <div
          style={{
            fontFamily: JAKARTA,
            fontWeight: 800,
            fontSize: size,
            letterSpacing: -size * 0.035,
            lineHeight: 1.02,
            whiteSpace: "nowrap",
            filter: light ? "drop-shadow(0 6px 16px rgba(14,46,55,0.18))" : GOLD_GLOW,
            position: "relative",
          }}
        >
          {p.big.map((w, i) => <BigWord key={i} w={w} last={i === p.big.length - 1} light={light} />)}
          {strike > 0 && (
            <div style={{ position: "absolute", left: -10, top: "52%", height: 10, width: `calc(${strike * 100}% + 20px)`, background: C.white, borderRadius: 5, boxShadow: "0 0 18px rgba(255,255,255,0.6)", transform: "rotate(-3deg)", transformOrigin: "left center" }} />
          )}
        </div>
        {p.br.length > 0 && (
          <div style={{ ...smallStyle, textShadow: sh, right: 8, top: "100%", marginTop: -size * 0.12 }}>
            {p.br.map((w, i) => <SmallWord key={i} w={w} last={i === p.br.length - 1} color={ink} />)}
          </div>
        )}
      </div>
    </div>
  );
};

// Draws the live caption page. Pages marked `graphic` are drawn by their scene instead.
export const Captions: React.FC<{ y: (p: Page) => number }> = ({ y }) => {
  const fr = useCurrentFrame();
  const t = fr / 30;
  return (
    <>
      {PAGES.filter((p) => !p.graphic && t >= p.t0 - 0.01 && t < p.t1).map((p, i) => (
        <Stack key={i} p={p} y={y(p)} />
      ))}
    </>
  );
};
