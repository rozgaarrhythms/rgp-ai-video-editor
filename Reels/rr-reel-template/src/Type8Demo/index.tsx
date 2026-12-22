import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/Client Handover Checklist. Everything per video is in data.ts. */
export const TYPE8DEMO_FRAMES = checklistFrames(DATA);
export const Type8Demo: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
