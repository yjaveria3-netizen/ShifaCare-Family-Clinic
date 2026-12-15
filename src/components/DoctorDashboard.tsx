"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Clock, Loader2 } from "lucide-react";
import type { ClientUser } from "@/components/ClinicHeader";
import type { DoctorWithScheduleSummary } from "@/lib/scheduling/tools";
import type { AppointmentRecord } from "@/lib/db";
import {
  formatLocalizedShortDateTime,
  localizeDoctorName,
  localizeNote,
  localizePersonName,
  localizeRoom,
  localizeSchedule,
  localizeSpecialty,
  localizeStatus,
  UI_COPY,
  UiLanguage,
} from "@/lib/i18n/translations";

interface DoctorDashboardProps {
  lang: UiLanguage;
  user: ClientUser;
  doctors: DoctorWithScheduleSummary[];
}

export function DoctorDashboard({ lang, user, doctors }: DoctorDashboardProps) {
  const t = UI_COPY[lang];
  const [dateFilter, setDateFilter] = useState("");
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const myProfile = doctors.find((d) => d.userId === user.id);

  useEffect(() => {
    let active = true;
    const query = dateFilter ? `?date=${encodeURIComponent(dateFilter)}` : "";
    fetch(`/api/clinic/state${query}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { ok: boolean; appointments?: AppointmentRecord[] }) => {
        if (active && data.ok) {
          setAppointments(data.appointments ?? []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [dateFilter]);

  return (
    <main className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-5">
      {myProfile && (
        <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 clinic-shadow flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[#0F172A]">
                {localizeDoctorName(myProfile.name, lang)}
              </h2>
              <span className="rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 py-0.5 text-xs font-medium text-[#0369A1]">
                {localizeSpecialty(myProfile.specialty, lang)}
              </span>
              <span className="rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                {t.readOnlySchedule}
              </span>
            </div>
            <p className="text-xs text-[#475569] mt-1.5 tabular-nums">
              {localizeRoom(myProfile.roomNumber, lang)} ·{" "}
              {localizeSchedule(myProfile.id, myProfile.scheduleLabel, lang)} ·{" "}
              {t.slotsLabel} ({t.closedSatSun})
            </p>
          </div>
          <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 text-xs font-semibold text-[#047857] tabular-nums">
            {t.bookedBadgeCount(
              appointments.filter((a) => a.status === "BOOKED").length
            )}
          </span>
        </section>
      )}

      {/* Date Filter Bar */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 clinic-shadow flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#475569]">
          <Calendar className="h-4 w-4 text-[#0E7490]" />
          <span>{t.filterByDate}</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {t.quickDates.map((pill) => {
            const active = dateFilter === pill.value;
            return (
              <button
                key={pill.value || "all"}
                type="button"
                onClick={() => setDateFilter(pill.value)}
                className={`rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  active
                    ? "border-[#0E7490] bg-[#ECFEFF] text-[#0E7490]"
                    : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569] hover:border-[#0284C7] hover:text-[#0F172A]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] clinic-shadow overflow-hidden">
        <div className="border-b border-[#E2E8F0] px-5 py-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#0F172A]">
            {t.myScheduledAppointments}
          </h3>
          <span className="text-xs text-[#64748B] tabular-nums">
            {t.recordsCount(appointments.length)}
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-10 text-sm text-[#475569] gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-[#0E7490]" />
            {t.loadingSchedule}
          </div>
        ) : appointments.length === 0 ? (
          <div className="p-6 text-sm text-[#64748B]">
            {t.noDoctorAppointments}
          </div>
        ) : (
          <div className="divide-y divide-[#E2E8F0]">
            {appointments.map((appt) => (
              <div
                key={appt.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {localizePersonName(appt.patientName, lang)}
                    {appt.note ? (
                      <span className="mx-2 rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                        {localizeNote(appt.note, lang)}
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#475569] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#0E7490]" />
                    <span>
                      {formatLocalizedShortDateTime(appt.startAt, lang)} ·{" "}
                      {t.tokenLabel}{" "}
                      <span dir="ltr" className="inline-block">
                        {appt.tokenNumber}
                      </span>
                    </span>
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    appt.status === "BOOKED"
                      ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                      : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]"
                  }`}
                >
                  {localizeStatus(appt.status, lang)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
