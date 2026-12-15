import React from "react";
import { ShieldX } from "lucide-react";
import { clipTimings, center, targets } from "../data/demoScenario";
import { FallbackDouble } from "../components/FallbackViews";
import { Callout, ClickRipple, PulseRing } from "../components/Overlays";
import { FlashHighlight, ShimmerSweep } from "../components/Extra";
import { SuccessBurst } from "../components/SuccessBurst";
import { BlockedShield } from "../components/ChatBubble";
import { colors } from "../theme";
import { ClipScene } from "./ClipScene";

/**
 * Scene 6 | 0:32–0:38 | Frames 1920–2280 | DOUBLE BOOKING BLOCKED (clip 05-double-booking.mp4)
 * Never shows or mentions the other patient's name.
 */
export const Scene06: React.FC = () => {
  const T = clipTimings.doubleBooking;
  const conflictC = center(targets.conflictBubble);
  const alt1130C = center(targets.altChip1130);
  const confirmBtnC = center(targets.confirmBtn);

  return (
    <ClipScene
      clip="doubleBooking"
      seed={5.1}
      cues={[
        { at: T.conflictAt - 8, hold: 88, scale: 1.22, cx: conflictC.x + 80, cy: conflictC.y + 80, inDur: 22, outDur: 26 },
      ]}
      fallback={(f) => <FallbackDouble frame={f} />}
      overlays={(f, isReal) => (
        <>
          {/* Loading shimmer */}
          <ShimmerSweep
            frame={f}
            rect={{ x: 64, y: 392, w: 720, h: 68 }}
            start={T.loadingAt + 2}
            end={T.conflictAt}
          />

          {/* Conflict highlight + shaking blocked-shield icon */}
          <FlashHighlight
            frame={f}
            rect={targets.conflictBubble}
            start={T.conflictAt}
            hold={80}
            tone="amber"
            radius={14}
            pad={6}
          />

          <Callout
            frame={f}
            start={T.conflictAt + 2}
            end={T.confirmCardAt}
            x={1136}
            y={460}
            label="Double booking blocked"
            sub="Database UNIQUE rule · no other patient exposed"
            target={{ x: targets.conflictBubble.x + targets.conflictBubble.w + 8, y: conflictC.y }}
            tone="amber"
            from="left"
            icon={<BlockedShield frame={f} start={T.conflictAt + 2} size={30} />}
          />

          {/* Pulsing rings on alternative slot chips 10:30 and 11:30 */}
          <PulseRing
            frame={f}
            rect={targets.altChip1030}
            start={T.altPulseAt}
            end={T.altClickAt + 6}
            pad={8}
            radius={9999}
            color={colors.confirm}
          />
          <PulseRing
            frame={f}
            rect={targets.altChip1130}
            start={T.altPulseAt + 6}
            end={T.altClickAt + 6}
            pad={8}
            radius={9999}
            color={colors.primary}
          />

          {/* Click ripples over real footage */}
          {isReal && <ClickRipple frame={f} at={T.altClickAt} x={alt1130C.x} y={alt1130C.y} color={colors.primary} size={78} />}
          {isReal && <ClickRipple frame={f} at={T.confirmClickAt} x={confirmBtnC.x} y={confirmBtnC.y} color={colors.confirm} size={82} />}

          {/* Success burst after Hira confirms 11:30 */}
          <SuccessBurst frame={f} start={T.successAt} x={confirmBtnC.x + 120} y={confirmBtnC.y - 30} size={88} hold={46} seed="s6" />

          {/* Sage highlight on Hira's new appointment */}
          <FlashHighlight frame={f} rect={targets.apptRow} start={T.apptAt} hold={40} tone="sage" radius={16} pad={8} />
        </>
      )}
    />
  );
};
export { ShieldX };
