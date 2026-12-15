import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT_FAMILY, colors, shadow } from "../theme";
import { EASE, clamp01, ramp, sp } from "../motion";
import { SCENES, SCENE_BOUNDS, sceneEnd, sceneStart } from "../data/demoScenario";

export const sceneIndexAt = (frame: number) => {
  for (let i = 0; i < SCENES.length; i++) if (frame < SCENE_BOUNDS[i + 1]) return i;
  return SCENES.length - 1;
};

/** Burned-in animated subtitles. The active phrase is highlighted in teal. */
export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const i = sceneIndexAt(frame);
  const scene = SCENES[i];
  const start = sceneStart(i);
  const end = sceneEnd(i);
  const local = frame - start;

  const inP = sp(frame, start + 4, "soft");
  const outP = ramp(frame, end - 10, end - 2, EASE.in);
  const opacity = clamp01(inP * 1.5) * (1 - outP);

  let active = -1;
  scene.subtitle.forEach((p, idx) => {
    if (local >= p.at) active = idx;
  });

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 46,
          display: "flex",
          justifyContent: "center",
          opacity,
          transform: `translateY(${(1 - inP) * 22 + outP * -8}px)`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            padding: "10px 34px 12px",
            borderRadius: 9999,
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            boxShadow: shadow.soft,
            fontFamily: FONT_FAMILY,
            fontWeight: 600,
            fontSize: 38,
            letterSpacing: -0.4,
            lineHeight: 1.2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {scene.subtitle.map((p, idx) => {
            const shown = idx <= active;
            const isActive = idx === active;
            const appear = sp(frame, start + p.at, "snappy");
            return (
              <React.Fragment key={idx}>
                {idx > 0 && (
                  <span style={{ whiteSpace: "pre", color: colors.placeholder, opacity: shown ? 1 : 0 }}>{scene.joiner}</span>
                )}
                <span
                  style={{
                    color: isActive ? colors.textTeal : colors.textPrimary,
                    opacity: shown ? clamp01(appear * 2) : 0,
                    display: "inline-block",
                    transform: `translateY(${shown ? (1 - appear) * 10 : 10}px)`,
                    whiteSpace: "pre",
                  }}
                >
                  {p.text}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
