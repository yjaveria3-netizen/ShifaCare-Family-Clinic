"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { ClinicHeader, ClientUser } from "@/components/ClinicHeader";
import { LoginView } from "@/components/LoginView";
import { PatientWorkspace } from "@/components/PatientWorkspace";
import { ReceptionDashboard } from "@/components/ReceptionDashboard";
import { DoctorDashboard } from "@/components/DoctorDashboard";
import type { DoctorWithScheduleSummary } from "@/lib/scheduling/tools";
import {
  formatLocalizedClinicDatePill,
  UiLanguage,
} from "@/lib/i18n/translations";

const LANG_STORAGE_KEY = "shifacare:ui-language:v1";
const LANG_EVENT = "shifacare:lang-change";

function subscribeLanguage(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === LANG_STORAGE_KEY || e.key === null) cb();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANG_EVENT, cb);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANG_EVENT, cb);
  };
}

function getClientLanguage(): UiLanguage {
  try {
    return window.localStorage.getItem(LANG_STORAGE_KEY) === "ur" ? "ur" : "en";
  } catch {
    return "en";
  }
}

function getServerLanguage(): UiLanguage {
  return "en";
}

function setPersistedLanguage(next: UiLanguage) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, next);
    window.dispatchEvent(new Event(LANG_EVENT));
  } catch {
    // Ignore storage access errors
  }
}

interface ShifaCareAppProps {
  initialUser: ClientUser | null;
  clinicToday: string;
  doctors: DoctorWithScheduleSummary[];
}

export function ShifaCareApp({
  initialUser,
  clinicToday,
  doctors,
}: ShifaCareAppProps) {
  const lang = useSyncExternalStore(
    subscribeLanguage,
    getClientLanguage,
    getServerLanguage
  );

  const [user, setUser] = useState<ClientUser | null>(initialUser);
  const [isResetting, setIsResetting] = useState(false);
  const [resetTriggerCount, setResetTriggerCount] = useState(0);
  const [resetBanner, setResetBanner] = useState<string | null>(null);

  const clinicDateLabel = formatLocalizedClinicDatePill(clinicToday, lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    document.title =
      lang === "ur"
        ? "شفا کیئر فیملی کلینک — اسلام آباد"
        : "ShifaCare Family Clinic — Islamabad";
  }, [lang]);

  const handleToggleLanguage = () => {
    const next: UiLanguage = lang === "en" ? "ur" : "en";
    setPersistedLanguage(next);
    setResetBanner(null);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setResetBanner(null);
  };

  const handleResetDemo = async () => {
    setIsResetting(true);
    setResetBanner(null);
    try {
      const res = await fetch("/api/demo/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (res.ok && data.ok) {
        setResetBanner(
          data.message ||
            (lang === "ur"
              ? "شفا کیئر فیملی کلینک کا ڈیمو ڈیٹا ابتدائی حالت میں بحال کر دیا گیا ہے۔"
              : "ShifaCare Family Clinic demo data reset to exact initial seed state.")
        );
        setResetTriggerCount((c) => c + 1);
      }
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      lang={lang}
      className={`min-h-screen bg-[#F8FAFC] text-[#0F172A] ${
        lang === "ur" ? "font-urdu" : "font-sans"
      }`}
    >
      <ClinicHeader
        lang={lang}
        onToggleLanguage={handleToggleLanguage}
        clinicDateLabel={clinicDateLabel}
        user={user}
        onLogout={() => void handleLogout()}
        onResetDemo={
          user?.role === "reception" ? () => void handleResetDemo() : undefined
        }
        isResetting={isResetting}
      />

      {!user ? (
        <LoginView lang={lang} doctors={doctors} onAuthenticated={setUser} />
      ) : user.role === "reception" ? (
        <ReceptionDashboard
          lang={lang}
          doctors={doctors}
          clinicDateLabel={clinicDateLabel}
          resetTriggerCount={resetTriggerCount}
          resetBanner={resetBanner}
          onResetDemo={() => void handleResetDemo()}
          isResetting={isResetting}
        />
      ) : user.role === "doctor" ? (
        <DoctorDashboard lang={lang} user={user} doctors={doctors} />
      ) : (
        <PatientWorkspace lang={lang} user={user} doctors={doctors} />
      )}
    </div>
  );
}
