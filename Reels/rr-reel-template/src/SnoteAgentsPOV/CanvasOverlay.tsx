import React from 'react';
import {OffthreadVideo, staticFile} from 'remotion';
import {BRAND} from '../brand';
import {AgentCursor} from './AgentCursor';
import {heroAt60, SNOTE_SCENES} from './snoteData';

interface CanvasOverlayProps {
  /** Current 60fps equivalent frame in the SNOTE showreel (0..2400) */
  f60: number;
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth01 = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const prog = (f: number, f0: number, f1: number) => smooth01((f - f0) / Math.max(1, f1 - f0));

export const CanvasOverlay: React.FC<CanvasOverlayProps> = ({f60}) => {
  const hero = heroAt60(f60);
  const prevHero = heroAt60(Math.max(0, f60 - 10));
  const nextHero = heroAt60(Math.min(2399, f60 + 12));

  const effW = hero.w * hero.sx;
  const effH = hero.h * hero.sy;
  const left = hero.x - effW / 2;
  const top = hero.y - effH / 2;

  // Determine current scene
  const activeScene =
    SNOTE_SCENES.find((s) => f60 >= s.startF && f60 < s.endF) ?? SNOTE_SCENES[0];

  // =========================================================================
  // 1. CALCULATE THE 5 CANVAS AGENT CURSORS (in 1920×1080 space)
  // Since 1920×1080 maps to ~385×245px on the laptop screen (~0.20x scale),
  // we render canvas cursors with scale={3.6} so they match the exact physical
  // size of the DaVinci timeline/panel cursors in IMG_0024.jpg!
  // =========================================================================

  // Agent 1: sd-hero (Orange #FFB37B) — tracks the Hero sticky note's outer top-right corner handle
  let heroCursorX = hero.x + effW * 0.52 + 12 + Math.sin(f60 * 0.08) * 14;
  let heroCursorY = hero.y - effH * 0.52 - 8 + Math.cos(f60 * 0.07) * 12;
  let heroSub = `${Math.round(hero.x)},${Math.round(hero.y)}`;
  let heroPulse = 0.35 + 0.35 * Math.sin(f60 * 0.22);

  if (f60 >= 1524 && f60 < 1680) {
    // Scene 6: Tearing the note down the center seam & pulling halves apart
    const tearP = prog(f60, 1528, 1560);
    const openPx = Math.min(560, hero.halvesOpen * 0.45);
    heroCursorX = 960 + openPx + 90;
    heroCursorY = 300 + tearP * 440;
    heroSub = openPx > 20 ? `split:${Math.round(openPx)}px` : `tear:${Math.round(tearP * 100)}%`;
    heroPulse = 0.95;
  } else if (f60 >= 660 && f60 < 850) {
    // Scene 3: Pinning top-right sticky note outer top-left corner
    heroCursorX = hero.x - effW * 0.54;
    heroCursorY = hero.y - effH * 0.54;
    heroSub = 'pin:top-right';
    heroPulse = 0.85;
  }

  // Agent 2: sd-ink (Pink #FF98CA) — traces the Caveat handwriting & kinetic typography on the left/bottom
  let inkX = 480;
  let inkY = 640;
  let inkSub = 'stroke';
  let inkPulse = 0.25;

  if (f60 < 360) {
    // Scene 1: "finish the thing." -> "where did that note go?"
    if (f60 < 120) {
      const p = prog(f60, 18, 92);
      inkX = 740 + p * 380;
      inkY = 545 + Math.sin(f60 * 0.4) * 10;
      inkSub = 'type:mono';
      inkPulse = f60 >= 18 && f60 <= 96 ? 0.9 : 0.2;
    } else if (f60 < 280) {
      // Chaotic window slams & whip lines
      inkX = 420 + Math.sin(f60 * 0.19) * 340;
      inkY = 340 + Math.cos(f60 * 0.15) * 190;
      inkSub = 'whip:blur';
      inkPulse = 0.75;
    } else {
      // Tracing Caveat "note" underline
      const p = prog(f60, 290, 342);
      inkX = 860 + p * 240;
      inkY = 650 + Math.sin(p * Math.PI * 2) * 16;
      inkSub = 'pen:Caveat';
      inkPulse = 0.95;
    }
  } else if (f60 < 600) {
    // Scene 2: "Meet SNOTE." + Caveat "Apple forgot"
    if (f60 < 510) {
      const p = prog(f60, 415, 480);
      inkX = 480 + p * 860;
      inkY = 390 + Math.sin(f60 * 0.25) * 16;
      inkSub = 'kern:SNOTE';
      inkPulse = 0.85;
    } else {
      const p = prog(f60, 512, 568);
      inkX = 910 + p * 410;
      inkY = 655 + Math.sin(p * Math.PI * 3) * 14;
      inkSub = 'pen:Caveat';
      inkPulse = 0.95;
    }
  } else if (f60 < 900) {
    // Scene 3: Always on top — tracing "Floats. Over everything." on the left
    const p = prog(f60, 620, 860);
    inkX = 280 + Math.sin(p * Math.PI * 2) * 180;
    inkY = 390 + p * 280;
    inkSub = 'z-index:999';
    inkPulse = 0.7;
  } else if (f60 < 1200) {
    // Scene 4: 3 monitors + "Still there. Still judging."
    const p = prog(f60, 1080, 1170);
    inkX = 620 + p * 580;
    inkY = 825 + Math.sin(f60 * 0.22) * 18;
    inkSub = f60 > 1080 ? 'rig:eyes' : 'grid:3x-mon';
    inkPulse = 0.8;
  } else if (f60 < 1440) {
    // Scene 5: "We removed the save button." on the left + Caveat "On purpose."
    if (f60 < 1340) {
      const p = prog(f60, 1210, 1320);
      inkX = 340 + p * 440;
      inkY = 490 + Math.sin(p * Math.PI * 2) * 24;
      inkSub = 'copy:headline';
      inkPulse = 0.9;
    } else {
      const p = prog(f60, 1345, 1410);
      inkX = 690 + p * 480;
      inkY = 640 + Math.sin(p * Math.PI * 2) * 18;
      inkSub = 'pen:Caveat';
      inkPulse = 0.9;
    }
  } else if (f60 < 1680) {
    // Scene 6: Strikethrough + "then tear it up."
    const p = prog(f60, 1470, 1510);
    inkX = 640 + p * 420;
    inkY = 760 + Math.sin(f60 * 0.2) * 14;
    inkSub = f60 < 1525 ? 'strike:ink' : 'curtain:L';
    if (f60 >= 1590) {
      inkX = 960 - Math.min(540, hero.halvesOpen * 0.45) - 120;
      inkY = 540;
    }
    inkPulse = 0.9;
  } else if (f60 < 1920) {
    // Scene 7: LightLine glow sweep across y=800
    const p = prog(f60, 1690, 1890);
    inkX = 280 + p * 1360;
    inkY = 800 + Math.sin(f60 * 0.18) * 12;
    inkSub = 'glow:800px';
    inkPulse = 0.85;
  } else {
    // Scene 8: Finale — 'comment "sticky"' Caveat trace & URL pill
    const p = prog(f60, 2110, 2240);
    inkX = 620 + p * 660;
    inkY = 745 + Math.sin(f60 * 0.22) * 16;
    inkSub = 'cta:sticky';
    inkPulse = 0.92;
  }

  // Agent 3: sd-layout (Cyan #7CE8FF) — handles bottom-left corner of sticky note & window frames
  const layoutAngle = f60 * 0.045;
  let layoutX = hero.x - effW * 0.56 - 24 + Math.cos(layoutAngle) * 28;
  let layoutY = hero.y + effH * 0.52 + 16 + Math.sin(layoutAngle) * 22;
  let layoutSub = `w:${Math.round(effW)}`;
  if (f60 >= 120 && f60 < 250) {
    // Slamming windows in S1
    const winIdx = Math.floor((f60 - 120) / 30);
    layoutX = 420 + (winIdx % 2) * 820;
    layoutY = 260 + Math.floor(winIdx / 2) * 420;
    layoutSub = `win:0${winIdx + 1}`;
  } else if (f60 >= 690 && f60 < 840) {
    // Tucking windows behind sticky note in S3
    const p = prog(f60, 690, 810);
    layoutX = 560 + p * 460;
    layoutY = 620 - p * 90;
    layoutSub = 'tuck:behind';
  } else if (f60 >= 900 && f60 < 1080) {
    // 3 monitors in S4
    const p = prog(f60, 910, 1040);
    layoutX = 320 + p * 1240;
    layoutY = 380;
    layoutSub = 'mon:array';
  }

  // Agent 4: sd-physics (Mint #88F2B8) — top rotation stem above the sticky note (never over the face)
  const physX = hero.x - 95 + Math.sin(f60 * 0.06) * 22;
  const physY = Math.max(48, top - 82);
  const physSub = `rot:${hero.rot.toFixed(1)}°`;

  return (
    <div
      style={{
        position: 'relative',
        width: 1920,
        height: 1080,
        overflow: 'hidden',
        backgroundColor: '#120D1D',
      }}
    >
      {/* 1. Underlying 1920×1080 SNOTE Showreel Video */}
      <OffthreadVideo
        src={staticFile('snote-pov/snote-showreel-30fps.mp4')}
        muted
        style={{
          width: 1920,
          height: 1080,
          objectFit: 'cover',
        }}
      />

      {/* 2. Top-Right Badge Overlay (replaces Higgsfield watermark area cleanly in SNOTE style) */}
      <div
        style={{
          position: 'absolute',
          top: 26,
          right: 32,
          backgroundColor: 'rgba(20, 14, 32, 0.88)',
          border: '2.5px solid #FFD23F',
          borderRadius: 14,
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          boxShadow: '0 8px 24px rgba(0,0,0,0.55)',
          zIndex: 20,
        }}
      >
        <div
          style={{
            width: 13,
            height: 13,
            borderRadius: '50%',
            backgroundColor: '#4ADE80',
            boxShadow: '0 0 12px #4ADE80',
          }}
        />
        <span
          style={{
            fontFamily: BRAND.fonts.house,
            fontWeight: 800,
            fontSize: 22,
            letterSpacing: 0.6,
            color: '#FFFDF9',
          }}
        >
          SNOTE · {activeScene.id} {activeScene.name.toUpperCase()}
        </span>
        <span
          style={{
            fontFamily: BRAND.fonts.mono,
            fontWeight: 700,
            fontSize: 19,
            color: '#FFD23F',
            paddingLeft: 10,
            borderLeft: '2px solid rgba(255,210,63,0.35)',
          }}
        >
          F:{String(Math.round(f60)).padStart(4, '0')}
        </span>
      </div>

      {/* 3. Live Vector Construction Wireframes & Motion Trails (SVG layer) */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 15,
        }}
      >
        {/* Subtle Rule-of-Thirds Editor Construction Grid */}
        <g stroke="rgba(124, 232, 255, 0.14)" strokeWidth="2" strokeDasharray="10 10">
          <line x1="640" y1="0" x2="640" y2="1080" />
          <line x1="1280" y1="0" x2="1280" y2="1080" />
          <line x1="0" y1="360" x2="1920" y2="360" />
          <line x1="0" y1="720" x2="1920" y2="720" />
        </g>

        {/* Bezier Motion Path connecting prevHero -> hero -> nextHero */}
        <path
          d={`M ${prevHero.x} ${prevHero.y} Q ${hero.x} ${hero.y} ${nextHero.x} ${nextHero.y}`}
          fill="none"
          stroke="#FFB37B"
          strokeWidth="4.5"
          strokeDasharray="12 8"
          opacity="0.85"
        />
        <circle cx={prevHero.x} cy={prevHero.y} r="7" fill="#FFB37B" opacity="0.6" />
        <circle cx={nextHero.x} cy={nextHero.y} r="7" fill="#7CE8FF" opacity="0.75" />

        {/* Active Hero Sticky Note Wireframe Bounding Box & 8 Handles */}
        {hero.halvesOpen < 40 ? (
          <g transform={`translate(${hero.x}, ${hero.y}) rotate(${hero.rot})`}>
            {/* Outer selection rect */}
            <rect
              x={-effW / 2}
              y={-effH / 2}
              width={effW}
              height={effH}
              fill="none"
              stroke="#38BDF8"
              strokeWidth="4"
              strokeDasharray={hero.tear > 0.05 ? '14 8' : undefined}
            />
            {/* Rotation gizmo stem above top-center */}
            <line
              x1={0}
              y1={-effH / 2}
              x2={0}
              y2={-effH / 2 - 48}
              stroke="#88F2B8"
              strokeWidth="4"
            />
            <circle
              cx={0}
              cy={-effH / 2 - 48}
              r="11"
              fill="#120D1D"
              stroke="#88F2B8"
              strokeWidth="4"
            />
            {/* 4 Corner Anchor Squares */}
            {[
              [-effW / 2, -effH / 2],
              [effW / 2, -effH / 2],
              [effW / 2, effH / 2],
              [-effW / 2, effH / 2],
            ].map(([cx, cy], idx) => (
              <rect
                key={idx}
                x={cx - 10}
                y={cy - 10}
                width={20}
                height={20}
                fill="#FFFDF9"
                stroke="#0284C7"
                strokeWidth="4"
              />
            ))}
            {/* Center Crosshair */}
            <line x1="-16" y1="0" x2="16" y2="0" stroke="#38BDF8" strokeWidth="3.5" />
            <line x1="0" y1="-16" x2="0" y2="16" stroke="#38BDF8" strokeWidth="3.5" />

            {/* Scene 6 Tear Seam Vector Line when tearing */}
            {hero.tear > 0.01 && (
              <path
                d={`M 0 ${-effH / 2} L -8 ${-effH / 4} L 10 0 L -6 ${effH / 4} L 0 ${
                  -effH / 2 + effH * hero.tear
                }`}
                fill="none"
                stroke="#FF5E7E"
                strokeWidth="6"
                strokeDasharray="10 6"
              />
            )}
          </g>
        ) : (
          /* Scene 6 Split Curtain Halves Wireframes */
          <g>
            <rect
              x={960 - Math.min(540, hero.halvesOpen * 0.45) - 220}
              y={320}
              width={220}
              height={440}
              fill="none"
              stroke="#FF98CA"
              strokeWidth="4"
              strokeDasharray="12 8"
            />
            <rect
              x={960 + Math.min(540, hero.halvesOpen * 0.45)}
              y={320}
              width={220}
              height={440}
              fill="none"
              stroke="#FFB37B"
              strokeWidth="4"
              strokeDasharray="12 8"
            />
          </g>
        )}

        {/* Active Ink / Kinetic Pen Vector Trail */}
        <path
          d={`M ${inkX - 110} ${inkY + 14} Q ${inkX - 45} ${inkY - 22} ${inkX} ${inkY}`}
          fill="none"
          stroke="#FF98CA"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx={inkX} cy={inkY} r="9" fill="#FF98CA" />

        {/* Scene-Specific Vector Guides */}
        {f60 >= 385 && f60 < 510 && (
          /* Scene 2: Radial Drop Burst + SNOTE Letter Kerning Guides */
          <g>
            <circle
              cx={hero.x}
              cy={hero.y}
              r={180 + ((f60 - 385) % 60) * 4}
              fill="none"
              stroke="rgba(255, 210, 63, 0.55)"
              strokeWidth="3.5"
              strokeDasharray="14 10"
            />
          </g>
        )}

        {f60 >= 1680 && f60 < 1920 && (
          /* Scene 7: LightLine Horizontal Horizon Vector at y=800 */
          <g>
            <line
              x1="160"
              y1="800"
              x2="1760"
              y2="800"
              stroke="#FFD23F"
              strokeWidth="4"
              strokeDasharray="16 10"
            />
            <circle cx={inkX} cy={800} r="14" fill="none" stroke="#FFD23F" strokeWidth="4" />
          </g>
        )}
      </svg>

      {/* 4. Live Multiplayer AI Agent Cursors Drawing on the Canvas */}
      <AgentCursor
        x={heroCursorX}
        y={heroCursorY}
        label="sd-hero"
        subLabel={heroSub}
        color="#FFB37B"
        scale={2.45}
        activePulse={heroPulse}
        zIndex={40}
      />

      <AgentCursor
        x={inkX}
        y={inkY}
        label="sd-ink"
        subLabel={inkSub}
        color="#FF98CA"
        scale={2.45}
        activePulse={inkPulse}
        zIndex={42}
      />

      <AgentCursor
        x={layoutX}
        y={layoutY}
        label="sd-layout"
        subLabel={layoutSub}
        color="#7CE8FF"
        scale={2.35}
        activePulse={0.45}
        zIndex={38}
      />

      <AgentCursor
        x={physX}
        y={physY}
        label="sd-physics"
        subLabel={physSub}
        color="#88F2B8"
        scale={2.35}
        activePulse={0.55}
        zIndex={39}
      />
    </div>
  );
};
