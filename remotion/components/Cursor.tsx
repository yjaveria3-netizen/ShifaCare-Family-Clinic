import React from "react";
import { EASE, bezier2, clamp01, lerp, ramp } from "../motion";
import { ClickRipple } from "./Overlays";

export type CursorKey = {
  /** frame at which the cursor ARRIVES at (x, y) */
  at: number;
  x: number;
  y: number;
  click?: boolean;
};

const PRE_CLICK = 12; // natural pre-click pause (frames) after arriving
const DWELL = 20; // frames the cursor stays after a click before leaving

/** Frame at which the click actually lands for a key (after the pre-click pause). */
export const clickFrame = (k: CursorKey) => k.at + PRE_CLICK;

export const cursorAt = (frame: number, keys: CursorKey[]) => {
  if (frame <= keys[0].at) return { x: keys[0].x, y: keys[0].y };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    const leave = a.click ? a.at + DWELL : a.at + 4;
    if (frame < leave) return { x: a.x, y: a.y };
    if (frame <= b.at) {
      const t = clamp01((frame - leave) / Math.max(1, b.at - leave));
      // ease with a slight overshoot-and-settle
      const e = EASE.inOut(t);
      const over = t < 1 ? e + Math.sin(t * Math.PI) * 0.018 * (1 + e) : 1;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      const sign = i % 2 === 0 ? 1 : -1;
      const cx = (a.x + b.x) / 2 - (dy / (dist || 1)) * dist * 0.16 * sign;
      const cy = (a.y + b.y) / 2 + (dx / (dist || 1)) * dist * 0.16 * sign;
      return { x: bezier2(a.x, cx, b.x, over), y: bezier2(a.y, cy, b.y, over) };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last.x, y: last.y };
};

/** Button press-down scale (0.97) around a click frame. */
export const pressScale = (frame: number, clickAt: number) => {
  const d = frame - clickAt;
  if (d < -3 || d > 9) return 1;
  if (d < 0) return lerp(1, 0.97, ramp(frame, clickAt - 3, clickAt, EASE.out));
  return lerp(0.97, 1, ramp(frame, clickAt, clickAt + 9, EASE.out));
};

/** Fallback-mode cursor (page space). Never used over real footage. */
export const Cursor: React.FC<{ frame: number; keys: CursorKey[]; fadeInAt?: number; ripple?: boolean }> = ({
  frame,
  keys,
  fadeInAt,
  ripple = true,
}) => {
  const pos = cursorAt(frame, keys);
  const first = fadeInAt ?? keys[0].at - 14;
  const o = ramp(frame, first, first + 10);
  const clicks = keys.filter((k) => k.click);
  const pressed = clicks.some((k) => Math.abs(frame - clickFrame(k)) < 4 && frame >= clickFrame(k) - 2);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: pos.x,
          top: pos.y,
          width: 0,
          height: 0,
          zIndex: 50,
          opacity: o,
          pointerEvents: "none",
          transform: `scale(${pressed ? 0.9 : 1})`,
          transformOrigin: "0 0",
        }}
      >
        <svg width="34" height="40" viewBox="0 0 24 28" style={{ position: "absolute", left: -3, top: -2, overflow: "visible" }}>
          <path d="M3 2l17 11.5-7.4 1.4 4.2 8.1-3.2 1.6-4.1-8.2L3 22.4z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      </div>
      {ripple &&
        clicks.map((k, i) => <ClickRipple key={i} frame={frame} at={clickFrame(k)} x={k.x} y={k.y} />)}
    </>
  );
};
