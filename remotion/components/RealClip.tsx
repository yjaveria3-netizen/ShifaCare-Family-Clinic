import React from "react";
import { Freeze, OffthreadVideo, Sequence, staticFile } from "remotion";
import {
  CLIP_CROSSFADE_FRAMES,
  CLIP_FILES,
  ClipKey,
  PLAYBACK_RATE_MAX,
  PLAYBACK_RATE_MIN,
  USE_REAL_CLIPS,
  sceneSequenceLength,
} from "../data/demoScenario";
import { useAssets, useScene } from "../sceneContext";
import { useCurrentFrame } from "remotion";
import { clamp01 } from "../motion";
import { colors } from "../theme";

/** True when this clip should be played from the real file. */
export const useClipAvailable = (clip: ClipKey) => {
  const assets = useAssets();
  return USE_REAL_CLIPS && !!assets.clips[clip]?.available;
};

/** Picks the real footage when it exists, otherwise renders the recreated UI. */
export const ClipOrFallback: React.FC<{ clip: ClipKey; real: React.ReactNode; fallback: React.ReactNode }> = ({
  clip,
  real,
  fallback,
}) => <>{useClipAvailable(clip) ? real : fallback}</>;

type Props = {
  clip: ClipKey;
  /** source trim in SOURCE frames @60fps */
  startFrom: number;
  endAt: number;
  /** scene-local frame where this segment starts (default 0) */
  startAtLocal?: number;
  /** scene-local frames to fill (default: whole scene) */
  durationInFrames?: number;
  /** fade the segment out at its end (for picture-in-picture segments) */
  fadeOut?: boolean;
  /** hold the last frame after the segment until the sequence ends */
  hold?: boolean;
  style?: React.CSSProperties;
};

/**
 * Real screen recording player. Fits [startFrom, endAt] of the source into `durationInFrames`
 * using playbackRate (clamped 0.8 - 1.6), freezes on the first frame during the incoming
 * transition and on the last frame afterwards, and crossfades 4 frames at clip edges.
 */
export const RealClip: React.FC<Props> = ({
  clip,
  startFrom,
  endAt,
  startAtLocal = 0,
  durationInFrames,
  fadeOut = false,
  hold = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { index, lead, len } = useScene();
  const assets = useAssets();
  const src = staticFile(CLIP_FILES[clip]);
  const total = sceneSequenceLength(index);

  const sourceMax = assets.clips[clip]?.durationInFrames ?? Infinity;
  const end = Math.min(endAt, Math.max(startFrom + 2, sourceMax - 1));
  const srcLen = Math.max(2, end - startFrom);
  const target = durationInFrames ?? len;
  const rate = Math.min(PLAYBACK_RATE_MAX, Math.max(PLAYBACK_RATE_MIN, srcLen / target));
  const playLen = Math.max(1, Math.min(target, Math.floor(srcLen / rate)));
  const playFrom = lead + startAtLocal;
  const lastSourceFrame = Math.max(startFrom, Math.floor(startFrom + playLen * rate) - 2);

  const lead0 = startAtLocal === 0 ? lead : 0;
  const fadeStart = playFrom - lead0;
  const fadeIn = clamp01((frame - fadeStart) / CLIP_CROSSFADE_FRAMES);
  const segEnd = playFrom + target;
  const fadeOutP = fadeOut ? clamp01((segEnd - frame) / CLIP_CROSSFADE_FRAMES) : 1;

  const video = (trimBefore: number, playbackRate: number) => (
    <OffthreadVideo
      src={src}
      trimBefore={trimBefore}
      playbackRate={playbackRate}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover", background: colors.canvas }}
    />
  );

  return (
    <div style={{ position: "absolute", inset: 0, opacity: fadeIn * fadeOutP, background: colors.canvas, ...style }}>
      {lead0 > 0 && (
        <Sequence from={0} durationInFrames={lead0}>
          <Freeze frame={0}>{video(startFrom, 1)}</Freeze>
        </Sequence>
      )}
      <Sequence from={playFrom} durationInFrames={playLen}>
        {video(startFrom, rate)}
      </Sequence>
      {hold && (
        <Sequence from={playFrom + playLen} durationInFrames={Math.max(1, total - (playFrom + playLen))}>
          <Freeze frame={0}>{video(lastSourceFrame, 1)}</Freeze>
        </Sequence>
      )}
    </div>
  );
};
