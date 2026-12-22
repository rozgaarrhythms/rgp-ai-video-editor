/**
 * Beat sheet for "LinkedIn Automation Tool".
 *
 * Times are seconds against the source recording, read out of the word
 * timings in Main Files- RR/Linkedin Automation Tool /data/transcript.json.
 * Every boundary lands on the first frame of a spoken anchor word, so the
 * graphic swap reads as caused by the sentence rather than parked next to it.
 *
 * The recording is never cut. Manvendra trimmed and cleaned it before handing it
 * over, so the only thing that changes on a boundary is the layout and the
 * graphic on top.
 */
import { Layout } from './theme';

export type BeatId =
  | 'repo'
  | 'growth'
  | 'free'
  | 'eleven'
  | 'handles'
  | 'engage'
  | 'killer'
  | 'tracker'
  | 'pull'
  | 'segment'
  | 'stop'
  | 'game'
  | 'cta';

export type Beat = {
  id: BeatId;
  start: number;
  end: number;
  layout: Layout;
  /** The spoken words the boundary is pinned to. Documentation, not code. */
  anchor: string;
};

export const BEATS: Beat[] = [
  { id: 'repo',    start: 0.0,   end: 3.54,  layout: 'wide',   anchor: 'found this free GitHub repo' },
  { id: 'growth',  start: 3.54,  end: 5.14,  layout: 'wide',   anchor: 'growth manager for your LinkedIn profile' },
  { id: 'free',    start: 5.14,  end: 6.88,  layout: 'tall',   anchor: "and it's completely free" },
  { id: 'eleven',  start: 6.88,  end: 8.84,  layout: 'square', anchor: 'bundles 11 LinkedIn skills' },
  { id: 'handles', start: 8.84,  end: 12.98, layout: 'wide',   anchor: 'posts / captions / images' },
  { id: 'engage',  start: 12.98, end: 16.64, layout: 'wide',   anchor: "commenting on other people's posts" },
  { id: 'killer',  start: 16.64, end: 18.54, layout: 'motion', anchor: 'its killer feature' },
  { id: 'tracker', start: 18.54, end: 19.78, layout: 'square', anchor: 'the engagement tracker' },
  { id: 'pull',    start: 19.78, end: 24.08, layout: 'wide',   anchor: 'it pulls every person who interacted' },
  { id: 'segment', start: 24.08, end: 30.14, layout: 'wide',   anchor: 'peers / above you / could buy' },
  { id: 'stop',    start: 30.14, end: 33.22, layout: 'tall',   anchor: 'stop commenting on every random post' },
  { id: 'game',    start: 33.22, end: 34.54, layout: 'tall',   anchor: "that's the whole game" },
  { id: 'cta',     start: 34.54, end: 39.94, layout: 'square', anchor: 'comment anything / hit follow' },
];

export const TOTAL_SECONDS = 39.94;

/**
 * Sub-beats: the moments inside a long beat where one more thing lands. Kept
 * here rather than hard-coded in the scene so the whole timing of the film is
 * readable in one file.
 */
export const SUB = {
  /** handles: each capability checks in on the word that names it. */
  writePosts: 10.14,
  captions: 11.28,
  images: 12.18,
  /** engage: the comment lands, then the tag. */
  commenting: 13.94,
  engagement: 15.64,
  /** pull: the stream starts on "pulls". */
  pulls: 21.84,
  interacted: 23.1,
  /** segment: one column per named group. */
  peers: 25.52,
  above: 26.68,
  buyers: 28.04,
  /** cta: the follow press. */
  follow: 38.24,
};
