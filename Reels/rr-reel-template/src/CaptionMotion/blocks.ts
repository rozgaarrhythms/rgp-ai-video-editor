/**
 * The layout sheet for "MCP vs CLI".
 *
 * A block is a stretch of film with one layout and, usually, one graphic. It is
 * coarser than a caption card on purpose: the captions change every second or
 * so, and if the frame changed with them the result would be a strobe. So the
 * captions carry the rhythm and the blocks carry the structure, and they are
 * allowed to be on different clocks.
 *
 * Boundaries land on section starts read from the transcript, never on round
 * numbers.
 */
import { Layout } from './stage';

export type SceneId =
  | 'none'
  | 'title'
  | 'cliDef'
  | 'remote'
  | 'mcpDef'
  | 'toolbox'
  | 'server'
  | 'pipeline'
  | 'compare'
  | 'equation'
  | 'tokens'
  | 'endcard';

export type Block = {
  start: number;
  end: number;
  layout: Layout;
  scene: SceneId;
  props?: Record<string, unknown>;
};

export const BLOCKS: Block[] = [
  { start: 0.0,   end: 2.76,  layout: 'motion', scene: 'title' },
  { start: 2.76,  end: 9.7,   layout: 'full',   scene: 'none' },
  { start: 9.7,   end: 13.7,  layout: 'right',  scene: 'cliDef' },
  { start: 13.7,  end: 22.95, layout: 'right',  scene: 'remote' },
  { start: 22.95, end: 26.3,  layout: 'motion', scene: 'mcpDef' },
  { start: 26.3,  end: 30.3,  layout: 'left',   scene: 'toolbox' },
  { start: 30.3,  end: 38.95, layout: 'left',   scene: 'server',
    props: { name: 'Notion', tint: '#FFFFFF', task: 'create a content calendar',
             bullets: ['spacing', 'columns', 'the days', 'a week or a month'] } },
  { start: 38.95, end: 48.3,  layout: 'full',   scene: 'none' },
  { start: 48.3,  end: 57.3,  layout: 'right',  scene: 'server',
    props: { name: 'Figma', tint: '#A259FF', task: 'turn this design into something else',
             bullets: ['read the frame', 'generate the image', 'upload it back'] } },
  { start: 57.3,  end: 68.3,  layout: 'right',  scene: 'server',
    props: { name: 'Higgsfield', tint: '#F0313D', task: 'pick the model for the job',
             bullets: ['image models', 'video models', 'it chooses, not you'] } },
  { start: 68.3,  end: 71.6,  layout: 'motion', scene: 'title',
    props: { kicker: 'but', line: 'here is where it gets interesting' } },
  { start: 71.6,  end: 83.5,  layout: 'full',   scene: 'none' },
  { start: 83.5,  end: 97.2,  layout: 'left',   scene: 'pipeline' },
  { start: 97.2,  end: 113.5, layout: 'left',   scene: 'pipeline', props: { lit: true } },
  { start: 113.5, end: 123.3, layout: 'full',   scene: 'none' },
  { start: 123.3, end: 140.0, layout: 'motion', scene: 'compare' },
  { start: 140.0, end: 148.7, layout: 'right',  scene: 'equation' },
  { start: 148.7, end: 161.8, layout: 'right',  scene: 'tokens' },
  { start: 161.8, end: 172.6, layout: 'full',   scene: 'none' },
  { start: 172.6, end: 177.5, layout: 'motion', scene: 'endcard' },
];

export const TOTAL_SECONDS = 177.5;
