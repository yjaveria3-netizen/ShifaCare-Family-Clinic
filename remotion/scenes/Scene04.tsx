import React from "react";
import { Lock } from "lucide-react";
import { clipTimings, center, targets } from "../data/demoScenario";
import { FallbackConfirm } from "../components/FallbackViews";
import { Callout, ClickRipple, SpotlightRing } from "../components/Overlays";
import { FlashHighlight } from "../components/Extra";
import { SuccessBurst } from "../components/SuccessBurst";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { ramp } from "../motion";
import { ClipScene } from "./ClipScene";

/**
 * Scene 4 | 0:19–0:26 | Frames 1140–1560 | CONFIRMATION GATE & SAVE (clip 03-confirm.mp4)
 */
export const Scene04: React.FC = () => {
  const T = clipTimings.confirm;
  const cardC = center(targets.confirmCard);
  const btnC = center(targets.confirmBtn);

  return (
    <ClipScene
      clip="confirm"
      seed={3.1}
      cues={[
        { at: T.zoomAt, hold: T.zoomOutAt - T.zoomAt - 28, scale: 1.25, cx: cardC.x + 80, cy: cardC.y, inDur: 28, outDur: 34 },
      ]}
      fallback={(f) => <FallbackConfirm frame={f} />}
      overlays={(f, isReal) => {
        const lockO = ramp(f, T.arrowAt, T.arrowAt + 14) * (1 - ramp(f, T.clickAt + 8, T.clickAt + 22));
        return (
          <>
            {/* Spotlight dim on the rest of the screen, focusing on the confirmation card */}
            <SpotlightRing
              frame={f}
              rect={targets.confirmCard}
              start={T.zoomAt}
              end={T.successAt - 6}
              pad={14}
              radius={18}
              dim={0.07}
              color={colors.confirm}
            />

            {/* Animated arrow + caption "Nothing is changed yet." */}
            <Callout
              frame={f}
              start={T.arrowAt}
              end={T.clickAt + 10}
              x={1154}
              y={536}
              label="Nothing is changed yet."
              sub="Database stays untouched until Confirm"
              target={{ x: targets.confirmCard.x + targets.confirmCard.w + 10, y: cardC.y + 10 }}
              tone="amber"
              from="left"
              icon={<Lock size={28} />}
            />

            {/* Small lock indicator over "My appointments" while Thursday is still locked */}
            {isReal && lockO > 0.01 && (
              <div
                style={{
                  position: "absolute",
                  left: targets.apptRow.x + targets.apptRow.w - 260,
                  top: targets.apptRow.y + targets.apptRow.h - 52,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 16px",
                  borderRadius: radii.pill,
                  background: colors.amber,
                  border: `1.5px solid ${colors.borderAmber}`,
                  color: colors.textWarning,
                  fontFamily: FONT_FAMILY,
                  fontSize: 20,
                  fontWeight: 700,
                  boxShadow: shadow.soft,
                  opacity: lockO,
                }}
              >
                <Lock size={18} /> Still Thu 17 Dec
              </div>
            )}

            {/* Click ripple on Confirm */}
            {isReal && <ClickRipple frame={f} at={T.clickAt} x={btnC.x} y={btnC.y} color={colors.confirm} size={84} />}

            {/* Drawn bouncing check + restrained confetti-lite burst */}
            <SuccessBurst frame={f} start={T.successAt} x={btnC.x + 120} y={btnC.y - 40} size={96} hold={105} seed="s4" />

            {/* Sage highlight when "My appointments" moves from Thu -> Fri */}
            <FlashHighlight frame={f} rect={targets.apptRow} start={T.swapAt} hold={100} tone="sage" radius={16} pad={8} />
          </>
        );
      }}
    />
  );
};
