/**
 * Speaker treatment for 002.
 *
 * Two differences from 001, both forced by the shoot rather than by taste:
 *
 * 1. **No room card.** 001 recovered his room and stood him in front of it.
 *    Here he is a handheld selfie in extreme close-up — he covers the frame
 *    the whole take, so `room_plate.py` came back 48% inpainted with nothing
 *    behind him. There is no room to recover, and the little that shows is a
 *    bright cream wall that would read as a lit rectangle pasted on black.
 *    So he sits on the void, with the warm glow doing the separation.
 *
 * 2. **Drift correction.** A tripod holds the head anchor for free; this take
 *    wandered 272px horizontally. `tools/track_subject.py` measures the head
 *    per frame, smooths hard to isolate the slow wander, and we subtract only
 *    that — fast natural movement survives, so he does not look pinned.
 */
import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from 'remotion';
import { W } from '../DesignSkills/theme';
import TRACK from '../../public/videouse/002-track.json';

/** Plate is the 1080x1520 alpha cutout; the anchor is his head-top within it. */
export const PLATE = { w: 1080, h: 1520, anchorX: 505, anchorY: 113 };

/**
 * Measured off a test render: in plate space his head is ~990px tall and his
 * mouth sits 810px below the top of his head. Strip scale is then set by the
 * safe zone rather than by taste — 0.375 puts his mouth at y1434 and his chin
 * at the y1500 line, so nothing that has to be read falls under the username.
 *
 * A close-up selfie cannot both clear the caption and reach the bottom of the
 * frame, so he ends as a bust at ~y1658 and FADE_FROM dissolves the cut edge
 * inside the dead zone instead of ending on a hard line.
 */
export const SPEAKER_MODE = {
  strip: { scale: 0.375, headY: 1130 },
  hero: { scale: 0.66, headY: 500 },
};
const FADE_FROM = 0.74;

/** Track was measured on the 1620-wide matte; the plate is 1080 wide. */
const TRACK_SCALE = 1080 / 1620;
const DAMPING = 0.85;

const offsetAt = (frame: number): [number, number] => {
  const o = (TRACK.offsets as number[][])[Math.min(frame, TRACK.offsets.length - 1)];
  if (!o) return [0, 0];
  return [o[0] * TRACK_SCALE * DAMPING, o[1] * TRACK_SCALE * DAMPING];
};

export const Speaker: React.FC<{ hero: number }> = ({ hero }) => {
  const frame = useCurrentFrame();
  const scale = SPEAKER_MODE.strip.scale + (SPEAKER_MODE.hero.scale - SPEAKER_MODE.strip.scale) * hero;
  const headY = SPEAKER_MODE.strip.headY + (SPEAKER_MODE.hero.headY - SPEAKER_MODE.strip.headY) * hero;

  const [dx, dy] = offsetAt(frame);
  const left = W / 2 - PLATE.anchorX * scale + dx * scale;
  const top = headY - PLATE.anchorY * scale + dy * scale;

  return (
    <AbsoluteFill>
      {/* Warm ground glow: the only thing separating the cutout from the void. */}
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 520,
          top: headY + 150,
          width: 1040,
          height: 780,
          background:
            'radial-gradient(50% 50% at 50% 50%, rgba(255,226,158,0.17) 0%, rgba(0,0,0,0) 70%)',
          filter: 'blur(16px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left,
          top,
          width: PLATE.w * scale,
          height: PLATE.h * scale,
          filter:
            'drop-shadow(0 0 30px rgba(255,241,206,0.22)) drop-shadow(0 0 90px rgba(255,214,130,0.12)) drop-shadow(0 20px 48px rgba(0,0,0,0.92))',
          WebkitMaskImage: `linear-gradient(to bottom, black 0%, black ${FADE_FROM * 100}%, transparent 100%)`,
          maskImage: `linear-gradient(to bottom, black 0%, black ${FADE_FROM * 100}%, transparent 100%)`,
        }}
      >
        <OffthreadVideo
          src={staticFile('speaker/002-cutout.webm')}
          transparent
          style={{ width: '100%', height: '100%' }}
        />
      </div>
    </AbsoluteFill>
  );
};
