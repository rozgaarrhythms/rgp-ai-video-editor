import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";

export const JAKARTA = loadFont("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] }).fontFamily;

export const FPS = 30;
export const f = (s: number) => Math.round(s * FPS);

// YourBrand palette; GOLD_GRAD replaces the reference's lime green on the key word.
export const C = {
  ink: "#0E2E37",
  deep: "#061A20",
  teal: "#0E4A5C",
  accent: "#1F8A9B",
  gold: "#D4A72C",
  marker: "#FCE8A8",
  white: "#FFFFFF",
};
export const GOLD_GRAD = `linear-gradient(180deg, #FFFBEA 0%, ${C.marker} 42%, #EBC04E 100%)`;
export const GOLD_GLOW = "drop-shadow(0 4px 10px rgba(0,0,0,0.55)) drop-shadow(0 0 26px rgba(212,167,44,0.4))";

// clip timing (frames on the 30 fps base)
export const BASE = { src: "footage/base.mov" };
export const MATTE = { o1: { zero: 55, frames: 121 } };
export const V2_FRAMES = 750; // Manvendra's 21.97 s trim + 3 s end card
