import React from 'react';
import {BRAND} from '../brand';

export interface AgentCursorProps {
  /** X position in the parent container's pixel space */
  x: number;
  /** Y position in the parent container's pixel space */
  y: number;
  /** Agent label shown inside the pill (e.g. 'sd-hero', 'sd-gain') */
  label: string;
  /** Main pastel badge color (e.g. '#FFB478') */
  color: string;
  /** Optional dark text color inside badge (auto-computed or explicit) */
  textColor?: string;
  /** Scale multiplier (default 1) */
  scale?: number;
  /** Optional active click/drag state (0..1) */
  activePulse?: number;
  /** Optional status sub-tag or coordinate readout */
  subLabel?: string;
  /** Optional zIndex */
  zIndex?: number;
}

/**
 * Matches the exact multiplayer AI Agent cursor aesthetic in IMG_0024.jpg:
 * - Translucent dark outer capsule (`rgba(14, 13, 20, 0.78)`) with soft colored bloom
 * - Crisp pastel-tinted pointer arrow at top-left (tip at 0,0)
 * - Rounded pastel pill badge (`borderRadius: 999px`) tucked at (+11px, +14px)
 *   with a bright 1.5px rim and bold dark-tinted label text.
 */
export const AgentCursor: React.FC<AgentCursorProps> = ({
  x,
  y,
  label,
  color,
  textColor = '#1C1326',
  scale = 1,
  activePulse = 0,
  subLabel,
  zIndex = 50,
}) => {
  const pressScale = 1 - activePulse * 0.07;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${scale * pressScale})`,
        transformOrigin: '0px 0px',
        pointerEvents: 'none',
        zIndex,
        willChange: 'transform',
      }}
    >
      {/* Active click/draw ripple at cursor tip */}
      {activePulse > 0.05 && (
        <div
          style={{
            position: 'absolute',
            left: -14,
            top: -14,
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: `2px solid ${color}`,
            backgroundColor: `${color}28`,
            boxShadow: `0 0 14px ${color}`,
            transform: `scale(${0.7 + activePulse * 0.65})`,
            opacity: Math.min(1, activePulse * 1.15),
          }}
        />
      )}

      {/* Dark translucent halo capsule behind arrow + pill (exact IMG_0024 look) */}
      <div
        style={{
          position: 'absolute',
          left: -7,
          top: -7,
          padding: '8px 11px 7px 10px',
          borderRadius: 22,
          backgroundColor: 'rgba(13, 12, 19, 0.78)',
          border: `1px solid ${color}44`,
          boxShadow: `0 6px 18px rgba(0, 0, 0, 0.68), 0 0 16px ${color}38`,
          display: 'flex',
           flexDirection: 'column',
          alignItems: 'flex-start',
        }}
      >
        {/* Top-left SVG pointer arrow (tip aligned near 0,0) */}
        <svg
          width="18"
          height="20"
          viewBox="0 0 18 20"
          style={{
            position: 'absolute',
            left: 5,
            top: 4,
            filter: `drop-shadow(0 1px 4px rgba(0,0,0,0.75)) drop-shadow(0 0 5px ${color}88)`,
            overflow: 'visible',
          }}
        >
          <path
            d="M 1.5 1.2 L 15.6 8.4 L 9.2 10.3 L 12.4 16.5 L 9.6 17.8 L 6.4 11.5 L 2.2 15.4 Z"
            fill={color}
            stroke="#FFFDF9"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>

        {/* Pill badge tucked down-right of the pointer arrow */}
        <div
          style={{
            marginLeft: 14,
            marginTop: 11,
            backgroundColor: color,
            border: '1.5px solid rgba(255, 255, 255, 0.78)',
            borderRadius: 999,
            padding: '2.5px 10px 3px 10px',
            boxShadow: `0 2px 8px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.45)`,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              fontFamily: BRAND.fonts.house,
              fontWeight: 700,
              fontSize: 12.5,
              lineHeight: 1.05,
              letterSpacing: -0.25,
              color: textColor,
            }}
          >
            {label}
          </span>
          {subLabel && (
            <span
              style={{
                fontFamily: BRAND.fonts.mono,
                fontWeight: 600,
                fontSize: 9.5,
                lineHeight: 1,
                color: textColor,
                opacity: 0.72,
                paddingLeft: 3,
                borderLeft: `1px solid ${textColor}33`,
              }}
            >
              {subLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
