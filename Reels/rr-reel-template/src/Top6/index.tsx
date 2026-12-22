import React from 'react';
import { Audio, staticFile } from 'remotion';
import { useFonts } from '../hooks/useFonts';
import { Captions, Falloff, GraphicsLayer, Handle, Progress, RankRail, Stage } from '../Type7/shell';
import type { SceneProps } from '../Type7/shell';
import { Speaker } from '../Type7/speaker';
import { BEATS, CAPS, FPS, RANKS, TOTAL_SECONDS } from './beats';
import type { BeatId } from './beats';
import * as Sc from './scenes';

export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS);

const SCENES: Record<BeatId, React.FC<SceneProps>> = {
  hook_china: Sc.HookChina, hook_free: Sc.HookFree, hook_phone: Sc.HookPhone, hook_demo: Sc.HookDemo,
  notall: Sc.NotAll, title: Sc.Title,
  ov_repo: Sc.OvRepo, ov_db: Sc.OvDb,
  ar_repo: Sc.ArRepo, ar_phone: Sc.ArPhone, ar_mcp: Sc.ArMcp, ar_logs: Sc.ArLogs,
  bo_blog: Sc.BoBlog, bo_ternary: Sc.BoTernary, bo_local: Sc.BoLocal,
  pz_blog: Sc.PzBlog, pz_bg: Sc.PzBg, pz_inbox: Sc.PzInbox, pz_os: Sc.PzOs,
  gl_blog: Sc.GlBlog, gl_moe: Sc.GlMoe, gl_ctx: Sc.GlCtx, gl_free: Sc.GlFree,
  un_intro: Sc.UnIntro, un_models: Sc.UnModels, un_flow: Sc.UnFlow,
  cta_comment: Sc.CtaComment, cta_send: Sc.CtaSend,
};

/** Measured with Apple Vision across all seven takes (data/face_rects.txt). */
const FACE = { srcW: 1920, srcH: 1080, cx: 945, eye: 345 };

/**
 * TOP 6 REPOS OF THE WEEK. Type 7, second build.
 *
 * Layer order is the design, as in Jev 2: the speaker sits UNDER the graphics
 * so a diagram can cross him. He is never cut out; the street is the set.
 * Audio is one pre-mixed file (voice untouched, bed baked 18 dB down).
 */
export const Top6: React.FC<{ captions?: boolean }> = ({ captions = true }) => {
  useFonts();
  return (
    <Stage>
      <Audio src={staticFile('top6/mix.wav')} />
      <Speaker beats={BEATS} src="top6/speaker.mp4" face={FACE} />
      <GraphicsLayer beats={BEATS} scenes={SCENES} />
      <RankRail ranks={RANKS} />
      <Captions caps={CAPS} show={captions} />
      <Progress beats={BEATS} />
      <Handle />
      <Falloff />
    </Stage>
  );
};
