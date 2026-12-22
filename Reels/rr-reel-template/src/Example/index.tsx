/**
 * A 12-second, asset-free demonstration of the Type 1 format.
 *
 * It needs no footage, no fonts beyond the brand file, no API keys and no
 * generated images, so it renders on a fresh machine the moment the install
 * finishes. Use it to verify a setup, and as the starting shape for a new
 * video: replace the beats, scenes and captions, add a speaker, keep the shell.
 */
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { C, EASE, FONT, FPS, BAND, MOTION_H, MOTION_W } from '../DesignSkills/theme';
import { Card, Enter, Label, ramp } from '../DesignSkills/primitives';
import { Captions, Minimap, SectionChip, Stage, makeUseHero, Section, Caption } from '../type1/chrome';

const TOTAL_SECONDS = 12;
export const TOTAL_FRAMES = TOTAL_SECONDS * FPS;

const SECTIONS: Section[] = [
  { label: 'The shape', index: 1, start: 2.6, end: 6.4 },
  { label: 'The proof', index: 2, start: 6.4, end: 9.8 },
  { label: 'The ask', index: 0, start: 9.8, end: 12 },
];
const MINIMAP = ['The shape', 'The proof'];

const CAPTIONS: Caption[] = [
  { text: 'This is the', start: 0.3, end: 0.9 },
  { text: 'format', start: 0.9, end: 1.5 },
  { text: 'running empty.', start: 1.5, end: 2.4 },
  { text: 'Fixed bands,', start: 2.7, end: 3.5 },
  { text: 'one changing', start: 3.5, end: 4.3 },
  { text: 'picture.', start: 4.3, end: 5.1 },
  { text: 'The caption line', start: 5.2, end: 6.1 },
  { text: 'never moves.', start: 6.1, end: 7.0 },
  { text: 'Swap the brand,', start: 7.1, end: 8.0 },
  { text: 'keep the format.', start: 8.0, end: 9.0 },
  { text: 'Replace this', start: 9.9, end: 10.7 },
  { text: 'with your video.', start: 10.7, end: 11.9 },
];

const useHero = makeUseHero([[9.0, 9.8]]);

const Zone: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <div
    style={{
      position: 'absolute',
      left: BAND.motionLeft,
      top: BAND.motionTop,
      width: MOTION_W,
      height: MOTION_H,
    }}
  >
    {children}
  </div>
);

/** Pattern: a title card. The hook of nearly every build. */
const TitleBeat: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center' }}>
        <Enter frame={frame} delay={0} dur={0.6} y={26}>
          <div style={{ display: 'inline-flex', alignItems: 'baseline', gap: 20 }}>
            <span
              style={{
                fontFamily: FONT.black,
                fontWeight: 900,
                fontSize: 96,
                color: C.ink,
                background: C.red,
                padding: '2px 18px 10px',
                letterSpacing: '-0.03em',
                lineHeight: 1,
              }}
            >
              TYPE 1
            </span>
            <span
              style={{
                fontFamily: FONT.serif,
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 108,
                color: C.ink,
                lineHeight: 1,
              }}
            >
              demo
            </span>
          </div>
        </Enter>
        <Enter frame={frame} delay={0.3} dur={0.6} y={18}>
          <div style={{ marginTop: 24 }}>
            <Label size={34} weight={700} color={C.ink} spacing={0.05}>
              Install check, no assets needed
            </Label>
          </div>
        </Enter>
      </div>
    </AbsoluteFill>
  );
};

/** Pattern: counting something. Tiles fill, a numeral lands on the total. */
const CounterBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const reveal = ramp(frame, 0.3, 1.8, EASE.inOut);
  const shown = Math.round(reveal * 18);
  return (
    <Zone>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Enter frame={frame} delay={0} dur={0.45}>
          <Label size={28} color={C.muted} spacing={0.14}>
            Fixed bands
          </Label>
        </Enter>
        <Enter frame={frame} delay={0.2} dur={0.45}>
          <div
            style={{
              fontFamily: FONT.black,
              fontWeight: 900,
              fontSize: 104,
              color: C.ink,
              lineHeight: 0.9,
              letterSpacing: '-0.05em',
            }}
          >
            {String(shown).padStart(2, '0')}
          </div>
        </Enter>
      </div>
      <div style={{ marginTop: 40, display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 20 }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const on = i < shown;
          const pop = ramp(frame, 0.3 + i * 0.09, 0.34, EASE.snap);
          return (
            <div
              key={i}
              style={{
                height: 108,
                borderRadius: 12,
                background: on ? C.cardHi : '#0C0C0C',
                border: `1.5px solid ${on ? C.borderHi : C.border}`,
                opacity: 0.25 + pop * 0.75,
                transform: `scale(${0.86 + pop * 0.14})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div style={{ width: 28, height: 4, borderRadius: 2, background: on ? C.red : C.dim }} />
            </div>
          );
        })}
      </div>
    </Zone>
  );
};

/** Pattern: comparing two things. Loser dims and is struck; winner takes the accent. */
const CompareBeat: React.FC = () => {
  const frame = useCurrentFrame();
  const kill = ramp(frame, 0.7, 0.5, EASE.inOut);
  const win = ramp(frame, 1.0, 0.6, EASE.snap);
  return (
    <Zone>
      <div style={{ display: 'flex', gap: 26, alignItems: 'center', height: '100%' }}>
        {[
          { t: 'Re-cut it', s: 'every time', dead: true },
          { t: 'Swap brand.ts', s: 'keep the format', dead: false },
        ].map((c) => (
          <div
            key={c.t}
            style={{
              flex: 1,
              opacity: c.dead ? 1 - kill * 0.55 : win,
              transform: `scale(${c.dead ? 1 : 0.92 + win * 0.08})`,
              filter: c.dead ? `grayscale(${kill})` : 'none',
            }}
          >
            <Card style={{ padding: '40px 32px', height: 300 }} accent={c.dead ? C.border : C.red} glow={c.dead ? 0 : win}>
              <div style={{ position: 'relative' }}>
                <span
                  style={{
                    fontFamily: FONT.black,
                    fontWeight: 900,
                    fontSize: 52,
                    color: C.ink,
                    letterSpacing: '-0.02em',
                  }}
                >
                  {c.t}
                </span>
                {c.dead && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 30,
                      width: 300 * kill,
                      height: 5,
                      background: C.red,
                      borderRadius: 3,
                    }}
                  />
                )}
              </div>
              <Label size={26} color={C.muted} spacing={0.04} style={{ marginTop: 20, textTransform: 'none' }}>
                {c.s}
              </Label>
            </Card>
          </div>
        ))}
      </div>
    </Zone>
  );
};

const CtaBeat: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Zone>
      <div style={{ textAlign: 'center', marginTop: 70 }}>
        <Enter frame={frame} delay={0.3} dur={0.5} y={22}>
          <Label size={30} color={C.muted} spacing={0.14}>
            Now replace
          </Label>
        </Enter>
        <Enter frame={frame} delay={0.5} dur={0.55} y={26} scaleFrom={0.9}>
          <div
            style={{
              fontFamily: FONT.serif,
              fontStyle: 'italic',
              fontWeight: 700,
              fontSize: 150,
              color: C.ink,
              lineHeight: 1,
              marginTop: 8,
            }}
          >
            &ldquo;this&rdquo;
          </div>
        </Enter>
        <Enter frame={frame} delay={0.8} dur={0.5} y={18}>
          <Label size={28} color={C.ink} weight={700} spacing={0.04} style={{ marginTop: 20, textTransform: 'none' }}>
            with your own beats and scenes
          </Label>
        </Enter>
      </div>
    </Zone>
  );
};

const BEATS = [
  { id: 'title', from: 0, dur: 2.6, C: TitleBeat },
  { id: 'counter', from: 2.6, dur: 3.8, C: CounterBeat },
  { id: 'compare', from: 6.4, dur: 3.4, C: CompareBeat },
  { id: 'cta', from: 9.8, dur: 2.2, C: CtaBeat },
];

const Graphics: React.FC = () => {
  const hero = useHero();
  return (
    <AbsoluteFill style={{ opacity: 1 - hero, transform: `scale(${1 - hero * 0.05})` }}>
      <Minimap sections={SECTIONS} labels={MINIMAP} />
      <SectionChip sections={SECTIONS} />
      {BEATS.map((b) => (
        <Sequence key={b.id} from={Math.round(b.from * FPS)} durationInFrames={Math.round(b.dur * FPS)} layout="none">
          <b.C />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Example: React.FC = () => {
  useFonts();
  return (
    <Stage>
      <Graphics />
      <Captions captions={CAPTIONS} />
    </Stage>
  );
};
