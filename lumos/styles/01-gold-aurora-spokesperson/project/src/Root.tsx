import React from "react";
import { Composition } from "remotion";
import { ReelV2 } from "./v2/ReelV2";
import { V2_FRAMES } from "./v2/look";

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="ReelV2" component={ReelV2} durationInFrames={V2_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
