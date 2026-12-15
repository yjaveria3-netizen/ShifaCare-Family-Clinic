import React from "react";
import { Unlock } from "lucide-react";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { EASE, clamp01, pulse, ramp, sp } from "../motion";
import { Rect } from "../data/demoScenario";

/** Teal shimmer sweep over a rect (highlights the loading message). */
export const ShimmerSweep: React.FC<{ frame: number; rect: Rect; start: number; end: number }> = ({ frame, rect, start, end }) => {
  const o = ramp(frame, start, start + 8) * (1 - ramp(frame, end - 6, end));
  if (o <= 0.001) return null;
  const pos = ((frame - start) % 64) / 64;
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        borderRadius: 14,
        overflow: "hidden",
        border: `2px solid ${colors.primary}`,
        opacity: o,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          width: rect.w * 0.45,
          left: -rect.w * 0.45,
          transform: `translateX(${pos * rect.w * 1.45}px)`,
          background: `linear-gradient(100deg, rgba(207,250,254,0) 0%, ${colors.focusRing} 50%, rgba(207,250,254,0) 100%)`,
          opacity: 0.85,
        }}
      />
    </div>
  );
};

/** Flash highlight (teal) over a row or element. */
export const FlashHighlight: React.FC<{
  frame: number;
  rect: Rect;
  start: number;
  hold?: number;
  tone?: "teal" | "amber" | "sage";
  radius?: number;
  pad?: number;
}> = ({ frame, rect, start, hold = 80, tone = "teal", radius = 10, pad = 4 }) => {
  const inP = ramp(frame, start, start + 8, EASE.out);
  const outP = ramp(frame, start + hold, start + hold + 30);
  const o = inP * (1 - outP);
  if (o <= 0.001) return null;
  const t = { teal: [colors.teal, colors.primary], amber: [colors.amber, colors.borderAmber], sage: [colors.sage, colors.confirm] }[tone];
  const flash = 0.55 + 0.45 * (1 - ramp(frame, start, start + 22));
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x - pad,
        top: rect.y - pad,
        width: rect.w + pad * 2,
        height: rect.h + pad * 2,
        borderRadius: radius,
        background: t[0],
        border: `3px solid ${t[1]}`,
        opacity: o * flash,
        mixBlendMode: "multiply",
        pointerEvents: "none",
      }}
    />
  );
};

/** "Thu 17 Dec 11:00 • now free" tag that flips in with a soft flip. */
export const FlipTag: React.FC<{ frame: number; rect: Rect; start: number; label: string }> = ({ frame, rect, start, label }) => {
  const p = sp(frame, start, "snappy");
  const rot = (1 - p) * 90;
  return (
    <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, perspective: 800, pointerEvents: "none" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          borderRadius: radii.pill,
          background: colors.sage,
          border: `2px solid ${colors.confirm}`,
          boxShadow: shadow.soft,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          fontFamily: FONT_FAMILY,
          fontSize: 25,
          fontWeight: 700,
          color: colors.textSuccess,
          fontVariantNumeric: "tabular-nums",
          whiteSpace: "nowrap",
          opacity: clamp01(p * 2.5),
          transform: `rotateX(${rot}deg)`,
          transformOrigin: "50% 100%",
        }}
      >
        <Unlock size={24} />
        {label}
      </div>
    </div>
  );
};

/** White panel behind the pipeline chips so they read over any footage. */
export const OverlayPanel: React.FC<{
  frame: number;
  rect: Rect;
  start: number;
  title: string;
  children: React.ReactNode;
}> = ({ frame, rect, start, title, children }) => {
  const p = sp(frame, start, "soft");
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        boxSizing: "border-box",
        borderRadius: 18,
        background: colors.surface,
        border: `1.5px solid ${colors.border}`,
        boxShadow: shadow.soft,
        padding: "22px 28px",
        fontFamily: FONT_FAMILY,
        opacity: clamp01(p * 2),
        transform: `translateY(${(1 - p) * 24}px) scale(${0.96 + 0.04 * p})`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 700, color: colors.textTeal, marginBottom: 14 }}>
        <span style={{ width: 12, height: 12, borderRadius: 9999, background: colors.primary, opacity: 0.4 + pulse(frame, 60) * 0.6 }} />
        {title}
      </div>
      {children}
    </div>
  );
};
