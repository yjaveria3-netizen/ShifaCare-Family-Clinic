"use client";

import React from "react";
import {
  Calendar,
  Languages,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import {
  localizePersonName,
  localizeRole,
  UI_COPY,
  UiLanguage,
} from "@/lib/i18n/translations";

export interface ClientUser {
  id: string;
  email: string;
  name: string;
  role: "patient" | "reception" | "doctor";
}

interface ClinicHeaderProps {
  lang: UiLanguage;
  onToggleLanguage: () => void;
  clinicDateLabel: string;
  user: ClientUser | null;
  onLogout: () => void;
  onResetDemo?: () => void;
  isResetting?: boolean;
}

export function ClinicHeader({
  lang,
  onToggleLanguage,
  clinicDateLabel,
  user,
  onLogout,
  onResetDemo,
  isResetting = false,
}: ClinicHeaderProps) {
  const t = UI_COPY[lang];

  return (
    <header className="sticky top-0 z-20 border-b border-[#E2E8F0] bg-[#FFFFFF] clinic-shadow">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#0E7490] text-[#FFFFFF]">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[17px] font-semibold tracking-tight text-[#0F172A] leading-tight truncate">
              {t.clinicName}
            </h1>
            <p className="text-xs text-[#475569] leading-tight">
              {t.clinicTagline}
            </p>
          </div>
        </div>

        {/* Right Controls: Clinic Date Pill + English/Urdu Toggle + Session Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Clinic Date Pill — DESIGN.md exact token (#ECFEFF / #0E7490 / #A5F3FC) */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#A5F3FC] bg-[#ECFEFF] px-3 py-1 text-xs font-semibold text-[#0E7490] tabular-nums">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>
              {t.clinicDatePrefix} {clinicDateLabel}
            </span>
          </div>

          {/* English / Urdu Language Toggle */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t.switchLanguageAria}
            className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#0E7490] hover:border-[#0284C7] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 shrink-0" />
            <span>{t.switchLanguageLabel}</span>
          </button>

          {user && (
            <>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-3 py-1 text-xs font-medium text-[#0369A1]">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>{localizePersonName(user.name, lang)}</span>
                <span className="text-[#64748B]">·</span>
                <span className={lang === "en" ? "capitalize" : ""}>
                  {localizeRole(user.role, lang)}
                </span>
              </div>

              {user.role === "reception" && onResetDemo && (
                <button
                  type="button"
                  onClick={onResetDemo}
                  disabled={isResetting}
                  className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#FCA5A5] bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer"
                >
                  <RotateCcw
                    className={`h-3.5 w-3.5 ${isResetting ? "animate-spin" : ""}`}
                  />
                  {isResetting ? t.resetting : t.resetDemoData}
                </button>
              )}

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5 text-[#475569]" />
                {t.signOut}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
