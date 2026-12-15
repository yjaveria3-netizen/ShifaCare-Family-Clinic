import React from "react";
import { CalendarCheck2, Loader2, ShieldAlert, ShieldX } from "lucide-react";
import { colors } from "../theme";
import { enterStyle, pulse, shakeX, sp } from "../motion";

type Variant = "patient" | "assistant" | "loading" | "conflict" | "success" | "emergency";

type Props = {
  frame: number;
  start: number;
  variant: Variant;
  children?: React.ReactNode;
  text?: string;
  maxWidth?: string | number;
  style?: React.CSSProperties;
  /** frame at which the conflict card shakes (default = start) */
  shakeAt?: number;
  /** highlight the main sentence in amber (conflict) */
  highlight?: boolean;
};

/** Three pulsing typing dots. */
export const TypingDots: React.FC<{ frame: number }> = ({ frame }) => (
  <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
    {[0, 1, 2].map((i) => {
      const p = pulse(frame, 28, -i * 6);
      return (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: 9999,
            background: colors.primary,
            opacity: 0.35 + p * 0.65,
            transform: `translateY(${-p * 3}px)`,
          }}
        />
      );
    })}
  </span>
);

/** Text with a shimmer sweep across it (loading state). */
export const ShimmerText: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => {
  const pos = ((frame % 70) / 70) * 260 - 80;
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(100deg, ${colors.textMuted} 0%, ${colors.textMuted} ${pos - 18}%, ${colors.textTeal} ${pos}%, ${colors.textMuted} ${pos + 18}%, ${colors.textMuted} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        WebkitTextFillColor: "transparent",
      }}
    >
      {children}
    </span>
  );
};

export const ChatBubble: React.FC<Props> = ({
  frame,
  start,
  variant,
  children,
  text,
  maxWidth,
  style,
  shakeAt,
  highlight = true,
}) => {
  const e = enterStyle(frame, start, "soft", 16);
  const content = children ?? text;

  if (variant === "patient") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end", ...e, transformOrigin: "100% 100%" }}>
        <div
          style={{
            maxWidth: maxWidth ?? "82%",
            borderRadius: 12,
            background: colors.bubblePatient,
            color: colors.white,
            padding: "10px 16px",
            fontSize: 14.5,
            lineHeight: 1.5,
            ...style,
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  if (variant === "loading") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-start", ...e, transformOrigin: "0 100%" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            borderRadius: 12,
            border: `1px solid ${colors.border}`,
            background: colors.bubbleAssistant,
            padding: "10px 16px",
            fontSize: 13,
            fontWeight: 500,
            color: colors.textMuted,
            ...style,
          }}
        >
          <Loader2 size={15} color={colors.primary} style={{ transform: `rotate(${frame * 9}deg)` }} />
          <ShimmerText frame={frame}>{content}</ShimmerText>
          <TypingDots frame={frame} />
        </div>
      </div>
    );
  }

  if (variant === "emergency") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-start", ...e }}>
        <div
          style={{
            maxWidth: maxWidth ?? "88%",
            borderRadius: 12,
            border: `1px solid ${colors.borderEmergency}`,
            background: colors.emergency,
            color: colors.textEmergency,
            padding: "12px 16px",
            fontSize: 14.5,
            ...style,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600, marginBottom: 4 }}>
            <ShieldAlert size={16} /> Emergency
          </div>
          {content}
        </div>
      </div>
    );
  }

  if (variant === "conflict") {
    const sx = shakeX(frame, shakeAt ?? start, 8, 3, 26);
    return (
      <div style={{ display: "flex", justifyContent: "flex-start", ...e, transform: `${e.transform} translateX(${sx}px)` }}>
        <div
          style={{
            maxWidth: maxWidth ?? "88%",
            borderRadius: 12,
            border: `1.5px solid ${colors.borderAmber}`,
            background: colors.amber,
            color: colors.textPrimary,
            padding: "12px 16px",
            fontSize: 14.5,
            ...style,
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  if (variant === "success") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-start", ...e }}>
        <div
          style={{
            maxWidth: maxWidth ?? "90%",
            borderRadius: 12,
            border: `1px solid ${colors.borderSage}`,
            background: colors.sage,
            color: colors.textSuccess,
            padding: "10px 16px",
            fontSize: 14.5,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 8,
            ...style,
          }}
        >
          <CalendarCheck2 size={16} style={{ flexShrink: 0 }} />
          <span>{content}</span>
        </div>
      </div>
    );
  }

  // assistant
  return (
    <div style={{ display: "flex", justifyContent: "flex-start", ...e, transformOrigin: "0 100%" }}>
      <div
        style={{
          maxWidth: maxWidth ?? "86%",
          borderRadius: 12,
          border: `1px solid ${colors.border}`,
          background: colors.bubbleAssistant,
          color: colors.textPrimary,
          padding: "10px 16px",
          fontSize: 14.5,
          lineHeight: 1.5,
          ...style,
        }}
      >
        {content}
      </div>
    </div>
  );
};

/** Small blocked-shield that shakes when a conflict appears. */
export const BlockedShield: React.FC<{ frame: number; start: number; size?: number }> = ({ frame, start, size = 22 }) => {
  const p = sp(frame, start, "snappy");
  return (
    <span
      style={{
        display: "inline-flex",
        transform: `translateX(${shakeX(frame, start, 6, 3, 24)}px) scale(${0.6 + 0.4 * p})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      <ShieldX size={size} color={colors.textWarning} />
    </span>
  );
};
