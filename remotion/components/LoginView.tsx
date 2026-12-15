import React from "react";
import { Clock, Lock, Mail, UserCheck } from "lucide-react";
import { colors, radii } from "../theme";
import { APP, DEMO_ACCOUNTS, DOCTORS } from "../data/demoScenario";
import { Abs, Badge, Card } from "./AppShell";
import { pressScale } from "./Cursor";
import { enterStyle, ramp, typedChars, TypingSchedule } from "../motion";

type Props = {
  frame: number;
  email: string;
  emailSchedule: TypingSchedule;
  passwordSchedule: TypingSchedule;
  clickAt: number;
  /** show "Signing in..." state after click */
  entryAt?: number;
};

const Field: React.FC<{
  label: string;
  rect: { x: number; y: number; w: number; h: number };
  icon: React.ReactNode;
  focused: boolean;
  children: React.ReactNode;
  caret: boolean;
}> = ({ label, rect, icon, focused, children, caret }) => (
  <>
    <div style={{ position: "absolute", left: rect.x, top: rect.y - 22, fontSize: 12, fontWeight: 600 }}>{label}</div>
    <Abs rect={rect}>
      <div
        style={{
          width: "100%",
          height: "100%",
          boxSizing: "border-box",
          borderRadius: radii.input,
          background: colors.surface,
          border: focused ? `1.5px solid ${colors.borderFocus}` : `1px solid ${colors.borderInput}`,
          boxShadow: focused ? `0 0 0 3px ${colors.focusRing}` : undefined,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          fontSize: 14,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        <span style={{ color: colors.textCaption, display: "flex" }}>{icon}</span>
        {children}
        <span style={{ display: "inline-block", width: 1.5, height: 18, marginLeft: -8, background: colors.textPrimary, opacity: caret ? 1 : 0 }} />
      </div>
    </Abs>
  </>
);

/** Recreated login screen (mirrors the real LoginView). Password is ALWAYS dots. */
export const LoginView: React.FC<Props> = ({ frame, email, emailSchedule, passwordSchedule, clickAt, entryAt = -30 }) => {
  const nEmail = typedChars(frame, emailSchedule);
  const nPw = typedChars(frame, passwordSchedule);
  const emailFocused = frame >= emailSchedule.start - 4 && frame < passwordSchedule.start - 2;
  const pwFocused = frame >= passwordSchedule.start - 2 && frame < clickAt;
  const signing = frame >= clickAt + 2;
  const blink = Math.floor(frame / 18) % 2 === 0;
  const press = pressScale(frame, clickAt);

  const groups = [
    { g: "Reception", items: [["Reception Desk", DEMO_ACCOUNTS.reception, "Sees all appointments"]] },
    {
      g: "Patients",
      items: [
        ["Bilal Hassan", DEMO_ACCOUNTS.bilal, "1 booked"],
        ["Hira Siddiqui", DEMO_ACCOUNTS.hira, "No appointments"],
      ],
    },
  ];

  return (
    <>
      <Abs rect={APP.loginCard} style={enterStyle(frame, entryAt, "soft", 0) as React.CSSProperties}>
        <Card style={{ width: "100%", height: "100%" }} />
      </Abs>
      <div style={{ position: "absolute", left: 56, top: 60, ...(enterStyle(frame, entryAt + 4, "soft", 0) as React.CSSProperties) }}>
        <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: -0.4, lineHeight: 1.25 }}>Sign in to ShifaCare</div>
        <div style={{ marginTop: 6, fontSize: 14, color: colors.textMuted }}>Use a demo account. No OTP, no captcha.</div>
      </div>
      <Field
        label="Email"
        rect={APP.loginEmail}
        icon={<Mail size={16} />}
        focused={emailFocused}
        caret={emailFocused && blink}
      >
        <span>{email.slice(0, nEmail)}</span>
      </Field>
      <Field
        label="Password"
        rect={APP.loginPassword}
        icon={<Lock size={16} />}
        focused={pwFocused}
        caret={pwFocused && blink}
      >
        <span style={{ letterSpacing: 2.5, fontSize: 16 }}>{"•".repeat(Math.min(nPw, DEMO_ACCOUNTS.passwordLength))}</span>
      </Field>
      <Abs rect={APP.loginButton}>
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: radii.button,
            background: signing ? colors.border : colors.primary,
            border: `1px solid ${signing ? colors.border : colors.primary}`,
            color: signing ? colors.placeholder : colors.white,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 600,
            transform: `scale(${press})`,
          }}
        >
          {signing ? "Signing in..." : "Log in"}
        </div>
      </Abs>

      <div style={{ position: "absolute", left: 56, top: 392, width: 645, borderTop: `1px solid ${colors.border}`, paddingTop: 16 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: colors.textCaption, marginBottom: 10 }}>Quick demo accounts</div>
        {groups.map((g, gi) => (
          <div key={g.g} style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: colors.textMuted, marginBottom: 6 }}>{g.g}</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {g.items.map(([n, e, m]) => (
                <div
                  key={e}
                  style={{
                    borderRadius: 10,
                    border: `1px solid ${colors.borderInput}`,
                    background: colors.surface,
                    padding: "8px 12px",
                    ...(enterStyle(frame, entryAt + 10 + gi * 4, "soft", 0) as React.CSSProperties),
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, fontWeight: 600 }}>
                    {n} <UserCheck size={14} color={colors.primary} />
                  </div>
                  <div style={{ fontSize: 11, color: colors.textBlue, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{e}</div>
                  <div style={{ fontSize: 11, color: colors.textCaption }}>{m}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* right aside: doctors + emergency note (as in the real login screen) */}
      <div style={{ position: "absolute", left: 757, top: 32, width: 499, ...(enterStyle(frame, entryAt + 6, "soft", 0) as React.CSSProperties) }}>
        <Card style={{ padding: 20 }}>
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
                <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: colors.textMuted }}>
                  <Clock size={13} color={colors.primary} /> {d.days} · {d.hours}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <div
          style={{
            marginTop: 16,
            borderRadius: 16,
            border: `1px solid ${colors.borderEmergency}`,
            background: colors.emergency,
            color: colors.textEmergency,
            padding: 16,
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          <span style={{ fontWeight: 600 }}>In an emergency:</span> call 1122 or go to the nearest emergency department. This
          assistant only books appointments.
        </div>
      </div>
    </>
  );
};
export { ramp };
