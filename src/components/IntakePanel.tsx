"use client";

import React from "react";
import { RotateCcw, Sparkles, CheckCircle2 } from "lucide-react";
import { SampleScenario } from "@/types/shifacare";

interface IntakePanelProps {
  scenarios: SampleScenario[];
  activeScenarioId: string | null;
  inputText: string;
  onInputChange: (value: string) => void;
  onSelectScenario: (scenario: SampleScenario) => void;
  onAnalyze: () => void;
  onClear: () => void;
  isAnalyzing: boolean;
  savedStatus: "idle" | "saved";
  lastSavedLabel: string;
}

export function IntakePanel({
  scenarios,
  activeScenarioId,
  inputText,
  onInputChange,
  onSelectScenario,
  onAnalyze,
  onClear,
  isAnalyzing,
  savedStatus,
  lastSavedLabel,
}: IntakePanelProps) {
  const trimmed = inputText.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const charCount = inputText.length;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && trimmed.length > 0) {
      e.preventDefault();
      onAnalyze();
    }
  };

  return (
    <aside className="w-full lg:w-[45%] flex flex-col border-b lg:border-b-0 lg:border-r border-[#E2E8F0] bg-[#FFFFFF] no-print">
      {/* Top Sample Scenario Pills Strip */}
      <div className="border-b border-[#E2E8F0] px-5 py-3.5 bg-[#FAFAFA]/60">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#64748B]">
            Load Sample Scenario
          </span>
          <span className="font-mono text-[10px] text-[#64748B]">
            Roman Urdu · English
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {scenarios.map((scenario) => {
            const isActive = activeScenarioId === scenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => onSelectScenario(scenario)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "border-[#EA580C] bg-[#FFF7ED] text-[#EA580C]"
                    : "border-[#E2E8F0] bg-[#FFFFFF] text-[#0F172A] hover:border-[#94A3B8] hover:bg-[#FAFAFA]"
                }`}
              >
                <span>{scenario.pillLabel}</span>
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? "text-[#EA580C]/80" : "text-[#64748B]"
                  }`}
                >
                  {scenario.pillMeta}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* High-Focus Editorial Writing Canvas */}
      <div className="flex-1 flex flex-col px-6 py-5 min-h-[260px] lg:min-h-0">
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="intake-canvas"
            className="text-xs font-semibold uppercase tracking-[0.06em] text-[#0F172A]"
          >
            Patient Intake &amp; Booking Request
          </label>
          <span className="text-[11px] text-[#64748B]">
            Type naturally in Roman Urdu or English
          </span>
        </div>

        <textarea
          id="intake-canvas"
          value={inputText}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          placeholder="Example: Meri 4 saal ki beti ko kal raat se 102 bukhar aur khansi hai, aaj shaam 5 baje ke baad ShifaCare Family Clinic, Islamabad mein Dr. Amna Farooq ka slot chahiye..."
          className="flex-1 w-full resize-none bg-transparent text-[15px] leading-[1.75] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none editorial-scroll"
        />

        {/* Subtle Bilingual Guidance Hint */}
        <div className="mt-4 pt-3 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <span>
            Include patient name, age, symptoms, preferred branch &amp; time window.
          </span>
          <span className="font-mono text-[10px] text-[#94A3B8]">
            Ctrl + Enter to run
          </span>
        </div>
      </div>

      {/* Bottom Telemetry & Action Bar */}
      <div className="border-t border-[#E2E8F0] bg-[#FAFAFA] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Word & Character Counter */}
          <div className="font-mono text-xs text-[#475569] tabular-nums">
            <span className="font-semibold text-[#0F172A]">{wordCount}</span>{" "}
            {wordCount === 1 ? "word" : "words"}
            <span className="mx-1.5 text-[#CBD5E1]">·</span>
            <span className="font-semibold text-[#0F172A]">{charCount}</span>{" "}
            chars
          </div>

          <span className="hidden sm:inline-block h-3.5 w-px bg-[#E2E8F0]" />

          {/* Auto-Save to localStorage Indicator */}
          <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] text-[#64748B]">
            <CheckCircle2
              className={`h-3.5 w-3.5 ${
                savedStatus === "saved" ? "text-[#EA580C]" : "text-[#94A3B8]"
              }`}
            />
            <span>{lastSavedLabel}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClear}
            disabled={!inputText}
            title="Clear canvas"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] hover:border-[#CBD5E1] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>

          <button
            type="button"
            onClick={onAnalyze}
            disabled={!trimmed || isAnalyzing}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#EA580C] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#C2410C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isAnalyzing ? "Parsing..." : "Parse & Issue Token"}
          </button>
        </div>
      </div>
    </aside>
  );
}
