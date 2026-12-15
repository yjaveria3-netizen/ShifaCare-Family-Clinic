import React from "react";
import { CalendarCheck2, Check, X } from "lucide-react";
import { colors } from "../theme";
import { Badge, Btn } from "./AppShell";
import { enterStyle } from "../motion";

type Props = {
  frame: number;
  start: number;
  /** frame where Confirm is pressed (button press-down) */
  clickAt?: number;
  lead?: string;
  question?: string;
  action?: string;
  doctor?: string;
  specialty?: string;
  oldSlot?: string;
  newSlot: string;
  hint?: string;
  style?: React.CSSProperties;
};

/** Sage confirmation card — mirrors the real in-chat card (#ECFDF5, 1.5px #10B981). */
export const ConfirmationCard: React.FC<Props> = ({
  frame,
  start,
  clickAt,
  lead,
  question,
  action = "Reschedule",
  doctor = "Dr. Nadia Rehman",
  specialty = "General Physician",
  oldSlot,
  newSlot,
  style,
}) => {
  const saving = clickAt !== undefined && frame >= clickAt + 2;
  return (
    <div
      style={{
        borderRadius: 12,
        border: `1.5px solid ${colors.confirm}`,
        background: colors.sage,
        padding: 16,
        color: colors.textPrimary,
        transformOrigin: "0 0",
        ...enterStyle(frame, start, "soft", 16),
        ...style,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            borderRadius: 9999,
            border: `1px solid ${colors.borderSage}`,
            background: colors.surface,
            color: colors.textSuccess,
            padding: "2px 10px",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          <CalendarCheck2 size={14} /> Awaiting confirmation · {action}
        </span>
        <Badge tone="specialty">
          {doctor} · {specialty}
        </Badge>
      </div>
      <p style={{ margin: "0 0 12px", fontSize: 14.5, fontWeight: 500, lineHeight: 1.5 }}>
        {lead && <span style={{ color: colors.textSuccess, fontWeight: 600 }}>{lead} </span>}
        {question}
      </p>
      <div style={{ display: "grid", gridTemplateColumns: oldSlot ? "1fr 1fr" : "1fr", gap: 10, marginBottom: 14, fontSize: 12 }}>
        {oldSlot && (
          <div style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.surface, padding: "8px 12px" }}>
            <span style={{ display: "block", fontSize: 11, fontWeight: 500, color: colors.textCaption }}>Current slot</span>
            <span style={{ display: "block", marginTop: 2, fontWeight: 600 }}>{oldSlot}</span>
          </div>
        )}
        <div style={{ borderRadius: 8, border: `1px solid ${colors.borderSage}`, background: colors.surface, padding: "8px 12px" }}>
          <span style={{ display: "block", fontSize: 11, fontWeight: 500, color: colors.textSuccess }}>New slot</span>
          <span style={{ display: "block", marginTop: 2, fontWeight: 600 }}>{newSlot}</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Btn kind="confirm" h={40} frame={frame} clickAt={clickAt} style={{ fontSize: 13, opacity: saving ? 0.85 : 1 }}>
          <Check size={14} /> {saving ? "Saving..." : "Confirm"}
        </Btn>
        <Btn kind="cancel" h={40} style={{ fontSize: 13 }}>
          <X size={14} /> Cancel, leave it
        </Btn>
        <span style={{ fontSize: 11, color: colors.textMuted }}>or reply "yes" / "no"</span>
      </div>
    </div>
  );
};
