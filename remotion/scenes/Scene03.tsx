import React from "react";
import { clipTimings, center, targets } from "../data/demoScenario";
import { FallbackReschedule } from "../components/FallbackViews";
import { OverlayPanel, ShimmerSweep } from "../components/Extra";
import { PipeConnector, StepChip } from "../components/StepChip";
import { DrawUnderline } from "../components/KineticText";
import { FONT_FAMILY, colors, shadow } from "../theme";
import { clamp01, sp } from "../motion";
import { ClipScene } from "./ClipScene";

/**
 * Scene 3 | 0:10–0:19 | Frames 600–1140 | ROMAN URDU RESCHEDULE REQUEST (clip 02-reschedule-chat.mp4)
 */
export const Scene03: React.FC = () => {
  const T = clipTimings.reschedule;
  const inpC = center(targets.chatInput);

  return (
    <ClipScene
      clip="reschedule"
      seed={2.4}
      cues={[
        { at: T.zoomAt, hold: 222, scale: 1.25, cx: inpC.x + 80, cy: inpC.y - 40, inDur: 26, outDur: 30 },
      ]}
      fallback={(f) => <FallbackReschedule frame={f} />}
      overlays={(f) => {
        const capP = sp(f, T.captionAt, "snappy");
        return (
          <>
            {/* Shimmer highlight over the loading message */}
            <ShimmerSweep
              frame={f}
              rect={{ x: 64, y: 392, w: 720, h: 68 }}
              start={T.loadingAt + 4}
              end={T.replyAt}
            />

            {/* Right-side backend verification pipeline (3 step chips + connectors) */}
            {f >= T.chip1At - 10 && (
              <OverlayPanel
                frame={f}
                rect={{ x: 1126, y: 416, w: 756, h: 420 }}
                start={T.chip1At - 8}
                title="Live backend verification"
              >
                <StepChip frame={f} start={T.chip1At} label="parson → Thu 17 Dec" width={700} size={28} />
                <PipeConnector frame={f} start={T.chip1At + 24} height={28} x={28} />
                <StepChip frame={f} start={T.chip2At} label="Friday → Fri 18 Dec" width={700} size={28} />
                <PipeConnector frame={f} start={T.chip2At + 24} height={28} x={28} />
                <StepChip frame={f} start={T.chip3At} label="11:00 slot • free ✓" width={700} size={28} />
              </OverlayPanel>
            )}

            {/* Caption with animated drawn underline: "AI understands. Backend verifies." */}
            {f >= T.captionAt - 2 && (
              <div
                style={{
                  position: "absolute",
                  left: 1126,
                  top: 862,
                  padding: "16px 28px 12px",
                  borderRadius: 16,
                  background: colors.surface,
                  border: `1.5px solid ${colors.borderTeal}`,
                  boxShadow: shadow.soft,
                  fontFamily: FONT_FAMILY,
                  opacity: clamp01(capP * 2),
                  transform: `translateY(${(1 - capP) * 18}px)`,
                }}
              >
                <div style={{ fontSize: 34, fontWeight: 700, color: colors.textPrimary, letterSpacing: -0.5, whiteSpace: "nowrap" }}>
                  AI understands. <span style={{ color: colors.textTeal }}>Backend verifies.</span>
                </div>
                <div style={{ marginTop: 2 }}>
                  <DrawUnderline frame={f} start={T.captionAt + 12} width={540} color={colors.primary} thickness={5} />
                </div>
              </div>
            )}
          </>
        );
      }}
    />
  );
};
