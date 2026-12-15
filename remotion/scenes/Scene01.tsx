import React from "react";
import { AbsoluteFill } from "remotion";
import { Loader2, MousePointerClick, PhoneCall, PhoneOff } from "lucide-react";
import { FONT_FAMILY, colors, radii, shadow, tabular } from "../theme";
import { EASE, clamp01, countUp, enterStyle, pulse, ramp, shakeX, sp } from "../motion";
import { KineticText } from "../components/KineticText";
import { Logo } from "../components/Logo";
import { ClickRipple } from "../components/Overlays";
import { useSceneFrame } from "../sceneContext";

const FORM_FIELDS = [
  { label: "Select Doctor", value: "Dr. Nadia Rehman — GP", fillAt: 42 },
  { label: "Select Date", value: "17 / 12 / 2026", fillAt: 76 },
  { label: "Select Time Slot", value: "11:00 AM (checking...)", fillAt: 110 },
  { label: "Enter Phone", value: "0300-XXXXXXX", fillAt: 144 },
];

const RED_CLICKS = [
  { at: 40, x: 240, y: 120 },
  { at: 58, x: 460, y: 136 },
  { at: 74, x: 310, y: 206 },
  { at: 92, x: 520, y: 222 },
  { at: 108, x: 270, y: 298 },
  { at: 126, x: 490, y: 314 },
  { at: 142, x: 350, y: 386 },
  { at: 162, x: 510, y: 402 },
  { at: 180, x: 370, y: 468 },
  { at: 196, x: 420, y: 472 },
];

/**
 * Scene 1 | 0:00–0:05 | Frames 0–300 | THE BOOKING HASSLE (fully animated)
 */
export const Scene01: React.FC = () => {
  const f = useSceneFrame();

  // Clutter shrinks & slides away at ~234 so the ShifaCare logo draws cleanly by 240..300
  const wipe = ramp(f, 224, 248, EASE.inOut);
  const clutterO = 1 - wipe;
  const clutterScale = 1 - wipe * 0.16;
  const clutterY = -wipe * 120;

  // Headline enters at 0, shifts up gently at 24 to make room for split screen
  const headShift = ramp(f, 20, 44, EASE.inOut);
  const headY = 410 - headShift * 290;

  // Click counter 1 -> 10 smoothly tracking clicks
  const clicks = f < 38 ? 0 : countUp(f, 38, 162, 1, 10);
  const counterPop = sp(f, 36, "snappy");

  // Phone ringing vibration + busy-tone waves
  const ringShake = f >= 50 && f < 226 ? Math.sin(f * 0.9) * 8 * (Math.floor(f / 32) % 2 === 0 ? 1 : 0.15) : 0;
  const busyBlink = pulse(f, 30);

  // Logo reveal starts around frame 238
  const logoIn = ramp(f, 236, 250, EASE.out);

  return (
    <AbsoluteFill style={{ fontFamily: FONT_FAMILY, overflow: "hidden" }}>
      {/* Clutter layer: kinetic headline + split screen + click counter */}
      {clutterO > 0.001 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: clutterO,
            transform: `translateY(${clutterY}px) scale(${clutterScale})`,
            transformOrigin: "50% 48%",
          }}
        >
          {/* Bold kinetic headline */}
          <div style={{ position: "absolute", left: 0, right: 0, top: headY, textAlign: "center" }}>
            <KineticText
              text="Booking a clinic visit..."
              frame={f}
              delay={2}
              size={84 - headShift * 22}
              step={5}
              accent={["clinic"]}
            />
          </div>

          {/* Click counter badge top-right */}
          <div
            style={{
              position: "absolute",
              right: 84,
              top: 108,
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "12px 24px",
              borderRadius: radii.pill,
              background: colors.emergency,
              border: `1.5px solid ${colors.borderEmergency}`,
              boxShadow: shadow.soft,
              opacity: clamp01(counterPop * 2),
              transform: `scale(${0.8 + 0.2 * counterPop})`,
            }}
          >
            <MousePointerClick size={28} color={colors.textEmergency} />
            <span style={{ fontSize: 26, fontWeight: 700, color: colors.textEmergency, ...tabular }}>
              Clicks: {clicks} / 10
            </span>
          </div>

          {/* Split screen cards */}
          <div
            style={{
              position: "absolute",
              left: 112,
              right: 112,
              top: 220,
              height: 670,
              display: "grid",
              gridTemplateColumns: "1.12fr 0.88fr",
              gap: 44,
            }}
          >
            {/* LEFT: Clunky old booking form */}
            <div
              style={{
                position: "relative",
                borderRadius: 18,
                background: colors.surface,
                border: `1.5px solid ${colors.borderInput}`,
                boxShadow: shadow.soft,
                padding: "30px 36px",
                overflow: "hidden",
                ...enterStyle(f, 30, "soft", 30),
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>Legacy Booking Portal</div>
                  <div style={{ fontSize: 18, color: colors.textCaption }}>Step 3 of 6 · Please fill all required fields</div>
                </div>
                <span
                  style={{
                    borderRadius: radii.pill,
                    background: colors.inset,
                    border: `1px solid ${colors.borderInput}`,
                    padding: "4px 14px",
                    fontSize: 16,
                    fontWeight: 600,
                    color: colors.textMuted,
                  }}
                >
                  Old Form
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {FORM_FIELDS.map((field, idx) => {
                  const filled = f >= field.fillAt;
                  const sx = shakeX(f, field.fillAt, 7, 3, 22);
                  return (
                    <div key={field.label} style={{ transform: `translateX(${sx}px)` }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: colors.textMuted, marginBottom: 6 }}>
                        {field.label} *
                      </div>
                      <div
                        style={{
                          height: 52,
                          borderRadius: radii.input,
                          border: `1.5px solid ${filled ? colors.borderAmber : colors.borderInput}`,
                          background: filled ? colors.amber : colors.canvas,
                          padding: "0 18px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          fontSize: 21,
                          fontWeight: 500,
                          color: filled ? colors.textPrimary : colors.placeholder,
                          ...tabular,
                        }}
                      >
                        <span>{filled ? field.value : `Choose ${field.label.toLowerCase()}...`}</span>
                        <span style={{ color: colors.textCaption }}>{idx < 3 ? "▾" : ""}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Submit / Please wait spinner */}
              <div
                style={{
                  marginTop: 26,
                  height: 58,
                  borderRadius: radii.button,
                  background: f >= 178 ? colors.inset : colors.borderInput,
                  border: `1.5px solid ${colors.borderInput}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  fontSize: 22,
                  fontWeight: 600,
                  color: colors.textMuted,
                }}
              >
                {f >= 178 ? (
                  <>
                    <Loader2 size={24} color={colors.textCaption} style={{ transform: `rotate(${f * 8}deg)` }} />
                    <span>Please wait...</span>
                  </>
                ) : (
                  <span>Continue to Step 4 →</span>
                )}
              </div>

              {/* Scattered red click ripples over the form */}
              {RED_CLICKS.map((c, idx) => (
                <ClickRipple
                  key={idx}
                  frame={f}
                  at={c.at}
                  x={c.x}
                  y={c.y}
                  color={colors.textEmergency}
                  size={66}
                  dur={26}
                />
              ))}
            </div>

            {/* RIGHT: Calling clinic... Line busy */}
            <div
              style={{
                position: "relative",
                borderRadius: 18,
                background: colors.surface,
                border: `1.5px solid ${colors.borderInput}`,
                boxShadow: shadow.soft,
                padding: "36px 36px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                overflow: "hidden",
                ...enterStyle(f, 38, "soft", 30),
              }}
            >
              {/* Pulsing busy-tone rings */}
              <div style={{ position: "relative", width: 220, height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {[0, 1, 2].map((ring) => {
                  const p = ((f + ring * 26) % 78) / 78;
                  return (
                    <div
                      key={ring}
                      style={{
                        position: "absolute",
                        width: 120 + p * 140,
                        height: 120 + p * 140,
                        borderRadius: 9999,
                        border: `3px solid ${colors.borderEmergency}`,
                        opacity: (1 - p) * 0.85,
                      }}
                    />
                  );
                })}
                <div
                  style={{
                    width: 126,
                    height: 126,
                    borderRadius: 9999,
                    background: colors.emergency,
                    border: `2px solid ${colors.borderEmergency}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `rotate(${ringShake}deg)`,
                  }}
                >
                  {f >= 130 ? (
                    <PhoneOff size={56} color={colors.textEmergency} />
                  ) : (
                    <PhoneCall size={56} color={colors.textEmergency} />
                  )}
                </div>
              </div>

              <div style={{ marginTop: 28, fontSize: 36, fontWeight: 700, color: colors.textPrimary, letterSpacing: -0.5 }}>
                Calling clinic...
              </div>
              <div
                style={{
                  marginTop: 14,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 26px",
                  borderRadius: radii.pill,
                  background: colors.emergency,
                  border: `1.5px solid ${colors.borderEmergency}`,
                  color: colors.textEmergency,
                  fontSize: 28,
                  fontWeight: 700,
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: 9999,
                    background: colors.textEmergency,
                    opacity: 0.35 + busyBlink * 0.65,
                  }}
                />
                Line busy
              </div>

              {/* Animated busy-tone waveform bars */}
              <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 8, height: 54 }}>
                {Array.from({ length: 15 }, (_, bi) => {
                  const beat = Math.floor(f / 18) % 2 === 0;
                  const h = beat ? 14 + Math.abs(Math.sin(f * 0.25 + bi * 0.65)) * 38 : 10;
                  return (
                    <div
                      key={bi}
                      style={{
                        width: 8,
                        height: h,
                        borderRadius: 4,
                        background: beat ? colors.textEmergency : colors.borderInput,
                        opacity: beat ? 0.8 : 0.45,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ marginTop: 18, fontSize: 20, color: colors.textCaption, ...tabular }}>
                Wait time: 00:{String(countUp(f, 40, 180, 12, 58)).padStart(2, "0")} · On hold
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean ShifaCare logo draw-in at ~240 */}
      {logoIn > 0.001 && (
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: logoIn,
          }}
        >
          <Logo frame={f} start={236} size={160} wordmark shimmer sub layout="row" />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
