import React from "react";
import { AbsoluteFill } from "remotion";
import { Cpu, Database, Globe, Lock, ShieldCheck, Sparkles } from "lucide-react";
import {
  BACKEND_CHECK_MS,
  GROQ_BADGE_LABEL,
  HOW_STEPS,
  SITE_URL,
  TAGLINE_LINE_1,
  TAGLINE_LINE_2,
} from "../data/demoScenario";
import { Logo } from "../components/Logo";
import { KineticText } from "../components/KineticText";
import { DrawnCheck } from "../components/SuccessBurst";
import { ClickRipple } from "../components/Overlays";
import { FONT_FAMILY, colors, radii, shadow, tabular } from "../theme";
import { EASE, clamp01, enterStyle, pulse, ramp, sp } from "../motion";
import { useSceneFrame } from "../sceneContext";

const ICONS = [Sparkles, Cpu, Database];

/**
 * Scene 9 | 0:54–1:00 | Frames 3240–3600 | HOW IT WORKS & CLOSING WITH WEBSITE (fully animated)
 */
export const Scene09: React.FC = () => {
  const f = useSceneFrame();

  // Part A: 3-step architecture flow (0..168), dissolves smoothly into Part B (156..360)
  const partAOut = ramp(f, 152, 178, EASE.inOut);
  const partBIn = ramp(f, 162, 186, EASE.out);

  // Traveling glowing dot along the connecting line (x: 340 -> 1580)
  const lineP = ramp(f, 16, 128, EASE.inOut);
  const dotX = 340 + lineP * 1240;

  // Closing lockup elements (hold final lockup for last 1.5s = frames 270..360 with gentle shimmer)
  const line2P = sp(f, 224, "soft");
  const urlP = sp(f, 240, "snappy");
  const groqP = sp(f, 256, "soft");

  // Looping subtle click-ripple on the website pill during the hold
  const rippleFrame = ((f - 252) % 64) + 252;

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* PART A: Three-step flow */}
      {partAOut < 0.999 && (
        <AbsoluteFill
          style={{
            opacity: 1 - partAOut,
            transform: `scale(${1 - partAOut * 0.05}) translateY(${-partAOut * 28}px)`,
          }}
        >
          <div style={{ position: "absolute", left: 0, right: 0, top: 108, textAlign: "center" }}>
            <KineticText
              text="How ShifaCare works under the hood"
              frame={f}
              delay={2}
              size={58}
              step={5}
              accent={["shifacare"]}
            />
          </div>

          {/* Connecting horizontal track + traveling glowing dot */}
          <div style={{ position: "absolute", left: 340, top: 432, width: 1240, height: 6, background: colors.border, borderRadius: 4 }}>
            <div
              style={{
                width: `${lineP * 100}%`,
                height: "100%",
                background: colors.primary,
                borderRadius: 4,
              }}
            />
          </div>
          {lineP > 0.01 && lineP < 0.99 && (
            <div
              style={{
                position: "absolute",
                left: dotX - 16,
                top: 419,
                width: 32,
                height: 32,
                borderRadius: 9999,
                background: colors.teal,
                border: `3px solid ${colors.primary}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${1 + pulse(f, 20) * 0.16})`,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: 9999, background: colors.primary }} />
            </div>
          )}

          {/* Three step cards + verified chips underneath */}
          <div
            style={{
              position: "absolute",
              left: 112,
              right: 112,
              top: 294,
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 48,
            }}
          >
            {HOW_STEPS.map((step, i) => {
              const Icon = ICONS[i];
              const cardStart = 12 + i * 32;
              const chipStart = cardStart + 26;
              const chipP = sp(f, chipStart, "snappy");
              const checkP = ramp(f, chipStart + 8, chipStart + 24, EASE.out);
              const active = lineP >= i * 0.42;
              return (
                <div key={step.title} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div
                    style={{
                      width: "100%",
                      boxSizing: "border-box",
                      borderRadius: 18,
                      background: colors.surface,
                      border: `2px solid ${active ? colors.primary : colors.border}`,
                      boxShadow: shadow.soft,
                      padding: "36px 28px",
                      textAlign: "center",
                      ...enterStyle(f, cardStart, "soft", 26),
                    }}
                  >
                    <div
                      style={{
                        width: 78,
                        height: 78,
                        borderRadius: 20,
                        background: active ? colors.teal : colors.inset,
                        border: `1.5px solid ${active ? colors.borderTeal : colors.border}`,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        marginBottom: 20,
                      }}
                    >
                      <Icon size={38} color={active ? colors.primary : colors.textCaption} />
                    </div>
                    <div style={{ fontSize: 34, fontWeight: 700, color: colors.textPrimary, letterSpacing: -0.5 }}>
                      {step.title}
                    </div>
                    <div style={{ marginTop: 10, fontSize: 22, color: colors.textMuted, fontWeight: 500 }}>
                      {step.sub}
                    </div>
                  </div>

                  {/* Verified chip underneath */}
                  <div
                    style={{
                      marginTop: 26,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 22px",
                      borderRadius: radii.pill,
                      background: colors.sage,
                      border: `1.5px solid ${colors.borderSage}`,
                      color: colors.textSuccess,
                      fontSize: 23,
                      fontWeight: 700,
                      ...tabular,
                      opacity: clamp01(chipP * 2),
                      transform: `translateY(${(1 - chipP) * 18}px) scale(${0.9 + 0.1 * chipP})`,
                    }}
                  >
                    <DrawnCheck progress={checkP} size={24} />
                    <span>{step.chip.replace(" ✓", "")}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {BACKEND_CHECK_MS !== null && (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 760,
                textAlign: "center",
                fontSize: 22,
                fontWeight: 600,
                color: colors.textTeal,
                ...tabular,
                opacity: ramp(f, 110, 128),
              }}
            >
              Checked by backend in ~{BACKEND_CHECK_MS} ms
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* PART B: Closing Lockup (frames 162..360; holds final 1.5s = 270..360 with shimmer) */}
      {partBIn > 0.001 && (
        <AbsoluteFill
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 70,
            opacity: partBIn,
            transform: `scale(${0.96 + 0.04 * partBIn})`,
          }}
        >
          {/* Stroke-drawn Logo with gentle 2-second loop shimmer */}
          <Logo frame={f} start={164} size={156} wordmark shimmer sub layout="row" />

          {/* Tagline line 1: word by word */}
          <div style={{ marginTop: 44 }}>
            <KineticText
              text={TAGLINE_LINE_1}
              frame={f}
              delay={194}
              size={58}
              step={5}
              accent={["book", "save"]}
            />
          </div>

          {/* Tagline line 2 */}
          <div
            style={{
              marginTop: 14,
              fontSize: 38,
              fontWeight: 600,
              color: colors.textMuted,
              letterSpacing: -0.4,
              opacity: clamp01(line2P * 2),
              transform: `translateY(${(1 - line2P) * 18}px)`,
            }}
          >
            {TAGLINE_LINE_2}
          </div>

          {/* Browser-style URL pill with subtle click-ripple loop */}
          <div
            style={{
              position: "relative",
              marginTop: 44,
              opacity: clamp01(urlP * 2),
              transform: `translateY(${(1 - urlP) * 20}px) scale(${0.92 + 0.08 * urlP})`,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 16,
                padding: "16px 36px",
                borderRadius: radii.pill,
                background: colors.surface,
                border: `2px solid ${colors.primary}`,
                boxShadow: shadow.soft,
                fontSize: 34,
                fontWeight: 700,
                color: colors.textPrimary,
                letterSpacing: -0.3,
              }}
            >
              <Lock size={26} color={colors.textSuccess} />
              <Globe size={28} color={colors.primary} />
              <span>{SITE_URL}</span>
            </div>
            {f >= 252 && (
              <ClickRipple
                frame={f}
                at={rippleFrame - ((f - 252) % 64) + Math.floor((f - 252) / 64) * 64}
                x={440}
                y={40}
                color={colors.primary}
                size={90}
                dur={34}
              />
            )}
          </div>

          {/* Small "Built with Groq" badge */}
          <div
            style={{
              marginTop: 26,
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 22px",
              borderRadius: radii.pill,
              background: colors.teal,
              border: `1px solid ${colors.borderTeal}`,
              color: colors.textTeal,
              fontSize: 22,
              fontWeight: 600,
              opacity: clamp01(groqP * 2),
              transform: `translateY(${(1 - groqP) * 12}px)`,
            }}
          >
            <ShieldCheck size={22} />
            <span>{GROQ_BADGE_LABEL}</span>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
