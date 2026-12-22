export type ChecklistBItem = { name: string; why?: string };
export type ChecklistBTab = { label: string; items: ChecklistBItem[] };

export type ChecklistBBackground =
  | { kind: 'placeholder' }
  | { kind: 'clips'; clips: { src: string; durationS: number; focusX?: number }[]; darken: number; softenPx: number };

/** Props the composition receives. tools/checklist_b/build.py writes them from <folder>/checklist-b.json. */
export type ChecklistBProps = {
  id: string;
  count?: number;
  headline: { lines: { text: string; size: 'big' | 'small' }[]; highlight: string[] };
  windowTitle: string;
  tabs: ChecklistBTab[];
  keyword: string;
  ctaLine: string;
  beats: number[];
  windowBeat: number;
  beatsPerTab: number;
  durationS: number;
  background: ChecklistBBackground;
  endScreen: boolean;
};
