// "Build with AI · in your sleep" series identity (Ep 1 = 122 Memora). Reusable for every episode:
// <SeriesCard t ep={2} title="..." titleAt={..} />. White card on the dark grid canvas, Plus Jakarta Sans only,
// one red element (the episode pill, then the title band).
import React from 'react';
import { FONT, K, eOut, pop, ramp } from '../Harness082/cards';

export const Moon: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = K.ink }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z" />
    <path d="M17 3.5v3M15.5 5h3" />
  </svg>
);

export const SeriesCard: React.FC<{ t: number; ep: number; at?: number; title?: string; titleAt?: number; sub?: string; w?: number }> = ({ t, ep, at = 0, title, titleAt = 99, sub, w = 912 }) => {
  const a = at <= 0 ? 1 : eOut(ramp(t, at, 0.4));
  const pill = pop(t, at + 0.35, 0.34);
  const tb = eOut(ramp(t, titleAt, 0.42));
  return (
    <div style={{ width: w, fontFamily: FONT, opacity: a, transform: `translateY(${(1 - a) * 24}px)` }}>
      <div style={{ background: '#fff', borderRadius: 26, boxShadow: '0 0 0 1.5px #E6E3DE, 0 24px 60px rgba(0,0,0,0.35)', overflow: 'hidden' }}>
        <div style={{ padding: '34px 44px 30px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: '0.22em', color: K.mid }}>A SERIES</div>
            <div style={{ fontWeight: 800, fontSize: 92, letterSpacing: '-0.035em', color: K.ink, lineHeight: 1.02, marginTop: 8 }}>BUILD WITH AI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 10 }}>
              <Moon size={46} />
              <span style={{ fontStyle: 'italic', fontWeight: 300, fontSize: 56, letterSpacing: '-0.02em', color: K.ink }}>in your sleep</span>
            </div>
          </div>
          <div style={{ transform: `scale(${pill})`, background: K.red, color: '#fff', borderRadius: 20, padding: '18px 24px', textAlign: 'center', boxShadow: '0 14px 30px rgba(207,32,41,0.3)' }}>
            <div style={{ fontWeight: 700, fontSize: 24, letterSpacing: '0.18em' }}>EP</div>
            <div style={{ fontWeight: 800, fontSize: 72, lineHeight: 1, letterSpacing: '-0.03em' }}>{String(ep).padStart(2, '0')}</div>
          </div>
        </div>
        {title ? (
          <div style={{ height: 172 * tb, overflow: 'hidden', background: K.ink, display: 'flex', alignItems: 'center', padding: '0 44px', gap: 26 }}>
            <div style={{ fontWeight: 700, fontSize: 26, letterSpacing: '0.2em', color: '#9A9A9A', opacity: tb }}>{sub ?? 'TODAY'}</div>
            <div style={{ fontWeight: 800, fontSize: 104, letterSpacing: '-0.03em', color: '#fff', transform: `translateY(${(1 - tb) * 40}px)` }}>{title}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
