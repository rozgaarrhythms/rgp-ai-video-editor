import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadFigtree } from "@remotion/google-fonts/Figtree";

export const OUTFIT = loadOutfit("normal", { weights: ["600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const FIGTREE = loadFigtree("normal", { weights: ["600", "700", "800"], subsets: ["latin"] }).fontFamily;

// YourBrand brand guide (Dec 2026)
export const C = {
  ink: "#0E2E37",
  teal: "#0E4A5C",
  accent: "#1F8A9B",
  gold: "#D4A72C",
  marker: "#FCE8A8",
  white: "#FFFFFF",
};
