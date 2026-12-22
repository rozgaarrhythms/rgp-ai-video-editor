// Props for the BuildWithAI composition. Written by tools/bwai/build.py from the episode folder's episode.json:
// every time here is already in cut seconds (the build resolves each `match` phrase against the transcript).
export type Mode = 'full' | 'low' | 'phone';
export type Word = [string, number, number];

export type Beat = {
  id: string;
  card: string;          // hook | series | title | phone | band | tiles | flow | chips | split | search | clip | comment | repo | follow | none
  mode: Mode;
  at: number;            // beat start (cut s)
  end: number;           // next beat start
  card_at?: number;      // when the card itself animates in (defaults to at)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [k: string]: any;
};

export type Overlay = { kind: 'chip' | 'ep' | 'big'; text: string; at: number; until: number; red?: boolean; ep?: number };

export type BwaiProps = {
  dark: boolean;
  id: string;
  ep: number;
  pub: string;           // public/ folder of this episode's media, e.g. "bwai/125"
  cut_s: number;
  end_screen: boolean;
  words: Word[];
  hero: string[];
  beats: Beat[];
  overlays: Overlay[];
};
