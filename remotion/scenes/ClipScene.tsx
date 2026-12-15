import React from "react";
import { AbsoluteFill } from "remotion";
import { BrowserFrame } from "../components/BrowserFrame";
import { SpotlightZoom } from "../components/SpotlightZoom";
import { ClipOrFallback, RealClip, useClipAvailable } from "../components/RealClip";
import { ClipKey, clipTrims } from "../data/demoScenario";
import { ZoomCue } from "../motion";
import { useScene, useSceneFrame } from "../sceneContext";

type Props = {
  clip: Exclude<ClipKey, "edgeCases">;
  entrance?: "tilt" | "none";
  cues?: ZoomCue[];
  seed?: number;
  fallback: (frame: number) => React.ReactNode;
  overlays: (frame: number, isReal: boolean) => React.ReactNode;
};

/**
 * Shared shell for the 5 in-app scenes: browser frame -> virtual camera -> (real clip | recreated UI)
 * -> animation overlays (always ON TOP of the footage).
 */
export const ClipScene: React.FC<Props> = ({ clip, entrance = "none", cues = [], seed = 0, fallback, overlays }) => {
  const f = useSceneFrame();
  const { len } = useScene();
  const isReal = useClipAvailable(clip);
  const trim = clipTrims[clip];
  return (
    <AbsoluteFill>
      <BrowserFrame frame={f} entrance={entrance}>
        <SpotlightZoom frame={f} len={len} cues={cues} seed={seed}>
          <ClipOrFallback
            clip={clip}
            real={<RealClip clip={clip} startFrom={trim.startFrom} endAt={trim.endAt} />}
            fallback={fallback(f)}
          />
          {overlays(f, isReal)}
        </SpotlightZoom>
      </BrowserFrame>
    </AbsoluteFill>
  );
};
