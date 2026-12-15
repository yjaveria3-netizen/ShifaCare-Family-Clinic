"use client";

import React from "react";
import { Activity, Clock, Cpu, Languages } from "lucide-react";
import { ClinicSlotOption, TriageIntelligence } from "@/types/shifacare";

interface MetricsBarProps {
  metrics: TriageIntelligence["metrics"];
  selectedSlot: ClinicSlotOption;
  isAnalyzing: boolean;
}

export function MetricsBar({
  metrics,
  selectedSlot,
  isAnalyzing,
}: MetricsBarProps) {
  return (
    <div className="sticky top-0 z-10 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm no-print">
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F0]">
        {/* Live Groq Response Latency Indicator */}
        <div className="px-4 py-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2 w-2 rounded-full ${
                  isAnalyzing
                    ? "bg-[#EA580C] animate-ping"
                    : "bg-[#EA580C]"
                }`}
              />
              Groq Latency
            </span>
            <Activity className="h-3.5 w-3.5 text-[#EA580C]" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-lg font-semibold tracking-tight text-[#0F172A] tabular-nums">
              {isAnalyzing ? "···" : `${metrics.totalLatencyMs} ms`}
            </span>
            <span className="font-mono text-[10px] text-[#64748B] truncate">
              {isAnalyzing
                ? "streaming"
                : `${metrics.fastModelMs}+${metrics.reasoningModelMs}ms`}
            </span>
          </div>
        </div>

        {/* Dual-Model Pipeline */}
        <div className="px-4 py-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            <span>Pipeline</span>
            <Cpu className="h-3.5 w-3.5 text-[#64748B]" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-xs font-semibold text-[#0F172A] truncate">
              8B → 70B
            </span>
            <span className="font-mono text-[10px] text-[#64748B]">
              {metrics.confidencePercent}% conf
            </span>
          </div>
        </div>

        {/* Bilingual Detection */}
        <div className="px-4 py-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            <span>Language</span>
            <Languages className="h-3.5 w-3.5 text-[#64748B]" />
          </div>
          <div className="mt-1">
            <span className="text-xs font-semibold text-[#0F172A]">
              {metrics.languageMix}
            </span>
          </div>
        </div>

        {/* Live Est. Wait */}
        <div className="px-4 py-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[#64748B]">
            <span>Est. Wait</span>
            <Clock className="h-3.5 w-3.5 text-[#64748B]" />
          </div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
              ~{selectedSlot.estimatedWaitMinutes} min
            </span>
            <span className="text-[11px] text-[#64748B]">
              ({selectedSlot.patientsAhead} ahead)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
