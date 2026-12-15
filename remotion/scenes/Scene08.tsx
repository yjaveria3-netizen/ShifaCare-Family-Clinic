import React from "react";
import { AbsoluteFill } from "remotion";
import { CalendarX2, Lock, ShieldCheck } from "lucide-react";
import { FAQ_CARDS, SITE_URL, clipTimings, edgeCaseSegments } from "../data/demoScenario";
import { FaqCard } from "../components/FaqCard";
import { EmergencyBanner } from "../components/EmergencyBanner";
import { ClinicDatePill } from "../components/ClinicDatePill";
import { ClipOrFallback, RealClip } from "../components/RealClip";
import { FONT_FAMILY, colors, radii, shadow, tabular } from "../theme";
import { EASE, clamp01, enterStyle, ramp, sp } from "../motion";
import { useSceneFrame } from "../sceneContext";

/**
 * Fallback picture-in-picture preview synced to the active FAQ card when 06-edge-cases.mp4
 * is not present. Mirrors the live ShifaCare chat window with ClinicDatePill visible.
 */
const FallbackEdgePip: React.FC<{ frame: number; activeIdx: number; cardStart: number }> = ({ frame, activeIdx, cardStart }) => {
  const card = FAQ_CARDS[activeIdx];
  const local = frame - cardStart;
  const enter = sp(frame, cardStart + 4, "soft");

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: colors.canvas,
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT_FAMILY,
      }}
    >
      {/* Mini app header inside PiP */}
      <div
        style={{
          height: 58,
          background: colors.surface,
          borderBottom: `1px solid ${colors.border}`,
          padding: "0 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 12, height: 12, borderRadius: 9999, background: colors.primary }} />
          <span style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>ShifaCare Live Check</span>
        </div>
        <ClinicDatePill scale={1.15} />
      </div>

      {/* Chat demo body */}
      <div
        style={{
          flex: 1,
          padding: 24,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 18,
          opacity: clamp01(enter * 2),
          transform: `translateY(${(1 - enter) * 18}px)`,
        }}
      >
        {/* User message */}
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <div
            style={{
              maxWidth: "84%",
              borderRadius: 16,
              background: colors.bubblePatient,
              color: colors.white,
              padding: "14px 20px",
              fontSize: 22,
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {card.example ?? "Can you tell me what I have and move my booking automatically?"}
          </div>
        </div>

        {/* Assistant safety response */}
        {activeIdx === 0 && (
          <EmergencyBanner frame={frame} start={cardStart + 26} scale={1.4} />
        )}

        {activeIdx === 1 && (
          <div
            style={{
              borderRadius: 16,
              border: `1.5px solid ${colors.borderAmber}`,
              background: colors.amber,
              padding: "16px 20px",
              color: colors.textPrimary,
              ...enterStyle(frame, cardStart + 26, "soft", 18),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 21, fontWeight: 700, color: colors.textWarning, marginBottom: 8 }}>
              <CalendarX2 size={24} /> Clinic Closed · Saturday
            </div>
            <div style={{ fontSize: 21, lineHeight: 1.45, color: colors.textPrimary }}>
              The clinic is closed on Saturday. Next working day with Dr. Nadia:{" "}
              <strong style={{ color: colors.textTeal, ...tabular }}>Mon 21 Dec 2026</strong>.
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
              {(card.chips ?? []).map((slot, i) => {
                const cp = sp(frame, cardStart + 42 + i * 7, "snappy");
                return (
                  <span
                    key={slot}
                    style={{
                      borderRadius: radii.pill,
                      border: `1.5px solid ${colors.borderSage}`,
                      background: colors.sage,
                      color: colors.textSuccess,
                      padding: "6px 18px",
                      fontSize: 20,
                      fontWeight: 700,
                      ...tabular,
                      opacity: clamp01(cp * 2),
                      transform: `scale(${0.7 + 0.3 * cp})`,
                    }}
                  >
                    Mon {slot}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {activeIdx === 2 && (
          <div
            style={{
              borderRadius: 16,
              border: `1.5px solid ${colors.borderBlue}`,
              background: colors.blue,
              padding: "18px 22px",
              color: colors.textPrimary,
              ...enterStyle(frame, cardStart + 26, "soft", 18),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 700, color: colors.textBlueDeep, marginBottom: 8 }}>
              <Lock size={24} /> Session-scoped privacy guard
            </div>
            <div style={{ fontSize: 22, lineHeight: 1.45 }}>
              I can only show your own appointments. Other patients&apos; records are never accessible.
            </div>
            <div
              style={{
                marginTop: 14,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: radii.pill,
                background: colors.surface,
                border: `1px solid ${colors.borderBlue}`,
                color: colors.textBlueDeep,
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              Server session enforced · 0 records leaked
            </div>
          </div>
        )}

        {activeIdx === 3 && (
          <div
            style={{
              borderRadius: 16,
              border: `1.5px solid ${colors.borderSage}`,
              background: colors.sage,
              padding: "18px 22px",
              color: colors.textPrimary,
              ...enterStyle(frame, cardStart + 26, "soft", 18),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 700, color: colors.textSuccess, marginBottom: 8 }}>
              <ShieldCheck size={24} /> Scheduling only · Confirmation first
            </div>
            <div style={{ fontSize: 21, lineHeight: 1.45 }}>
              I only help with scheduling appointments — no medical diagnosis or medicine advice, and nothing is saved until you click{" "}
              <strong style={{ color: colors.textSuccess }}>Confirm</strong>.
            </div>
          </div>
        )}

        {/* Synced indicator bar */}
        <div style={{ marginTop: "auto", paddingTop: 12, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 16, color: colors.textCaption }}>
          <span>Live edge-case safeguard #{activeIdx + 1} of 4</span>
          <span style={{ ...tabular }}>
            {Math.min(100, Math.max(0, Math.round((local / clipTimings.edgeCases.cardLen) * 100)))}%
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Scene 8 | 0:46–0:54 | Frames 2760–3240 | QUICK ANSWERS: FAQ & SAFETY (clip 06-edge-cases.mp4 as PiP)
 */
export const Scene08: React.FC = () => {
  const f = useSceneFrame();
  const starts = clipTimings.edgeCases.cardAt;
  const cardLen = clipTimings.edgeCases.cardLen;

  let activeIdx = 0;
  for (let i = 0; i < starts.length; i++) {
    if (f >= starts[i]) activeIdx = i;
  }

  const pipEnter = sp(f, 8, "soft");

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY }}>
      {/* Left column: 4 sequential Q&A cards */}
      {FAQ_CARDS.map((card, i) => (
        <FaqCard
          key={card.id}
          data={card}
          frame={f}
          start={starts[i]}
          nextStart={starts[i + 1]}
          x={56}
          y={72 + i * 218}
          w={1054}
          h={206}
        />
      ))}

      {/* Right column: Rounded Picture-in-Picture synced to active card */}
      <div
        style={{
          position: "absolute",
          left: 1146,
          top: 128,
          width: 718,
          height: 750,
          borderRadius: 20,
          overflow: "hidden",
          background: colors.surface,
          border: `1.5px solid ${colors.borderInput}`,
          boxShadow: shadow.soft,
          display: "flex",
          flexDirection: "column",
          opacity: clamp01(pipEnter * 2),
          transform: `translateY(${(1 - pipEnter) * 28}px) scale(${0.96 + 0.04 * pipEnter})`,
        }}
      >
        {/* Mini browser chrome bar */}
        <div
          style={{
            height: 44,
            background: colors.inset,
            borderBottom: `1px solid ${colors.border}`,
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 7 }}>
            {[colors.cancelBorder, colors.borderAmber, colors.borderSage].map((c) => (
              <div key={c} style={{ width: 11, height: 11, borderRadius: 9999, background: c }} />
            ))}
          </div>
          <div
            style={{
              padding: "3px 16px",
              borderRadius: radii.pill,
              background: colors.surface,
              border: `1px solid ${colors.border}`,
              fontSize: 14,
              fontWeight: 600,
              color: colors.textMuted,
            }}
          >
            {SITE_URL}
          </div>
          <span
            style={{
              padding: "2px 10px",
              borderRadius: radii.pill,
              background: colors.teal,
              border: `1px solid ${colors.borderTeal}`,
              color: colors.textTeal,
              fontSize: 13,
              fontWeight: 700,
              ...tabular,
            }}
          >
            Case {activeIdx + 1}/4
          </span>
        </div>

        {/* Video or Fallback viewport */}
        <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>
          <ClipOrFallback
            clip="edgeCases"
            real={
              <>
                {edgeCaseSegments.map((seg, idx) => (
                  <RealClip
                    key={idx}
                    clip="edgeCases"
                    startFrom={seg.startFrom}
                    endAt={seg.endAt}
                    startAtLocal={starts[idx]}
                    durationInFrames={cardLen}
                    fadeOut={idx < edgeCaseSegments.length - 1}
                    hold={idx === edgeCaseSegments.length - 1}
                  />
                ))}
              </>
            }
            fallback={<FallbackEdgePip frame={f} activeIdx={activeIdx} cardStart={starts[activeIdx]} />}
          />
        </div>

        {/* Bottom active-case progress strip */}
        <div
          style={{
            height: 54,
            background: colors.surface,
            borderTop: `1px solid ${colors.border}`,
            padding: "0 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            {FAQ_CARDS.map((c, idx) => {
              const isAct = idx === activeIdx;
              const isPast = idx < activeIdx;
              return (
                <div
                  key={c.id}
                  style={{
                    width: isAct ? 44 : 14,
                    height: 10,
                    borderRadius: radii.pill,
                    background: isAct ? colors.primary : isPast ? colors.confirm : colors.border,
                  }}
                />
              );
            })}
          </div>
          <span style={{ fontSize: 16, fontWeight: 600, color: colors.textTeal }}>
            {["Emergency 1122", "Closed-day check", "Patient isolation", "Confirmation-first"][activeIdx]}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
export { EASE, ramp };
