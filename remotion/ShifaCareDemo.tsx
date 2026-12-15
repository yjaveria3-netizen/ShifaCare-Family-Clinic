import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import {
  SFX_CUES,
  TRANSITION_FRAMES,
  TRANSITION_KINDS,
  TransitionKind,
  VOICEOVER_FILE,
  sceneSequenceLength,
} from "./data/demoScenario";
import { AssetContext, AssetInfo, SceneProvider } from "./sceneContext";
import { AnimatedBackground } from "./components/AnimatedBackground";
import { SceneLabel } from "./components/SceneLabel";
import { Subtitles } from "./components/Subtitles";
import { ProgressBar } from "./components/ProgressBar";
import { fadeThroughCanvas, logoMorph, softSlide } from "./transitions";
import { Scene01 } from "./scenes/Scene01";
import { Scene02 } from "./scenes/Scene02";
import { Scene03 } from "./scenes/Scene03";
import { Scene04 } from "./scenes/Scene04";
import { Scene05 } from "./scenes/Scene05";
import { Scene06 } from "./scenes/Scene06";
import { Scene07 } from "./scenes/Scene07";
import { Scene08 } from "./scenes/Scene08";
import { Scene09 } from "./scenes/Scene09";

export type ShifaCareDemoProps = {
  assets: AssetInfo;
};

const SCENE_COMPONENTS = [
  Scene01,
  Scene02,
  Scene03,
  Scene04,
  Scene05,
  Scene06,
  Scene07,
  Scene08,
  Scene09,
];

const presentationFor = (kind: TransitionKind) => {
  if (kind === "morph") return logoMorph();
  if (kind === "slide") return softSlide();
  return fadeThroughCanvas();
};

export const ShifaCareDemo: React.FC<ShifaCareDemoProps> = ({ assets }) => {
  const hasVoiceover = !!assets.audio[VOICEOVER_FILE];

  return (
    <AssetContext.Provider value={assets}>
      <AbsoluteFill>
        {/* Subtle animated #F8FAFC background across the entire film */}
        <AnimatedBackground />

        {/* 9 scenes with exact boundaries (0, 300, 600, 1140, 1560, 1920, 2280, 2760, 3240, 3600) */}
        <TransitionSeries>
          {SCENE_COMPONENTS.map((SceneComp, i) => (
            <React.Fragment key={i}>
              <TransitionSeries.Sequence durationInFrames={sceneSequenceLength(i)}>
                <SceneProvider index={i}>
                  <SceneComp />
                </SceneProvider>
              </TransitionSeries.Sequence>
              {i < SCENE_COMPONENTS.length - 1 && (
                <TransitionSeries.Transition
                  presentation={presentationFor(TRANSITION_KINDS[i])}
                  timing={linearTiming({ durationInFrames: TRANSITION_FRAMES[i] })}
                />
              )}
            </React.Fragment>
          ))}
        </TransitionSeries>

        {/* Global chrome overlays: top-left scene chip, burned-in subtitles, bottom progress bar */}
        <SceneLabel />
        <Subtitles />
        <ProgressBar />

        {/* Optional voiceover track (public/voiceover.mp3) */}
        {hasVoiceover && <Audio src={staticFile(VOICEOVER_FILE)} volume={0.95} />}

        {/* Optional SFX tracks (public/sfx/*) */}
        {SFX_CUES.map((cue, idx) =>
          assets.audio[cue.file] ? (
            <Sequence key={`${cue.file}-${idx}`} from={Math.max(0, cue.at)} durationInFrames={180}>
              <Audio src={staticFile(cue.file)} volume={cue.volume ?? 0.5} />
            </Sequence>
          ) : null,
        )}
      </AbsoluteFill>
    </AssetContext.Provider>
  );
};
