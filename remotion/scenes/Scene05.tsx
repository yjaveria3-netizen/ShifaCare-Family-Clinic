import React from "react";
import { History } from "lucide-react";
import { clipTimings, center, targets } from "../data/demoScenario";
import { FallbackReception } from "../components/FallbackViews";
import { Callout, ClickRipple, PulseRing } from "../components/Overlays";
import { FlashHighlight, FlipTag } from "../components/Extra";
import { ClipScene } from "./ClipScene";
import { colors } from "../theme";

/**
 * Scene 5 | 0:26–0:32 | Frames 1560–1920 | RECEPTION SEES THE CHANGE (clip 04-reception.mp4)
 */
export const Scene05: React.FC = () => {
  const T = clipTimings.reception;
  const rowC = center(targets.recRowBilal);
  const histC = center(targets.recHistoryRow);
  const loginBtnC = center(targets.loginButton);

  return (
    <ClipScene
      clip="reception"
      seed={4.2}
      cues={[
        { at: T.rowFlashAt - 10, hold: 118, scale: 1.16, cx: rowC.x, cy: rowC.y + 90, inDur: 26, outDur: 30 },
      ]}
      fallback={(f) => <FallbackReception frame={f} />}
      overlays={(f, isReal) => (
        <>
          {isReal && <ClickRipple frame={f} at={T.loginClickAt} x={loginBtnC.x} y={loginBtnC.y} />}

          {/* Bilal Hassan's row highlights with a teal flash */}
          <FlashHighlight frame={f} rect={targets.recRowBilal} start={T.rowFlashAt} hold={150} tone="teal" radius={12} pad={6} />

          {/* "Thu 17 Dec 11:00 • now free" tag flips in beside it */}
          <FlipTag
            frame={f}
            rect={{ x: targets.recFreed.x - 100, y: targets.recFreed.y - 6, w: 460, h: 62 }}
            start={T.freedTagAt}
            label="Thu 17 Dec 11:00 • now free"
          />

          {/* Callout pointing at the change-history row */}
          <Callout
            frame={f}
            start={T.historyCalloutAt}
            x={820}
            y={860}
            label="Rescheduled from Thu 17 Dec 11:00 by patient."
            sub="Every change logged automatically"
            target={{ x: histC.x - 240, y: targets.recHistoryRow.y + targets.recHistoryRow.h + 4 }}
            tone="blue"
            from="top"
            icon={<History size={28} />}
          />

          {/* Subtle idle pulse on "Reset demo data" (NOT clicked) */}
          <PulseRing
            frame={f}
            rect={targets.recReset}
            start={T.resetPulseAt}
            end={340}
            pad={6}
            radius={14}
            color={colors.cancelBorder}
          />
        </>
      )}
    />
  );
};
