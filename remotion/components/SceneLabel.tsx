import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT_FAMILY, colors, shadow } from "../theme";
import { EASE, ramp, sp } from "../motion";
import { SCENES, sceneEnd, sceneStart } from "../data/demoScenario";
import { sceneIndexAt } from "./Subtitles";

/** Scene label chip at the top-left; slides in at every scene start, out just before the next. */
export const SceneLabel: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneIndexAt(frame);
  const start = sceneStart(i);
  const end = sceneEnd(i);
  const inP = sp(frame, start + 2, "snappy");
  const outP = ramp(frame, end - 12, end - 1, EASE.in);
  const [num, ...rest] = SCENES[i].chip.split(" • ");
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 48,
          top: 14,
          height: 40,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          padding: "0 18px 0 8px",
          borderRadius: 9999,
          background: colors.surface,
          border: `1px solid ${colors.border}`,
          boxShadow: shadow.soft,
          fontFamily: FONT_FAMILY,
          fontSize: 20,
          fontWeight: 600,
          color: colors.textPrimary,
          opacity: Math.min(1, inP * 1.5) * (1 - outP),
          transform: `translateX(${(1 - inP) * -60 - outP * 40}px)`,
        }}
      >
        <span
          style={{
            width: 26,
            height: 26,
            borderRadius: 9999,
            background: colors.primary,
            color: colors.white,
            fontSize: 15,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {num}
        </span>
        <span style={{ color: colors.textMuted }}>•</span>
        <span>{rest.join(" • ")}</span>
      </div>
    </AbsoluteFill>
  );
};
