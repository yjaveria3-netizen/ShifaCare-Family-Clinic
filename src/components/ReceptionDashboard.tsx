"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Filter,
  History,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { DoctorWithScheduleSummary } from "@/lib/scheduling/tools";
import type { AppointmentRecord, ChangeLogRecord } from "@/lib/db";
import {
  formatLocalizedShortDateTime,
  localizeAction,
  localizeDoctorName,
  localizeNote,
  localizePersonName,
  localizeRole,
  localizeSpecialty,
  localizeStatus,
  UI_COPY,
  UiLanguage,
} from "@/lib/i18n/translations";

interface ReceptionDashboardProps {
  lang: UiLanguage;
  doctors: DoctorWithScheduleSummary[];
  clinicDateLabel: string;
  resetTriggerCount: number;
  resetBanner: string | null;
  onResetDemo: () => void;
  isResetting: boolean;
}

function formatChangeHeadline(log: ChangeLogRecord, lang: UiLanguage): string {
  const roleLabel = localizeRole(log.actorRole, lang);
  const actorName = localizePersonName(log.actorLabel, lang);

  if (lang === "ur") {
    if (log.action === "RESCHEDULED" && log.oldStart) {
      return `${roleLabel} (${actorName}) کی جانب سے ${formatLocalizedShortDateTime(log.oldStart, "ur")} سے ری شیڈول کیا گیا`;
    }
    if (log.action === "CREATED" && log.newStart) {
      return `${roleLabel} (${actorName}) کی جانب سے ${formatLocalizedShortDateTime(log.newStart, "ur")} کے لیے بُک کیا گیا`;
    }
    if (log.action === "CANCELLED" && log.oldStart) {
      return `${roleLabel} (${actorName}) کی جانب سے ${formatLocalizedShortDateTime(log.oldStart, "ur")} کی اپوائنٹمنٹ منسوخ کی گئی`;
    }
    return `${roleLabel} (${actorName}) کی جانب سے اپ ڈیٹ کیا گیا`;
  }

  const actorTag = `${log.actorRole} (${log.actorLabel})`;
  if (log.action === "RESCHEDULED" && log.oldStart) {
    return `Rescheduled from ${formatLocalizedShortDateTime(log.oldStart, "en")} by ${actorTag}`;
  }
  if (log.action === "CREATED" && log.newStart) {
    return `Booked for ${formatLocalizedShortDateTime(log.newStart, "en")} by ${actorTag}`;
  }
  if (log.action === "CANCELLED" && log.oldStart) {
    return `Cancelled ${formatLocalizedShortDateTime(log.oldStart, "en")} by ${actorTag}`;
  }
  return `Updated by ${actorTag}`;
}

export function ReceptionDashboard({
  lang,
  doctors,
  clinicDateLabel,
  resetTriggerCount,
  resetBanner,
  onResetDemo,
  isResetting,
}: ReceptionDashboardProps) {
  const t = UI_COPY[lang];
  const isRtl = lang === "ur";

  const [doctorFilter, setDoctorFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [changeLogs, setChangeLogs] = useState<ChangeLogRecord[]>([]);
  const [counts, setCounts] = useState({
    bookedAppointments: 0,
    appointments: 0,
    changeLogs: 0,
    doctors: doctors.length,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchClinicState = useCallback(async () => {
    const params = new URLSearchParams();
    if (doctorFilter) params.set("doctorId", doctorFilter);
    if (dateFilter) params.set("date", dateFilter);
    if (statusFilter) params.set("status", statusFilter);

    const query = params.toString();
    const res = await fetch(
      `/api/clinic/state${query ? `?${query}` : ""}`,
      { cache: "no-store" }
    );
    const data = (await res.json()) as {
      ok: boolean;
      error?: string;
      counts?: {
        bookedAppointments: number;
        appointments: number;
        changeLogs: number;
        doctors: number;
      };
      appointments?: AppointmentRecord[];
      changeLogs?: ChangeLogRecord[];
    };
    return { ok: res.ok && data.ok, data };
  }, [doctorFilter, dateFilter, statusFilter]);

  const handleManualRefresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const { ok, data } = await fetchClinicState();
      if (!ok) {
        setError(
          lang === "ur"
            ? "استقبالیہ ڈیش بورڈ لوڈ کرنے میں ناکامی۔"
            : data.error || "Failed to load reception dashboard."
        );
        return;
      }
      setAppointments(data.appointments ?? []);
      setChangeLogs(data.changeLogs ?? []);
      if (data.counts) setCounts(data.counts);
    } catch {
      setError(
        lang === "ur"
          ? "اپوائنٹمنٹس لوڈ کرنے کے لیے سرور سے رابطہ نہیں ہو سکا۔"
          : "Unable to reach server to load appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchClinicState()
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(
            lang === "ur"
              ? "استقبالیہ ڈیش بورڈ لوڈ کرنے میں ناکامی۔"
              : data.error || "Failed to load reception dashboard."
          );
          return;
        }
        setError(null);
        setAppointments(data.appointments ?? []);
        setChangeLogs(data.changeLogs ?? []);
        if (data.counts) setCounts(data.counts);
      })
      .catch(() => {
        if (!cancelled) {
          setError(
            lang === "ur"
              ? "اپوائنٹمنٹس لوڈ کرنے کے لیے سرور سے رابطہ نہیں ہو سکا۔"
              : "Unable to reach server to load appointments."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchClinicState, resetTriggerCount, lang]);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      {/* Reset Confirmation / Error Banners */}
      {resetBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm font-medium text-[#047857]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{resetBanner}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Top KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 clinic-shadow">
          <p className="text-xs font-medium text-[#64748B]">
            {t.kpiActiveBooked}
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {counts.bookedAppointments}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 clinic-shadow">
          <p className="text-xs font-medium text-[#64748B]">
            {t.kpiTotalAppointments}
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {counts.appointments}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 clinic-shadow">
          <p className="text-xs font-medium text-[#64748B]">
            {t.kpiChangeLogEvents}
          </p>
          <p className="mt-1 text-2xl font-semibold text-[#0F172A] tabular-nums">
            {counts.changeLogs}
          </p>
        </div>
        <div className="rounded-2xl border border-[#A5F3FC] bg-[#ECFEFF] p-4 clinic-shadow">
          <p className="text-xs font-medium text-[#0E7490]">
            {t.kpiFixedClinicDate}
          </p>
          <p className="mt-1 text-lg font-semibold text-[#0E7490] tabular-nums">
            {clinicDateLabel}
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-4 clinic-shadow">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="filter-doctor"
                className="flex items-center gap-1 text-xs font-semibold text-[#475569] mb-1.5"
              >
                <Filter className="h-3.5 w-3.5 text-[#0E7490]" />
                {t.filterDoctor}
              </label>
              <select
                id="filter-doctor"
                value={doctorFilter}
                onChange={(e) => setDoctorFilter(e.target.value)}
                className="rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE]"
              >
                <option value="">{t.allDoctors}</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {localizeDoctorName(d.name, lang)} (
                    {localizeSpecialty(d.specialty, lang)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-date"
                className="flex items-center gap-1 text-xs font-semibold text-[#475569] mb-1.5"
              >
                <Calendar className="h-3.5 w-3.5 text-[#0E7490]" />
                {t.filterDate}
              </label>
              <input
                id="filter-date"
                type="date"
                dir="ltr"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] tabular-nums focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE]"
              />
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="block text-xs font-semibold text-[#475569] mb-1.5"
              >
                {t.filterStatus}
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE]"
              >
                <option value="">{t.allStatuses}</option>
                <option value="BOOKED">{localizeStatus("BOOKED", lang)}</option>
                <option value="CANCELLED">
                  {localizeStatus("CANCELLED", lang)}
                </option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(doctorFilter || dateFilter || statusFilter) && (
              <button
                type="button"
                onClick={() => {
                  setDoctorFilter("");
                  setDateFilter("");
                  setStatusFilter("");
                }}
                className="rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-xs font-medium text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F8FAFC] cursor-pointer"
              >
                {t.clearFilters}
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#0E7490] bg-[#0E7490] px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#155E75] cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              {t.refreshBtn}
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              disabled={isResetting}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#FCA5A5] bg-[#FFFFFF] px-3.5 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer"
            >
              {isResetting ? t.resetting : t.resetDemoData}
            </button>
          </div>
        </div>

        {/* Quick Date Pills */}
        <div className="mt-3 pt-3 border-t border-[#F1F5F9] flex flex-wrap gap-1.5">
          {t.quickDates.map((qd) => {
            const active = dateFilter === qd.value;
            return (
              <button
                key={qd.value || "all"}
                type="button"
                onClick={() => setDateFilter(qd.value)}
                className={`rounded-full border px-3 py-1 text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                  active
                    ? "border-[#0E7490] bg-[#ECFEFF] text-[#0E7490]"
                    : "border-[#CBD5E1] bg-[#FFFFFF] text-[#475569] hover:border-[#0284C7] hover:text-[#0F172A]"
                }`}
              >
                {qd.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Split: Appointments Table + Change History Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* All Appointments Table */}
        <section className="lg:col-span-8 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] clinic-shadow overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                {t.allClinicAppointments}
              </h2>
              <p className="text-xs text-[#64748B] tabular-nums">
                {t.showingMatchingRecords(appointments.length)}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-[#475569] gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#0E7490]" />
              {t.loadingAppointments}
            </div>
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#64748B]">
              {t.noMatchingAppointments}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table
                className={`w-full border-collapse ${
                  isRtl ? "text-right" : "text-left"
                }`}
              >
                <thead>
                  <tr className="bg-[#F1F5F9] border-b border-[#E2E8F0] text-[11px] font-semibold text-[#64748B]">
                    <th className="px-4 py-3">{t.colDateTime}</th>
                    <th className="px-4 py-3">{t.colPatient}</th>
                    <th className="px-4 py-3">{t.colDoctor}</th>
                    <th className="px-4 py-3">{t.colToken}</th>
                    <th className="px-4 py-3">{t.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-sm">
                  {appointments.map((appt) => {
                    const isBooked = appt.status === "BOOKED";
                    return (
                      <tr
                        key={appt.id}
                        className="hover:bg-[#F8FAFC] transition-colors"
                      >
                        <td className="px-4 py-3 whitespace-nowrap font-medium text-[#0F172A] tabular-nums text-xs">
                          {formatLocalizedShortDateTime(appt.startAt, lang)}
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#0F172A] text-xs">
                            {localizePersonName(appt.patientName, lang)}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            <span dir="ltr" className="inline-block">
                              {appt.patientEmail}
                            </span>
                            {appt.note
                              ? ` · ${localizeNote(appt.note, lang)}`
                              : ""}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[#0F172A] text-xs">
                            {localizeDoctorName(appt.doctorName, lang)}
                          </p>
                          <span className="inline-block mt-0.5 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2 py-0.5 text-[10px] font-medium text-[#0369A1]">
                            {localizeSpecialty(appt.doctorSpecialty, lang)}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs text-[#475569] tabular-nums">
                          <span dir="ltr" className="inline-block">
                            {appt.tokenNumber}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                              isBooked
                                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                                : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {localizeStatus(appt.status, lang)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Change History Log */}
        <section className="lg:col-span-4 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] clinic-shadow overflow-hidden">
          <div className="border-b border-[#E2E8F0] px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#0E7490]" />
              <h2 className="text-base font-semibold text-[#0F172A]">
                {t.changeHistoryHeading}
              </h2>
            </div>
            <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569] tabular-nums">
              {changeLogs.length}
            </span>
          </div>

          {changeLogs.length === 0 ? (
            <div className="p-5 text-xs text-[#64748B] leading-relaxed">
              {t.noChangeHistory}
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] max-h-[520px] overflow-y-auto clinic-scroll">
              {changeLogs.map((log) => (
                <div key={log.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        log.action === "CREATED"
                          ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                          : log.action === "RESCHEDULED"
                            ? "border-[#BAE6FD] bg-[#F0F9FF] text-[#0369A1]"
                            : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]"
                      }`}
                    >
                      {localizeAction(log.action, lang)}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {localizeRole(log.actorRole, lang)} ·{" "}
                      {localizePersonName(log.actorLabel, lang)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#0F172A] tabular-nums leading-relaxed">
                    {formatChangeHeadline(log, lang)}
                  </p>
                  {lang === "en" && (
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {log.summary}
                    </p>
                  )}
                  {(log.oldStart || log.newStart) && (
                    <p className="text-[11px] text-[#475569] tabular-nums">
                      {log.oldStart
                        ? formatLocalizedShortDateTime(log.oldStart, lang)
                        : t.changeNewLabel}{" "}
                      →{" "}
                      {log.newStart
                        ? formatLocalizedShortDateTime(log.newStart, lang)
                        : t.changeCancelledLabel}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
