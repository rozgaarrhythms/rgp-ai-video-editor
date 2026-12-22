import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/SaaS App Security Checklist. Everything per video is in data.ts. */
export const SAASSECURITY_FRAMES = checklistFrames(DATA);
export const SaasSecurity: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
