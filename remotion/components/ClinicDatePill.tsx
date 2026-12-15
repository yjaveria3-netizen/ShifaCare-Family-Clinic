import React from "react";
import { Calendar } from "lucide-react";
import { FONT_FAMILY, colors } from "../theme";
import { TODAY } from "../data/demoScenario";
import { clamp01, sp } from "../motion";

/** "Clinic date: Tue 15 Dec 2026" pill. `dropAt` makes it drop in from the top. */
export const ClinicDatePill: React.FC<{
  frame?: number;
  dropAt?: number;
  /** CSS size multiplier (1 = app px). */
  scale?: number;
  style?: React.CSSProperties;
}> = ({ frame = 0, dropAt, scale = 1, style }) => {
  const p = dropAt === undefined ? 1 : sp(frame, dropAt, "snappy");
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6 * scale,
        borderRadius: 9999,
        border: `1px solid ${colors.borderTeal}`,
        background: colors.teal,
        color: colors.textTeal,
        padding: `${4 * scale}px ${12 * scale}px`,
        fontFamily: FONT_FAMILY,
        fontSize: 12 * scale,
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        whiteSpace: "nowrap",
        opacity: clamp01(p * 2),
        transform: `translateY(${(1 - p) * -40 * scale}px)`,
        ...style,
      }}
    >
      <Calendar size={14 * scale} />
      <span>{TODAY.pill}</span>
    </div>
  );
};
