import React from "react";
import { colors } from "../theme";
import { APP, COPY, DATES, DEMO_ACCOUNTS, center, clipTimings, targets } from "../data/demoScenario";
import { AppHeader, AppLayer } from "./AppShell";
import { AppointmentsPanel, DoctorsCard } from "./AppointmentsPanel";
import { ChatBubble } from "./ChatBubble";
import { ChatPanel, WelcomeCard } from "./ChatPanel";
import { ConfirmationCard } from "./ConfirmationCard";
import { Cursor, CursorKey } from "./Cursor";
import { LoginView } from "./LoginView";
import { ReceptionTable } from "./ReceptionTable";
import { ChangeHistory } from "./ChangeHistory";
import { TypingInput } from "./TypingInput";
import { EASE, ramp, typingSchedule } from "../motion";

/**
 * Recreated animated UI used when a real clip is missing (or USE_REAL_CLIPS = false).
 * Every view follows the same per-clip timings in demoScenario.ts as the overlays,
 * so the overlay layer lines up whichever source is active.
 */

const BILAL = { name: "Bilal Hassan", role: "Patient" as const };
const HIRA = { name: "Hira Siddiqui", role: "Patient" as const };
const RECEPTION = { name: "Reception Desk", role: "Reception" as const };

const OLD = "Thu 17 Dec 2026 • 11:00";
const NEW = "Fri 18 Dec 2026 • 11:00";

const cx = (r: { x: number; y: number; w: number; h: number }) => center(r);

// ---------------------------------------------------------------------------
// Scene 2: login -> dashboard
// ---------------------------------------------------------------------------
const loginEmailSch = typingSchedule(DEMO_ACCOUNTS.bilal, 4, 56, "login-email");
const loginPwSch = typingSchedule("12345678", 62, 92, "login-pw");

export const FallbackLogin: React.FC<{ frame: number }> = ({ frame }) => {
  const T = clipTimings.login;
  const dashO = ramp(frame, T.successAt - 2, T.successAt + 8, EASE.out);
  const loginO = 1 - dashO;
  const btn = cx(targets.loginButton);
  const keys: CursorKey[] = [
    { at: 20, x: 1500, y: 760 },
    { at: T.clickAt - 12, x: btn.x + 40, y: btn.y, click: true },
    { at: T.clickAt + 70, x: 1560, y: 520 },
  ];
  return (
    <AppLayer>
      <AppHeader
        frame={frame}
        user={frame >= T.successAt ? BILAL : null}
        datePillDrop={frame >= T.successAt ? T.datePillAt : undefined}
      />
      {loginO > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: loginO }}>
          <LoginView
            frame={frame}
            email={DEMO_ACCOUNTS.bilal}
            emailSchedule={loginEmailSch}
            passwordSchedule={loginPwSch}
            clickAt={T.clickAt}
            entryAt={-40}
          />
        </div>
      )}
      {dashO > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: dashO }}>
          <ChatPanel frame={frame} entryAt={T.successAt}>
            <WelcomeCard frame={frame} start={T.successAt + 14} name="Bilal" text={COPY.welcome} />
          </ChatPanel>
          <TypingInput
            frame={frame}
            text=""
            schedule={typingSchedule("", 9999, 10000)}
            placeholder={COPY.placeholder}
            focusAt={99999}
            sentAt={99999}
          />
          <AppointmentsPanel frame={frame} from={OLD} entryAt={T.successAt + 6} />
          <DoctorsCard frame={frame} entryAt={T.successAt + 6} />
        </div>
      )}
      <Cursor frame={frame} keys={keys} />
    </AppLayer>
  );
};

// ---------------------------------------------------------------------------
// Scene 3: Roman Urdu request -> loading -> confirmation card appears
// ---------------------------------------------------------------------------
const reschedSch = typingSchedule(COPY.rescheduleMessage, clipTimings.reschedule.typeStart, clipTimings.reschedule.typeEnd, "resched");

export const FallbackReschedule: React.FC<{ frame: number }> = ({ frame }) => {
  const T = clipTimings.reschedule;
  const inp = cx(targets.chatInput);
  const keys: CursorKey[] = [
    { at: 0, x: 1500, y: 620 },
    { at: T.typeStart - 20, x: inp.x - 140, y: inp.y - 2, click: true },
    { at: T.typeStart + 60, x: 1380, y: 880 },
  ];
  return (
    <AppLayer>
      <AppHeader frame={frame} user={BILAL} />
      <ChatPanel frame={frame} entryAt={-200}>
        {frame < T.enterAt && <WelcomeCard frame={frame} start={-100} name="Bilal" text={COPY.welcome} />}
        {frame >= T.enterAt && <ChatBubble frame={frame} start={T.enterAt} variant="patient" text={COPY.rescheduleMessage} />}
        {frame >= T.loadingAt && frame < T.replyAt && (
          <ChatBubble frame={frame} start={T.loadingAt} variant="loading" text={COPY.rescheduleLoading} />
        )}
        {frame >= T.replyAt && (
          <ConfirmationCard
            frame={frame}
            start={T.replyAt}
            lead="11:00 on Fri 18 Dec 2026 is free."
            question={COPY.confirmQuestion}
            oldSlot="Thu 17 Dec 2026, 11:00"
            newSlot="Fri 18 Dec 2026, 11:00"
          />
        )}
      </ChatPanel>
      <TypingInput
        frame={frame}
        text={COPY.rescheduleMessage}
        schedule={reschedSch}
        placeholder={COPY.placeholder}
        focusAt={T.typeStart - 12}
        sentAt={T.enterAt}
      />
      <AppointmentsPanel frame={frame} from={OLD} entryAt={-200} />
      <DoctorsCard frame={frame} entryAt={-200} />
      <Cursor frame={frame} keys={keys} />
    </AppLayer>
  );
};

// ---------------------------------------------------------------------------
// Scene 4: confirmation gate -> confirm -> saved
// ---------------------------------------------------------------------------
export const FallbackConfirm: React.FC<{ frame: number }> = ({ frame }) => {
  const T = clipTimings.confirm;
  const btn = cx(targets.confirmBtn);
  const keys: CursorKey[] = [
    { at: 90, x: 1560, y: 760 },
    { at: T.clickAt - 12, x: btn.x, y: btn.y, click: true },
    { at: T.clickAt + 80, x: 1500, y: 880 },
  ];
  const done = frame >= T.successAt;
  return (
    <AppLayer>
      <AppHeader frame={frame} user={BILAL} />
      <ChatPanel frame={frame} entryAt={-200}>
        <ChatBubble frame={frame} start={-100} variant="patient" text={COPY.rescheduleMessage} />
        {!done && (
          <ConfirmationCard
            frame={frame}
            start={-100}
            clickAt={T.clickAt}
            lead="11:00 on Fri 18 Dec 2026 is free."
            question={COPY.confirmQuestion}
            oldSlot="Thu 17 Dec 2026, 11:00"
            newSlot="Fri 18 Dec 2026, 11:00"
          />
        )}
        {done && <ChatBubble frame={frame} start={T.successAt} variant="success" text={COPY.doneMessage} />}
      </ChatPanel>
      <TypingInput
        frame={frame}
        text=""
        schedule={typingSchedule("", 9999, 10000)}
        placeholder={COPY.placeholder}
        focusAt={99999}
        sentAt={99999}
      />
      <AppointmentsPanel
        frame={frame}
        from={OLD}
        to={NEW}
        swapAt={T.swapAt}
        lockFrom={T.arrowAt + 6}
        lockTo={T.clickAt + 24}
        entryAt={-200}
      />
      <DoctorsCard frame={frame} entryAt={-200} />
      <Cursor frame={frame} keys={keys} />
    </AppLayer>
  );
};

// ---------------------------------------------------------------------------
// Scene 5: reception login -> table + change history
// ---------------------------------------------------------------------------
const recEmailSch = typingSchedule(DEMO_ACCOUNTS.reception, 2, 40, "rec-email");
const recPwSch = typingSchedule("12345678", 42, 56, "rec-pw");

export const FallbackReception: React.FC<{ frame: number }> = ({ frame }) => {
  const T = clipTimings.reception;
  const dashO = ramp(frame, T.tableAt - 2, T.tableAt + 8, EASE.out);
  const btn = cx(targets.loginButton);
  const keys: CursorKey[] = [
    { at: 8, x: 1500, y: 700 },
    { at: T.loginClickAt - 12, x: btn.x + 60, y: btn.y, click: true },
    { at: T.loginClickAt + 70, x: 1650, y: 900 },
  ];
  return (
    <AppLayer>
      <AppHeader frame={frame} user={frame >= T.tableAt ? RECEPTION : null} resetPulse={frame >= T.resetPulseAt} />
      {dashO < 0.99 && (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - dashO }}>
          <LoginView
            frame={frame}
            email={DEMO_ACCOUNTS.reception}
            emailSchedule={recEmailSch}
            passwordSchedule={recPwSch}
            clickAt={T.loginClickAt}
            entryAt={-200}
          />
        </div>
      )}
      {dashO > 0.01 && (
        <div style={{ position: "absolute", inset: 0, opacity: dashO }}>
          <ReceptionTable frame={frame} start={T.tableAt} />
          <ChangeHistory frame={frame} start={T.tableAt} />
        </div>
      )}
      <Cursor frame={frame} keys={keys} />
    </AppLayer>
  );
};

// ---------------------------------------------------------------------------
// Scene 6: Hira — conflict, alternatives, confirm
// ---------------------------------------------------------------------------
const dblSch = typingSchedule(COPY.doubleMessage, clipTimings.doubleBooking.typeStart, clipTimings.doubleBooking.typeEnd, "dbl");

const AltChip: React.FC<{ frame: number; start: number; label: string; selectedAt?: number }> = ({ frame, start, label, selectedAt }) => {
  const sel = selectedAt !== undefined && frame >= selectedAt;
  const p = ramp(frame, start, start + 12, EASE.out);
  return (
    <span
      style={{
        display: "inline-block",
        borderRadius: 9999,
        border: `1px solid ${sel ? colors.borderFocus : colors.borderSage}`,
        background: sel ? colors.teal : colors.sage,
        color: sel ? colors.textTeal : colors.textSuccess,
        padding: "3px 14px",
        fontSize: 13,
        fontWeight: 600,
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px) scale(${0.85 + 0.15 * p})`,
      }}
    >
      {label}
    </span>
  );
};

export const FallbackDouble: React.FC<{ frame: number }> = ({ frame }) => {
  const T = clipTimings.doubleBooking;
  const inp = cx(targets.chatInput);
  const chip = cx(targets.altChip1130);
  const confirm = cx(targets.confirmBtn);
  const keys: CursorKey[] = [
    { at: 0, x: 1500, y: 640 },
    { at: 4, x: inp.x - 140, y: inp.y - 2, click: false },
    { at: T.altClickAt - 12, x: chip.x, y: chip.y, click: true },
    { at: T.confirmClickAt - 12, x: confirm.x, y: confirm.y, click: true },
    { at: T.confirmClickAt + 70, x: 1500, y: 860 },
  ];
  const done = frame >= T.successAt;
  const scroll = ramp(frame, T.confirmCardAt - 2, T.confirmCardAt + 24, EASE.inOut) * 150;
  return (
    <AppLayer>
      <AppHeader frame={frame} user={HIRA} />
      <ChatPanel frame={frame} entryAt={-200} scroll={scroll}>
        {frame < T.enterAt && <WelcomeCard frame={frame} start={-100} name="Hira" text={COPY.welcome} />}
        {frame >= T.enterAt && <ChatBubble frame={frame} start={T.enterAt} variant="patient" text={COPY.doubleMessage} />}
        {frame >= T.loadingAt && frame < T.conflictAt && (
          <ChatBubble frame={frame} start={T.loadingAt} variant="loading" text={COPY.doubleLoading} />
        )}
        {frame >= T.conflictAt && (
          <ChatBubble frame={frame} start={T.conflictAt} variant="conflict" shakeAt={T.conflictAt + 2}>
            <div>
              <span style={{ background: colors.borderAmber, borderRadius: 4, padding: "1px 5px", fontWeight: 600 }}>{COPY.conflictMessage}</span>
              <div style={{ marginTop: 6, color: colors.textMuted }}>{COPY.conflictFollowUp}</div>
              <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
                <AltChip frame={frame} start={T.conflictAt + 14} label="10:30" />
                <AltChip frame={frame} start={T.conflictAt + 20} label="11:30" selectedAt={T.altClickAt} />
              </div>
            </div>
          </ChatBubble>
        )}
        {frame >= T.altClickAt + 4 && (
          <ChatBubble frame={frame} start={T.altClickAt + 4} variant="patient" text="Please book Friday 18 December 2026 at 11:30 instead" />
        )}
        {frame >= T.confirmCardAt && !done && (
          <ConfirmationCard
            frame={frame}
            start={T.confirmCardAt}
            clickAt={T.confirmClickAt}
            action="Book"
            lead="11:30 on Fri 18 Dec 2026 is free."
            question={COPY.doubleConfirmSummary}
            newSlot="Fri 18 Dec 2026, 11:30"
          />
        )}
        {done && <ChatBubble frame={frame} start={T.successAt} variant="success" text={COPY.doubleDone} />}
      </ChatPanel>
      <TypingInput
        frame={frame}
        text={COPY.doubleMessage}
        schedule={dblSch}
        placeholder={COPY.placeholder}
        focusAt={T.typeStart - 8}
        sentAt={T.enterAt}
      />
      <AppointmentsPanel frame={frame} doctorId="nadia" to="Fri 18 Dec 2026 • 11:30" appearAt={T.apptAt} entryAt={-200} />
      <DoctorsCard frame={frame} entryAt={-200} />
      <Cursor frame={frame} keys={keys} />
    </AppLayer>
  );
};
export { DATES };
