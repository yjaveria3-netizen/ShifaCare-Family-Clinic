"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  Check,
  Clock,
  Loader2,
  MessageSquare,
  Mic,
  Send,
  ShieldAlert,
  Square,
  X,
} from "lucide-react";
import type { ClientUser } from "@/components/ClinicHeader";
import { ChatMessageContent } from "@/components/ChatMessageContent";
import { EmergencyCallLink } from "@/components/EmergencyCallLink";
import {
  formatVoiceDuration,
  MAX_RECORDING_SECONDS,
  useVoiceMessage,
} from "@/components/useVoiceMessage";
import type {
  AlternativeSlotSuggestion,
  DoctorWithScheduleSummary,
  PendingProposalRecord,
} from "@/lib/scheduling/tools";
import {
  formatLocalizedFullDateTime,
  formatLocalizedProposalSummary,
  localizeAction,
  localizeDoctorName,
  localizeNote,
  localizePersistedAssistantText,
  localizePersonName,
  localizeRoom,
  localizeSchedule,
  localizeSpecialty,
  localizeStatus,
  UI_COPY,
  UiLanguage,
} from "@/lib/i18n/translations";

interface PatientAppointment {
  id: string;
  tokenNumber: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  roomNumber: string;
  startAt: string;
  endAt: string;
  formattedStart: string;
  status: "BOOKED" | "CANCELLED";
  note: string;
}

interface PersistedChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  proposalJson?: Record<string, unknown> | null;
  createdAt: string;
}

interface PatientWorkspaceProps {
  lang: UiLanguage;
  user: ClientUser;
  doctors: DoctorWithScheduleSummary[];
}

function buildContextualLoadingText(
  input: string,
  hasPendingProposal: boolean,
  lang: UiLanguage
): string {
  const lower = input.toLowerCase().trim();

  if (
    hasPendingProposal &&
    /^(yes|haan|han|ji|confirm|ok\s+confirm|kar\s+do|ہاں|جی|تصدیق|کر\s+دیں)/i.test(
      lower
    )
  ) {
    return lang === "ur"
      ? "سلاٹ کی دستیابی کی تصدیق اور اپوائنٹمنٹ محفوظ کی جا رہی ہے..."
      : "Validating slot availability and saving your appointment...";
  }
  if (
    hasPendingProposal &&
    /^(no|nahi|cancel|leave\s+it|no,\s*leave\s+it|rehne\s+do|نہیں|رہنے\s+دیں|منسوخ)/i.test(
      lower
    )
  ) {
    return lang === "ur"
      ? "زیر التواء تبدیلی منسوخ کی جا رہی ہے اور آپ کا شیڈول برقرار رکھا جا رہا ہے..."
      : "Cancelling pending change and keeping your schedule unchanged...";
  }
  if (
    /(my appointments|show my|meri appointment|میری اپوائنٹمنٹس)/i.test(input)
  ) {
    return lang === "ur"
      ? "شفا کیئر فیملی کلینک کے ریکارڈ سے آپ کی اپوائنٹمنٹس لوڈ کی جا رہی ہیں..."
      : "Loading your appointments from ShifaCare Family Clinic records...";
  }

  const docEn = lower.includes("nadia") || input.includes("نادیہ")
    ? "Dr. Nadia"
    : lower.includes("kashif") ||
        lower.includes("dent") ||
        lower.includes("daant") ||
        input.includes("کاشف") ||
        input.includes("دانت")
      ? "Dr. Kashif"
      : lower.includes("amna") ||
          lower.includes("child") ||
          lower.includes("paed") ||
          input.includes("آمنہ") ||
          input.includes("بچ")
        ? "Dr. Amna"
        : "ShifaCare doctors";

  const docUr =
    docEn === "Dr. Nadia"
      ? "ڈاکٹر نادیہ"
      : docEn === "Dr. Kashif"
        ? "ڈاکٹر کاشف"
        : docEn === "Dr. Amna"
          ? "ڈاکٹر آمنہ"
          : "شفا کیئر کے ڈاکٹرز";

  const dayKey =
    lower.includes("friday") || input.includes("جمعہ")
      ? "fri"
      : lower.includes("parson") ||
          lower.includes("thursday") ||
          input.includes("پرسوں") ||
          input.includes("جمعرات")
        ? "thu"
        : lower.includes("kal") ||
            lower.includes("tomorrow") ||
            lower.includes("wednesday") ||
            input.includes("کل") ||
            input.includes("بدھ")
          ? "wed"
          : lower.includes("monday") || input.includes("پیر")
            ? "mon"
            : lower.includes("tuesday") || input.includes("منگل")
              ? "tue"
              : "";

  if (lang === "ur") {
    const dayUrMap: Record<string, string> = {
      fri: "جمعہ 18 دسمبر کو ",
      thu: "جمعرات 17 دسمبر کو ",
      wed: "بدھ 16 دسمبر کو ",
      mon: "پیر 21 دسمبر کو ",
      tue: "منگل 22 دسمبر کو ",
    };
    return `${dayUrMap[dayKey] ?? ""}${docUr} کی دستیابی چیک کی جا رہی ہے...`;
  }

  const dayEnMap: Record<string, string> = {
    fri: " on Friday 18 December",
    thu: " on Thursday 17 December",
    wed: " on Wednesday 16 December",
    mon: " on Monday 21 December",
    tue: " on Tuesday 22 December",
  };
  return `Checking ${docEn}'s availability${dayEnMap[dayKey] ?? ""}...`;
}

export function PatientWorkspace({
  lang,
  user,
  doctors,
}: PatientWorkspaceProps) {
  const t = UI_COPY[lang];

  const [messages, setMessages] = useState<PersistedChatMessage[]>([]);
  const [appointments, setAppointments] = useState<PatientAppointment[]>([]);
  const [pendingProposal, setPendingProposal] =
    useState<PendingProposalRecord | null>(null);
  const [alternatives, setAlternatives] = useState<AlternativeSlotSuggestion[]>(
    []
  );
  const [input, setInput] = useState("");
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [sending, setSending] = useState(false);
  const [loadingLabel, setLoadingLabel] = useState(
    lang === "ur"
      ? "شفا کیئر کلینک کا شیڈول چیک کیا جا رہا ہے..."
      : "Checking ShifaCare clinic schedule..."
  );
  const [confirming, setConfirming] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const tempMsgSeqRef = useRef(0);
  const urduMode = lang === "ur";

  const handleVoiceTranscript = useCallback((transcript: string) => {
    setInput((prev) => {
      const existing = prev.trim();
      const combined = existing ? `${existing} ${transcript}` : transcript;
      return combined.slice(0, 1000);
    });
    // Focus input so the patient can review or edit before sending
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const voice = useVoiceMessage({
    urduMode,
    onTranscript: handleVoiceTranscript,
  });

  const loadChatState = useCallback(async () => {
    try {
      const res = await fetch("/api/chat", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok: boolean;
        messages?: PersistedChatMessage[];
        pendingProposal?: PendingProposalRecord | null;
        myAppointments?: PatientAppointment[];
      };
      if (data.ok) {
        setMessages(data.messages ?? []);
        setPendingProposal(data.pendingProposal ?? null);
        setAppointments(data.myAppointments ?? []);
      }
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    void loadChatState();
  }, [loadChatState]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pendingProposal, sending]);

  const sendMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? input).trim();
    if (!trimmed || sending) return;

    if (voice.phase === "recording") {
      voice.cancelRecording();
    }
    voice.dismissNotice();
    setErrorBanner(null);
    setSuccessBanner(null);
    setAlternatives([]);
    if (!textOverride) setInput("");

    tempMsgSeqRef.current += 1;
    const optimisticId = `temp-${tempMsgSeqRef.current}`;
    setMessages((prev) => [
      ...prev,
      {
        id: optimisticId,
        role: "user",
        content: trimmed,
        createdAt: "",
      },
    ]);
    setLoadingLabel(
      buildContextualLoadingText(trimmed, Boolean(pendingProposal), lang)
    );
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, language: lang }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        reply?: string;
        error?: string;
        pendingProposal?: PendingProposalRecord | null;
        myAppointments?: PatientAppointment[];
        safetyEvent?: string;
        executedChange?: { ok?: boolean; action?: string };
      };

      if (!res.ok || !data.ok) {
        setErrorBanner(
          data.error ||
            (lang === "ur"
              ? "اے آئی شیڈولنگ اسسٹنٹ آپ کی درخواست مکمل نہیں کر سکا۔ براہِ کرم دوبارہ کوشش کریں۔"
              : "The AI scheduling assistant could not complete your request. Please try again.")
        );
        await loadChatState();
        return;
      }

      if (data.myAppointments) {
        setAppointments(data.myAppointments);
      }
      setPendingProposal(data.pendingProposal ?? null);
      if (data.executedChange?.ok) {
        setSuccessBanner(t.updatedSuccessBanner);
      }

      await loadChatState();
    } catch {
      setErrorBanner(
        lang === "ur"
          ? "شیڈولنگ سروس سے رابطہ نہیں ہو سکا۔ براہِ کرم اپنا کنکشن چیک کر کے دوبارہ کوشش کریں۔"
          : "Unable to reach the scheduling service. Please check your connection and try again."
      );
      await loadChatState();
    } finally {
      setSending(false);
    }
  };

  const handleConfirmProposal = async () => {
    if (!pendingProposal || confirming) return;
    setErrorBanner(null);
    setSuccessBanner(null);
    setAlternatives([]);
    setConfirming(true);

    try {
      const res = await fetch(`/api/proposals/${pendingProposal.id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        error?: string;
        conflict?: boolean;
        alternatives?: AlternativeSlotSuggestion[];
        myAppointments?: PatientAppointment[];
      };

      if (!res.ok || !data.ok) {
        setErrorBanner(
          data.error ||
            (lang === "ur"
              ? "اپوائنٹمنٹ کی تبدیلی کی تصدیق نہ ہو سکی۔"
              : "Could not confirm appointment change.")
        );
        if (data.alternatives?.length) {
          setAlternatives(data.alternatives);
        }
        await loadChatState();
        return;
      }

      setSuccessBanner(data.message || t.updatedSuccessBanner);
      setPendingProposal(null);
      if (data.myAppointments) setAppointments(data.myAppointments);
      await loadChatState();
    } catch {
      setErrorBanner(
        lang === "ur"
          ? "تصدیق کے دوران نیٹ ورک کی خرابی پیش آ گئی۔ براہِ کرم دوبارہ کوشش کریں۔"
          : "Network error while confirming change. Please try again."
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleCancelProposal = async () => {
    if (!pendingProposal || confirming) return;
    setErrorBanner(null);
    setSuccessBanner(null);
    setConfirming(true);

    try {
      const res = await fetch(`/api/proposals/${pendingProposal.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        myAppointments?: PatientAppointment[];
      };
      if (data.ok) {
        setPendingProposal(null);
        if (data.myAppointments) setAppointments(data.myAppointments);
        await loadChatState();
      }
    } catch {
      setErrorBanner(
        lang === "ur"
          ? "زیر التواء تجویز منسوخ نہیں ہو سکی۔"
          : "Unable to cancel pending proposal right now."
      );
    } finally {
      setConfirming(false);
    }
  };

  const handleStageCancelAppointment = async (appt: PatientAppointment) => {
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "CANCEL",
          appointmentId: appt.id,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        proposal?: PendingProposalRecord;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.proposal) {
        setErrorBanner(
          data.error ||
            (lang === "ur"
              ? "منسوخی کی درخواست تیار نہیں ہو سکی۔"
              : "Could not prepare cancellation.")
        );
        return;
      }
      setPendingProposal(data.proposal);
    } catch {
      setErrorBanner(
        lang === "ur"
          ? "منسوخی کی تجویز تیار کرنے میں خرابی پیش آ گئی۔"
          : "Unable to stage cancellation proposal."
      );
    }
  };

  const bookedCount = appointments.filter((a) => a.status === "BOOKED").length;
  const localizedUserName = localizePersonName(user.name, lang);

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Main Panel: Conversational Appointment Assistant */}
        <section className="lg:col-span-7 flex flex-col rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] clinic-shadow overflow-hidden min-h-[600px] lg:h-[calc(100vh-7.5rem)]">
          {/* Panel Header */}
          <div className="border-b border-[#E2E8F0] px-5 py-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#0F172A]">
                {t.assistantHeading}
              </h2>
              <p className="text-xs text-[#475569]">{t.assistantSub}</p>
            </div>
            <span className="rounded-full border border-[#A5F3FC] bg-[#ECFEFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#0E7490]">
              {t.confirmationRequired}
            </span>
          </div>

          {/* Quick Starter Prompts */}
          <div className="border-b border-[#E2E8F0] bg-[#F1F5F9]/70 px-5 py-2.5 flex flex-wrap gap-1.5">
            {t.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => void sendMessage(prompt)}
                className="rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1 text-xs font-medium text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F8FAFC] transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Feedback Banners */}
          {errorBanner && (
            <div className="mx-5 mt-3 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#B91C1C] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-medium">{errorBanner}</p>
                {alternatives.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {alternatives.map((alt) => {
                      const label = formatLocalizedFullDateTime(
                        alt.startAt,
                        lang
                      );
                      return (
                        <button
                          key={alt.startAt}
                          type="button"
                          onClick={() =>
                            void sendMessage(
                              lang === "ur"
                                ? `براہِ کرم اس کے بجائے ${label} بُک کر دیں`
                                : `Please book ${alt.fullDateTime} instead`
                            )
                          }
                          className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-[11px] font-medium text-[#047857] hover:bg-[#D1FAE5] tabular-nums cursor-pointer"
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {successBanner && (
            <div className="mx-5 mt-3 rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs font-medium text-[#047857] flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4 shrink-0" />
              <span>{successBanner}</span>
            </div>
          )}

          {/* Chat Thread */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3.5 clinic-scroll">
            {loadingInitial ? (
              <div className="flex items-center justify-center py-12 text-sm text-[#475569] gap-2">
                <Loader2 className="h-4 w-4 animate-spin text-[#0E7490]" />
                {t.loadingConversation}
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-4 text-sm text-[#0F172A] leading-relaxed">
                <div className="flex items-center gap-2 font-semibold text-[#0E7490] mb-1">
                  <MessageSquare className="h-4 w-4" />
                  {t.welcomeGreeting(localizedUserName)}
                </div>
                <p className="text-[#475569]">{t.welcomeBody}</p>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                const isEmergency =
                  msg.proposalJson?.safetyEvent === "EMERGENCY_1122";
                const isPrivacy =
                  msg.proposalJson?.safetyEvent === "PRIVACY_GUARD";

                if (isUser) {
                  return (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[82%] rounded-xl bg-[#0284C7] px-4 py-2.5 text-sm text-[#FFFFFF] leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                const displayContent = localizePersistedAssistantText(
                  msg.content,
                  msg.proposalJson,
                  lang
                );

                if (isEmergency) {
                  return (
                    <div key={msg.id} className="flex justify-start">
                      <div className="max-w-[88%] rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C] leading-relaxed">
                        <div className="mb-1.5 flex items-center gap-1.5 font-semibold">
                          <ShieldAlert className="h-4 w-4 shrink-0" />
                          {t.emergencyBannerHeader}
                        </div>
                        <ChatMessageContent content={displayContent} />
                        <div className="mt-3 pt-2.5 border-t border-[#FECACA]">
                          <EmergencyCallLink
                            lang={lang}
                            variant="solid"
                            showDesktopHint
                          />
                        </div>
                      </div>
                    </div>
                  );
                }

                const mentions1122 = /\b1122\b/.test(displayContent);

                return (
                  <div key={msg.id} className="flex justify-start">
                    <div
                      className={`max-w-[86%] rounded-xl border px-4 py-2.5 text-sm leading-relaxed ${
                        isPrivacy
                          ? "border-[#FDE68A] bg-[#FFFBEB] text-[#0F172A]"
                          : "border-[#E2E8F0] bg-[#F1F5F9] text-[#0F172A]"
                      }`}
                    >
                      <ChatMessageContent content={displayContent} />
                      {mentions1122 && (
                        <div className="mt-2.5 pt-2 border-t border-[#FECACA]">
                          <EmergencyCallLink
                            lang={lang}
                            variant="solid"
                            showDesktopHint
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {/* Contextual Loading Indicator */}
            {sending && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-2.5 text-xs font-medium text-[#475569]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0E7490]" />
                  <span>{loadingLabel}</span>
                </div>
              </div>
            )}

            {/* Inline Pending Confirmation Card — DESIGN.md exact token (#ECFDF5, 1.5px solid #10B981) */}
            {pendingProposal && (
              <div className="rounded-xl border-[1.5px] border-[#10B981] bg-[#ECFDF5] p-4 text-[#0F172A]">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#FFFFFF] px-2.5 py-0.5 text-xs font-semibold text-[#047857]">
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    {t.awaitingConfirmation} ·{" "}
                    {localizeAction(pendingProposal.action, lang)}
                  </span>
                  <span className="rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2.5 py-0.5 text-[11px] font-medium text-[#0369A1]">
                    {localizeDoctorName(pendingProposal.doctorName, lang)} ·{" "}
                    {localizeSpecialty(pendingProposal.doctorSpecialty, lang)}
                  </span>
                </div>

                <p className="text-sm font-medium text-[#0F172A] mb-3 leading-relaxed">
                  {formatLocalizedProposalSummary(pendingProposal, lang)}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3.5 text-xs">
                  {pendingProposal.oldStartAt && (
                    <div className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2">
                      <span className="block text-[11px] font-medium text-[#64748B]">
                        {t.oldSlotLabel}
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#0F172A] tabular-nums">
                        {formatLocalizedFullDateTime(
                          pendingProposal.oldStartAt,
                          lang
                        )}
                      </span>
                    </div>
                  )}
                  {pendingProposal.newStartAt && (
                    <div className="rounded-lg border border-[#A7F3D0] bg-[#FFFFFF] px-3 py-2">
                      <span className="block text-[11px] font-medium text-[#047857]">
                        {t.newSlotLabel}
                      </span>
                      <span className="mt-0.5 block font-semibold text-[#0F172A] tabular-nums">
                        {formatLocalizedFullDateTime(
                          pendingProposal.newStartAt,
                          lang
                        )}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={confirming}
                    onClick={() => void handleConfirmProposal()}
                    className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#059669] bg-[#10B981] px-4 py-2 text-xs font-semibold text-[#FFFFFF] hover:bg-[#059669] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {confirming ? t.savingBtn : t.confirmBtn}
                  </button>

                  <button
                    type="button"
                    disabled={confirming}
                    onClick={() => void handleCancelProposal()}
                    className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#FCA5A5] bg-[#FFFFFF] px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t.cancelLeaveItBtn}
                  </button>

                  <span className="text-[11px] text-[#475569]">
                    {t.orReplyHint}
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Voice Message Status / Fallback Notice Bar */}
          {(voice.phase !== "idle" || voice.notice) && (
            <div
              aria-live="polite"
              className="border-t border-[#E2E8F0] bg-[#F1F5F9] px-4 py-2"
            >
              {voice.phase === "recording" ? (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-xs text-[#B91C1C]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 rounded-full bg-[#B91C1C] animate-pulse shrink-0" />
                    <span className="font-semibold">
                      {urduMode
                        ? "وائس میسج ریکارڈ ہو رہا ہے..."
                        : "Recording voice message..."}
                    </span>
                    <span
                      dir="ltr"
                      className="rounded-full border border-[#FECACA] bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#B91C1C] tabular-nums"
                    >
                      {formatVoiceDuration(voice.elapsedSeconds)} /{" "}
                      {formatVoiceDuration(MAX_RECORDING_SECONDS)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={voice.cancelRecording}
                    className="rounded-md border border-[#FCA5A5] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors cursor-pointer"
                  >
                    {urduMode ? "منسوخ کریں" : "Discard"}
                  </button>
                </div>
              ) : voice.phase === "transcribing" ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#A5F3FC] bg-[#ECFEFF] px-3 py-1.5 text-xs font-medium text-[#0E7490]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                  <span>
                    {urduMode
                      ? "آواز کو تحریر میں تبدیل کیا جا رہا ہے..."
                      : "Transcribing voice message..."}
                  </span>
                </div>
              ) : voice.notice ? (
                <div
                  className={`flex items-start justify-between gap-2 rounded-lg border px-3 py-1.5 text-xs ${
                    voice.notice.kind === "error"
                      ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C]"
                      : voice.notice.kind === "warning"
                        ? "border-[#FDE68A] bg-[#FFFBEB] text-[#B45309]"
                        : "border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490]"
                  }`}
                >
                  <span className="font-medium leading-relaxed">
                    {urduMode ? voice.notice.ur : voice.notice.en}
                  </span>
                  <button
                    type="button"
                    onClick={voice.dismissNotice}
                    aria-label={urduMode ? "اطلاع بند کریں" : "Dismiss notice"}
                    className="shrink-0 rounded p-0.5 opacity-75 hover:opacity-100 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : null}
            </div>
          )}

          {/* Chat Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="border-t border-[#E2E8F0] bg-[#FFFFFF] p-4 flex items-center gap-2.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={1000}
              disabled={sending || voice.phase === "transcribing"}
              placeholder={t.chatPlaceholder}
              className="flex-1 rounded-[10px] border border-[#CBD5E1] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0E7490] focus:outline-none focus:ring-2 focus:ring-[#CFFAFE] disabled:bg-[#F1F5F9]"
            />

            {/* Voice Message (VM) Record / Stop Button */}
            <button
              type="button"
              onClick={voice.toggleRecording}
              disabled={sending || voice.phase === "transcribing"}
              aria-pressed={voice.phase === "recording"}
              aria-label={
                voice.phase === "recording"
                  ? urduMode
                    ? "ریکارڈنگ بند کریں اور تحریر میں بدلیں"
                    : "Stop recording and transcribe voice message"
                  : voice.phase === "transcribing"
                    ? urduMode
                      ? "آواز کو تحریر میں تبدیل کیا جا رہا ہے..."
                      : "Transcribing voice message..."
                    : urduMode
                      ? "وائس میسج ریکارڈ کریں (انگریزی، اردو یا رومن اردو)"
                      : "Record voice message (English, Urdu, or Roman Urdu)"
              }
              title={
                voice.phase === "recording"
                  ? urduMode
                    ? "ریکارڈنگ بند کریں اور تحریر میں بدلیں"
                    : "Stop recording and transcribe voice message"
                  : voice.phase === "transcribing"
                    ? urduMode
                      ? "آواز کو تحریر میں تبدیل کیا جا رہا ہے..."
                      : "Transcribing voice message..."
                    : urduMode
                      ? "وائس میسج ریکارڈ کریں (انگریزی، اردو یا رومن اردو)"
                      : "Record voice message (English, Urdu, or Roman Urdu)"
              }
              className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed ${
                voice.phase === "recording"
                  ? "border-[1.5px] border-[#B91C1C] bg-[#FEF2F2] text-[#B91C1C] hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FECACA]"
                  : voice.phase === "transcribing"
                    ? "border border-[#0E7490] bg-[#ECFEFF] text-[#0E7490]"
                    : "border border-[#CBD5E1] bg-[#FFFFFF] text-[#475569] hover:border-[#0E7490] hover:bg-[#F1F5F9] hover:text-[#0E7490] focus-visible:border-[#0E7490] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CFFAFE] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
              }`}
            >
              {voice.phase === "recording" ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-current shrink-0" />
                  <span dir="ltr" className="text-xs font-semibold tabular-nums">
                    {formatVoiceDuration(voice.elapsedSeconds)}
                  </span>
                </>
              ) : voice.phase === "transcribing" ? (
                <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              ) : (
                <Mic className="h-4 w-4 shrink-0" />
              )}
            </button>

            <button
              type="submit"
              disabled={sending || voice.phase !== "idle" || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#0E7490] bg-[#0E7490] px-4 py-2.5 text-sm font-semibold text-[#FFFFFF] hover:bg-[#155E75] disabled:border-[#E2E8F0] disabled:bg-[#E2E8F0] disabled:text-[#94A3B8] transition-colors cursor-pointer"
            >
              <Send className="h-4 w-4" />
              {t.sendBtn}
            </button>
          </form>
        </section>

        {/* Right Panel: Live "My appointments" + Clinic Doctors & Hours */}
        <aside className="lg:col-span-5 space-y-5">
          {/* My Appointments Card */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 clinic-shadow">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-[#0F172A]">
                  {t.myAppointmentsHeading}
                </h2>
                <p className="text-xs text-[#64748B]">
                  {t.showingRecordsFor(localizedUserName)}
                </p>
              </div>
              <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#047857] tabular-nums">
                {t.bookedBadgeCount(bookedCount)}
              </span>
            </div>

            {appointments.length === 0 ? (
              <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-sm text-[#475569] leading-relaxed">
                {t.noAppointmentsYet}
              </div>
            ) : (
              <div className="space-y-3">
                {appointments.map((appt) => {
                  const isBooked = appt.status === "BOOKED";
                  const localizedDate = formatLocalizedFullDateTime(
                    appt.startAt,
                    lang
                  );
                  return (
                    <div
                      key={appt.id}
                      className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-3.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#0F172A]">
                            {localizeDoctorName(appt.doctorName, lang)}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-full border border-[#BAE6FD] bg-[#F0F9FF] px-2 py-0.5 text-[11px] font-medium text-[#0369A1]">
                              {localizeSpecialty(appt.doctorSpecialty, lang)}
                            </span>
                            {appt.note && (
                              <span className="rounded-full border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                                {localizeNote(appt.note, lang)}
                              </span>
                            )}
                          </div>
                        </div>

                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            isBooked
                              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#047857]"
                              : "border-[#CBD5E1] bg-[#F1F5F9] text-[#475569]"
                          }`}
                        >
                          {localizeStatus(appt.status, lang)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium text-[#0F172A] tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-[#0E7490] shrink-0" />
                        <span>{localizedDate}</span>
                      </div>

                      <div className="mt-2 pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2 text-[11px] text-[#64748B]">
                        <span className="tabular-nums">
                          {localizeRoom(appt.roomNumber, lang)} · {t.tokenLabel}{" "}
                          <span dir="ltr" className="inline-block">
                            {appt.tokenNumber}
                          </span>
                        </span>
                        {isBooked && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setInput(
                                  lang === "ur"
                                    ? `${localizeDoctorName(appt.doctorName, "ur")} (${localizedDate}) کی اپوائنٹمنٹ تبدیل کر کے `
                                    : `Reschedule my appointment with ${appt.doctorName} (${appt.formattedStart}) to `
                                );
                                inputRef.current?.focus();
                              }}
                              className="rounded-md border border-[#CBD5E1] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-medium text-[#0F172A] hover:border-[#0284C7] hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                            >
                              {t.rescheduleBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleStageCancelAppointment(appt)
                              }
                              className="rounded-md border border-[#FCA5A5] bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                            >
                              {t.cancelBtn}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Clinic Doctors & Hours Reference */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 clinic-shadow">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-[#0F172A]">
                {t.shifaDoctorsHours}
              </h3>
              <span className="rounded-full border border-[#CBD5E1] bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#475569]">
                {t.closedSatSun}
              </span>
            </div>

            <div className="space-y-2.5">
              {doctors.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0F172A]">
                      {localizeDoctorName(doc.name, lang)}
                    </span>
                    <span className="text-[11px] font-medium text-[#0284C7]">
                      {localizeSpecialty(doc.specialty, lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#475569] tabular-nums">
                    {localizeSchedule(doc.id, doc.scheduleLabel, lang)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Emergency 1122 Notice & One-Tap Call Link */}
          <section className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#B91C1C] leading-relaxed">
            <div className="flex items-start gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-2.5">
                <p>
                  <span className="font-semibold">{t.emergencyTitle}</span>{" "}
                  {t.emergencyBody}
                </p>
                <EmergencyCallLink
                  lang={lang}
                  variant="outline"
                  showDesktopHint
                />
              </div>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
