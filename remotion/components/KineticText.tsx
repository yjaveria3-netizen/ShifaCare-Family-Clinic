import React from "react";
import { FONT_FAMILY, colors } from "../theme";
import { EASE, clamp01, ramp, sp } from "../motion";

type Props = {
  text: string;
  frame: number;
  delay?: number;
  /** font size in px */
  size?: number;
  weight?: number;
  color?: string;
  /** frames between words */
  step?: number;
  align?: "left" | "center";
  /** words (lowercase compare, punctuation stripped) to tint teal */
  accent?: string[];
  style?: React.CSSProperties;
  letterSpacing?: number;
};

/** Headline words reveal one-by-one with a staggered mask / slide-up. */
export const KineticText: React.FC<Props> = ({
  text,
  frame,
  delay = 0,
  size = 76,
  weight = 700,
  color = colors.textPrimary,
  step = 7,
  align = "center",
  accent = [],
  style,
  letterSpacing = -1.5,
}) => {
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        fontFamily: FONT_FAMILY,
        fontSize: size,
        fontWeight: weight,
        lineHeight: 1.12,
        letterSpacing,
        color,
        ...style,
      }}
    >
      {words.map((w, i) => {
        const p = sp(frame, delay + i * step, "snappy");
        const clean = w.toLowerCase().replace(/[^a-z0-9]/g, "");
        const isAccent = accent.includes(clean);
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.12, marginBottom: -size * 0.12 }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - p) * 110}%)`,
                opacity: clamp01(p * 3),
                color: isAccent ? colors.textTeal : undefined,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Underline that draws in under a block. */
export const DrawUnderline: React.FC<{ frame: number; start: number; width: number; color?: string; thickness?: number }> = ({
  frame,
  start,
  width,
  color = colors.primary,
  thickness = 6,
}) => {
  const p = ramp(frame, start, start + 22, EASE.out);
  return (
    <svg width={width} height={thickness * 3} viewBox={`0 0 ${width} ${thickness * 3}`} style={{ display: "block", overflow: "visible" }}>
      <path
        d={`M2 ${thickness * 1.5} C ${width * 0.25} ${thickness * 0.4}, ${width * 0.6} ${thickness * 2.6}, ${width - 2} ${thickness * 1.2}`}
        fill="none"
        stroke={color}
        strokeWidth={thickness}
        strokeLinecap="round"
        strokeDasharray={width * 1.1}
        strokeDashoffset={width * 1.1 * (1 - p)}
      />
    </svg>
  );
};
