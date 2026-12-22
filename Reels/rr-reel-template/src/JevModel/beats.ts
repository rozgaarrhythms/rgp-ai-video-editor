import { sec } from './theme';

export interface Beat {
  id: string;
  name: string;
  chapter: number;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
}

export const BEATS: Beat[] = [
  {
    id: 'b1_hook',
    name: 'THE JEV REVOLUTION',
    chapter: 1,
    startSec: 0.0,
    endSec: 23.0,
    startFrame: sec(0.0),
    endFrame: sec(23.0),
  },
  {
    id: 'b2_system1',
    name: 'SEMANTIC REFLEX',
    chapter: 2,
    startSec: 23.0,
    endSec: 56.5,
    startFrame: sec(23.0),
    endFrame: sec(56.5),
  },
  {
    id: 'b3_probabilistic',
    name: 'PROBABILISTIC DECISIONS',
    chapter: 3,
    startSec: 56.5,
    endSec: 78.5,
    startFrame: sec(56.5),
    endFrame: sec(78.5),
  },
  {
    id: 'b4_agent_triage',
    name: 'AI AGENT TRIAGE',
    chapter: 4,
    startSec: 78.5,
    endSec: 104.0,
    startFrame: sec(78.5),
    endFrame: sec(104.0),
  },
  {
    id: 'b5_hybrid_stack',
    name: 'HYBRID STACK & LATENCY',
    chapter: 5,
    startSec: 104.0,
    endSec: 139.5,
    startFrame: sec(104.0),
    endFrame: sec(139.5),
  },
  {
    id: 'b6_cta',
    name: 'GET THE JEV DOSSIER',
    chapter: 6,
    startSec: 139.5,
    endSec: 165.43,
    startFrame: sec(139.5),
    endFrame: 4963,
  },
];

export const TOTAL_FRAMES = 4963;

