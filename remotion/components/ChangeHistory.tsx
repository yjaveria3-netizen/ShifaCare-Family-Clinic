import React from "react";
import { History } from "lucide-react";
import { colors } from "../theme";
import { APP } from "../data/demoScenario";
import { Abs, Badge, Card } from "./AppShell";
import { enterStyle, sp } from "../motion";

const ROWS = [
  {
    title: "Rescheduled from Thu 17 Dec 11:00 by patient.",
    sub: "Bilal Hassan · Dr. Nadia Rehman · now Fri 18 Dec 2026 • 11:00",
    time: "Tue 15 Dec 2026, 09:04",
    tone: "teal" as const,
    tag: "RESCHEDULED",
  },
  {
    title: "Booked by patient.",
    sub: "Rabia Anwar · Dr. Amna Farooq · Thu 17 Dec 2026 • 11:00",
    time: "Tue 15 Dec 2026, 09:00",
    tone: "booked" as const,
    tag: "BOOKED",
  },
  {
    title: "Booked by patient.",
    sub: "Usama Tariq · Dr. Kashif Mir · Wed 16 Dec 2026 • 16:00",
    time: "Tue 15 Dec 2026, 09:00",
    tone: "booked" as const,
    tag: "BOOKED",
  },
];

/** Reception change-history log (newest first). */
export const ChangeHistory: React.FC<{ frame: number; start?: number }> = ({ frame, start = 0 }) => (
  <Abs rect={APP.recHistory} style={enterStyle(frame, start + 14, "soft", 16) as React.CSSProperties}>
    <Card style={{ width: "100%", height: "100%", boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ height: 48, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", fontSize: 16, fontWeight: 600, borderBottom: `1px solid ${colors.border}` }}>
        <History size={17} color={colors.primary} /> Change history
      </div>
      {ROWS.map((r, i) => {
        const p = sp(frame, start + 24 + i * 7, "soft");
        return (
          <div
            key={i}
            style={{
              height: 60,
              boxSizing: "border-box",
              padding: "0 16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: i < ROWS.length - 1 ? `1px solid ${colors.border}` : undefined,
              opacity: Math.min(1, p * 2),
              transform: `translateY(${(1 - p) * 12}px)`,
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{r.title}</div>
              <div style={{ fontSize: 12, color: colors.textMuted }}>{r.sub}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Badge tone={r.tone}>{r.tag}</Badge>
              <span style={{ fontSize: 12, color: colors.textCaption }}>{r.time}</span>
            </div>
          </div>
        );
      })}
    </Card>
  </Abs>
);
