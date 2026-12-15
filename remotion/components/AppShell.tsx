import React from "react";
import { Languages, LogOut, RotateCcw, ShieldCheck } from "lucide-react";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { APP, Rect } from "../data/demoScenario";
import { APP_SCALE } from "../theme";
import { LogoTile } from "./Logo";
import { ClinicDatePill } from "./ClinicDatePill";
import { pressScale } from "./Cursor";
import { pulse } from "../motion";

/**
 * The recreated app lives in a 1280x720 CSS-px layer scaled 1.5x to the 1920x1080 page space,
 * mirroring the real ShifaCare layout (max-w-7xl container, 7/5 column split).
 */
export const AppLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ position: "absolute", inset: 0, background: colors.canvas, overflow: "hidden" }}>
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `scale(${APP_SCALE})`,
        transformOrigin: "0 0",
        fontFamily: FONT_FAMILY,
        color: colors.textPrimary,
        fontSize: 14.5,
        lineHeight: 1.5,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {children}
    </div>
  </div>
);

export const Abs: React.FC<{ rect: Rect; style?: React.CSSProperties; children?: React.ReactNode }> = ({ rect, style, children }) => (
  <div style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, ...style }}>{children}</div>
);

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      background: colors.surface,
      border: `1px solid ${colors.border}`,
      borderRadius: 16,
      boxShadow: shadow.soft,
      ...style,
    }}
  >
    {children}
  </div>
);

export const Badge: React.FC<{
  tone?: "booked" | "cancelled" | "specialty" | "teal" | "amber";
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ tone = "specialty", children, style }) => {
  const m = {
    booked: [colors.sage, colors.textSuccess, colors.borderSage],
    cancelled: [colors.inset, colors.textMuted, colors.borderInput],
    specialty: [colors.blue, colors.textBlueDeep, colors.borderBlue],
    teal: [colors.teal, colors.textTeal, colors.borderTeal],
    amber: [colors.amber, colors.textWarning, colors.borderAmber],
  }[tone];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        borderRadius: radii.pill,
        background: m[0],
        color: m[1],
        border: `1px solid ${m[2]}`,
        padding: "2px 10px",
        fontSize: 12,
        fontWeight: 500,
        lineHeight: 1.5,
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {children}
    </span>
  );
};

export const Btn: React.FC<{
  kind?: "primary" | "confirm" | "cancel" | "secondary";
  children: React.ReactNode;
  w?: number;
  h?: number;
  frame?: number;
  clickAt?: number;
  style?: React.CSSProperties;
}> = ({ kind = "secondary", children, w, h = 36, frame = 0, clickAt, style }) => {
  const m = {
    primary: [colors.primary, colors.white, colors.primary],
    confirm: [colors.confirm, colors.white, colors.confirmBorder],
    cancel: [colors.surface, colors.textEmergency, colors.cancelBorder],
    secondary: [colors.surface, colors.textPrimary, colors.borderInput],
  }[kind];
  return (
    <div
      style={{
        width: w,
        height: h,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: "0 16px",
        borderRadius: radii.button,
        background: m[0],
        color: m[1],
        border: `1px solid ${m[2]}`,
        fontSize: 13,
        fontWeight: 600,
        whiteSpace: "nowrap",
        transform: clickAt !== undefined ? `scale(${pressScale(frame, clickAt)})` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export type HeaderUser = { name: string; role: "Patient" | "Reception" };

export const AppHeader: React.FC<{
  frame?: number;
  user?: HeaderUser | null;
  resetPulse?: boolean;
  datePillDrop?: number;
}> = ({ frame = 0, user, resetPulse = false, datePillDrop }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      top: 0,
      width: 1280,
      height: 60,
      background: colors.surface,
      borderBottom: `1px solid ${colors.border}`,
      boxShadow: shadow.soft,
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 24px",
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <LogoTile size={36} />
      <div>
        <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: -0.2, lineHeight: 1.2 }}>ShifaCare Family Clinic</div>
        <div style={{ fontSize: 12, color: colors.textMuted, lineHeight: 1.2 }}>AI appointment assistant · Islamabad</div>
      </div>
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <ClinicDatePill frame={frame} dropAt={datePillDrop} />
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          border: `1px solid ${colors.borderInput}`,
          borderRadius: radii.button,
          padding: "6px 12px",
          fontSize: 12,
          fontWeight: 600,
          color: colors.textTeal,
          background: colors.surface,
        }}
      >
        <Languages size={14} /> EN
      </div>
      {user && (
        <>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              borderRadius: 9999,
              border: `1px solid ${colors.borderBlue}`,
              background: colors.blue,
              color: colors.textBlueDeep,
              padding: "4px 12px",
              fontSize: 12,
              fontWeight: 500,
            }}
          >
            <ShieldCheck size={14} />
            {user.name}
            <span style={{ color: colors.textCaption }}>·</span>
            {user.role}
          </span>
          {user.role === "Reception" && (
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                border: `1px solid ${colors.cancelBorder}`,
                borderRadius: radii.button,
                padding: "6px 12px",
                fontSize: 12,
                fontWeight: 600,
                color: colors.textEmergency,
                background: colors.surface,
                transform: resetPulse ? `scale(${1 + pulse(frame, 70) * 0.03})` : undefined,
              }}
            >
              <RotateCcw size={14} /> Reset demo data
            </div>
          )}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              border: `1px solid ${colors.borderInput}`,
              borderRadius: radii.button,
              padding: "6px 12px",
              fontSize: 12,
              fontWeight: 500,
              background: colors.surface,
            }}
          >
            <LogOut size={14} color={colors.textMuted} /> Sign out
          </div>
        </>
      )}
    </div>
  </div>
);

export { APP };
