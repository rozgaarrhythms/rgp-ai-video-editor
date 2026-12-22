export type SceneMode = 'split' | 'speaker' | 'motion';

// 'top' = card on top, speaker visible at bottom (default)
// 'bottom' = card on bottom, speaker visible at top
export type SplitPosition = 'top' | 'bottom';

export type TextCardContent = {
  type: 'text-card';
  headline: string;
  sub?: string;
  tag?: string;
  bg: string;
  textColor: string;
  position?: SplitPosition;
};

export type BrollContent = {
  type: 'broll';
  src: string;
  // What this B-roll should show — use this to write your Higgsfield prompt
  description: string;
};

export type SceneContent = TextCardContent | BrollContent | null;

export type Scene = {
  mode: SceneMode;
  duration: number;
  content: SceneContent;
};
