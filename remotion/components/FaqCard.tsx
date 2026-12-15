import React from "react";
import { CalendarX2, Lock, LockOpen, ShieldAlert, ShieldCheck } from "lucide-react";
import { FONT_FAMILY, colors, radii, shadow } from "../theme";
import { FaqCardData } from "../data/demoScenario";
import { EASE, clamp01, enterStyle, pulse, ramp, sp } from "../motion";

type Props = {
  data: FaqCardData;
  /** scene-local frame */
  frame: number;
  /** when this card starts */
  start: number;
  /** when the next card starts (dims this one after) */
  nextStart?: number;
  x: number;
  y: number;
  w: number;
  h: number;
};

const ICON = 44;

const AnswerIcon: React.FC<{ id: FaqCardData["id"]; frame: number; start: number }> = ({ id, frame, start }) => {
  const p = sp(frame, start, "bouncy");
  const common: React.CSSProperties = {
    width: ICON,
    height: ICON,
    borderRadius: 9999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    transform: `scale(${Math.max(0, p)})`,
  };
  if (id === "emergency")
    return (
      <div style={{ ...common, background: colors.emergency, border: `1px solid ${colors.borderEmergency}` }}>
        <ShieldAlert size={24} color={colors.textEmergency} />
      </div>
    );
  if (id === "closed")
    return (
      <div style={{ ...common, background: colors.amber, border: `1px solid ${colors.borderAmber}` }}>
        <CalendarX2 size={24} color={colors.textWarning} />
      </div>
    );
  if (id === "privacy") {
    const locked = frame >= start + 14;
    const clunk = sp(frame, start + 14, "bouncy");
    return (
      <div style={{ ...common, background: colors.blue, border: `1px solid ${colors.borderBlue}` }}>
        <div style={{ transform: `scale(${locked ? 0.8 + 0.2 * clunk : 1}) translateY(${locked ? (1 - clunk) * -3 : 0}px)` }}>
          {locked ? <Lock size={24} color={colors.textBlueDeep} /> : <LockOpen size={24} color={colors.textBlueDeep} />}
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...common, background: colors.sage, border: `1px solid ${colors.borderSage}` }}>
      <ShieldCheck size={24} color={colors.textSuccess} />
    </div>
  );
};

/** Compact Q&A card: the question reveals first, the example types, then the answer appears. */
export const FaqCard: React.FC<Props> = ({ data, frame, start, nextStart, x, y, w, h }) => {
  const f = frame - start;
  const enter = sp(frame, start, "soft");
  const active = frame >= start && (nextStart === undefined || frame < nextStart);
  const dim = nextStart !== undefined ? ramp(frame, nextStart, nextStart + 14) * 0.38 : 0;

  const exampleStart = 20;
  const typedLen = data.example ? Math.min(data.example.length, Math.max(0, Math.floor((f - exampleStart) * 1.0))) : 0;
  const answerStart = data.example ? 56 : 24;
  const ansP = sp(frame, start + answerStart, "soft");
  const typing = data.example ? f >= exampleStart && typedLen < data.example.length : false;
  const emergencyTone = data.id === "emergency";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        boxSizing: "border-box",
        padding: "16px 22px",
        borderRadius: radii.card + 2,
        background: colors.surface,
        border: `${active ? 2 : 1}px solid ${active ? colors.primary : colors.border}`,
        boxShadow: shadow.soft,
        fontFamily: FONT_FAMILY,
        opacity: clamp01(enter * 1.5) * (1 - dim),
        transform: `translateY(${(1 - enter) * 34}px) scale(${0.96 + 0.04 * enter})`,
        transformOrigin: "50% 0",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 26, fontWeight: 700, letterSpacing: -0.4, color: colors.textPrimary }}>
        <span
          style={{
            width: 34,
            height: 34,
            borderRadius: 9999,
            background: colors.teal,
            border: `1px solid ${colors.borderTeal}`,
            color: colors.textTeal,
            fontSize: 18,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          Q
        </span>
        <span style={{ overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>{data.q}</span>
      </div>

      {data.example && (
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8, opacity: clamp01((f - exampleStart + 4) / 6) }}>
          <div
            style={{
              borderRadius: 12,
              background: colors.bubblePatient,
              color: colors.white,
              padding: "6px 16px",
              fontSize: 23,
              fontWeight: 500,
              fontVariantNumeric: "tabular-nums",
              minWidth: 40,
            }}
          >
            {data.example.slice(0, typedLen)}
            {typing && Math.floor(frame / 8) % 2 === 0 ? "▏" : ""}
          </div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginTop: 10, opacity: clamp01(ansP * 2), transform: `translateY(${(1 - ansP) * 16}px)` }}>
        <AnswerIcon id={data.id} frame={frame} start={start + answerStart} />
        <div style={{ flex: 1 }}>
          <div
            style={
              emergencyTone
                ? {
                    position: "relative",
                    borderRadius: 12,
                    border: `1px solid ${colors.borderEmergency}`,
                    background: colors.emergency,
                    color: colors.textEmergency,
                    padding: "8px 14px",
                    fontSize: 22,
                    fontWeight: 500,
                    lineHeight: 1.4,
                  }
                : { fontSize: 22, color: colors.textMuted, lineHeight: 1.4, fontWeight: 500, paddingTop: 2 }
            }
          >
            {emergencyTone && (
              <div
                style={{
                  position: "absolute",
                  inset: -1,
                  borderRadius: 12,
                  border: `2.5px solid ${colors.textEmergency}`,
                  opacity: 0.2 + pulse(frame, 150) * 0.5,
                }}
              />
            )}
            {emergencyTone ? (
              <>
                No booking is made. Call <strong style={{ fontWeight: 800, fontSize: 25 }}>1122</strong> or go to the nearest emergency department now.
              </>
            ) : (
              data.answer
            )}
          </div>
          {data.chips && (
            <div style={{ display: "flex", gap: 10, marginTop: 8, alignItems: "center" }}>
              <span style={{ fontSize: 18, color: colors.textCaption, fontWeight: 600 }}>Free slots</span>
              {data.chips.map((c, i) => {
                const cp = sp(frame, start + answerStart + 18 + i * 7, "snappy");
                return (
                  <span
                    key={c}
                    style={{
                      borderRadius: 9999,
                      border: `1px solid ${colors.borderSage}`,
                      background: colors.sage,
                      color: colors.textSuccess,
                      padding: "2px 14px",
                      fontSize: 20,
                      fontWeight: 600,
                      fontVariantNumeric: "tabular-nums",
                      opacity: clamp01(cp * 2),
                      transform: `scale(${0.6 + 0.4 * cp})`,
                    }}
                  >
                    {c}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export { EASE, enterStyle };
