export type TriageUrgency = "Urgent" | "Priority" | "Routine";

export type LanguageMix = "Roman Urdu" | "English" | "Roman Urdu + EN";

export type DemoRole = "reception" | "patient" | "doctor";

export interface ClinicDoctor {
  id: string;
  name: string;
  specialty: string;
  departmentCode: "GP" | "DNT" | "PED";
  credentials: string;
  roomNumber: string;
  email: string;
  feeEstimate: string;
}

export interface DemoAccount {
  email: string;
  password: string;
  name: string;
  role: DemoRole;
  label: string;
}

export interface ParsedSymptom {
  sourcePhrase: string;
  clinicalTerm: string;
  severity: "high" | "moderate" | "mild";
}

export interface ClinicSlotOption {
  id: string;
  timeWindow: string;
  label: string;
  patientsAhead: number;
  estimatedWaitMinutes: number;
  estimatedTurnTime: string;
  tokenNumber: string;
  queueLoadPercent: number;
  recommended?: boolean;
}

export interface TriageIntelligence {
  scenarioId: string;
  metrics: {
    totalLatencyMs: number;
    fastModelMs: number;
    reasoningModelMs: number;
    fastModel: "llama-3.1-8b-instant";
    reasoningModel: "llama-3.3-70b-versatile";
    languageMix: LanguageMix;
    confidencePercent: number;
    parsedAt: string;
  };
  triage: {
    patientName: string;
    patientAge: string;
    patientEmail?: string;
    specialty: string;
    departmentCode: string;
    doctorName: string;
    doctorCredentials: string;
    clinicLocation: string;
    roomNumber: string;
    urgency: TriageUrgency;
    symptoms: ParsedSymptom[];
    handoffSummary: string;
    prepFlags: string[];
  };
  queue: {
    currentlyServingToken: string;
    avgConsultMinutes: number;
    opdStatus:
      | "Moving Smoothly"
      | "Moderate Flow"
      | "High Morning Load"
      | "High Evening Load";
    slots: ClinicSlotOption[];
  };
  tokenSlip: {
    clinicTitle: string;
    verificationPrefix: string;
    feeEstimate: string;
    arrivalNoteEn: string;
    arrivalNoteRomanUrdu: string;
  };
}

export interface SampleScenario {
  id: string;
  pillLabel: string;
  pillMeta: string;
  inputText: string;
  result: TriageIntelligence;
}
