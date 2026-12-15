import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";
import { sceneLead, sceneLen } from "./data/demoScenario";

export type ClipInfo = { available: boolean; durationInFrames: number };
export type ClipInfoMap = Record<string, ClipInfo>;
export type AssetInfo = {
  clips: ClipInfoMap;
  /** public-relative paths (e.g. "sfx/click.wav") that exist */
  audio: Record<string, boolean>;
};

export const AssetContext = createContext<AssetInfo>({ clips: {}, audio: {} });
export const useAssets = () => useContext(AssetContext);

type SceneCtx = { index: number; lead: number; len: number };
const SceneContext = createContext<SceneCtx>({ index: 0, lead: 0, len: 300 });

export const SceneProvider: React.FC<{ index: number; children: React.ReactNode }> = ({ index, children }) => (
  <SceneContext.Provider value={{ index, lead: sceneLead(index), len: sceneLen(index) }}>
    {children}
  </SceneContext.Provider>
);

export const useScene = () => useContext(SceneContext);

/** Scene-local frame: 0 = nominal scene start (negative during the lead-in of the incoming transition). */
export const useSceneFrame = () => {
  const frame = useCurrentFrame();
  const { lead } = useScene();
  return frame - lead;
};
