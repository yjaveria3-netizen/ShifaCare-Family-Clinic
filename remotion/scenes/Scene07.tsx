import React from "react";
import { AbsoluteFill } from "remotion";
import { ShieldCheck } from "lucide-react";
import { COMPARISON } from "../data/demoScenario";
import { COMPARISON_SIZE, ComparisonTable } from "../components/ComparisonTable";
import { KineticText } from "../components/KineticText";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { clamp01, sp } from "../motion";
import { useSceneFrame } from "../sceneContext";

/**
 * Scene 7 | 0:38–0:46 | Frames 2280–2760 | HOW SHIFACARE IS DIFFERENT (fully animated)
 */
export const Scene07: React.FC = () => {
  const f = useSceneFrame();
  const tableX = Math.round((1920 - COMPARISON_SIZE.w) / 2);
  const tableY = 186;

  // Banner slides up after the 5 rows have revealed (40 + 4*52 = 248 -> ~320)
  const bannerP = sp(f, 326, "snappy");

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      {/* Section headline */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 68, textAlign: "center" }}>
        <KineticText
          text="How ShifaCare is different"
          frame={f}
          delay={2}
          size={58}
          step={5}
          accent={["shifacare"]}
        />
      </div>

      {/* 3-column animated comparison table */}
      <ComparisonTable frame={f} x={tableX} y={tableY} rowStart={44} rowStep={52} columnAt={14} />

      {/* Closing banner: "The AI understands. The backend decides." */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 816,
          display: "flex",
          justifyContent: "center",
          opacity: clamp01(bannerP * 2),
          transform: `translateY(${(1 - bannerP) * 34}px) scale(${0.94 + 0.06 * bannerP})`,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            padding: "16px 38px",
            borderRadius: radii.pill,
            background: colors.primary,
            color: colors.white,
            boxShadow: shadow.soft,
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: -0.4,
          }}
        >
          <ShieldCheck size={34} />
          <span>{COMPARISON.banner}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
