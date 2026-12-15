import React from "react";
import { Check } from "lucide-react";
import { colors } from "../theme";
import { EASE, clamp01, ramp, sp, strokeDraw } from "../motion";
import { random } from "remotion";

/**
 * Success moment: a check that draws itself and bounces, plus a restrained confetti-lite burst
 * of small sage and teal dots (36 frames = 600 ms max).
 */
export const SuccessBurst: React.FC<{
  frame: number;
  start: number;
  x: number;
  y: number;
  size?: number;
  /** how long the check badge stays before easing out */
  hold?: number;
  seed?: string;
}> = ({ frame, start, x, y, size = 84, hold = 120, seed = "burst" }) => {
  const f = frame - start;
  if (f < -1 || f > hold + 24) return null;
  const bounce = sp(frame, start, "bouncy");
  const draw = ramp(frame, start + 4, start + 24, EASE.out);
  const out = 1 - ramp(frame, start + hold, start + hold + 20, EASE.in);
  const confettiColors = [colors.confirm, colors.borderSage, colors.primary, colors.borderTeal, colors.confirmBorder];
  const dots = Array.from({ length: 18 }, (_, i) => {
    const ang = (i / 18) * Math.PI * 2 + random(`${seed}-a${i}`) * 0.5;
    const dist = 70 + random(`${seed}-d${i}`) * 90;
    const t = clamp01(f / 36);
    const e = EASE.out(t);
    return {
      i,
      x: Math.cos(ang) * dist * e,
      y: Math.sin(ang) * dist * e + 26 * t * t,
      s: (4 + random(`${seed}-s${i}`) * 5) * (1 - t * 0.5),
      o: f < 0 ? 0 : 1 - t,
      c: confettiColors[i % confettiColors.length],
    };
  });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none", opacity: out }}>
      {dots.map((d) => (
        <div
          key={d.i}
          style={{
            position: "absolute",
            left: d.x - d.s / 2,
            top: d.y - d.s / 2,
            width: d.s,
            height: d.s,
            borderRadius: 9999,
            background: d.c,
            opacity: d.o,
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
          borderRadius: 9999,
          background: colors.sage,
          border: `2px solid ${colors.confirm}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${Math.max(0, bounce)})`,
        }}
      >
        <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke={colors.textSuccess}
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={100}
            style={strokeDraw(100, draw)}
          />
        </svg>
      </div>
    </div>
  );
};

/** Tiny self-drawing check used in chips and lists. */
export const DrawnCheck: React.FC<{ progress: number; size?: number; color?: string; stroke?: number }> = ({
  progress,
  size = 22,
  color = colors.textSuccess,
  stroke = 3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={100}
      style={strokeDraw(100, progress)}
    />
  </svg>
);

/** Self-drawing red cross. */
export const DrawnCross: React.FC<{ progress: number; size?: number; color?: string; stroke?: number }> = ({
  progress,
  size = 22,
  color = colors.textEmergency,
  stroke = 3,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
    <path d="M6 6l12 12" stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength={100} style={strokeDraw(100, clamp01(progress * 2))} />
    <path d="M18 6L6 18" stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength={100} style={strokeDraw(100, clamp01(progress * 2 - 1))} />
  </svg>
);

export { Check };
