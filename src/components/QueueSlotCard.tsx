"use client";

import React from "react";
import { Check, Clock3, Users } from "lucide-react";
import { ClinicSlotOption, TriageIntelligence } from "@/types/shifacare";

interface QueueSlotCardProps {
  queue: TriageIntelligence["queue"];
  selectedSlotId: string;
  onSelectSlot: (slotId: string) => void;
  reasoningModel: string;
  reasoningModelMs: number;
}

export function QueueSlotCard({
  queue,
  selectedSlotId,
  onSelectSlot,
  reasoningModel,
  reasoningModelMs,
}: QueueSlotCardProps) {
  const selectedSlot: ClinicSlotOption =
    queue.slots.find((s) => s.id === selectedSlotId) ?? queue.slots[0];

  return (
    <section className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] no-print">
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[11px] font-semibold text-[#EA580C]">
            02
          </span>
          <h2 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F172A]">
            Live Slot &amp; Queue Wait-Time Estimation
          </h2>
        </div>

        <span className="hidden sm:inline-flex items-center rounded border border-[#E2E8F0] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] text-[#64748B]">
          {reasoningModel} · {reasoningModelMs}ms
        </span>
      </div>

      {/* Card Body */}
      <div className="p-5 space-y-4">
        {/* Queue Telemetry Strip */}
        <div className="grid grid-cols-3 gap-3 rounded-md border border-[#E2E8F0] bg-[#FAFAFA] px-3.5 py-2.5">
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Now Serving
            </span>
            <span className="mt-0.5 block font-mono text-xs font-semibold text-[#0F172A]">
              {queue.currentlyServingToken}
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              Avg Consult Pace
            </span>
            <span className="mt-0.5 block font-mono text-xs font-semibold text-[#0F172A]">
              ~{queue.avgConsultMinutes} min / pt
            </span>
          </div>
          <div>
            <span className="block text-[10px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
              OPD Flow
            </span>
            <span className="mt-0.5 block text-xs font-semibold text-[#0F172A]">
              {queue.opdStatus}
            </span>
          </div>
        </div>

        {/* Clickable Slots Grid */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium uppercase tracking-[0.05em] text-[#64748B]">
              Select Available Window
            </span>
            <span className="text-[11px] text-[#64748B]">
              Updates digital token slip live
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {queue.slots.map((slot) => {
              const isSelected = slot.id === selectedSlot.id;
              return (
                <button
                  key={slot.id}
                  type="button"
                  onClick={() => onSelectSlot(slot.id)}
                  className={`group text-left rounded-md border p-3 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-[#EA580C] bg-[#FFF7ED]"
                      : "border-[#E2E8F0] bg-[#FFFFFF] hover:border-[#94A3B8] hover:bg-[#FAFAFA]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-[0.05em] ${
                        isSelected ? "text-[#EA580C]" : "text-[#64748B]"
                      }`}
                    >
                      {slot.label}
                    </span>
                    {isSelected && (
                      <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#EA580C] text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 font-mono text-xs font-semibold text-[#0F172A]">
                    {slot.timeWindow}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#475569]">
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3 w-3 text-[#64748B]" />
                      {slot.patientsAhead} ahead
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-medium text-[#0F172A]">
                      <Clock3 className="h-3 w-3 text-[#EA580C]" />
                      ~{slot.estimatedWaitMinutes}m
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Slot Queue Load Meter */}
        <div className="pt-1">
          <div className="mb-1.5 flex items-center justify-between text-[11px]">
            <span className="text-[#475569]">
              Selected Slot Load ·{" "}
              <span className="font-mono font-semibold text-[#0F172A]">
                Est. Turn {selectedSlot.estimatedTurnTime}
              </span>
            </span>
            <span className="font-mono font-semibold text-[#0F172A]">
              {selectedSlot.queueLoadPercent}% capacity
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
            <div
              className="h-full rounded-full bg-[#EA580C] transition-all duration-300"
              style={{ width: `${selectedSlot.queueLoadPercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
