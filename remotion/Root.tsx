import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/inter/800.css";

import React from "react";
import { Composition, staticFile } from "remotion";
import { parseMedia } from "@remotion/media-parser";
import { ShifaCareDemo, ShifaCareDemoProps } from "./ShifaCareDemo";
import {
  CLIP_FILES,
  ClipKey,
  FPS,
  SFX_CUES,
  USE_REAL_CLIPS,
  VOICEOVER_FILE,
} from "./data/demoScenario";
import { VIDEO } from "./theme";
import type { AssetInfo } from "./sceneContext";

const headExists = async (publicPath: string): Promise<boolean> => {
  try {
    const res = await fetch(staticFile(publicPath), { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
};

const probeAssets = async (): Promise<AssetInfo> => {
  const clips: AssetInfo["clips"] = {};
  const audio: AssetInfo["audio"] = {};

  if (USE_REAL_CLIPS) {
    const clipEntries = Object.entries(CLIP_FILES) as [ClipKey, string][];
    await Promise.all(
      clipEntries.map(async ([key, path]) => {
        const exists = await headExists(path);
        if (!exists) {
          clips[key] = { available: false, durationInFrames: 0 };
          return;
        }
        let durationInFrames = 3600;
        try {
          const parsed = await parseMedia({
            src: staticFile(path),
            fields: { slowDurationInSeconds: true },
          });
          if (parsed.slowDurationInSeconds && Number.isFinite(parsed.slowDurationInSeconds)) {
            durationInFrames = Math.max(2, Math.floor(parsed.slowDurationInSeconds * FPS));
          }
        } catch {
          // Fallback to generous upper bound if header probe fails
        }
        clips[key] = { available: true, durationInFrames };
      }),
    );
  }

  const audioFiles = Array.from(new Set([VOICEOVER_FILE, ...SFX_CUES.map((c) => c.file)]));
  await Promise.all(
    audioFiles.map(async (file) => {
      audio[file] = await headExists(file);
    }),
  );

  return { clips, audio };
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ShifaCareDemo"
    component={ShifaCareDemo}
    durationInFrames={VIDEO.durationInFrames}
    fps={VIDEO.fps}
    width={VIDEO.width}
    height={VIDEO.height}
    defaultProps={{ assets: { clips: {}, audio: {} } } satisfies ShifaCareDemoProps}
    calculateMetadata={async ({ props }) => {
      const assets = await probeAssets();
      return {
        durationInFrames: VIDEO.durationInFrames,
        fps: VIDEO.fps,
        width: VIDEO.width,
        height: VIDEO.height,
        props: { ...props, assets },
      };
    }}
  />
);
