import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/First Hour After An API Key Leak Checklist (O9). Everything per video is in data.ts. */
export const KEYLEAKHOUR_FRAMES = checklistFrames(DATA);
export const KeyLeakHour: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
