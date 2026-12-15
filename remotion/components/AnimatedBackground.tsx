import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { colors } from "../theme";

/**
 * Subtle animated depth on the #F8FAFC canvas: very slow floating soft shapes in #ECFEFF / #F0F9FF
 * plus a faint grid. Transform + opacity only (no blur) so the 60fps render stays smooth.
 */
const SHAPES = [
  { x: 180, y: 160, r: 520, c: colors.teal, sx: 0.011, sy: 0.008, ax: 60, ay: 40, ph: 0 },
  { x: 1620, y: 220, r: 460, c: colors.blue, sx: 0.009, sy: 0.012, ax: 70, ay: 50, ph: 1.4 },
  { x: 1500, y: 900, r: 560, c: colors.teal, sx: 0.008, sy: 0.01, ax: 80, ay: 45, ph: 2.7 },
  { x: 260, y: 920, r: 430, c: colors.blue, sx: 0.012, sy: 0.007, ax: 55, ay: 60, ph: 4.1 },
  { x: 960, y: 520, r: 700, c: colors.teal, sx: 0.006, sy: 0.006, ax: 90, ay: 70, ph: 5.2 },
];

export const AnimatedBackground: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: colors.canvas, overflow: "hidden" }}>
      {SHAPES.map((s, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: s.x - s.r / 2,
            top: s.y - s.r / 2,
            width: s.r,
            height: s.r,
            borderRadius: "50%",
            background: `radial-gradient(circle at 50% 50%, ${s.c} 0%, ${s.c} 45%, rgba(248,250,252,0) 72%)`,
            opacity: 0.85,
            transform: `translate(${Math.sin(frame * s.sx + s.ph) * s.ax}px, ${Math.cos(frame * s.sy + s.ph) * s.ay}px) scale(${1 + Math.sin(frame * 0.006 + s.ph) * 0.05})`,
          }}
        />
      ))}
      {/* faint grid, drifting very slowly */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          backgroundImage: `linear-gradient(${colors.border} 1px, transparent 1px), linear-gradient(90deg, ${colors.border} 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          opacity: 0.28,
          transform: `translate(${(frame * 0.08) % 80}px, ${(frame * 0.05) % 80}px)`,
        }}
      />
    </AbsoluteFill>
  );
};
