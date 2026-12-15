"use client";

import React from "react";
import { ArrowRight, MapPin, Stethoscope, UserRound } from "lucide-react";
import { TriageIntelligence } from "@/types/shifacare";

interface SymptomTriageCardProps {
  triage: TriageIntelligence["triage"];
  fastModel: string;
  fastModelMs: number;
}

export function SymptomTriageCard({
  triage,
  fastModel,
  fastModelMs,
}: SymptomTriageCardProps) {
  const urgencyBadgeStyles =
    triage.urgency === "Urgent"
      ? "bg-[#FFF7ED] text-[#EA580C] border-[#FDBA74]"
      : triage.urgency === "Priority"
        ? "bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1]"
        : "bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]";

  return (
    <section className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] no-print">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-semibold text-[#EA580C]">
            01
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F172A]">
            Instant Symptom &amp; Specialty Triage
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center rounded border border-[#E2E8F0] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#64748B]">
            {fastModel} · {fastModelMs}ms
          </span>
          <span
            className={`inline-flex items-center rounded border px-2 py-0.5 text-[11px] font-semibold ${urgencyBadgeStyles}`}
          >
            {triage.urgency} Triage
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4">
        {/* Patient + Routing Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-md border border-[#E2E8F0] bg-[#FAFAFA] px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
              <UserRound className="h-3.5 w-3.5" />
              Patient Profile
            </div>
            <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
              {triage.patientName}
            </p>
            <p className="text-xs text-[#475569]">
              {triage.patientAge}
              {triage.patientEmail ? ` · ${triage.patientEmail}` : ""}
            </p>
            <div className="mt-2 flex items-center gap-1 text-[11px] text-[#64748B]">
              <MapPin className="h-3 w-3 shrink-0 text-[#EA580C]" />
              <span className="truncate">{triage.clinicLocation}</span>
            </div>
          </div>

          <div className="rounded-md border border-[#E2E8F0] bg-[#FAFAFA] px-3.5 py-3">
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
              <Stethoscope className="h-3.5 w-3.5" />
              Matched Specialty &amp; Doctor
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <p className="text-sm font-semibold text-[#0F172A]">
                {triage.specialty}
              </p>
              <span className="rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
                {triage.departmentCode}
              </span>
            </div>
            <p className="text-xs font-medium text-[#0F172A] mt-0.5">
              {triage.doctorName}
            </p>
            <p className="text-[11px] text-[#64748B]">
              {triage.doctorCredentials} · {triage.roomNumber}
            </p>
          </div>
        </div>

        {/* Roman Urdu -> Clinical Normalization */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
              Bilingual Symptom Extraction
            </span>
            <span className="font-mono text-[10px] text-[#64748B]">
              {triage.symptoms.length} indicators mapped
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {triage.symptoms.map((sym, index) => (
              <div
                key={`${sym.sourcePhrase}-${index}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    sym.severity === "high"
                      ? "bg-[#EA580C]"
                      : sym.severity === "moderate"
                        ? "bg-[#0F172A]"
                        : "bg-[#94A3B8]"
                  }`}
                />
                <span className="text-[#64748B] italic">
                  &ldquo;{sym.sourcePhrase}&rdquo;
                </span>
                <ArrowRight className="h-3 w-3 text-[#94A3B8]" />
                <span className="font-medium text-[#0F172A]">
                  {sym.clinicalTerm}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clinical Handoff Note & Prep Flags */}
        <div className="border-t border-[#E2E8F0] pt-3.5 flex flex-col gap-2.5">
          <p className="text-xs leading-relaxed text-[#475569]">
            <span className="font-semibold text-[#0F172A]">Desk Handoff: </span>
            {triage.handoffSummary}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {triage.prepFlags.map((flag) => (
              <span
                key={flag}
                className="inline-flex items-center rounded border border-[#E2E8F0] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#475569]"
              >
                {flag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
