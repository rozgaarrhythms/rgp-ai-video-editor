import React from 'react';
import { ChecklistFilm, checklistFrames } from '../Type8/film';
import { DATA } from './data';

/* Type 8 Checklist: Main Files- RR/AI Chatbot API Key Leaks Checklist. Everything per video is in data.ts. */
export const CHATBOTKEYS_FRAMES = checklistFrames(DATA);
export const ChatbotKeys: React.FC<{ guides?: boolean }> = ({ guides }) => <ChecklistFilm data={DATA} guides={guides} />;
