/**
 * TYPE 4, LONG FORM EDIT. 16:9 master for YouTube.
 *
 * The first RR format that is not 9:16. Everything above the beat level is
 * generated: tools/type4/parse_script.py reads the script, scratch_vo.py
 * measures how long each line actually takes to say, scenes.py assigns the
 * visual, and emit.py writes beats.ts. Nothing in this file is hand-timed.
 *
 * Why the timing is measured rather than estimated: a long-form cut lives or
 * dies on whether the visual lands with the sentence. Guessing at words per
 * minute puts every beat a little further out of step than the last, and by
 * minute four the edit is visibly drifting. A scratch read costs nothing and
 * removes the drift entirely. When Manvendra records for real, tools/type4/retime.py
 * measures that instead and the cut re-flows against it.
 *
 * The talking-head beats render as black cards carrying the direction, the
 * line and the exact number of seconds to fill, so the film is watchable and
 * reviewable before a frame of Manvendra has been shot.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { BEATS, TOTAL_FRAMES, FPS, VOICEOVER_FILE, HAS_VO } from './beats';
import {
  TalkScene, PlateScene, DocScene, SourceScene,
  MontageScene, CardScene, EndCardScene, OutroScene, ExpertScene,
  PresenterCutaway,
} from './scenes';
import { T4 } from './theme';

export { TOTAL_FRAMES, FPS };

const SCENE = {
  talk: TalkScene,
  plate: PlateScene,
  doc: DocScene,
  source: SourceScene,
  montage: MontageScene,
  card: CardScene,
  endcard: EndCardScene,
  outro: OutroScene,
  expert: ExpertScene,
} as const;

export const LongForm: React.FC = () => {
  useFonts();

  return (
    <AbsoluteFill style={{ background: T4.stage.ground }}>
      {HAS_VO ? <Audio src={staticFile(`type4/006/${VOICEOVER_FILE}`)} /> : null}

      {BEATS.map((b) => {
        const Comp = SCENE[b.scene as keyof typeof SCENE] ?? TalkScene;
        return (
          <Sequence key={b.id} from={b.from} durationInFrames={b.dur} name={`${b.id} · ${b.scene}`}>
            <Comp beat={b} fps={FPS} />
            <PresenterCutaway beat={b} />
          </Sequence>
        );
      })}

    </AbsoluteFill>
  );
};
