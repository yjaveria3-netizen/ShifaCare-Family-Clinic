import React from "react";
import { FONT_FAMILY, colors, shadow } from "../theme";
import { EASE, clamp01, pulse, ramp, sp } from "../motion";

/** Expanding click ring + dot at (x, y) in page space. */
export const ClickRipple: React.FC<{
  frame: number;
  at: number;
  x: number;
  y: number;
  color?: string;
  size?: number;
  dur?: number;
}> = ({ frame, at, x, y, color = colors.primary, size = 74, dur = 30 }) => {
  const f = frame - at;
  if (f < 0 || f > dur) return null;
  const t = EASE.out(f / dur);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: -size / 2,
          top: -size / 2,
          width: size,
          height: size,
          borderRadius: 9999,
          border: `3px solid ${color}`,
          opacity: (1 - t) * 0.9,
          transform: `scale(${0.25 + t * 0.95})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: -9,
          top: -9,
          width: 18,
          height: 18,
          borderRadius: 9999,
          background: color,
          opacity: (1 - clamp01(f / 14)) * 0.6,
          transform: `scale(${1 + f / 20})`,
        }}
      />
    </div>
  );
};

/** Soft teal focus ring that pulses on the element in focus; the rest of the screen dims ~6%. */
export const SpotlightRing: React.FC<{
  frame: number;
  rect: { x: number; y: number; w: number; h: number };
  start: number;
  end: number;
  pad?: number;
  radius?: number;
  dim?: number;
  color?: string;
}> = ({ frame, rect, start, end, pad = 12, radius = 14, dim = 0.06, color = colors.primary }) => {
  const inP = ramp(frame, start, start + 14, EASE.out);
  const outP = ramp(frame, end, end + 14, EASE.in);
  const o = inP * (1 - outP);
  if (o <= 0.001) return null;
  const ph = pulse(frame, 54);
  return (
    <>
      <div
        style={{
          position: "absolute",
          left: rect.x - pad,
          top: rect.y - pad,
          width: rect.w + pad * 2,
          height: rect.h + pad * 2,
          borderRadius: radius,
          border: `3px solid ${color}`,
          boxShadow: `0 0 0 4000px rgba(15, 23, 42, ${dim})`,
          opacity: o,
          transform: `scale(${1 + (1 - inP) * 0.06})`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: rect.x - pad,
          top: rect.y - pad,
          width: rect.w + pad * 2,
          height: rect.h + pad * 2,
          borderRadius: radius,
          border: `3px solid ${colors.borderTeal}`,
          opacity: o * (1 - ph) * 0.9,
          transform: `scale(${1 + ph * 0.07})`,
          pointerEvents: "none",
        }}
      />
    </>
  );
};

/** Pulsing ring without the dim (for chips etc.). */
export const PulseRing: React.FC<{
  frame: number;
  rect: { x: number; y: number; w: number; h: number };
  start: number;
  end: number;
  pad?: number;
  radius?: number;
  color?: string;
}> = ({ frame, rect, start, end, pad = 8, radius = 14, color = colors.primary }) => {
  const o = ramp(frame, start, start + 10) * (1 - ramp(frame, end, end + 10));
  if (o <= 0.001) return null;
  const ph = pulse(frame, 42);
  return (
    <div
      style={{
        position: "absolute",
        left: rect.x - pad,
        top: rect.y - pad,
        width: rect.w + pad * 2,
        height: rect.h + pad * 2,
        borderRadius: radius,
        border: `3px solid ${color}`,
        opacity: o * (0.55 + 0.45 * (1 - ph)),
        transform: `scale(${1 + ph * 0.05})`,
        pointerEvents: "none",
      }}
    />
  );
};

type CalloutProps = {
  frame: number;
  start: number;
  end?: number;
  /** label box top-left, page space */
  x: number;
  y: number;
  label: string;
  sub?: string;
  /** arrow target point (page space). Omit for label-only. */
  target?: { x: number; y: number };
  tone?: "teal" | "amber" | "sage" | "blue";
  size?: number;
  icon?: React.ReactNode;
  /** arrow starts from this side of the label */
  from?: "left" | "right" | "top" | "bottom";
};

const TONES = {
  teal: { bg: colors.surface, border: colors.primary, text: colors.textTeal, arrow: colors.primary },
  amber: { bg: colors.amber, border: colors.borderAmber, text: colors.textWarning, arrow: colors.textWarning },
  sage: { bg: colors.sage, border: colors.borderSage, text: colors.textSuccess, arrow: colors.textSuccess },
  blue: { bg: colors.blue, border: colors.borderBlue, text: colors.textBlueDeep, arrow: colors.textBlue },
};

/** Animated label + curved arrow callout, in page space. */
export const Callout: React.FC<CalloutProps> = ({
  frame,
  start,
  end,
  x,
  y,
  label,
  sub,
  target,
  tone = "teal",
  size = 30,
  icon,
  from = "bottom",
}) => {
  const p = sp(frame, start, "snappy");
  const outP = end !== undefined ? ramp(frame, end, end + 12, EASE.in) : 0;
  const o = clamp01(p * 1.8) * (1 - outP);
  if (o <= 0.001) return null;
  const t = TONES[tone];
  const boxW = Math.max(label.length * size * 0.56 + 70, 200);
  const boxH = size * 1.9 + (sub ? size * 0.9 : 0);

  let arrow: React.ReactNode = null;
  if (target) {
    const sx = from === "left" ? x : from === "right" ? x + boxW : x + boxW / 2;
    const sy = from === "top" ? y : from === "bottom" ? y + boxH : y + boxH / 2;
    const mx = (sx + target.x) / 2 + (target.y - sy) * 0.18;
    const my = (sy + target.y) / 2 - (target.x - sx) * 0.18;
    const d = `M ${sx} ${sy} Q ${mx} ${my} ${target.x} ${target.y}`;
    const draw = ramp(frame, start + 8, start + 28, EASE.out);
    const ang = Math.atan2(target.y - my, target.x - mx);
    const hs = 15;
    const head = `M ${target.x - Math.cos(ang - 0.5) * hs} ${target.y - Math.sin(ang - 0.5) * hs} L ${target.x} ${target.y} L ${target.x - Math.cos(ang + 0.5) * hs} ${target.y - Math.sin(ang + 0.5) * hs}`;
    arrow = (
      <svg
        style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, overflow: "visible", pointerEvents: "none", opacity: o }}
        width={1920}
        height={1080}
      >
        <path d={d} fill="none" stroke={t.arrow} strokeWidth={4} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} />
        <path d={head} fill="none" stroke={t.arrow} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={draw > 0.95 ? 1 : 0} />
      </svg>
    );
  }

  return (
    <>
      {arrow}
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          minWidth: boxW,
          padding: `${size * 0.4}px ${size * 0.7}px`,
          borderRadius: 16,
          background: t.bg,
          border: `2px solid ${t.border}`,
          boxShadow: shadow.soft,
          fontFamily: FONT_FAMILY,
          color: t.text,
          opacity: o,
          transform: `translateY(${(1 - p) * 20}px) scale(${0.94 + 0.06 * p})`,
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: size, fontWeight: 700, letterSpacing: -0.3, whiteSpace: "nowrap" }}>
          {icon}
          {label}
        </div>
        {sub && <div style={{ fontSize: size * 0.62, fontWeight: 500, color: colors.textMuted, marginTop: 4 }}>{sub}</div>}
      </div>
    </>
  );
};
