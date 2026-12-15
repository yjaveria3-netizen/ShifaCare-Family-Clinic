import React from "react";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { EASE, clamp01, enterStyle, ramp, sp } from "../motion";
import { DrawnCheck } from "./SuccessBurst";

type StepChipProps = {
  frame: number;
  start: number;
  label: string;
  /** tag text, e.g. "checked by backend" */
  tag?: string;
  width?: number;
  /** font scale for page-space overlays */
  size?: number;
  index?: number;
};

/** Step chip: pops in with a spring, the check draws itself, then a tag slides in beside it. */
export const StepChip: React.FC<StepChipProps> = ({ frame, start, label, tag = "checked by backend", width = 640, size = 30 }) => {
  const pop = sp(frame, start, "snappy");
  const check = ramp(frame, start + 10, start + 28, EASE.out);
  const tagP = sp(frame, start + 18, "soft");
  return (
    <div
      style={{
        width,
        display: "flex",
        alignItems: "center",
        gap: 14,
        fontFamily: FONT_FAMILY,
        opacity: clamp01(pop * 2),
        transform: `scale(${0.8 + 0.2 * pop}) translateY(${(1 - pop) * 16}px)`,
        transformOrigin: "left center",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: `${size * 0.4}px ${size * 0.6}px`,
          borderRadius: radii.card,
          background: colors.surface,
          border: `1.5px solid ${colors.borderSage}`,
          boxShadow: shadow.soft,
          fontSize: size,
          fontWeight: 600,
          color: colors.textPrimary,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            width: size * 1.15,
            height: size * 1.15,
            borderRadius: 9999,
            background: colors.sage,
            border: `1.5px solid ${colors.borderSage}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <DrawnCheck progress={check} size={size * 0.75} />
        </span>
        <span>{label}</span>
      </div>
      <div
        style={{
          padding: "6px 14px",
          borderRadius: 9999,
          background: colors.blue,
          border: `1px solid ${colors.borderBlue}`,
          color: colors.textBlueDeep,
          fontSize: size * 0.58,
          fontWeight: 600,
          whiteSpace: "nowrap",
          opacity: clamp01(tagP * 2),
          transform: `translateX(${(1 - tagP) * -22}px)`,
        }}
      >
        {tag}
      </div>
    </div>
  );
};

/** Animated vertical connector between two chips (pipeline). */
export const PipeConnector: React.FC<{ frame: number; start: number; height?: number; x?: number }> = ({ frame, start, height = 34, x = 34 }) => {
  const p = ramp(frame, start, start + 14, EASE.out);
  const dot = ramp(frame, start + 4, start + 22, EASE.inOut);
  return (
    <div style={{ position: "relative", height, marginLeft: x, width: 4 }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 4, height: height * p, background: colors.borderSage, borderRadius: 2 }} />
      <div
        style={{
          position: "absolute",
          left: -3,
          top: dot * (height - 10),
          width: 10,
          height: 10,
          borderRadius: 9999,
          background: colors.confirm,
          opacity: dot > 0 && dot < 1 ? 1 : 0,
        }}
      />
    </div>
  );
};

export { enterStyle };
