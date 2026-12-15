import React from "react";
import { CalendarClock, Clock, Lock, Stethoscope } from "lucide-react";
import { colors } from "../theme";
import { APP, DOCTORS } from "../data/demoScenario";
import { Abs, Badge, Card } from "./AppShell";
import { EASE, clamp01, enterStyle, pulse, ramp, sp } from "../motion";

type Props = {
  frame: number;
  doctorId?: string;
  /** current date label, e.g. "Thu 17 Dec 2026 • 11:00". Omit (with `appearAt`) for the empty state. */
  from?: string;
  /** new date label */
  to?: string;
  /** frame when the value slides from -> to */
  swapAt?: number;
  /** show the small "not changed yet" lock between these frames */
  lockFrom?: number;
  lockTo?: number;
  /** for patients with no appointments: row appears at this frame */
  appearAt?: number;
  entryAt?: number;
};

/** "My appointments": date text slides out up / in from below with a sage glow; BOOKED badge flashes. */
export const AppointmentsPanel: React.FC<Props> = ({
  frame,
  doctorId = "nadia",
  from,
  to,
  swapAt,
  lockFrom,
  lockTo,
  appearAt,
  entryAt = -30,
}) => {
  const doc = DOCTORS.find((d) => d.id === doctorId)!;
  const hasRowEarly = appearAt === undefined;
  const rowP = hasRowEarly ? 1 : sp(frame, appearAt!, "snappy");
  const showEmpty = !hasRowEarly && frame < appearAt! + 6;

  const swapP = swapAt !== undefined ? ramp(frame, swapAt, swapAt + 22, EASE.inOut) : 0;
  const hasSwap = swapAt !== undefined && to !== undefined && from !== undefined;
  const label = hasSwap ? from! : (to ?? from ?? "");
  const glow = swapAt !== undefined ? ramp(frame, swapAt + 4, swapAt + 16) * (1 - ramp(frame, swapAt + 60, swapAt + 100)) : 0;
  const glowPulse = glow * (0.65 + 0.35 * pulse(frame, 50));
  const badgeFlash = swapAt !== undefined ? ramp(frame, swapAt + 2, swapAt + 10) * (1 - ramp(frame, swapAt + 10, swapAt + 40)) : 0;
  const newRowFlash = appearAt !== undefined ? ramp(frame, appearAt, appearAt + 8) * (1 - ramp(frame, appearAt + 8, appearAt + 50)) : 0;
  const lockO = lockFrom !== undefined && lockTo !== undefined ? ramp(frame, lockFrom, lockFrom + 12) * (1 - ramp(frame, lockTo - 10, lockTo)) : 0;
  const count = hasRowEarly || frame >= appearAt! ? 1 : 0;

  return (
    <Abs rect={APP.appts} style={enterStyle(frame, entryAt, "soft", 0) as React.CSSProperties}>
      <Card style={{ width: "100%", height: "100%", padding: 16, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 30 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 600 }}>
            <CalendarClock size={18} color={colors.primary} /> My appointments
          </div>
          <Badge tone="teal">{count} booked</Badge>
        </div>

        {showEmpty && (
          <div
            style={{
              marginTop: 14,
              height: 112,
              borderRadius: 12,
              border: `1px dashed ${colors.borderInput}`,
              background: colors.canvas,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: colors.textCaption,
              fontSize: 13.5,
              opacity: 1 - ramp(frame, (appearAt ?? 0) - 2, (appearAt ?? 0) + 6),
            }}
          >
            No appointments yet — just ask the assistant.
          </div>
        )}

        {!showEmpty && (
          <div
            style={{
              position: "relative",
              marginTop: 14,
              height: 112,
              borderRadius: 12,
              border: `1px solid ${colors.border}`,
              background: colors.surface,
              padding: "12px 14px",
              boxSizing: "border-box",
              opacity: clamp01(rowP * 2),
              transform: `translateY(${(1 - rowP) * 24}px) scale(${0.96 + 0.04 * rowP})`,
            }}
          >
            {/* sage glow (opacity only) */}
            <div
              style={{
                position: "absolute",
                inset: -2,
                borderRadius: 14,
                border: `2px solid ${colors.confirm}`,
                boxShadow: `0 0 0 6px ${colors.borderSage}`,
                opacity: Math.max(glowPulse, newRowFlash),
                pointerEvents: "none",
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 600 }}>
                <Stethoscope size={16} color={colors.primary} /> {doc.name}
              </div>
              <div style={{ position: "relative" }}>
                <Badge tone="booked">BOOKED</Badge>
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: 9999,
                    background: colors.borderSage,
                    opacity: badgeFlash,
                  }}
                />
              </div>
            </div>
            <div style={{ marginTop: 6 }}>
              <Badge tone="specialty">{doc.specialty.replace(" (children)", "")}</Badge>
            </div>
            <div style={{ position: "relative", marginTop: 10, height: 22, overflow: "hidden", fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", gap: 8 }}>
              <Clock size={15} color={colors.textTeal} style={{ flexShrink: 0 }} />
              <div style={{ position: "relative", height: 22, flex: 1 }}>
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    whiteSpace: "nowrap",
                    opacity: hasSwap ? 1 - swapP : 1,
                    transform: `translateY(${-swapP * 22}px)`,
                  }}
                >
                  {label}
                </span>
                {hasSwap && (
                  <span
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      whiteSpace: "nowrap",
                      color: colors.textSuccess,
                      opacity: swapP,
                      transform: `translateY(${(1 - swapP) * 22}px)`,
                    }}
                  >
                    {to}
                  </span>
                )}
              </div>
            </div>
            {/* lock chip while nothing is changed yet */}
            <div
              style={{
                position: "absolute",
                right: 12,
                bottom: 10,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                borderRadius: 9999,
                border: `1px solid ${colors.borderAmber}`,
                background: colors.amber,
                color: colors.textWarning,
                padding: "2px 10px",
                fontSize: 11.5,
                fontWeight: 600,
                opacity: lockO,
                transform: `translateY(${(1 - lockO) * 8}px)`,
              }}
            >
              <Lock size={12} /> Not changed yet
            </div>
          </div>
        )}
      </Card>
    </Abs>
  );
};

/** "Doctors & hours" card under My appointments (mirrors the real app's right column). */
export const DoctorsCard: React.FC<{ frame: number; entryAt?: number }> = ({ frame, entryAt = -30 }) => (
  <Abs rect={APP.doctors} style={enterStyle(frame, entryAt + 6, "soft", 0) as React.CSSProperties}>
    <Card style={{ width: "100%", height: "100%", padding: 16, boxSizing: "border-box" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>Doctors &amp; hours</div>
        <Badge tone="cancelled">Closed Sat &amp; Sun</Badge>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {DOCTORS.map((d) => (
          <div key={d.id} style={{ borderRadius: 8, border: `1px solid ${colors.border}`, background: colors.canvas, padding: "10px 12px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{d.name}</span>
              <Badge tone="specialty">{d.specialty.replace(" (children)", "")}</Badge>
            </div>
            <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: colors.textMuted }}>
              <Clock size={13} color={colors.primary} /> {d.days} · {d.hours} · last slot {d.lastSlot}
            </div>
            <div style={{ marginTop: 2, fontSize: 11.5, color: colors.textCaption }}>{d.room} · 30-minute slots</div>
          </div>
        ))}
      </div>
    </Card>
  </Abs>
);
