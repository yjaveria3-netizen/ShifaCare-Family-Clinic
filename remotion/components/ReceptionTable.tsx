import React from "react";
import { Filter, RefreshCw } from "lucide-react";
import { colors } from "../theme";
import { APP, DATES, DOCTORS } from "../data/demoScenario";
import { Abs, Badge, Card } from "./AppShell";
import { enterStyle, sp } from "../motion";

const COLS = { patient: 16, doctor: 296, date: 556, time: 746, status: 856, note: 980 };

export type ReceptionRow = {
  patient: string;
  child?: boolean;
  doctorId: string;
  date: string;
  time: string;
  status: "BOOKED" | "CANCELLED";
  note?: string;
};

export const RECEPTION_ROWS: ReceptionRow[] = [
  { patient: "Usama Tariq", doctorId: "kashif", date: DATES.tomorrowKal, time: "16:00", status: "BOOKED" },
  { patient: "Rabia Anwar", child: true, doctorId: "amna", date: DATES.dayAfterParson, time: "11:00", status: "BOOKED" },
  { patient: "Bilal Hassan", doctorId: "nadia", date: DATES.friday, time: "11:00", status: "BOOKED", note: "Rescheduled by patient" },
];

/** Reception appointments table with Doctor / Date filters. */
export const ReceptionTable: React.FC<{ frame: number; start?: number }> = ({ frame, start = 0 }) => (
  <>
    {/* filter bar */}
    <Abs rect={APP.recFilters} style={enterStyle(frame, start, "soft", 12) as React.CSSProperties}>
      <Card style={{ width: "100%", height: "100%", boxSizing: "border-box", padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 600, lineHeight: 1.3 }}>Reception dashboard</div>
          <div style={{ fontSize: 12, color: colors.textMuted }}>All appointments across doctors · live</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Filter size={15} color={colors.textMuted} />
          {[["Doctor", "All doctors"], ["Date", "All dates"]].map(([l, v]) => (
            <div key={l} style={{ display: "flex", alignItems: "center", gap: 8, border: `1px solid ${colors.borderInput}`, borderRadius: 10, padding: "6px 12px", fontSize: 12.5, background: colors.surface }}>
              <span style={{ color: colors.textCaption, fontWeight: 500 }}>{l}</span>
              <span style={{ fontWeight: 600 }}>{v} ▾</span>
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 6, border: `1px solid ${colors.borderInput}`, borderRadius: 10, padding: "6px 12px", fontSize: 12.5, fontWeight: 600, background: colors.surface }}>
            <RefreshCw size={13} /> Refresh
          </div>
        </div>
      </Card>
    </Abs>

    <Abs rect={APP.recTable} style={enterStyle(frame, start + 8, "soft", 16) as React.CSSProperties}>
      <Card style={{ width: "100%", height: "100%", boxSizing: "border-box", overflow: "hidden" }}>
        <div style={{ height: 48, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px" }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}>Appointments</div>
          <Badge tone="teal">{RECEPTION_ROWS.length} booked</Badge>
        </div>
        <div style={{ position: "relative", height: 36, background: colors.inset, borderTop: `1px solid ${colors.border}`, borderBottom: `1px solid ${colors.border}`, fontSize: 12, fontWeight: 600, color: colors.textCaption }}>
          {[["Patient", COLS.patient], ["Doctor", COLS.doctor], ["Date", COLS.date], ["Time", COLS.time], ["Status", COLS.status], ["Updated", COLS.note]].map(([t, x]) => (
            <span key={t as string} style={{ position: "absolute", left: x as number, top: 0, lineHeight: "36px" }}>
              {t}
            </span>
          ))}
        </div>
        {RECEPTION_ROWS.map((r, i) => {
          const d = DOCTORS.find((x) => x.id === r.doctorId)!;
          const p = sp(frame, start + 16 + i * 7, "soft");
          return (
            <div
              key={r.patient}
              style={{
                position: "relative",
                height: 52,
                borderBottom: i < RECEPTION_ROWS.length - 1 ? `1px solid ${colors.border}` : undefined,
                opacity: Math.min(1, p * 2),
                transform: `translateY(${(1 - p) * 14}px)`,
                fontSize: 13.5,
              }}
            >
              <span style={{ position: "absolute", left: COLS.patient, top: 0, lineHeight: "52px", fontWeight: 600 }}>
                {r.patient}
                {r.child && <span style={{ fontWeight: 400, color: colors.textCaption }}> (for her child)</span>}
              </span>
              <span style={{ position: "absolute", left: COLS.doctor, top: 7, lineHeight: 1.3 }}>
                <span style={{ fontWeight: 500 }}>{d.name}</span>
                <br />
                <span style={{ fontSize: 11.5, color: colors.textCaption }}>{d.specialty.replace(" (children)", "")}</span>
              </span>
              <span style={{ position: "absolute", left: COLS.date, top: 0, lineHeight: "52px" }}>{r.date}</span>
              <span style={{ position: "absolute", left: COLS.time, top: 0, lineHeight: "52px", fontWeight: 600 }}>{r.time}</span>
              <span style={{ position: "absolute", left: COLS.status, top: 14 }}>
                <Badge tone="booked">{r.status}</Badge>
              </span>
              <span style={{ position: "absolute", left: COLS.note, top: 0, lineHeight: "52px", fontSize: 12, color: colors.textCaption }}>{r.note ?? ""}</span>
            </div>
          );
        })}
      </Card>
    </Abs>
  </>
);
