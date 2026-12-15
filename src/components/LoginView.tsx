"use client";

import React, { useState } from "react";
import { AlertCircle, Clock, Lock, Mail, UserCheck } from "lucide-react";
import type { ClientUser } from "@/components/ClinicHeader";
import { EmergencyCallLink } from "@/components/EmergencyCallLink";
import type { DoctorWithScheduleSummary } from "@/lib/scheduling/tools";
import {
  localizeDoctorName,
  localizePersonName,
  localizeRoom,
  localizeSchedule,
  localizeSpecialty,
  UI_COPY,
  UiLanguage,
} from "@/lib/i18n/translations";

interface LoginViewProps {
  lang: UiLanguage;
  doctors: DoctorWithScheduleSummary[];
  onAuthenticated: (user: ClientUser) => void;
}

export function LoginView({ lang, doctors, onAuthenticated }: LoginViewProps) {
  const t = UI_COPY[lang];
  const [email, setEmail] = useState("bilal@shifacare.example");
  const [password, setPassword] = useState("Demo123!");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const demoSections = [
    {
      group: t.groupReception,
      items: [
        {
          email: "reception@shifacare.example",
          label: localizePersonName("Reception Desk", lang),
          meta: t.demoMetaReception,
        },
      ],
    },
    {
      group: t.groupPatients,
      items: [
        {
          email: "bilal@shifacare.example",
          label: localizePersonName("Bilal Hassan", lang),
          meta: t.demoMetaBilal,
        },
        {
          email: "usama@shifacare.example",
          label: localizePersonName("Usama Tariq", lang),
          meta: t.demoMetaUsama,
        },
        {
          email: "rabia@shifacare.example",
          label: localizePersonName("Rabia Anwar", lang),
          meta: t.demoMetaRabia,
        },
        {
          email: "hira@shifacare.example",
          label: localizePersonName("Hira Siddiqui", lang),
          meta: t.demoMetaHira,
        },
      ],
    },
    {
      group: t.groupDoctors,
      items: [
        {
          email: "nadia@shifacare.example",
          label: localizeDoctorName("Dr. Nadia Rehman", lang),
          meta: localizeSpecialty("General Physician", lang),
        },
        {
          email: "kashif@shifacare.example",
          label: localizeDoctorName("Dr. Kashif Mir", lang),
          meta: localizeSpecialty("Dentist", lang),
        },
        {
          email: "amna@shifacare.example",
          label: localizeDoctorName("Dr. Amna Farooq", lang),
          meta: localizeSpecialty("Paediatrician", lang),
        },
      ],
    },
  ];

  const performLogin = async (targetEmail: string, targetPassword: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: targetEmail.trim(),
          password: targetPassword,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        user?: ClientUser;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.user) {
        setError(
          lang === "ur"
            ? "لاگ ان ناکام رہا۔ براہِ کرم اپنا ای میل اور پاس ورڈ چیک کریں۔"
            : data.error || "Sign-in failed. Please check your credentials."
        );
        return;
      }
      onAuthenticated(data.user);
    } catch {
      setError(
        lang === "ur"
          ? "سرور سے رابطہ نہیں ہو سکا۔ براہِ کرم دوبارہ کوشش کریں۔"
          : "Unable to reach the server. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void performLogin(email, password);
  };

  const isRtl = lang === "ur";

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Sign-In Form + Demo Accounts */}
        <section className="lg:col-span-7 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 sm:p-8 clinic-shadow">
          <div className="mb-6">
            <h2 className="text-[24px] font-semibold tracking-tight text-[#0F172A]">
              {t.signInHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[#475569] leading-relaxed">
              {t.signInSubtitleBefore}
              <span dir="ltr" className="inline-block font-semibold text-[#0F172A]">
                Demo123!
              </span>
              {lang === "ur" ? "۔" : "."}
            </p>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {t.emailLabel}
              </label>
              <div className="relative">
                <Mail
                  className={`h-4 w-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  }`}
                />
                <input
                  id="login-email"
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="bilal@shifacare.example"
                  className={`w-full rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE] ${
                    isRtl ? "pr-10 pl-3.5 text-left" : "pl-10 pr-3.5"
                  }`}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                {t.passwordLabel}
              </label>
              <div className="relative">
                <Lock
                  className={`h-4 w-4 text-[#64748B] absolute top-1/2 -translate-y-1/2 ${
                    isRtl ? "right-3.5" : "left-3.5"
                  }`}
                />
                <input
                  id="login-password"
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Demo123!"
                  className={`w-full rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE] ${
                    isRtl ? "pr-10 pl-3.5 text-left" : "pl-10 pr-3.5"
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-[10px] border border-[#0E7490] bg-[#0E7490] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#155E75] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer"
            >
              {submitting ? t.signingInBtn : t.signInBtn}
            </button>
          </form>

          {/* One-click Demo Account Selector */}
          <div className="mt-7 pt-6 border-t border-[#E2E8F0] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#64748B]">
                {t.quickDemoHeading}
              </span>
            </div>

            {demoSections.map((section) => (
              <div key={section.group}>
                <p className="text-xs font-semibold text-[#475569] mb-2">
                  {section.group}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {section.items.map((acct) => (
                    <button
                      key={acct.email}
                      type="button"
                      disabled={submitting}
                      onClick={() => {
                        setEmail(acct.email);
                        setPassword("Demo123!");
                        void performLogin(acct.email, "Demo123!");
                      }}
                      className={`${
                        isRtl ? "text-right" : "text-left"
                      } rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2.5 hover:border-[#0284C7] hover:bg-[#F8FAFC] transition-colors cursor-pointer disabled:opacity-50`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#0F172A]">
                          {acct.label}
                        </span>
                        <UserCheck className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                      </div>
                      <p
                        dir="ltr"
                        className={`mt-0.5 text-[11px] text-[#0284C7] truncate ${
                          isRtl ? "text-right" : "text-left"
                        }`}
                      >
                        {acct.email}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#64748B] tabular-nums">
                        {acct.meta}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Clinic Doctors & Operating Hours */}
        <aside className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-6 clinic-shadow">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-[#0F172A]">
                {t.doctorsAndHoursHeading}
              </h3>
              <span className="rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                {t.closedSatSun}
              </span>
            </div>

            <div className="space-y-3">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {localizeDoctorName(doc.name, lang)}
                    </p>
                    <span className="rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#0369A1]">
                      {localizeSpecialty(doc.specialty, lang)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-[#475569] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                    <span>
                      {localizeSchedule(doc.id, doc.scheduleLabel, lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#64748B] tabular-nums">
                    {localizeRoom(doc.roomNumber, lang)} · {t.slotsLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#B91C1C] leading-relaxed space-y-2.5">
            <p>
              <span className="font-semibold">{t.emergencyTitle}</span>{" "}
              {t.emergencyBody}
            </p>
            <EmergencyCallLink lang={lang} variant="outline" showDesktopHint />
          </div>
        </aside>
      </div>
    </main>
  );
}
