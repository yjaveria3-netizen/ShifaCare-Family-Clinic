import React from "react";
import { FONT_FAMILY, colors } from "../theme";
import { EASE, clamp01, ramp, sp, strokeDraw } from "../motion";

type LogoProps = {
  frame: number;
  start?: number;
  /** icon size in px */
  size?: number;
  wordmark?: boolean;
  /** loop a gentle 2-second shimmer over the wordmark */
  shimmer?: boolean;
  /** font size multiple of the wordmark relative to size */
  layout?: "row" | "stack";
  sub?: boolean;
  /** show finished, static (no draw) */
  done?: boolean;
};

/** Stroke-drawn heart + medical cross, then the wordmark fades in. */
export const Logo: React.FC<LogoProps> = ({
  frame,
  start = 0,
  size = 120,
  wordmark = true,
  shimmer = false,
  layout = "row",
  sub = true,
  done = false,
}) => {
  const f = done ? 9999 : frame - start;
  const heart = clamp01(f / 34);
  const cross = clamp01((f - 24) / 18);
  const fill = clamp01((f - 40) / 18);
  const wm = done ? 1 : EASE.out(clamp01((f - 40) / 22));
  const pop = done ? 1 : sp(frame, start + 36, "soft");
  // shimmer: 2s loop (120 frames) sweeping across the wordmark
  const shimmerPos = shimmer ? ((frame % 120) / 120) * 260 - 60 : -100;

  const icon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      style={{ transform: `scale(${0.92 + 0.08 * pop})`, overflow: "visible", flexShrink: 0 }}
    >
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        fill={colors.teal}
        fillOpacity={fill}
        stroke={colors.primary}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={100}
        style={strokeDraw(100, heart)}
      />
      <path
        d="M12 8.2v6M9 11.2h6"
        stroke={colors.primary}
        strokeWidth={1.7}
        strokeLinecap="round"
        pathLength={100}
        style={strokeDraw(100, cross)}
      />
    </svg>
  );

  if (!wordmark) return icon;

  const wmSize = size * 0.62;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: layout === "row" ? "row" : "column",
        alignItems: "center",
        gap: size * (layout === "row" ? 0.22 : 0.12),
      }}
    >
      {icon}
      <div
        style={{
          opacity: wm,
          transform: `translateX(${(1 - wm) * -18}px)`,
          textAlign: layout === "row" ? "left" : "center",
          fontFamily: FONT_FAMILY,
        }}
      >
        <div
          style={{
            fontSize: wmSize,
            fontWeight: 700,
            letterSpacing: -wmSize * 0.03,
            lineHeight: 1,
            backgroundImage: `linear-gradient(105deg, ${colors.primary} 0%, ${colors.primary} ${shimmerPos - 14}%, ${colors.borderTeal} ${shimmerPos}%, ${colors.primary} ${shimmerPos + 14}%, ${colors.primary} 100%)`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            WebkitTextFillColor: "transparent",
          }}
        >
          ShifaCare
        </div>
        {sub && (
          <div style={{ fontSize: wmSize * 0.36, fontWeight: 500, color: colors.textMuted, marginTop: wmSize * 0.12, letterSpacing: wmSize * 0.02 }}>
            Family Clinic · Islamabad
          </div>
        )}
      </div>
    </div>
  );
};

/** Small app-header logo tile (as in the real app: teal rounded square + glyph). */
export const LogoTile: React.FC<{ size?: number; style?: React.CSSProperties }> = ({ size = 36, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: 10,
      background: colors.primary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      ...style,
    }}
  >
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24" fill="none">
      <path
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
        stroke={colors.white}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path d="M12 8.2v6M9 11.2h6" stroke={colors.white} strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  </div>
);
export { ramp };
