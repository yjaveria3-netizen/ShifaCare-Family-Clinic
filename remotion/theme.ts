/**
 * ShifaCare design tokens (mirrors DESIGN.md). Use ONLY these values in the video.
 */

export const colors = {
  // Canvas & surfaces
  canvas: "#F8FAFC",
  surface: "#FFFFFF",
  inset: "#F1F5F9",

  // Tints
  sage: "#ECFDF5",
  teal: "#ECFEFF",
  blue: "#F0F9FF",
  amber: "#FFFBEB",
  emergency: "#FEF2F2",

  // Borders
  border: "#E2E8F0",
  borderFocus: "#0E7490",
  borderSage: "#A7F3D0",
  borderEmergency: "#FECACA",
  borderInput: "#CBD5E1",
  borderTeal: "#A5F3FC",
  borderBlue: "#BAE6FD",
  borderAmber: "#FDE68A",
  focusRing: "#CFFAFE",

  // Text
  textPrimary: "#0F172A",
  textMuted: "#475569",
  textCaption: "#64748B",
  textTeal: "#0E7490",
  textBlue: "#0284C7",
  textBlueDeep: "#0369A1",
  textSuccess: "#047857",
  textWarning: "#B45309",
  textEmergency: "#B91C1C",
  placeholder: "#94A3B8",

  // Buttons
  primary: "#0E7490",
  primaryHover: "#155E75",
  confirm: "#10B981",
  confirmBorder: "#059669",
  cancelBorder: "#FCA5A5",
  white: "#FFFFFF",

  // Chat
  bubblePatient: "#0284C7",
  bubbleAssistant: "#F1F5F9",
} as const;

export const radii = {
  card: 14,
  cardSm: 12,
  input: 10,
  button: 10,
  row: 8,
  pill: 9999,
} as const;

export const shadow = {
  soft: "0 1px 3px rgba(15, 23, 42, 0.05)",
} as const;

export const FONT_FAMILY =
  "Inter, 'Plus Jakarta Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

export const tabular: React.CSSProperties = {
  fontVariantNumeric: "tabular-nums",
};

/** Type scale in CSS px of the recreated app (the app layer is rendered at 1.5x on 1920x1080). */
export const type = {
  title: 26,
  heading: 17,
  body: 14.5,
  small: 12.5,
  badge: 12,
} as const;

/** Video-level (screen px) type scale for motion graphics scenes. */
export const vtype = {
  hero: 112,
  h1: 76,
  h2: 52,
  h3: 38,
  body: 30,
  small: 24,
  caption: 20,
} as const;

/** Page-space scale: the recreated app is authored at 1280x720 CSS px and shown at 1920x1080. */
export const APP_SCALE = 1.5;

export const VIDEO = {
  width: 1920,
  height: 1080,
  fps: 60,
  durationInFrames: 3600,
} as const;

import type React from "react";
