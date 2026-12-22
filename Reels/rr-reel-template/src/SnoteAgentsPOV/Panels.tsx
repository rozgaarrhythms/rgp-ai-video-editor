import React from 'react';
import {BRAND} from '../brand';
import {AgentCursor} from './AgentCursor';
import {CanvasOverlay} from './CanvasOverlay';
import {Quad, WarpedQuad} from './homography';
import {MEDIA_POOL_ITEMS, SNOTE_SCENES, TIMELINE_CLIPS} from './snoteData';

// ============================================================================
// PERSPECTIVE QUADS IN IMG_0024.jpg (1179 × 1720 native coordinates)
// ============================================================================
export const QUADS = {
  titleBar: [
    [454, 118],
    [672, 137],
    [674, 158],
    [456, 139],
  ] as Quad,
  mediaPool: [
    [0, 162],
    [382, 185],
    [428, 492],
    [10, 500],
  ] as Quad,
  viewerTC: [
    [380, 150],
    [820, 182],
    [826, 226],
    [386, 194],
  ] as Quad,
  previewCanvas: [
    [415, 198],
    [787, 227],
    [837, 453],
    [464, 454],
  ] as Quad,
  viewerScrubber: [
    [445, 454],
    [860, 452],
    [866, 488],
    [450, 491],
  ] as Quad,
  equalizer: [
    [838, 236],
    [1072, 260],
    [1126, 485],
    [886, 490],
  ] as Quad,
  middleToolbar: [
    [10, 492],
    [1126, 482],
    [1148, 530],
    [18, 558],
  ] as Quad,
  timecodeBox: [
    [94, 566],
    [224, 562],
    [228, 598],
    [96, 602],
  ] as Quad,
  timeline: [
    [282, 556],
    [1050, 532],
    [1110, 788],
    [328, 885],
  ] as Quad,
  mixer: [
    [1050, 532],
    [1148, 526],
    [1179, 776],
    [1110, 788],
  ] as Quad,
  bottomLeftBadge: [
    [28, 868],
    [320, 840],
    [328, 914],
    [32, 946],
  ] as Quad,
};

/** Format seconds (0..40) as DaVinci Resolve timecode 01:00:SS:FF (at 30fps) */
export function formatResolveTC(sec: number, hourPrefix = '01:00'): string {
  const clamped = Math.max(0, Math.min(40, sec));
  const wholeSec = Math.floor(clamped);
  const frames = Math.floor((clamped - wholeSec) * 30);
  return `${hourPrefix}:${String(wholeSec).padStart(2, '0')}:${String(frames).padStart(2, '0')}`;
}

/** Check if SNOTE audio is in one of the 4 intentional silence gaps */
export function isSilenceGap(sec: number): boolean {
  return (
    (sec >= 5.86 && sec <= 6.02) ||
    (sec >= 18.08 && sec <= 18.42) ||
    (sec >= 25.85 && sec <= 26.05) ||
    (sec >= 37.85 && sec <= 38.02)
  );
}

// ============================================================================
// 1. TOP WINDOW TITLE BAR OVERLAY
// ============================================================================
export const TitleBarOverlay: React.FC<{sec: number}> = ({sec}) => {
  const activeScene =
    SNOTE_SCENES.find((s) => sec * 60 >= s.startF && sec * 60 < s.endF) ?? SNOTE_SCENES[0];
  return (
    <WarpedQuad width={380} height={36} dst={QUADS.titleBar} zIndex={12}>
      <div
        style={{
          width: '100%',
          height: '100%',
          backgroundColor: '#1E1F24',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: '#FFD23F',
          }}
        />
        <span
          style={{
            fontFamily: BRAND.fonts.house,
            fontWeight: 600,
            fontSize: 13.5,
            color: '#D4D6DF',
            letterSpacing: 0.1,
          }}
        >
          SNOTE — {activeScene.name} (Opus 5.5)
        </span>
      </div>
    </WarpedQuad>
  );
};

// ============================================================================
// 2. LEFT MEDIA POOL PANEL + 4 AI AGENT CURSORS
// ============================================================================
export const MediaPoolPanel: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  // Find active stems at current second
  const activeIndices = MEDIA_POOL_ITEMS.map((item, idx) =>
    item.activeRanges.some(([r0, r1]) => sec >= r0 && sec <= r1) ? idx : -1
  ).filter((idx) => idx !== -1);

  const primaryRow = activeIndices[activeIndices.length - 1] ?? 0;
  const secondaryRow = activeIndices[Math.max(0, activeIndices.length - 2)] ?? 1;

  // Smooth cursor positions in 540×440 Media Pool space
  const listenY = 56 + primaryRow * 24 + Math.sin(f60 * 0.09) * 8;
  const listenX = 118 + Math.cos(f60 * 0.07) * 28;

  const whooshY = 56 + secondaryRow * 24 + Math.cos(f60 * 0.08) * 10;
  const whooshX = 248 + Math.sin(f60 * 0.06) * 34;

  const phoneRow = Math.min(14, Math.floor(((sec / 40) * 14 + 3) % 15));
  const phoneY = 56 + phoneRow * 24;
  const phoneX = 185 + Math.sin(f60 * 0.05) * 30;

  return (
    <WarpedQuad width={540} height={440} dst={QUADS.mediaPool} zIndex={14}>
      <div
        style={{
          width: 540,
          height: 440,
          backgroundColor: '#17181E',
          borderRight: '1px solid #2A2C36',
          borderBottom: '1px solid #2A2C36',
          padding: '8px 10px',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: BRAND.fonts.house,
        }}
      >
        {/* Top Bin Search / Header Row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 24,
            padding: '0 6px',
            backgroundColor: '#1E2028',
            borderRadius: 4,
            marginBottom: 6,
            border: '1px solid #2B2D38',
          }}
        >
          <span style={{fontSize: 10.5, fontWeight: 700, color: '#9CA3AF'}}>
            Master · SNOTE Stems (15)
          </span>
          <span style={{fontSize: 10, fontFamily: BRAND.fonts.mono, color: '#6EE7B7'}}>
            60.0 fps · 48kHz
          </span>
        </div>

        {/* Column Header Bar */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '235px 52px 105px 105px',
            fontSize: 9.5,
            fontWeight: 700,
            color: '#717684',
            padding: '2px 6px 5px 6px',
            borderBottom: '1px solid #262832',
          }}
        >
          <span>File Name</span>
          <span>Reel</span>
          <span>Start TC</span>
          <span>Status</span>
        </div>

        {/* 15 Media Pool Rows */}
        <div style={{display: 'flex', flexDirection: 'column', gap: 1.5, marginTop: 3}}>
          {MEDIA_POOL_ITEMS.map((item, idx) => {
            const activeRange = item.activeRanges.find(([r0, r1]) => sec >= r0 && sec <= r1);
            const isActive = Boolean(activeRange);
            const progress = activeRange
              ? Math.max(
                  0.18,
                  Math.min(1, (sec - activeRange[0]) / Math.max(0.5, activeRange[1] - activeRange[0]))
                )
              : 0;

            return (
              <div
                key={item.id}
                style={{
                  position: 'relative',
                  display: 'grid',
                  gridTemplateColumns: '235px 52px 105px 105px',
                  alignItems: 'center',
                  height: 22.5,
                  padding: '0 6px',
                  borderRadius: 3,
                  backgroundColor: isActive
                    ? 'rgba(42, 46, 62, 0.92)'
                    : idx % 2 === 0
                    ? '#181A20'
                    : '#15161C',
                  borderLeft: isActive ? `3px solid ${item.barColor}` : '3px solid transparent',
                  overflow: 'hidden',
                }}
              >
                {/* Animated active stem level fill bar (like IMG_0024 left panel) */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 2,
                      bottom: 2,
                      width: `${Math.round(progress * 72)}%`,
                      backgroundColor: `${item.barColor}2E`,
                      borderRight: `2px solid ${item.barColor}`,
                      pointerEvents: 'none',
                    }}
                  />
                )}

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    zIndex: 1,
                    overflow: 'hidden',
                  }}
                >
                  <span
                    style={{
                      width: 7,
                      height: 7,
                      borderRadius: 2,
                      backgroundColor: item.barColor,
                      flexShrink: 0,
                      boxShadow: isActive ? `0 0 6px ${item.barColor}` : 'none',
                    }}
                  />
                  <span
                    style={{
                      fontSize: 10.5,
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? '#FFFFFF' : '#B4B8C5',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.name}
                  </span>
                </div>

                <span
                  style={{
                    fontSize: 9.5,
                    fontFamily: BRAND.fonts.mono,
                    color: isActive ? item.barColor : '#7D8292',
                    zIndex: 1,
                  }}
                >
                  {item.id.toUpperCase()}
                </span>

                <span
                  style={{
                    fontSize: 9.5,
                    fontFamily: BRAND.fonts.mono,
                    color: '#8B90A0',
                    zIndex: 1,
                  }}
                >
                  {item.tc}
                </span>

                <span
                  style={{
                    fontSize: 9.5,
                    fontFamily: BRAND.fonts.mono,
                    color: isActive ? '#4ADE80' : '#6B7280',
                    fontWeight: isActive ? 700 : 500,
                    zIndex: 1,
                  }}
                >
                  {isActive ? '● ACTIVE' : 'READY'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Media Pool AI Agent Cursors */}
        <AgentCursor
          x={listenX}
          y={listenY}
          label="sd-listen"
          color="#FFA8BA"
          scale={1.15}
          activePulse={0.8}
        />
        <AgentCursor
          x={whooshX}
          y={whooshY}
          label="sd-whoosh"
          color="#FFC878"
          scale={1.12}
          activePulse={0.65}
        />
        <AgentCursor
          x={phoneX}
          y={phoneY}
          label="sd-stems"
          color="#A5B4FC"
          scale={1.08}
          activePulse={0.4}
        />
      </div>
    </WarpedQuad>
  );
};

// ============================================================================
// 3. VIEWER HEADER TIMECODE + 16:9 SNOTE CANVAS + VIEWER SCRUBBER
// ============================================================================
export const ViewerSection: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  const progress = Math.max(0, Math.min(1, sec / 40));

  return (
    <>
      {/* Full Viewer Header Bar (covers static 00:00:28:06 and 01:00:00:27 above the 16:9 canvas) */}
      <WarpedQuad width={620} height={48} dst={QUADS.viewerTC} zIndex={16}>
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#1B1C22',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 14px',
            borderBottom: '1px solid #2A2C36',
          }}
        >
          <span
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 12,
              fontWeight: 700,
              color: '#9CA3AF',
            }}
          >
            {formatResolveTC(sec, '00:00')}
          </span>

          <span
            style={{
              fontFamily: BRAND.fonts.house,
              fontSize: 12.5,
              fontWeight: 700,
              color: '#E5E7EB',
            }}
          >
            Timeline 1 · SNOTE Master ▾
          </span>

          <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
            <span
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 11,
                fontWeight: 700,
                color: '#4ADE80',
              }}
            >
              60 FPS
            </span>
            <span
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 13,
                fontWeight: 700,
                color: '#E5E7EB',
                letterSpacing: 0.4,
              }}
            >
              {formatResolveTC(sec, '01:00')}
            </span>
          </div>
        </div>
      </WarpedQuad>

      {/* The 16:9 SNOTE Video + Live Vector/Cursor Overlay */}
      <WarpedQuad
        width={1920}
        height={1080}
        dst={QUADS.previewCanvas}
        zIndex={18}
        style={{
          boxShadow: '0 0 24px rgba(255, 210, 63, 0.14)',
        }}
      >
        <CanvasOverlay f60={f60} />
      </WarpedQuad>

      {/* Viewer Scrubber Bar & Transport Controls directly below the 16:9 canvas */}
      <WarpedQuad width={620} height={52} dst={QUADS.viewerScrubber} zIndex={17}>
        <div
          style={{
            width: 620,
            height: 52,
            backgroundColor: '#1A1B21',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '5px 14px 6px 14px',
            borderBottom: '1px solid #2A2C36',
          }}
        >
          {/* Scrubber Track + Moving Playhead */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: 10,
              backgroundColor: '#292B35',
              borderRadius: 4,
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {/* Scene marker ticks on viewer scrubber */}
            {SNOTE_SCENES.map((s) => (
              <div
                key={s.id}
                style={{
                  position: 'absolute',
                  left: `${(s.startF / 2400) * 100}%`,
                  top: 0,
                  bottom: 0,
                  width: 1.5,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                }}
              />
            ))}
            {/* Active played bar */}
            <div
              style={{
                width: `${progress * 100}%`,
                height: '100%',
                backgroundColor: '#EF4444',
                borderRadius: 4,
              }}
            />
            {/* Playhead Handle */}
            <div
              style={{
                position: 'absolute',
                left: `calc(${progress * 100}% - 5px)`,
                top: -3,
                width: 10,
                height: 16,
                borderRadius: 3,
                backgroundColor: '#FF6B4A',
                border: '1.5px solid #FFFFFF',
                boxShadow: '0 0 8px #FF6B4A',
              }}
            />
          </div>

          {/* Transport Icons Row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              color: '#9CA3AF',
              fontSize: 10.5,
              fontFamily: BRAND.fonts.mono,
            }}
          >
            <span>IN 01:00:00:00</span>
            <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <span>|&lt;</span>
              <span>&lt;</span>
              <span
                style={{
                  color: '#FF6B4A',
                  fontWeight: 800,
                  fontSize: 12,
                  textShadow: '0 0 8px rgba(255,107,74,0.6)',
                }}
              >
                ▶ PLAY
              </span>
              <span>&gt;</span>
              <span>&gt;|</span>
            </div>
            <span>DUR 00:00:40:00</span>
          </div>
        </div>
      </WarpedQuad>
    </>
  );
};

// ============================================================================
// 4. RIGHT INSPECTOR / EQUALIZER PANEL + 2 AI AGENT CURSORS
// ============================================================================
export const EqualizerPanel: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  const silent = isSilenceGap(sec);
  // Dynamic EQ nodes responding to SNOTE's score sections
  const b1Y = silent ? 145 : 108 + Math.sin(f60 * 0.14) * 14;
  const b2X = 115 + Math.sin(f60 * 0.06) * 24;
  const b2Y = silent ? 155 : sec < 6 ? 128 : 88 + Math.cos(f60 * 0.18) * 18;
  const b3X = 215 + Math.cos(f60 * 0.07) * 20;
  const b3Y = silent ? 150 : 102 + Math.sin(f60 * 0.15) * 16;
  const b4X = 295 + Math.sin(f60 * 0.08) * 18;
  const b4Y =
    silent
      ? 160
      : sec >= 36 && sec < 37.85
      ? 58 // High-pass riser sweep!
      : 82 + Math.sin(f60 * 0.2) * 15;

  return (
    <WarpedQuad width={380} height={400} dst={QUADS.equalizer} zIndex={14}>
      <div
        style={{
          width: 380,
          height: 400,
          backgroundColor: '#181920',
          borderLeft: '1px solid #2B2D38',
          padding: '10px 14px',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: BRAND.fonts.house,
        }}
      >
        {/* Inspector File Header */}
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            color: '#9CA3AF',
            marginBottom: 8,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Inspector · showreel_120bpm.wav</span>
          <span style={{color: '#FBBF24', fontFamily: BRAND.fonts.mono}}>-14.2 LUFS</span>
        </div>

        {/* Equalizer Toggle Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginBottom: 10,
          }}
        >
          <div
            style={{
              width: 22,
              height: 12,
              borderRadius: 99,
              backgroundColor: '#F97316',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'absolute',
                right: 2,
                top: 2,
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: '#FFF',
              }}
            />
          </div>
          <span style={{fontSize: 12, fontWeight: 700, color: '#E5E7EB'}}>Equalizer</span>
        </div>

        {/* Band Selector Pills (Band 1..6) */}
        <div style={{display: 'flex', gap: 5, marginBottom: 10}}>
          {['Band 1', 'Band 2', 'Band 3', 'Band 4', 'Band 5', 'Band 6'].map((b, i) => (
            <div
              key={b}
              style={{
                padding: '3px 7px',
                borderRadius: 4,
                fontSize: 9.5,
                fontWeight: 700,
                backgroundColor: i >= 1 && i <= 4 ? '#0D9488' : '#252732',
                color: i >= 1 && i <= 4 ? '#FFFFFF' : '#7D8292',
              }}
            >
              {b}
            </div>
          ))}
        </div>

        {/* Parametric EQ Graph Box */}
        <div
          style={{
            position: 'relative',
            width: 350,
            height: 195,
            backgroundColor: '#111217',
            border: '1px solid #2A2D3A',
            borderRadius: 6,
            overflow: 'hidden',
          }}
        >
          <svg width="350" height="195" viewBox="0 0 350 195">
            {/* Grid Lines */}
            {[40, 80, 120, 160].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="350"
                y2={y}
                stroke="#222430"
                strokeWidth="1"
              />
            ))}
            {[60, 130, 200, 270].map((x) => (
              <line
                key={x}
                x1={x}
                y1="0"
                x2={x}
                y2="195"
                stroke="#222430"
                strokeWidth="1"
              />
            ))}

            {/* Animated EQ Fill & Curve */}
            <path
              d={`M 0 130 Q 45 ${b1Y} ${b2X} ${b2Y} T ${b3X} ${b3Y} T ${b4X} ${b4Y} L 350 95 L 350 195 L 0 195 Z`}
              fill="rgba(45, 212, 191, 0.16)"
            />
            <path
              d={`M 0 130 Q 45 ${b1Y} ${b2X} ${b2Y} T ${b3X} ${b3Y} T ${b4X} ${b4Y} L 350 95`}
              fill="none"
              stroke="#2DD4BF"
              strokeWidth="2.8"
            />

            {/* Draggable EQ Band Handles */}
            {[
              [48, b1Y, '1'],
              [b2X, b2Y, '2'],
              [b3X, b3Y, '3'],
              [b4X, b4Y, '4'],
            ].map(([cx, cy, num]) => (
              <g key={String(num)}>
                <circle
                  cx={Number(cx)}
                  cy={Number(cy)}
                  r="8"
                  fill="#2DD4BF"
                  stroke="#111217"
                  strokeWidth="2"
                />
                <text
                  x={Number(cx)}
                  y={Number(cy) + 3.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="800"
                  fill="#111217"
                >
                  {num}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Band Freq / Gain / Q Readout Table */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 8,
            marginTop: 12,
            fontFamily: BRAND.fonts.mono,
            fontSize: 9.5,
            color: '#9CA3AF',
          }}
        >
          <div>
            <div style={{color: '#6B7280'}}>B2 FREQ</div>
            <div style={{color: '#E5E7EB', fontWeight: 700}}>
              {Math.round(220 + Math.sin(f60 * 0.06) * 45)} Hz
            </div>
          </div>
          <div>
            <div style={{color: '#6B7280'}}>B2 GAIN</div>
            <div style={{color: '#2DD4BF', fontWeight: 700}}>
              +{((125 - b2Y) * 0.14).toFixed(1)} dB
            </div>
          </div>
          <div>
            <div style={{color: '#6B7280'}}>B4 FREQ</div>
            <div style={{color: '#E5E7EB', fontWeight: 700}}>
              {(4.8 + Math.sin(f60 * 0.08) * 1.2).toFixed(1)} kHz
            </div>
          </div>
          <div>
            <div style={{color: '#6B7280'}}>B4 GAIN</div>
            <div style={{color: '#2DD4BF', fontWeight: 700}}>
              +{((125 - b4Y) * 0.15).toFixed(1)} dB
            </div>
          </div>
        </div>

        {/* Equalizer AI Agent Cursors */}
        <AgentCursor
          x={b2X + 10}
          y={b2Y + 88}
          label="sd-eq"
          color="#7CE8FF"
          scale={1.12}
          activePulse={0.75}
        />
        <AgentCursor
          x={b4X - 18}
          y={b4Y + 92}
          label="sd-highs"
          color="#88F2B8"
          scale={1.1}
          activePulse={0.65}
        />
      </div>
    </WarpedQuad>
  );
};

// ============================================================================
// 5. MIDDLE TOOLBAR CURSORS + LIVE TIMECODE READOUT BOX
// ============================================================================
export const MiddleBarSection: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  return (
    <>
      {/* Middle Toolbar with 4 Active Agent Cursors */}
      <WarpedQuad width={1400} height={68} dst={QUADS.middleToolbar} zIndex={16}>
        <div
          style={{
            width: 1400,
            height: 68,
            backgroundColor: '#191A21',
            borderTop: '1px solid #2A2C36',
            borderBottom: '1px solid #2A2C36',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 28px',
            position: 'relative',
          }}
        >
          {/* Left Edit Mode Icons */}
          <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
            {['Selection (A)', 'Blade (B)', 'Trim (T)', 'Dynamic', 'Snap (N)', 'Link'].map(
              (tool, idx) => (
                <div
                  key={tool}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 5,
                    backgroundColor: idx === 0 || idx === 2 ? '#2B2E3B' : 'transparent',
                    border:
                      idx === 0
                        ? '1px solid rgba(255, 107, 74, 0.65)'
                        : '1px solid rgba(255,255,255,0.08)',
                    fontSize: 11,
                    fontFamily: BRAND.fonts.house,
                    fontWeight: 600,
                    color: idx === 0 ? '#FF8B6B' : '#9CA3AF',
                  }}
                >
                  {tool}
                </div>
              )
            )}
          </div>

          {/* Center Zoom Slider */}
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <span
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 11,
                color: '#9CA3AF',
              }}
            >
              ZOOM
            </span>
            <div
              style={{
                width: 150,
                height: 6,
                borderRadius: 3,
                backgroundColor: '#2E313F',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: `${48 + Math.sin(f60 * 0.04) * 14}%`,
                  top: -4,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  backgroundColor: '#D1D5DB',
                }}
              />
            </div>
          </div>

          {/* Right Dim / Master Bus Readout */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              fontFamily: BRAND.fonts.mono,
              fontSize: 11.5,
              color: '#D1D5DB',
            }}
          >
            <span>BUS 1: STEREO</span>
            <span style={{color: '#4ADE80', fontWeight: 700}}>DIM: OFF</span>
          </div>

          {/* 4 Animated Toolbar Cursors matching IMG_0024 */}
          <AgentCursor
            x={168 + Math.sin(f60 * 0.05) * 28}
            y={18}
            label="sd-tools"
            color="#A7F3D0"
            scale={1.15}
            activePulse={0.5}
          />
          <AgentCursor
            x={515 + Math.cos(f60 * 0.06) * 32}
            y={16}
            label="sd-lows"
            color="#DDD6FE"
            scale={1.15}
            activePulse={0.45}
          />
          <AgentCursor
            x={805 + Math.sin(f60 * 0.04) * 24}
            y={18}
            label="sd-zoom"
            color="#BAE6FD"
            scale={1.15}
            activePulse={0.6}
          />
          <AgentCursor
            x={1155 + Math.cos(f60 * 0.05) * 22}
            y={17}
            label="sd-master"
            color="#FDE68A"
            scale={1.15}
            activePulse={0.55}
          />
        </div>
      </WarpedQuad>

      {/* Left Orange/Red Digital Timecode Readout Box (01:00:SS:FF) */}
      <WarpedQuad width={210} height={52} dst={QUADS.timecodeBox} zIndex={18}>
        <div
          style={{
            width: 210,
            height: 52,
            backgroundColor: '#14151A',
            border: '1.5px solid #2E313D',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.75)',
          }}
        >
          <span
            style={{
              fontFamily: BRAND.fonts.mono,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: 1.2,
              color: '#F97316',
              textShadow: '0 0 10px rgba(249, 115, 22, 0.55)',
            }}
          >
            {formatResolveTC(sec, '01:00')}
          </span>
        </div>
      </WarpedQuad>
    </>
  );
};

// ============================================================================
// 6. MULTI-TRACK TIMELINE PANEL + MOVING PLAYHEAD + 7 AI AGENT CURSORS
// ============================================================================
export const TimelinePanel: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  const W = 1160;
  const H = 430;
  const padL = 20;
  const usableW = W - padL * 2;
  const playheadX = padL + (Math.max(0, Math.min(40, sec)) / 40) * usableW;

  // Timeline Agent Cursors that actively ride & sculpt the timeline around the playhead
  const gainX = Math.min(W - 110, Math.max(60, playheadX - 48 + Math.sin(f60 * 0.09) * 22));
  const gainY = 92 + Math.cos(f60 * 0.08) * 18;

  const fadeX = Math.min(W - 110, Math.max(80, playheadX + 42 + Math.cos(f60 * 0.07) * 28));
  const fadeY = 148 + Math.sin(f60 * 0.09) * 22;

  const trimX = Math.min(W - 120, Math.max(90, playheadX + 12 + Math.sin(f60 * 0.11) * 16));
  const trimY = 236 + Math.cos(f60 * 0.07) * 26;

  // Background timeline specialist cursors patrolling across scenes
  const smoothX = 180 + ((f60 * 0.45) % 420);
  const smoothY = 118 + Math.sin(f60 * 0.06) * 24;

  const midX = 480 + Math.sin(f60 * 0.04) * 180;
  const midY = 285 + Math.cos(f60 * 0.05) * 25;

  const whooshTlX = 720 + Math.cos(f60 * 0.05) * 160;
  const whooshTlY = 195 + Math.sin(f60 * 0.06) * 28;

  const outX = 960 + Math.sin(f60 * 0.05) * 85;
  const outY = 225 + Math.cos(f60 * 0.06) * 22;

  return (
    <WarpedQuad width={W} height={H} dst={QUADS.timeline} zIndex={20}>
      <div
        style={{
          width: W,
          height: H,
          backgroundColor: '#16171D',
          borderLeft: '1px solid #2A2C36',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: BRAND.fonts.house,
        }}
      >
        {/* 1. Top Timecode Ruler (01:00:00:00 .. 01:00:40:00) */}
        <div
          style={{
            height: 32,
            backgroundColor: '#1D1F27',
            borderBottom: '1px solid #2D303D',
            position: 'relative',
          }}
        >
          {Array.from({length: 21}).map((_, i) => {
            const s = i * 2;
            const x = padL + (s / 40) * usableW;
            return (
              <div
                key={s}
                style={{
                  position: 'absolute',
                  left: x,
                  top: 4,
                  bottom: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                {i % 2 === 0 && (
                  <span
                    style={{
                      fontFamily: BRAND.fonts.mono,
                      fontSize: 9.5,
                      color: '#8B90A0',
                      transform: 'translateX(-24px)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    01:00:{String(s).padStart(2, '0')}:00
                  </span>
                )}
                <div
                  style={{
                    width: 1.5,
                    height: i % 2 === 0 ? 10 : 6,
                    backgroundColor: i % 2 === 0 ? '#6B7280' : '#3F4354',
                  }}
                />
              </div>
            );
          })}

          {/* Scene Boundary Markers on Ruler */}
          {SNOTE_SCENES.map((scene) => {
            const x = padL + (scene.startF / 2400) * usableW;
            return (
              <div
                key={scene.id}
                style={{
                  position: 'absolute',
                  left: x,
                  bottom: 2,
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  backgroundColor: scene.color,
                  transform: 'translateX(-4px) rotate(45deg)',
                }}
              />
            );
          })}
        </div>

        {/* 2. Horizontal Track Lanes Background Grid */}
        <div style={{position: 'relative', width: '100%', height: H - 32}}>
          {Array.from({length: 15}).map((_, trackIdx) => (
            <div
              key={trackIdx}
              style={{
                height: 25.5,
                borderBottom: '1px solid #21232C',
                backgroundColor:
                  trackIdx === 0
                    ? 'rgba(59, 130, 246, 0.06)'
                    : trackIdx % 2 === 0
                    ? '#171920'
                    : '#14161C',
              }}
            />
          ))}

          {/* 3. Render All Multi-Track Clips (V1 + A1..A14) */}
          {TIMELINE_CLIPS.map((clip, idx) => {
            const x = padL + (clip.start / 40) * usableW;
            const w = Math.max(14, ((clip.end - clip.start) / 40) * usableW);
            const y = clip.track * 25.5 + 2;
            const isUnderPlayhead = sec >= clip.start && sec <= clip.end;

            return (
              <div
                key={`${clip.label}-${idx}`}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  width: w,
                  height: 21.5,
                  backgroundColor: clip.color,
                  borderRadius: 3.5,
                  border: isUnderPlayhead
                    ? '1.5px solid #FFFFFF'
                    : '1px solid rgba(255,255,255,0.28)',
                  boxShadow: isUnderPlayhead
                    ? `0 0 12px ${clip.color}, inset 0 1px 0 rgba(255,255,255,0.5)`
                    : 'none',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0 5px',
                }}
              >
                {/* White Fade-In / Fade-Out Diagonal Lines + Gain Line (like IMG_0024) */}
                <svg
                  width={w}
                  height={21.5}
                  style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
                >
                  <line
                    x1="0"
                    y1="21.5"
                    x2={Math.min(18, w * 0.25)}
                    y2="6"
                    stroke="rgba(255,255,255,0.75)"
                    strokeWidth="1.3"
                  />
                  <line
                    x1={Math.min(18, w * 0.25)}
                    y1="6"
                    x2={Math.max(w - 18, w * 0.75)}
                    y2="6"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="1.1"
                  />
                  <line
                    x1={Math.max(w - 18, w * 0.75)}
                    y1="6"
                    x2={w}
                    y2="21.5"
                    stroke="rgba(255,255,255,0.75)"
                    strokeWidth="1.3"
                  />
                </svg>

                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 700,
                    color: '#111218',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    zIndex: 1,
                  }}
                >
                  {clip.label}
                </span>
              </div>
            );
          })}

          {/* 4. Intentionally Highlighted Silence Gap Strips (at 5.87s, 18.14s, 25.87s, 37.87s) */}
          {[5.87, 18.14, 25.87, 37.87].map((gapSec) => {
            const gx = padL + (gapSec / 40) * usableW;
            return (
              <div
                key={gapSec}
                style={{
                  position: 'absolute',
                  left: gx,
                  top: 25.5,
                  bottom: 0,
                  width: 4,
                  backgroundColor: 'rgba(239, 68, 68, 0.28)',
                  borderLeft: '1px dashed rgba(239, 68, 68, 0.65)',
                }}
              />
            );
          })}
        </div>

        {/* 5. CONTINUOUS MOVING RED PLAYHEAD ACROSS RULER & ALL TRACKS */}
        <div
          style={{
            position: 'absolute',
            left: playheadX,
            top: 0,
            bottom: 0,
            width: 2.5,
            backgroundColor: '#FF4D38',
            boxShadow: '0 0 12px #FF4D38, 0 0 4px #FFFFFF',
            zIndex: 35,
            pointerEvents: 'none',
          }}
        >
          {/* Playhead Top Cap on Ruler */}
          <div
            style={{
              position: 'absolute',
              left: -7,
              top: 2,
              width: 16,
              height: 18,
              backgroundColor: '#FF4D38',
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 60%, 50% 100%, 0% 60%)',
              boxShadow: '0 0 10px #FF4D38',
            }}
          />
        </div>

        {/* 6. 7 Animated Timeline AI Agent Cursors */}
        <AgentCursor
          x={gainX}
          y={gainY}
          label="sd-gain"
          subLabel="-1.2dB"
          color="#FFB37B"
          scale={1.15}
          activePulse={0.85}
          zIndex={45}
        />
        <AgentCursor
          x={fadeX}
          y={fadeY}
          label="sd-fade"
          subLabel="ease"
          color="#88F2B8"
          scale={1.15}
          activePulse={0.8}
          zIndex={46}
        />
        <AgentCursor
          x={trimX}
          y={trimY}
          label="sd-trim"
          subLabel="cut"
          color="#D8B4FE"
          scale={1.15}
          activePulse={0.9}
          zIndex={47}
        />
        <AgentCursor
          x={smoothX}
          y={smoothY}
          label="sd-smooth"
          color="#93C5FD"
          scale={1.08}
          activePulse={0.45}
          zIndex={40}
        />
        <AgentCursor
          x={midX}
          y={midY}
          label="sd-mid"
          color="#6EE7B7"
          scale={1.08}
          activePulse={0.4}
          zIndex={40}
        />
        <AgentCursor
          x={whooshTlX}
          y={whooshTlY}
          label="sd-whoosh"
          color="#FDBA74"
          scale={1.08}
          activePulse={0.5}
          zIndex={41}
        />
        <AgentCursor
          x={outX}
          y={outY}
          label="sd-out"
          color="#A5B4FC"
          scale={1.08}
          activePulse={0.4}
          zIndex={40}
        />
      </div>
    </WarpedQuad>
  );
};

// ============================================================================
// 7. RIGHT AUDIO MIXER METERS PANEL + AI AGENT CURSOR
// ============================================================================
export const MixerPanel: React.FC<{sec: number; f60: number}> = ({sec, f60}) => {
  const silent = isSilenceGap(sec);
  // 120 BPM beat pulse (2 beats per second -> 1 beat every 30 frames at 60fps)
  const beatPhase = (f60 % 30) / 30;
  const beatKick = Math.exp(-beatPhase * 4.5);

  const levelL = silent ? 0.04 : Math.min(0.96, 0.58 + beatKick * 0.32 + Math.sin(f60 * 0.23) * 0.08);
  const levelR = silent ? 0.04 : Math.min(0.96, 0.56 + beatKick * 0.3 + Math.cos(f60 * 0.27) * 0.09);
  const levelSfx = silent ? 0.02 : Math.min(0.92, 0.42 + Math.abs(Math.sin(f60 * 0.19)) * 0.45);

  return (
    <WarpedQuad width={170} height={400} dst={QUADS.mixer} zIndex={18}>
      <div
        style={{
          width: 170,
          height: 400,
          backgroundColor: '#16171D',
          borderLeft: '1px solid #2A2C36',
          padding: '10px 10px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          fontFamily: BRAND.fonts.house,
        }}
      >
        <div
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            color: '#9CA3AF',
            borderBottom: '1px solid #262834',
            paddingBottom: 5,
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Mixer</span>
          <span style={{color: '#4ADE80', fontFamily: BRAND.fonts.mono}}>B1</span>
        </div>

        {/* 3 Channel Strips (A1 Score, A2 SFX, Bus 1 Master) */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-around',
            alignItems: 'flex-end',
            height: 310,
            paddingTop: 10,
          }}
        >
          {[
            {name: 'A1', lvl: levelL},
            {name: 'A2', lvl: levelSfx},
            {name: 'M1', lvl: levelR},
          ].map((ch, idx) => (
            <div
              key={ch.name}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                gap: 6,
              }}
            >
              {/* Stereo Meter Bar */}
              <div
                style={{
                  width: 18,
                  height: 255,
                  backgroundColor: '#0E0F14',
                  borderRadius: 3,
                  border: '1px solid #262834',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: 2,
                  padding: 2,
                }}
              >
                {[ch.lvl, Math.max(0.03, ch.lvl - 0.04)].map((l, sIdx) => (
                  <div
                    key={sIdx}
                    style={{
                      flex: 1,
                      height: `${Math.round(l * 100)}%`,
                      background:
                        'linear-gradient(to top, #22C55E 0%, #22C55E 68%, #EAB308 86%, #EF4444 100%)',
                      borderRadius: 1.5,
                    }}
                  />
                ))}

                {/* Fader Cap */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: `${Math.round((0.68 + Math.sin(f60 * 0.04 + idx) * 0.06) * 100)}%`,
                    height: 9,
                    backgroundColor: '#E5E7EB',
                    border: '1px solid #111',
                    borderRadius: 2,
                  }}
                />
              </div>

              <span
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 10,
                  fontWeight: 700,
                  color: '#9CA3AF',
                }}
              >
                {ch.name}
              </span>
            </div>
          ))}
        </div>

        <AgentCursor
          x={52 + Math.sin(f60 * 0.06) * 16}
          y={155 + Math.cos(f60 * 0.08) * 28}
          label="sd-mix"
          color="#FDBA74"
          scale={1.08}
          activePulse={0.65}
        />
      </div>
    </WarpedQuad>
  );
};

// ============================================================================
// 8. BOTTOM-LEFT DAVINCI RESOLVE 21 STATUS BAR + ANIMATED sd-tracks CURSOR
// ============================================================================
export const TrackBottomOverlay: React.FC<{f60: number}> = ({f60}) => {
  return (
    <WarpedQuad width={330} height={88} dst={QUADS.bottomLeftBadge} zIndex={22}>
      <div
        style={{
          width: 330,
          height: 88,
          backgroundColor: '#181920',
          borderTop: '1px solid #2A2C36',
          borderRight: '1px solid #2A2C36',
          display: 'flex',
          alignItems: 'flex-end',
          padding: '10px 14px',
          gap: 10,
          position: 'relative',
          fontFamily: BRAND.fonts.house,
        }}
      >
        {/* DaVinci Resolve 3-circle wheel icon */}
        <svg width="20" height="20" viewBox="0 0 20 20" style={{marginBottom: 1}}>
          <circle cx="10" cy="5.5" r="3.4" fill="#E5E7EB" />
          <circle cx="5.8" cy="13.2" r="3.4" fill="#E5E7EB" />
          <circle cx="14.2" cy="13.2" r="3.4" fill="#E5E7EB" />
        </svg>

        <span
          style={{
            fontWeight: 800,
            fontSize: 16.5,
            color: '#E5E7EB',
            letterSpacing: -0.2,
          }}
        >
          DaVinci Resolve 21
        </span>

        <AgentCursor
          x={148 + Math.sin(f60 * 0.07) * 28}
          y={8 + Math.cos(f60 * 0.06) * 8}
          label="sd-tracks"
          color="#FDE047"
          scale={1.12}
          activePulse={0.6}
        />
      </div>
    </WarpedQuad>
  );
};

