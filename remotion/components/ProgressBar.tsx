import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors } from "../theme";
import { SCENE_BOUNDS, TOTAL_FRAMES } from "../data/demoScenario";

/** Thin teal progress bar along the bottom edge with a marker per scene. */
export const ProgressBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / (TOTAL_FRAMES - 1));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 6, background: colors.border }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "100%",
            background: colors.primary,
            transform: `scaleX(${p})`,
            transformOrigin: "0 50%",
          }}
        />
        {SCENE_BOUNDS.slice(1, -1).map((b) => {
          const reached = frame >= b;
          return (
            <div
              key={b}
              style={{
                position: "absolute",
                left: `${(b / TOTAL_FRAMES) * 100}%`,
                top: -4,
                width: 4,
                height: 14,
                marginLeft: -2,
                borderRadius: 2,
                background: reached ? colors.primary : colors.borderInput,
                border: `1px solid ${colors.canvas}`,
              }}
            />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
