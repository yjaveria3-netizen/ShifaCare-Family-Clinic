import React from "react";
import { CalendarCheck2, MessageSquare } from "lucide-react";
import { clipTimings, center, targets } from "../data/demoScenario";
import { FallbackLogin } from "../components/FallbackViews";
import { Callout, ClickRipple, SpotlightRing } from "../components/Overlays";
import { ClinicDatePill } from "../components/ClinicDatePill";
import { ClipScene } from "./ClipScene";

/**
 * Scene 2 | 0:05–0:10 | Frames 300–600 | OUR WEBSITE & PATIENT LOGIN (clip 01-login.mp4)
 */
export const Scene02: React.FC = () => {
  const T = clipTimings.login;
  const loginBtnC = center(targets.loginButton);
  const chatC = center(targets.chatPanel);
  const apptsC = center(targets.apptsPanel);

  return (
    <ClipScene
      clip="login"
      entrance="tilt"
      seed={1.2}
      cues={[
        { at: T.zoomAt, hold: 64, scale: 1.2, cx: loginBtnC.x, cy: loginBtnC.y - 60, inDur: 24, outDur: 28 },
      ]}
      fallback={(f) => <FallbackLogin frame={f} />}
      overlays={(f, isReal) => (
        <>
          {/* Spotlight ring on the Log in button */}
          <SpotlightRing
            frame={f}
            rect={targets.loginButton}
            start={T.spotlightAt}
            end={T.successAt - 6}
            pad={14}
            radius={16}
          />
          {isReal && <ClickRipple frame={f} at={T.clickAt} x={loginBtnC.x} y={loginBtnC.y} />}

          {/* Staggered callouts once dashboard loads */}
          <Callout
            frame={f}
            start={T.chatCalloutAt}
            x={160}
            y={710}
            label="Type in English or Roman Urdu..."
            sub="Simple chat assistant — no forms"
            target={{ x: chatC.x - 120, y: 950 }}
            tone="teal"
            from="bottom"
            icon={<MessageSquare size={28} />}
          />

          <Callout
            frame={f}
            start={T.apptsCalloutAt}
            x={1060}
            y={476}
            label="Real appointments"
            sub="Dr. Nadia Rehman · Thu 17 Dec 2026 • 11:00"
            target={{ x: apptsC.x, y: targets.apptsPanel.y + targets.apptsPanel.h - 10 }}
            tone="sage"
            from="top"
            icon={<CalendarCheck2 size={28} />}
          />

          {/* Clinic date pill dropping in from the top over real footage */}
          {isReal && (
            <div style={{ position: "absolute", left: targets.datePill.x - 16, top: targets.datePill.y - 6, pointerEvents: "none" }}>
              <ClinicDatePill frame={f} dropAt={T.datePillAt} scale={1.55} />
            </div>
          )}
        </>
      )}
    />
  );
};
