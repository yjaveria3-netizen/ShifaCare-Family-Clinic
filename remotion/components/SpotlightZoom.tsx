import React from "react";
import { cameraStyle, smartZoom, ZoomCue } from "../motion";

export { SpotlightRing, PulseRing, Callout, ClickRipple } from "./Overlays";

/**
 * Virtual camera for an in-app scene (page space = 1920x1080):
 *  - a gentle continuous 1.00 -> 1.04 zoom with a few pixels of drift
 *  - smart zoom cues (~1.25x) on the element being discussed, then ease back out
 * Everything inside (footage + overlays) moves together, so callouts stay registered.
 */
export const SpotlightZoom: React.FC<{
  frame: number;
  len: number;
  cues?: ZoomCue[];
  seed?: number;
  children: React.ReactNode;
}> = ({ frame, len, cues = [], seed = 0, children }) => {
  const cam = cameraStyle(frame, len, seed);
  const z = smartZoom(frame, cues);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.scale})`,
        transformOrigin: "50% 50%",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${z.scale})`,
          transformOrigin: `${z.ox}px ${z.oy}px`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
