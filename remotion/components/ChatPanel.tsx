import React from "react";
import { MessageSquare } from "lucide-react";
import { colors } from "../theme";
import { APP } from "../data/demoScenario";
import { Abs, Badge, Card } from "./AppShell";
import { enterStyle } from "../motion";

/**
 * Chat panel shell: header, quick prompts and the thread area. The input row is drawn by
 * <TypingInput/> on top (absolute positions share APP.* rects).
 */
export const ChatPanel: React.FC<{
  frame: number;
  entryAt?: number;
  children?: React.ReactNode;
  showPrompts?: boolean;
  /** thread scroll offset in CSS px (emulates the chat auto-scroll) */
  scroll?: number;
}> = ({ frame, entryAt = -30, children, showPrompts = true, scroll = 0 }) => (
  <>
    <Abs rect={APP.chat} style={enterStyle(frame, entryAt, "soft", 0) as React.CSSProperties}>
      <Card style={{ width: "100%", height: "100%", overflow: "hidden" }}>
        <div
          style={{
            height: 60,
            boxSizing: "border-box",
            padding: "0 20px",
            borderBottom: `1px solid ${colors.border}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, lineHeight: 1.3 }}>Appointment assistant</div>
            <div style={{ fontSize: 12, color: colors.textMuted }}>Book, reschedule or cancel by chatting</div>
          </div>
          <Badge tone="teal">Confirmation required</Badge>
        </div>
        {showPrompts && (
          <div
            style={{
              height: 38,
              boxSizing: "border-box",
              padding: "0 20px",
              background: colors.inset,
              borderBottom: `1px solid ${colors.border}`,
              display: "flex",
              alignItems: "center",
              gap: 6,
              overflow: "hidden",
            }}
          >
            {["Show my appointments", "Move my appointment", "Book a dentist visit", "Cancel my booking"].map((t) => (
              <span
                key={t}
                style={{
                  borderRadius: 9999,
                  border: `1px solid ${colors.borderInput}`,
                  background: colors.surface,
                  padding: "2px 12px",
                  fontSize: 12,
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                {t}
              </span>
            ))}
          </div>
        )}
        {/* input divider */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, borderTop: `1px solid ${colors.border}` }} />
      </Card>
    </Abs>
    <Abs rect={APP.thread} style={{ overflow: "hidden" }}>
      <div
        style={{
          padding: "14px 16px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          transform: `translateY(${-scroll}px)`,
        }}
      >
        {children}
      </div>
    </Abs>
  </>
);

export const WelcomeCard: React.FC<{ frame: number; start: number; name: string; text: string }> = ({ frame, start, name, text }) => (
  <div
    style={{
      borderRadius: 12,
      border: `1px solid ${colors.border}`,
      background: colors.inset,
      padding: 16,
      fontSize: 14.5,
      ...enterStyle(frame, start, "soft", 16),
    }}
  >
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, color: colors.textTeal, marginBottom: 4 }}>
      <MessageSquare size={16} /> Assalam o Alaikum, {name}!
    </div>
    <div style={{ color: colors.textMuted }}>{text}</div>
  </div>
);
