import React from "react";
import { ArrowLeft, ArrowRight, Lock, MoreVertical, RotateCw } from "lucide-react";
import { FONT_FAMILY, colors, shadow } from "../theme";
import { SITE_URL } from "../data/demoScenario";
import { EASE, lerp, ramp, sp } from "../motion";
import { LogoTile } from "./Logo";

export const FRAME = { x: 192, y: 64, w: 1536, chrome: 52, contentH: 864 } as const;
export const PAGE_SCALE = FRAME.w / 1920; // 0.8

/**
 * Chrome-style browser frame. `children` is laid out in PAGE space (1920x1080) and scaled to fit,
 * so overlay coordinates always match the footage (real clip or recreated UI).
 */
export const BrowserFrame: React.FC<{
  frame: number;
  entrance?: "tilt" | "none";
  children: React.ReactNode;
  /** tab title */
  title?: string;
}> = ({ frame, entrance = "none", children, title = "ShifaCare Family Clinic" }) => {
  const p = entrance === "tilt" ? sp(frame, 4, "soft") : 1;
  const tilt = (1 - p) * 16;
  const ty = (1 - p) * 90;
  const sc = lerp(0.9, 1, p);
  const op = entrance === "tilt" ? ramp(frame, 0, 14, EASE.out) : 1;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 2600, perspectiveOrigin: "50% 40%" }}>
      <div
        style={{
          position: "absolute",
          left: FRAME.x,
          top: FRAME.y,
          width: FRAME.w,
          height: FRAME.chrome + FRAME.contentH,
          borderRadius: 18,
          overflow: "hidden",
          background: colors.canvas,
          border: `1px solid ${colors.borderInput}`,
          boxShadow: shadow.soft,
          opacity: op,
          transform: `translateY(${ty}px) rotateX(${tilt}deg) scale(${sc})`,
          transformOrigin: "50% 100%",
          fontFamily: FONT_FAMILY,
        }}
      >
        {/* Chrome bar */}
        <div
          style={{
            height: FRAME.chrome,
            background: colors.inset,
            borderBottom: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            padding: "0 16px",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            {[colors.cancelBorder, colors.borderAmber, colors.borderSage].map((c) => (
              <div key={c} style={{ width: 13, height: 13, borderRadius: 9999, background: c, border: `1px solid ${colors.borderInput}` }} />
            ))}
          </div>
          <div
            style={{
              height: 36,
              padding: "0 16px 0 10px",
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              borderRadius: 10,
              fontSize: 14,
              fontWeight: 500,
              color: colors.textPrimary,
              width: 232,
              whiteSpace: "nowrap",
              overflow: "hidden",
            }}
          >
            <LogoTile size={20} style={{ borderRadius: 6 }} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{title}</span>
          </div>
          <div style={{ display: "flex", gap: 10, color: colors.textCaption }}>
            <ArrowLeft size={18} />
            <ArrowRight size={18} />
            <RotateCw size={17} />
          </div>
          <div
            style={{
              flex: 1,
              height: 34,
              borderRadius: 9999,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "0 16px",
              fontSize: 16,
              fontWeight: 500,
              color: colors.textPrimary,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            <Lock size={14} color={colors.textSuccess} />
            <span>{SITE_URL}</span>
          </div>
          <MoreVertical size={18} color={colors.textCaption} />
        </div>
        {/* Viewport */}
        <div style={{ position: "relative", width: FRAME.w, height: FRAME.contentH, overflow: "hidden", background: colors.canvas }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1920,
              height: 1080,
              transform: `scale(${PAGE_SCALE})`,
              transformOrigin: "0 0",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

/** Map a point in page space to screen space (for global overlays such as the logo morph). */
export const pageToScreen = (pt: { x: number; y: number }) => ({
  x: FRAME.x + pt.x * PAGE_SCALE,
  y: FRAME.y + FRAME.chrome + pt.y * PAGE_SCALE,
});
