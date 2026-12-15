"use client";

import React, { useState } from "react";
import { Check, Copy, Printer } from "lucide-react";
import { ClinicSlotOption, TriageIntelligence } from "@/types/shifacare";
import { TokenQrMatrix } from "@/components/TokenQrMatrix";

interface DigitalTokenCardProps {
  triage: TriageIntelligence["triage"];
  tokenSlip: TriageIntelligence["tokenSlip"];
  selectedSlot: ClinicSlotOption;
}

export function DigitalTokenCard({
  triage,
  tokenSlip,
  selectedSlot,
}: DigitalTokenCardProps) {
  const [copied, setCopied] = useState(false);

  const slotSeq = selectedSlot.tokenNumber.split("-").pop() ?? "001";
  const dynamicVerifyRef = `${tokenSlip.verificationPrefix}-${slotSeq}${triage.departmentCode}-ISB`;

  const handleCopy = async () => {
    const summary = [
      `SHIFACARE FAMILY CLINIC — DIGITAL TOKEN ${selectedSlot.tokenNumber}`,
      `Clinic: ${tokenSlip.clinicTitle}`,
      `Patient: ${triage.patientName} (${triage.patientAge})`,
      `Doctor: ${triage.doctorName} · ${triage.specialty} (${triage.roomNumber})`,
      `Slot: ${selectedSlot.timeWindow} | Est. Turn: ${selectedSlot.estimatedTurnTime} (~${selectedSlot.estimatedWaitMinutes} min wait)`,
      `Ref: ${dynamicVerifyRef}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <section className="rounded-lg border border-[#E2E8F0] border-t-2 border-t-[#EA580C] bg-[#FFFFFF] print-only-slip">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3 no-print">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-semibold text-[#EA580C]">
            03
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F172A]">
            Printable Digital Token Slip
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#0F172A] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#EA580C]" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#64748B]" />
                Copy Slip
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded bg-[#0F172A] px-3 py-1 text-xs font-medium text-white hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Token
          </button>
        </div>
      </div>

      {/* Printable Slip Body */}
      <div className="p-5">
        {/* Ticket Top Band */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#EA580C]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B] truncate">
                {tokenSlip.clinicTitle}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                {selectedSlot.tokenNumber}
              </span>
              <span className="rounded border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-semibold text-[#EA580C]">
                {triage.urgency}
              </span>
            </div>

            <p className="mt-1 font-mono text-[11px] text-[#64748B]">
              VERIFY REF · {dynamicVerifyRef} · CONSULT FEE{" "}
              {tokenSlip.feeEstimate}
            </p>
          </div>

          <TokenQrMatrix
            seed={`${selectedSlot.tokenNumber}-${dynamicVerifyRef}`}
          />
        </div>

        {/* Perforated Ticket Divider */}
        <div className="relative my-4 border-t border-dashed border-[#CBD5E1]" />

        {/* Structured Slip Metadata Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Patient
            </span>
            <span className="mt-0.5 block font-semibold text-[#0F172A]">
              {triage.patientName}
            </span>
          </div>

          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Consultant
            </span>
            <span className="mt-0.5 block font-semibold text-[#0F172A]">
              {triage.doctorName}
            </span>
          </div>

          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Department / Room
            </span>
            <span className="mt-0.5 block font-semibold text-[#0F172A]">
              {triage.specialty} · {triage.roomNumber}
            </span>
          </div>

          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Confirmed Slot
            </span>
            <span className="mt-0.5 block font-mono font-semibold text-[#0F172A]">
              {selectedSlot.timeWindow}
            </span>
          </div>

          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Est. Turn Time
            </span>
            <span className="mt-0.5 block font-mono font-semibold text-[#EA580C]">
              {selectedSlot.estimatedTurnTime}
            </span>
          </div>

          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Queue Position
            </span>
            <span className="mt-0.5 block font-mono font-semibold text-[#0F172A]">
              #{selectedSlot.patientsAhead + 1} ({selectedSlot.patientsAhead}{" "}
              ahead)
            </span>
          </div>
        </div>

        {/* Bilingual Patient Instructions */}
        <div className="mt-4 rounded-md border border-[#E2E8F0] bg-[#FAFAFA] p-3 space-y-2">
          <div className="flex gap-2 text-xs leading-relaxed">
            <span className="shrink-0 rounded bg-[#0F172A] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white h-fit mt-0.5">
              EN
            </span>
            <p className="text-[#475569]">{tokenSlip.arrivalNoteEn}</p>
          </div>
          <div className="border-t border-[#E2E8F0] pt-2 flex gap-2 text-xs leading-relaxed">
            <span className="shrink-0 rounded bg-[#EA580C] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white h-fit mt-0.5">
              UR
            </span>
            <p className="text-[#0F172A]">{tokenSlip.arrivalNoteRomanUrdu}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
