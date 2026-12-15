import React from "react";
import { Mic, Send } from "lucide-react";
import { colors, radii } from "../theme";
import { APP } from "../data/demoScenario";
import { Abs } from "./AppShell";
import { pressScale } from "./Cursor";
import { pulse, ramp, typedChars, TypingSchedule } from "../motion";

type Props = {
  frame: number;
  text: string;
  schedule: TypingSchedule;
  placeholder: string;
  /** when focus starts (ring turns teal) */
  focusAt: number;
  /** frame the message is sent (Enter pressed). Input clears after this. */
  sentAt: number;
  /** keep input focused after sent */
  keepFocus?: boolean;
};

/**
 * Chat input: variable keystroke timing, one mid-sentence pause, blinking caret,
 * subtle send-button pulse before Enter. All coordinates match APP.chatInput / chatSend.
 */
export const TypingInput: React.FC<Props> = ({ frame, text, schedule, placeholder, focusAt, sentAt, keepFocus = true }) => {
  const sent = frame >= sentAt;
  const n = sent ? 0 : typedChars(frame, schedule);
  const shown = text.slice(0, n);
  const focused = frame >= focusAt && (keepFocus || !sent);
  const hasText = n > 0;
  const caretOn = focused && Math.floor(frame / 18) % 2 === 0;
  const preSend = ramp(frame, sentAt - 26, sentAt - 2);
  const sendPulse = !sent && hasText ? preSend * pulse(frame, 22) : 0;
  const press = pressScale(frame, sentAt);

  return (
    <>
      <Abs rect={APP.chatInput}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: radii.input,
            background: colors.surface,
            border: focused ? `1.5px solid ${colors.borderFocus}` : `1px solid ${colors.borderInput}`,
            boxShadow: focused ? `0 0 0 3px ${colors.focusRing}` : undefined,
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            fontSize: 14.5,
            overflow: "hidden",
            whiteSpace: "nowrap",
          }}
        >
          {hasText ? (
            <span style={{ color: colors.textPrimary }}>{shown}</span>
          ) : (
            <span style={{ color: colors.placeholder }}>{placeholder}</span>
          )}
          <span
            style={{
              display: "inline-block",
              width: 1.5,
              height: 20,
              marginLeft: 1,
              background: colors.textPrimary,
              opacity: caretOn && hasText ? 1 : 0,
            }}
          />
        </div>
      </Abs>
      <Abs rect={APP.chatMic}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: radii.input,
            border: `1px solid ${colors.borderInput}`,
            background: colors.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: colors.textMuted,
          }}
        >
          <Mic size={18} />
        </div>
      </Abs>
      <Abs rect={APP.chatSend}>
        <div style={{ position: "relative", width: "100%", height: "100%" }}>
          <div
            style={{
              position: "absolute",
              inset: -5,
              borderRadius: 14,
              border: `2px solid ${colors.borderTeal}`,
              opacity: sendPulse,
              transform: `scale(${1 + sendPulse * 0.12})`,
            }}
          />
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: radii.button,
              background: hasText ? colors.primary : colors.border,
              border: `1px solid ${hasText ? colors.primary : colors.border}`,
              color: hasText ? colors.white : colors.placeholder,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${press * (1 + sendPulse * 0.06)})`,
            }}
          >
            <Send size={18} />
          </div>
        </div>
      </Abs>
    </>
  );
};
