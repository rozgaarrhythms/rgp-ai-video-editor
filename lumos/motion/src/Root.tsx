import React from 'react';
import { Composition } from 'remotion';
import { BatShadowLamp, cuts } from './BatShadowLamp';
import { BatShadowLampV2, CUT2, timing } from './BatShadowLampV2';
import { FILM, LaunchFilm } from './LaunchFilm';
import { OD002, OrderDiaries002 } from './OrderDiaries002';

const base = { fps: 30, width: 1080, height: 1920, component: BatShadowLamp };
const v2 = { fps: 30, width: 1080, height: 1920, component: BatShadowLampV2, durationInFrames: CUT2.total };

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="BatShadowLamp" {...base} durationInFrames={cuts('blender').total} defaultProps={{ guides: false, variant: 'blender' as const }} />
    <Composition id="BatShadowLampMagi" {...base} durationInFrames={cuts('magi').total} defaultProps={{ guides: false, variant: 'magi' as const }} />
    <Composition id="BatShadowLampGuides" {...base} durationInFrames={cuts('blender').total} defaultProps={{ guides: true, variant: 'blender' as const }} />
    <Composition id="BatShadowLampV2" {...v2} defaultProps={{ guides: false, fmt: 'png' as const }} />
    <Composition id="BatShadowLampV2Svg" {...v2} defaultProps={{ guides: false, fmt: 'svg' as const }} />
    <Composition id="BatShadowLampV2Guides" {...v2} defaultProps={{ guides: true, fmt: 'png' as const }} />
    <Composition id="BatShadowLampV2Beat" {...v2} durationInFrames={timing('beat').cut.total} defaultProps={{ guides: false, fmt: 'png' as const, timing: 'beat' as const }} />
    <Composition id="BatShadowLampV2BeatGuides" {...v2} durationInFrames={timing('beat').cut.total} defaultProps={{ guides: true, fmt: 'png' as const, timing: 'beat' as const }} />
    <Composition id="OrderDiaries002" component={OrderDiaries002} fps={30} width={1080} height={1920} durationInFrames={OD002.total} defaultProps={{ guides: false }} />
    <Composition id="OrderDiaries002Guides" component={OrderDiaries002} fps={30} width={1080} height={1920} durationInFrames={OD002.total} defaultProps={{ guides: true }} />
    <Composition id="LaunchFilm" component={LaunchFilm} fps={30} width={1920} height={1080} durationInFrames={FILM.total} />
  </>
);
