import React from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  Img,
  Audio,
  Sequence,
  staticFile,
  interpolate,
  Easing,
} from 'remotion';

// ── Safe zone (Instagram Reels) ───────────────────────────────────
const SZ = { top: 258, bottom: 430, left: 80, right: 80 } as const;

const W = 1080;
const H = 1920;

// ── Theme system ─────────────────────────────────────────────────
export interface Theme {
  accent: string;       // primary brand color — card border, number, tag, bold text
  cardBg: string;       // dark card background
  cardBorder: string;   // subtle card border (slightly lighter than cardBg)
  halftoneFrom: string; // halftone BG gradient start
  halftoneTo: string;   // halftone BG gradient end
  tagColor: string;     // "Skill 01" label color
  textLight: string;    // body text on halftone BG
  textDark: string;     // body text on dark BG
}

export const BW_THEME: Theme = {
  accent:       '#ffffff',
  cardBg:       '#111111',
  cardBorder:   '#2a2a2a',
  halftoneFrom: '#d0d0d0',
  halftoneTo:   '#aaaaaa',
  tagColor:     '#555555',
  textLight:    '#111111',
  textDark:     '#eeeeee',
};

export const RR_THEME: Theme = {
  accent:       '#F0313D',
  cardBg:       '#0D0D0D',
  cardBorder:   '#3a0a0d',
  halftoneFrom: '#d5cfc8',
  halftoneTo:   '#b8b0a8',
  tagColor:     '#F0313D',
  textLight:    '#0D0D0D',
  textDark:     '#F5F0E8',
};

// ── Timing (matched to 59s voiceover @ 30fps = 1775f) ────────────
const HOOK_DUR   = 90;   // 3s  — "5 Claude skills..."
const SKILL_DUR  = 300;  // 10s per skill
const CTA_DUR    = 185;  // ~6s — "Want 20 more..."
const SKILL_START = HOOK_DUR;
const CTA_START   = HOOK_DUR + 5 * SKILL_DUR;
export const TOTAL_FRAMES = CTA_START + CTA_DUR; // 1775 = 59.2s

// ── Octagon paths ─────────────────────────────────────────────────
const OCT = 'polygon(22% 0%, 78% 0%, 100% 17%, 100% 83%, 78% 100%, 22% 100%, 0% 83%, 0% 17%)';
const OCT_L = 'polygon(22% 0%, 50% 0%, 50% 100%, 22% 100%, 0% 83%, 0% 17%)';
const OCT_R = 'polygon(50% 0%, 78% 0%, 100% 17%, 100% 83%, 78% 100%, 50% 100%)';

// ── Halftone background ──────────────────────────────────────────
const HalftoneBg: React.FC<{ dark?: boolean; theme: Theme }> = ({ dark, theme }) => (
  <>
    <AbsoluteFill style={{
      background: dark
        ? theme.cardBg
        : `radial-gradient(ellipse 130% 100% at 50% 25%, ${theme.halftoneFrom} 0%, ${theme.halftoneTo} 100%)`,
    }} />
    {!dark && (
      <AbsoluteFill style={{
        backgroundImage: 'radial-gradient(circle, rgba(0,0,0,0.15) 1.2px, transparent 1.2px)',
        backgroundSize: '11px 11px',
      }} />
    )}
  </>
);

// ── Word-by-word reveal ──────────────────────────────────────────
interface Word { text: string; bold?: boolean; size?: number; color?: string }

const WordReveal: React.FC<{
  words: Word[];
  frame: number;
  startAt: number;
  stagger?: number;
  defaultColor?: string;
  style?: React.CSSProperties;
}> = ({ words, frame, startAt, stagger = 8, defaultColor = '#111', style }) => (
  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'baseline', ...style }}>
    {words.map((w, i) => {
      const f0 = startAt + i * stagger;
      const op  = interpolate(frame, [f0, f0 + 7], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const dy  = interpolate(frame, [f0, f0 + 10], [18, 0], {
        easing: Easing.out(Easing.cubic),
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
      });
      return (
        <span key={i} style={{
          display: 'inline-block',
          opacity: op,
          transform: `translateY(${dy}px)`,
          fontSize: w.size ?? (w.bold ? 94 : 48),
          fontWeight: w.bold ? 900 : 300,
          color: w.color ?? defaultColor,
          fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
          letterSpacing: w.bold ? -2 : -0.5,
          lineHeight: 1.1,
        }}>
          {w.text}
        </span>
      );
    })}
  </div>
);

// ── Dark number card (pure CSS) ──────────────────────────────────
const NumberCard: React.FC<{ num: string; scale: number; theme: Theme }> = ({ num, scale, theme }) => (
  <div style={{
    position: 'absolute',
    width: 560, height: 920,
    transform: `scale(${scale})`,
    transformOrigin: 'center center',
  }}>
    <div style={{ position: 'absolute', inset: 0, clipPath: OCT, background: theme.accent }} />
    <div style={{ position: 'absolute', inset: 4, clipPath: OCT, background: theme.cardBg }} />
    <div style={{ position: 'absolute', inset: 8, clipPath: OCT, background: theme.accent }} />
    <div style={{
      position: 'absolute', inset: 12, clipPath: OCT,
      background: theme.cardBg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <span style={{
        fontSize: 240, fontWeight: 900, color: theme.accent,
        fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        letterSpacing: -14, lineHeight: 1, opacity: 0.95,
      }}>{num}</span>
    </div>
  </div>
);

// ── Split panel (left or right half of dark number card) ─────────
const SplitPanel: React.FC<{
  num: string; side: 'L' | 'R'; translateX: number; theme: Theme;
}> = ({ num, side, translateX, theme }) => {
  const clip = side === 'L' ? OCT_L : OCT_R;
  const tx   = side === 'L' ? -translateX : translateX;
  return (
    <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', width: 560, height: 920, transform: `translateX(${tx}px)` }}>
        <div style={{ position: 'absolute', inset: 0, clipPath: clip, background: theme.accent }} />
        <div style={{ position: 'absolute', inset: 4, clipPath: clip, background: theme.cardBg }} />
        <div style={{ position: 'absolute', inset: 8, clipPath: clip, background: theme.accent }} />
        <div style={{
          position: 'absolute', inset: 12, clipPath: clip,
          background: theme.cardBg,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <span style={{
            fontSize: 240, fontWeight: 900, color: theme.accent,
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            letterSpacing: -14, lineHeight: 1, opacity: 0.95,
          }}>{num}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── Reusable skill scene ─────────────────────────────────────────
interface SkillData {
  num: string;
  skillName: string;
  imgSrc: string;
  darkBg: boolean;
  description: Word[];
}

const SkillScene: React.FC<{ frame: number; data: SkillData; theme: Theme }> = ({ frame, data, theme }) => {
  const { num, imgSrc, darkBg, description } = data;

  // Card scales in F0–55 — expo out for buttery smooth stop
  const cardScale = interpolate(frame, [0, 55], [0.07, 1.0], {
    easing: Easing.out(Easing.exp),
    extrapolateRight: 'clamp',
  });

  // Scene fade in/out
  const fadeIn  = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fadeOut = interpolate(frame, [285, 300], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const sceneOp = Math.min(fadeIn, fadeOut);

  // Split: starts F65, 32 frames — expo out for silky glide to rest
  const hasSplit = frame >= 65;
  const slideX   = interpolate(frame - 65, [0, 32], [0, 660], {
    easing: Easing.out(Easing.exp),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });

  // Object appears F80–115 — clean cubic, no overshoot
  const objScale = interpolate(frame, [80, 115], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const objOp = interpolate(frame, [80, 105], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // Tag + text block fade in F68
  const tagOp = interpolate(frame, [68, 85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ opacity: sceneOp }}>
      <HalftoneBg dark={darkBg} theme={theme} />

      {/* Card (pre-split) */}
      {!hasSplit && (
        <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <NumberCard num={num} scale={cardScale} theme={theme} />
        </AbsoluteFill>
      )}

      {/* After split: panels + object + text */}
      {hasSplit && (
        <>
          <SplitPanel num={num} side="L" translateX={slideX} theme={theme} />
          <SplitPanel num={num} side="R" translateX={slideX} theme={theme} />

          {/* Object image */}
          <AbsoluteFill style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute',
              width: 700, height: 700,
              transform: `scale(${objScale})`,
              transformOrigin: 'center center',
              opacity: objOp,
              overflow: 'hidden',
            }}>
              <Img
                src={staticFile(imgSrc)}
                style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
              />
            </div>
          </AbsoluteFill>

          {/* Tag + description inside safe zone */}
          <AbsoluteFill style={{
            display: 'flex', alignItems: 'flex-start',
            padding: `${SZ.top}px ${SZ.right}px 0 ${SZ.left}px`,
            opacity: tagOp,
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span style={{
                fontSize: 26, fontWeight: 400, letterSpacing: 6, textTransform: 'uppercase',
                color: darkBg ? theme.accent + '99' : theme.tagColor,
                fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
              }}>
                Skill {num}
              </span>
              <WordReveal
                words={description}
                frame={frame}
                startAt={115}
                stagger={8}
                defaultColor={darkBg ? theme.textDark : theme.textLight}
              />
            </div>
          </AbsoluteFill>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── Skill definitions ─────────────────────────────────────────────
const SKILLS: SkillData[] = [
  {
    num: '01',
    skillName: 'Marketing OS Skill',
    imgSrc: 'skills-assets/01_octopus.png',
    darkBg: false,
    description: [
      { text: '23' }, { text: 'free' }, { text: 'marketing' }, { text: 'agents.' },
      { text: 'SEO,', bold: true }, { text: 'copywriting,', bold: true },
      { text: 'email', bold: true }, { text: 'handled.', bold: true },
    ],
  },
  {
    num: '02',
    skillName: 'Stop Slop Skill',
    imgSrc: 'skills-assets/02_hand_pen.png',
    darkBg: false,
    description: [
      { text: 'Kills' }, { text: 'every' }, { text: 'AI' }, { text: 'giveaway.' },
      { text: 'Em', bold: true }, { text: 'dashes.', bold: true },
      { text: 'Filler', bold: true }, { text: 'phrases.', bold: true }, { text: 'Gone.', bold: true },
    ],
  },
  {
    num: '03',
    skillName: 'UI UX Pro Max',
    imgSrc: 'skills-assets/03_compass.png',
    darkBg: false,
    description: [
      { text: '50+' }, { text: 'UI' }, { text: 'styles.' }, { text: '99' }, { text: 'UX' }, { text: 'rules.' },
      { text: 'Actually', bold: true }, { text: 'looks', bold: true }, { text: 'professional.', bold: true },
    ],
  },
  {
    num: '04',
    skillName: 'Remotion Skill',
    imgSrc: 'skills-assets/04_film_reel.png',
    darkBg: true,
    description: [
      { text: 'Claude' }, { text: 'opens' }, { text: 'its' }, { text: 'own' }, { text: 'video' }, { text: 'editor.' },
      { text: 'Full', bold: true }, { text: 'animations.', bold: true }, { text: 'One', bold: true }, { text: 'prompt.', bold: true },
    ],
  },
  {
    num: '05',
    skillName: 'Context Engineering',
    imgSrc: 'skills-assets/05_origami_brain.png',
    darkBg: false,
    description: [
      { text: 'Less' }, { text: 'tokens.' }, { text: 'More' }, { text: 'output.' },
      { text: 'Stop', bold: true }, { text: 'hitting', bold: true }, { text: 'limits.', bold: true },
    ],
  },
];

// ── Main composition ─────────────────────────────────────────────
export const ClaudeSkills: React.FC<{ theme?: Theme }> = ({ theme = BW_THEME }) => {
  const f = useCurrentFrame();

  const isHook  = f < SKILL_START;
  const isCTA   = f >= CTA_START;
  const skillIdx = (!isHook && !isCTA) ? Math.min(Math.floor((f - SKILL_START) / SKILL_DUR), 4) : -1;
  const skillF   = skillIdx >= 0 ? (f - SKILL_START) - skillIdx * SKILL_DUR : 0;

  // Hook
  const hookImgOp    = interpolate(f, [0, 22], [0, 1], { extrapolateRight: 'clamp' });
  const hookImgScale = interpolate(f, [0, HOOK_DUR], [1.08, 1.0]);
  const hookGradOp   = interpolate(f, [10, 35], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // CTA
  const ctaF  = f - CTA_START;
  const ctaOp = interpolate(ctaF, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: '#111', overflow: 'hidden' }}>

      {/* ── VOICEOVER ── */}
      <Audio src={staticFile('voiceover.mp3')} />

      {/* ── AMBIENT — very subtle throughout ── */}
      <Audio src={staticFile('sfx/ambient.mp3')} volume={0.055} loop />

      {/* ── CAMERA CLICK — at each scene change ── */}
      {[0, SKILL_START, ...Array.from({ length: 5 }, (_, i) => SKILL_START + i * SKILL_DUR), CTA_START].map((sf) => (
        <Sequence key={`cam_${sf}`} from={sf} durationInFrames={20}>
          <Audio src={staticFile('sfx/camera_click.mp3')} volume={0.55} />
        </Sequence>
      ))}

      {/* ── PAPER TORN — at every card split moment (F65 into each skill) ── */}
      {Array.from({ length: 5 }, (_, i) => SKILL_START + i * SKILL_DUR + 65).map((sf) => (
        <Sequence key={`torn_${sf}`} from={sf} durationInFrames={25}>
          <Audio src={staticFile('sfx/paper_torn.mp3')} volume={0.45} />
        </Sequence>
      ))}

      {/* ── KEYBOARD — during text reveal of each skill (F115 into each skill) ── */}
      {Array.from({ length: 5 }, (_, i) => SKILL_START + i * SKILL_DUR + 115).map((sf) => (
        <Sequence key={`kb_${sf}`} from={sf} durationInFrames={85}>
          <Audio src={staticFile('sfx/keyboard.mp3')} volume={0.11} />
        </Sequence>
      ))}

      {/* ── HOOK ── */}
      {isHook && (
        <>
          <AbsoluteFill style={{
            opacity: hookImgOp,
            transform: `scale(${hookImgScale})`,
            transformOrigin: 'center center',
          }}>
            <Img
              src={staticFile('skills-assets/00_hook_tools.png')}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%' }}
            />
          </AbsoluteFill>

          {/* Gradient overlay for text legibility */}
          <AbsoluteFill style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.85) 45%, rgba(0,0,0,0.1) 100%)',
            opacity: hookGradOp,
          }} />

          {/* Hook text — bottom anchored inside safe zone */}
          <AbsoluteFill style={{
            display: 'flex', alignItems: 'flex-end',
            padding: `0 ${SZ.right}px ${SZ.bottom}px ${SZ.left}px`,
          }}>
            <WordReveal
              words={[
                { text: '5', bold: true, size: 110, color: '#ffffff' },
                { text: 'Claude', size: 52, color: '#cccccc' },
                { text: 'skills', size: 52, color: '#cccccc' },
                { text: 'to', size: 40, color: '#aaaaaa' },
                { text: 'get', size: 40, color: '#aaaaaa' },
                { text: 'ahead', size: 40, color: '#aaaaaa' },
                { text: 'of', size: 40, color: '#aaaaaa' },
                { text: '99%', bold: true, size: 110, color: '#ffffff' },
                { text: 'of', size: 40, color: '#aaaaaa' },
                { text: 'people', size: 40, color: '#aaaaaa' },
              ]}
              frame={f}
              startAt={12}
              stagger={5}
            />
          </AbsoluteFill>
        </>
      )}

      {/* ── SKILL SCENES ── */}
      {skillIdx >= 0 && (
        <SkillScene
          key={skillIdx}
          frame={skillF}
          data={SKILLS[skillIdx]}
          theme={theme}
        />
      )}

      {/* ── CTA ── */}
      {isCTA && (
        <AbsoluteFill style={{ background: '#0a0a0a', opacity: ctaOp }}>
          <AbsoluteFill style={{
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: 20, padding: '0 80px',
          }}>
            <span style={{
              fontSize: 36, fontWeight: 300, color: '#666',
              letterSpacing: 4, textTransform: 'uppercase', textAlign: 'center',
              fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            }}>
              Want 20 more skills?
            </span>
            <span style={{
              fontSize: 88, fontWeight: 900, color: '#fff',
              fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
              letterSpacing: -4, lineHeight: 1,
            }}>Follow</span>
            <span style={{
              fontSize: 44, fontWeight: 300, color: '#888',
              fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
            }}>+ comment</span>
            <span style={{
              fontSize: 108, fontWeight: 900, color: '#fff',
              fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif',
              letterSpacing: -5, lineHeight: 1,
            }}>"skill"</span>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

    </AbsoluteFill>
  );
};
