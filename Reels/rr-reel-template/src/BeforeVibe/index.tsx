import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/Before You Vibe Code Checklist. Everything per video is in data.ts. */
export const BEFOREVIBE_FRAMES = checklistFrames(DATA);
export const BeforeVibe: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
