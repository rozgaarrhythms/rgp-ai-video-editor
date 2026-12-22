import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/AI Side Effects Checklist. Everything per video is in data.ts. */
export const AISIDEEFFECTS_FRAMES = checklistFrames(DATA);
export const AiSideEffects: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
