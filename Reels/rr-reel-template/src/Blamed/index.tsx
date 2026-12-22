import React from 'react';
import { StudioFilm, studioFrames, type Big, type Proof } from '../Studio/kit';
import type { Zoom } from '../Walk/kit';
import { WORDS } from './words';
import toms from '../../public/blamed/proofs/toms.json';
import fortune from '../../public/blamed/proofs/fortune.json';
import register2 from '../../public/blamed/proofs/register2.json';
import aiid from '../../public/blamed/proofs/aiid.json';

/*
 * 033 WHO GETS BLAMED (AI Governance), the first Type 10 White Studio build.
 * Folder: Main Files- RR/Who Gets Blamed/ (tools/build.py, visual-research/MANIFEST.md).
 *
 * PLACEHOLDER until Flow delivers: plate.mp4 is O6's green screen keyed onto a synthetic cyclorama, and
 * the voice is a macOS scratch read of the script. Every timing below hangs off a WORD INDEX, so when
 * the real read lands (build.py words + emit) the beats re-flow on their own.
 *
 * Index cheat sheet: 3 deleted · 39-40 code freeze · 57-59 no way back · 69 blamed · 70-71 the AI ·
 * 75 Replit's · 87-88 the founder · 117 request · 123 lock · 129 shared
 */

const BIGS: Big[] = [
  { i: [0, 3], over: 'an AI agent', land: 3, lines: ['DELETED'], out: 2.9, bottom: 868 },
  { i: [33, 40], over: 'he says he set a', land: 39, lines: ['CODE', 'FREEZE'], bottom: 890, out: 15.9 },
  { i: [55, 59], over: 'there was', land: 57, lines: ['NO WAY', 'BACK'], bottom: 890, hold: 0.45 },
  { i: [66, 69], over: 'so who gets', land: 69, lines: ['BLAMED?'], bottom: 868, out: 25.2 },
  { i: [70, 71], lines: ['THE AI'], bottom: 868, out: 26.5 },
  { i: [75, 75], lines: ['REPLIT'], bottom: 868, out: 27.62 },
  { i: [86, 88], over: 'or', land: 87, lines: ['THE', 'FOUNDER'], bottom: 890, out: 33.4, max: 230 },
  { i: [113, 117], over: 'that note is a', land: 117, lines: ['REQUEST'], bottom: 868, out: 41.3 },
  { i: [118, 123], over: 'only a lock is a', land: 123, lines: ['LOCK'], bottom: 890, out: 42.9 },
  { i: [124, 129], over: 'I think the blame is', land: 129, lines: ['SHARED'], bottom: 868, hold: 0.5 },
];

const X = (name: string): string => `blamed/x/${name}.jpg`;
const PROOFS: Proof[] = [
  // "told in capital letters not to change anything": the agent quoting the rule back
  { from: 3.0, to: 6.85, src: X('lemkin-1946065483-hell-to-pay'), img: [1116, 851], chip: 'X · @jasonlk · the agent’s reply · Jul 2025' },
  // "In July 2025, SaaStr founder Jason Lemkin was building an app with Replit's AI agent"
  { from: 6.9, to: 12.75, src: X('masad-1946986468-1'), img: [1366, 1090], chip: 'X · @jasonlk · 18 Jul 2025' },
  // "It wiped the production database anyway"
  { from: 15.9, to: 17.6, src: 'blamed/proofs/toms.png', data: toms, hi: 16.15, chip: 'Tom’s Hardware · 21 Jul 2025' },
  // "records for about twelve hundred executives"
  { from: 17.6, to: 19.75, src: X('lemkin-1946069562-deletes-db-2'), img: [1115, 1472], chip: 'X · @jasonlk · the agent’s reply · Jul 2025' },
  // "A rollback got the data back": the record says it wrongly claimed rollback was impossible
  { from: 21.85, to: 23.75, src: 'blamed/proofs/aiid.png', data: aiid, hi: 22.1, chip: 'AI Incident Database · Incident 1152' },
  // "Replit's CEO called it unacceptable"
  { from: 27.62, to: 29.6, src: 'blamed/proofs/fortune.png', data: fortune, hi: 28.1, chip: 'Fortune · 23 Jul 2025' },
  // "then started separating development from production"
  { from: 29.6, to: 32.2, src: 'blamed/proofs/register2.png', data: register2, hi: 29.85, chip: 'The Register · 22 Jul 2025' },
];

// wide 1.0, tight 1.08 to 1.1; push in on the question, back out on the founder, slow push on the turn
const ZOOMS: Zoom[] = [
  { at: 0, s: 1 },
  { at: 23.8, s: 1.08, d: 0.7 },
  { at: 32.26, s: 1, d: 0.6 },
  { at: 42.92, s: 1.1, d: 3.2 },
];

export const BODY = WORDS[WORDS.length - 1].e + 0.7;
export const BLAMED_FRAMES = studioFrames(BODY);

export const Blamed: React.FC = () => (
  // No standing headline: the empty white above him belongs to the red (brief section 1). The kit's
  // `headline` prop puts the script's two lines back if Manvendra wants them
  <StudioFilm pub="blamed" body={BODY} words={WORDS} bigs={BIGS} proofs={PROOFS} zooms={ZOOMS} />
);
