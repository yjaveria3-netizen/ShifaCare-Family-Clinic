"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { SAMPLE_SCENARIOS, runMockGroqAnalysis } from "@/lib/mock-scenarios";
import { SHIFACARE_CLINIC } from "@/lib/clinic-identity";
import { SampleScenario, TriageIntelligence } from "@/types/shifacare";
import { IntakePanel } from "@/components/IntakePanel";
import { MetricsBar } from "@/components/MetricsBar";
import { SymptomTriageCard } from "@/components/SymptomTriageCard";
import { QueueSlotCard } from "@/components/QueueSlotCard";
import { DigitalTokenCard } from "@/components/DigitalTokenCard";

const STORAGE_KEY = "shifacare:intake-draft:v1";
const DRAFT_EVENT = "shifacare:draft-change";

function subscribeToDraft(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(DRAFT_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(DRAFT_EVENT, callback);
  };
}

function readDraftSnapshot(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getServerDraftSnapshot(): string | null {
  return null;
}

function writeDraftToStorage(value: string) {
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    window.dispatchEvent(new Event(DRAFT_EVENT));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function ShifaCareWorkspace() {
  const defaultScenario = SAMPLE_SCENARIOS[0];

  const storedDraft = useSyncExternalStore(
    subscribeToDraft,
    readDraftSnapshot,
    getServerDraftSnapshot
  );

  // If the user has a saved draft in localStorage (including cleared ""), reflect it cleanly
  const inputText = storedDraft !== null ? storedDraft : defaultScenario.inputText;

  const activeScenarioId = useMemo(() => {
    const matched = SAMPLE_SCENARIOS.find(
      (s) => s.inputText.trim() === inputText.trim()
    );
    return matched ? matched.id : null;
  }, [inputText]);

  const [overrideIntelligence, setOverrideIntelligence] =
    useState<TriageIntelligence | null>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  const analyzeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);
    };
  }, []);

  // Derive initial intelligence cleanly from restored draft if no explicit run happened yet
  const intelligence = useMemo(() => {
    if (overrideIntelligence) return overrideIntelligence;
    if (storedDraft && storedDraft.trim().length > 0) {
      return runMockGroqAnalysis(storedDraft);
    }
    return defaultScenario.result;
  }, [overrideIntelligence, storedDraft, defaultScenario.result]);

  const triggerAnalysis = useCallback((textToParse: string) => {
    if (!textToParse.trim()) return;
    if (analyzeTimerRef.current) clearTimeout(analyzeTimerRef.current);

    setIsAnalyzing(true);
    const nextResult = runMockGroqAnalysis(textToParse);
    const simulatedDelay = Math.min(
      220,
      Math.max(95, nextResult.metrics.totalLatencyMs)
    );

    analyzeTimerRef.current = setTimeout(() => {
      setOverrideIntelligence(nextResult);
      setSelectedSlotId(nextResult.queue.slots[0].id);
      setIsAnalyzing(false);
    }, simulatedDelay);
  }, []);

  const handleSelectScenario = (scenario: SampleScenario) => {
    writeDraftToStorage(scenario.inputText);
    triggerAnalysis(scenario.inputText);
  };

  const handleInputChange = (value: string) => {
    writeDraftToStorage(value);
  };

  const handleClear = () => {
    writeDraftToStorage("");
  };

  const selectedSlot =
    intelligence.queue.slots.find((s) => s.id === selectedSlotId) ??
    intelligence.queue.slots[0];

  const savedStatus: "idle" | "saved" =
    inputText.trim().length > 0 ? "saved" : "idle";
  const lastSavedLabel =
    storedDraft === null
      ? "Auto-save ready"
      : inputText.trim().length > 0
        ? "Auto-saved locally"
        : "Draft cleared";

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#FAFAFA] text-[#0F172A] lg:overflow-hidden">
      {/* Minimal Editorial Workspace Header */}
      <header className="h-12 shrink-0 border-b border-[#E2E8F0] bg-[#FFFFFF] px-5 flex items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#0F172A] font-mono text-[11px] font-bold text-white">
              S
            </span>
            <span className="text-sm font-bold tracking-tight text-[#0F172A]">
              {SHIFACARE_CLINIC.brandShort}
            </span>
          </div>
          <span className="hidden sm:inline-block h-4 w-px bg-[#E2E8F0]" />
          <span className="hidden sm:inline-block text-xs text-[#64748B] truncate">
            {SHIFACARE_CLINIC.fullDisplay} · Bilingual Triage &amp; Token Desk
          </span>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1.5 rounded border border-[#E2E8F0] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[11px] text-[#475569]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EA580C]" />
            Groq · llama-3.1-8b-instant + 3.3-70b
          </span>
          <span className="inline-flex items-center rounded border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#EA580C]">
            Mock Preview
          </span>
        </div>
      </header>

      {/* Single-Screen Split Workspace: 45% Left Input / 55% Right Live Intelligence */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0">
        <IntakePanel
          scenarios={SAMPLE_SCENARIOS}
          activeScenarioId={activeScenarioId}
          inputText={inputText}
          onInputChange={handleInputChange}
          onSelectScenario={handleSelectScenario}
          onAnalyze={() => triggerAnalysis(inputText)}
          onClear={handleClear}
          isAnalyzing={isAnalyzing}
          savedStatus={savedStatus}
          lastSavedLabel={lastSavedLabel}
        />

        {/* Right Panel (55% width): Structured Live Intelligence Output */}
        <section className="w-full lg:w-[55%] flex flex-col bg-[#FAFAFA] lg:overflow-y-auto editorial-scroll">
          <MetricsBar
            metrics={intelligence.metrics}
            selectedSlot={selectedSlot}
            isAnalyzing={isAnalyzing}
          />

          <div
            className={`p-5 space-y-4 transition-opacity duration-150 ${
              isAnalyzing ? "opacity-65" : "opacity-100"
            }`}
          >
            <SymptomTriageCard
              triage={intelligence.triage}
              fastModel={intelligence.metrics.fastModel}
              fastModelMs={intelligence.metrics.fastModelMs}
            />

            <QueueSlotCard
              queue={intelligence.queue}
              selectedSlotId={selectedSlot.id}
              onSelectSlot={setSelectedSlotId}
              reasoningModel={intelligence.metrics.reasoningModel}
              reasoningModelMs={intelligence.metrics.reasoningModelMs}
            />

            <DigitalTokenCard
              triage={intelligence.triage}
              tokenSlip={intelligence.tokenSlip}
              selectedSlot={selectedSlot}
            />
          </div>
        </section>
      </main>
    </div>
  );
}
