import React from "react";
import { ShieldAlert } from "lucide-react";
import { colors } from "../theme";
import { clamp01, enterStyle, pulse, sp } from "../motion";

/**
 * Emergency banner: #FEF2F2 bg, #FECACA border, #B91C1C text. A slow soft red pulse on the
 * border only (never flashing), with the 1122 text emphasised. Sized in px; pass `scale`.
 */
export const EmergencyBanner: React.FC<{
  frame: number;
  start: number;
  text?: string;
  scale?: number;
  style?: React.CSSProperties;
}> = ({ frame, start, scale = 1, style, text }) => {
  const p = sp(frame, start, "soft");
  const ph = pulse(frame, 150); // slow
  const ringO = clamp01(p) * (0.25 + ph * 0.55);
  const t = text ?? "No booking is made. Call 1122 or go to the nearest emergency department now.";
  const parts = t.split("1122");
  return (
    <div
      style={{
        position: "relative",
        borderRadius: 12 * scale,
        border: `1px solid ${colors.borderEmergency}`,
        background: colors.emergency,
        color: colors.textEmergency,
        padding: `${12 * scale}px ${16 * scale}px`,
        fontSize: 14.5 * scale,
        lineHeight: 1.5,
        ...enterStyle(frame, start, "soft", 16 * scale),
        ...style,
      }}
    >
      {/* border pulse (opacity only) */}
      <div
        style={{
          position: "absolute",
          inset: -1,
          borderRadius: 12 * scale,
          border: `${2.5 * scale}px solid ${colors.textEmergency}`,
          opacity: ringO,
          pointerEvents: "none",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 6 * scale, fontWeight: 600, marginBottom: 4 * scale }}>
        <ShieldAlert size={16 * scale} /> Emergency
      </div>
      {parts.length > 1 ? (
        <span>
          {parts[0]}
          <strong style={{ fontWeight: 800, fontSize: 1.12 * 14.5 * scale, letterSpacing: 0.3 }}>1122</strong>
          {parts.slice(1).join("1122")}
        </span>
      ) : (
        <span>{t}</span>
      )}
    </div>
  );
};
