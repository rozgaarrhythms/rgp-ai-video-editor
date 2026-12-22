import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Img,
  staticFile,
  interpolate,
  Easing,
} from 'remotion';

const W = 1080;
const H = 1920;

// ── Scene timing (frames @ 30fps) ────────────────────────────────
const S = {
  cardReveal: 0,    // 0s
  cardSplit: 90,    // 3s
  eyeball: 210,     // 7s
  spotlight: 300,   // 10s
  pitch: 510,       // 17s
  end: 690,         // 23s
};

// ── Clip-path shapes ─────────────────────────────────────────────
// Matches the octagon in the extracted card image
const OCT_FULL = 'polygon(22% 0%, 78% 0%, 100% 17%, 100% 83%, 78% 100%, 22% 100%, 0% 83%, 0% 17%)';
const OCT_LEFT = 'polygon(22% 0%, 50% 0%, 50% 100%, 22% 100%, 0% 83%, 0% 17%)';
const OCT_RIGHT = 'polygon(50% 0%, 78% 0%, 100% 17%, 100% 83%, 78% 100%, 50% 100%)';

// ── Halftone background ──────────────────────────────────────────
const HalftoneBg: React.FC = () => (
  <>
    <AbsoluteFill style={{
      background: 'radial-gradient(ellipse 130% 100% at 50% 25%, #d0d0d0 0%, #aaaaaa 100%)',
    }} />
    <AbsoluteFill style={{
      backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.16) 1.2px, transparent 1.2px)',
      backgroundSize: '11px 11px',
    }} />
  </>
);

// ── Football pitch SVG ───────────────────────────────────────────
const Pitch: React.FC<{ opacity: number }> = ({ opacity }) => {
  const cx = W / 2, cy = H / 2;
  const pw = 830, ph = 1680;
  const px = (W - pw) / 2, py = (H - ph) / 2;
  const line = { stroke: '#ffffff', strokeWidth: 2.5, fill: 'none', opacity: 0.4 } as const;
  return (
    <svg width={W} height={H} style={{ position: 'absolute', top: 0, left: 0, opacity }}>
      <rect width={W} height={H} fill="#060606" />
      {/* Pitch outline */}
      <rect x={px} y={py} width={pw} height={ph} {...line} />
      {/* Halfway line */}
      <line x1={px} y1={cy} x2={px + pw} y2={cy} {...line} />
      {/* Center circle */}
      <circle cx={cx} cy={cy} r={138} {...line} />
      <circle cx={cx} cy={cy} r={5} fill="#fff" opacity={0.4} />
      {/* Top penalty box */}
      <rect x={cx - 215} y={py} width={430} height={255} {...line} />
      <rect x={cx - 107} y={py} width={214} height={107} {...line} />
      <path d={`M ${cx - 163} ${py + 255} A 138 138 0 0 0 ${cx + 163} ${py + 255}`} {...line} />
      {/* Bottom penalty box */}
      <rect x={cx - 215} y={py + ph - 255} width={430} height={255} {...line} />
      <rect x={cx - 107} y={py + ph - 107} width={214} height={107} {...line} />
      <path d={`M ${cx - 163} ${py + ph - 255} A 138 138 0 0 1 ${cx + 163} ${py + ph - 255}`} {...line} />
    </svg>
  );
};

// ── Word-by-word reveal ──────────────────────────────────────────
interface Word { text: string; bold?: boolean }

const WordReveal: React.FC<{
  words: Word[];
  frame: number;
  startAt: number;
  stagger?: number;
  color?: string;
}> = ({ words, frame, startAt, stagger = 11, color = '#111111' }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'baseline' }}>
    {words.map((w, i) => {
      const f0 = startAt + i * stagger;
      const op = interpolate(frame, [f0, f0 + 7], [0, 1], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      });
      const dy = interpolate(frame, [f0, f0 + 9], [18, 0], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      });
      return (
        <span key={i} style={{
          display: 'inline-block',
          opacity: op,
          transform: `translateY(${dy}px)`,
          fontSize: w.bold ? 108 : 54,
          fontWeight: w.bold ? 900 : 300,
          color,
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          letterSpacing: w.bold ? -3 : -0.5,
          lineHeight: 1,
        }}>
          {w.text}
        </span>
      );
    })}
  </div>
);

// ── Main composition ─────────────────────────────────────────────
export const IniestaMind: React.FC = () => {
  const f = useCurrentFrame();

  // ─ Scene 1: Card scales in ─────────────────────────────────────
  const cardScale = interpolate(f, [0, 52], [0.08, 1.0], {
    easing: Easing.out(Easing.back(1.12)),
    extrapolateRight: 'clamp',
  });

  // ─ Scene 2: Card split + brain + text ─────────────────────────
  const sf = f - S.cardSplit;
  const slideX = interpolate(sf, [0, 26], [0, 660], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const brainScale = interpolate(sf, [10, 36], [0, 1], {
    easing: Easing.out(Easing.back(1.08)),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // ─ Scene 3: Eyeball ────────────────────────────────────────────
  const ef = f - S.eyeball;
  const eyeOp = interpolate(ef, [0, 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const eyeScale = interpolate(ef, [0, 24], [1.38, 1.0], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // ─ Scene 4: Spotlight ──────────────────────────────────────────
  const spf = f - S.spotlight;
  const spotFadeIn = interpolate(spf, [0, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const beamAngle = interpolate(spf, [5, 195], [-55, 320], {
    easing: Easing.inOut(Easing.sin),
    extrapolateRight: 'clamp',
  });
  const beamOp = interpolate(spf, [0, 12, 180, 200], [0, 0.72, 0.72, 0], { extrapolateRight: 'clamp' });
  const spotTextOp = interpolate(spf, [15, 35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // ─ Scene 5: Pitch ──────────────────────────────────────────────
  const pf = f - S.pitch;
  const pitchOp = interpolate(pf, [0, 48], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const brainShrink = interpolate(pf, [28, 95], [1.0, 0.55], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  const inCardReveal = f < S.cardSplit;
  const inCardSplit = f >= S.cardSplit && f < S.eyeball;
  const inEyeball = f >= S.eyeball && f < S.spotlight;
  const inSpotlight = f >= S.spotlight && f < S.pitch;
  const inPitch = f >= S.pitch;
  const inHalftone = f < S.eyeball;
  const inDark = f >= S.spotlight;

  return (
    <AbsoluteFill style={{ background: '#0a0a0a', overflow: 'hidden', fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif' }}>

      {/* ── Halftone BG (scenes 1 & 2) ── */}
      {inHalftone && <HalftoneBg />}

      {/* ── SCENE 1: Card scales in ── */}
      {inCardReveal && (
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{
            position: 'absolute',
            width: 560, height: 920,
            clipPath: OCT_FULL,
            transform: `scale(${cardScale})`,
            transformOrigin: 'center center',
            overflow: 'hidden',
          }}>
            <Img
              src={staticFile('ref/iniesta_card.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* ── SCENE 2: Card split ── */}
      {inCardSplit && (
        <>
          {/* Left panel */}
          <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute',
              width: 560, height: 920,
              clipPath: OCT_LEFT,
              transform: `translateX(${-slideX}px)`,
              overflow: 'hidden',
            }}>
              <Img
                src={staticFile('ref/iniesta_card.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </AbsoluteFill>

          {/* Right panel */}
          <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute',
              width: 560, height: 920,
              clipPath: OCT_RIGHT,
              transform: `translateX(${slideX}px)`,
              overflow: 'hidden',
            }}>
              <Img
                src={staticFile('ref/iniesta_card.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </AbsoluteFill>

          {/* Brain (scales in from center as panels slide apart) */}
          <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute',
              width: 370, height: 370,
              transform: `scale(${brainScale})`,
              transformOrigin: 'center center',
              overflow: 'hidden',
            }}>
              <Img
                src={staticFile('ref/brain_halftone.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          </AbsoluteFill>

          {/* Text: "he play with is MIND" */}
          <AbsoluteFill style={{
            display: 'flex',
            alignItems: 'flex-start',
            padding: '172px 88px 0',
          }}>
            <WordReveal
              words={[
                { text: 'he' }, { text: 'play' }, { text: 'with' }, { text: 'is' },
                { text: 'mind', bold: true },
              ]}
              frame={sf}
              startAt={18}
              color="#111111"
            />
          </AbsoluteFill>
        </>
      )}

      {/* ── SCENE 3: Eyeball ── */}
      {inEyeball && (
        <>
          <HalftoneBg />
          <AbsoluteFill style={{
            opacity: eyeOp,
            transform: `scale(${eyeScale})`,
            transformOrigin: 'center center',
          }}>
            <Img
              src={staticFile('ref/eyeball.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </AbsoluteFill>
        </>
      )}

      {/* ── SCENE 4 + 5: Spotlight + Pitch ── */}
      {inDark && (
        <AbsoluteFill style={{ opacity: inSpotlight ? spotFadeIn : 1 }}>

          {/* Scene 4: Dark background with brain frame */}
          {inSpotlight && (
            <AbsoluteFill>
              <Img
                src={staticFile('ref/brain_dark.jpg')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </AbsoluteFill>
          )}

          {/* Scene 5: Football pitch */}
          {inPitch && <Pitch opacity={pitchOp} />}

          {/* Brain circle (scene 5 — scales down to sit on pitch center) */}
          {inPitch && (
            <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{
                position: 'absolute',
                width: 320 * brainShrink,
                height: 320 * brainShrink,
                borderRadius: '50%',
                overflow: 'hidden',
              }}>
                <Img
                  src={staticFile('ref/brain_circle.jpg')}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            </AbsoluteFill>
          )}

          {/* Spotlight beam (scene 4 only) */}
          {inSpotlight && (
            <AbsoluteFill style={{ opacity: beamOp, pointerEvents: 'none' }}>
              <svg
                width={W}
                height={H}
                style={{ position: 'absolute', top: 0, left: 0 }}
              >
                <defs>
                  <filter id="beamBlur" x="-60%" y="-60%" width="220%" height="220%">
                    <feGaussianBlur stdDeviation="22" />
                  </filter>
                </defs>
                {/* Triangle wedge rotated around screen center */}
                <g
                  transform={`rotate(${beamAngle}, ${W / 2}, ${H / 2})`}
                  filter="url(#beamBlur)"
                >
                  <polygon
                    points={`${W / 2},${H / 2} ${W / 2 - 240},0 ${W / 2 + 240},0`}
                    fill="rgba(242,237,220,0.62)"
                  />
                </g>
              </svg>
            </AbsoluteFill>
          )}

          {/* Text: "not only his SPACE" (scene 4) */}
          {inSpotlight && (
            <AbsoluteFill style={{
              display: 'flex',
              alignItems: 'flex-start',
              padding: '172px 88px 0',
              opacity: spotTextOp,
            }}>
              <WordReveal
                words={[
                  { text: 'not' }, { text: 'only' }, { text: 'his' }, { text: 'space', bold: true },
                ]}
                frame={spf}
                startAt={38}
                stagger={14}
                color="#1a1a1a"
              />
            </AbsoluteFill>
          )}
        </AbsoluteFill>
      )}

    </AbsoluteFill>
  );
};
