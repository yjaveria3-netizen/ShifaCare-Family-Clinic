import {
  LanguageMix,
  ParsedSymptom,
  SampleScenario,
  TriageIntelligence,
  TriageUrgency,
} from "@/types/shifacare";
import {
  SHIFACARE_CLINIC,
  SHIFACARE_DEMO_ACCOUNTS,
  SHIFACARE_DOCTORS,
} from "@/lib/clinic-identity";

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: "paeds-urgent-fever",
    pillLabel: "Paediatrics · Fever",
    pillMeta: "Roman Urdu",
    inputText:
      "Assalam-o-Alaikum, main Rabia Anwar bol rahi hoon. Meri 4 saal ki beti ko kal raat se 102 bukhar aur khansi hai, khana bhi kam kha rahi hai. Aaj shaam 5 baje ke baad ShifaCare Family Clinic, Islamabad mein Dr. Amna Farooq ka urgent slot aur token chahiye.",
    result: {
      scenarioId: "paeds-urgent-fever",
      metrics: {
        totalLatencyMs: 136,
        fastModelMs: 41,
        reasoningModelMs: 95,
        fastModel: "llama-3.1-8b-instant",
        reasoningModel: "llama-3.3-70b-versatile",
        languageMix: "Roman Urdu + EN",
        confidencePercent: 98,
        parsedAt: "Just now",
      },
      triage: {
        patientName: "Rabia Anwar (Child, 4y)",
        patientAge: "4 yrs · Paediatric Patient",
        patientEmail: "rabia@shifacare.example",
        specialty: SHIFACARE_DOCTORS.paeds.specialty,
        departmentCode: SHIFACARE_DOCTORS.paeds.departmentCode,
        doctorName: SHIFACARE_DOCTORS.paeds.name,
        doctorCredentials: SHIFACARE_DOCTORS.paeds.credentials,
        clinicLocation: SHIFACARE_CLINIC.fullDisplay,
        roomNumber: SHIFACARE_DOCTORS.paeds.roomNumber,
        urgency: "Urgent",
        symptoms: [
          {
            sourcePhrase: "102 bukhar",
            clinicalTerm: "High-Grade Pyrexia (102°F)",
            severity: "high",
          },
          {
            sourcePhrase: "khansi",
            clinicalTerm: "Acute Cough (24h onset)",
            severity: "moderate",
          },
          {
            sourcePhrase: "khana kam kha rahi",
            clinicalTerm: "Reduced Oral Intake",
            severity: "moderate",
          },
        ],
        handoffSummary:
          "4-year-old paediatric patient (guardian: Rabia Anwar) with 24h fever (102°F), acute cough, and decreased appetite. Prioritize vitals check & hydration screening at nurse desk.",
        prepFlags: [
          "Paediatric Vitals & Weight First",
          "Note Last Antipyretic Dose",
        ],
      },
      queue: {
        currentlyServingToken: "SC-PED-039",
        avgConsultMinutes: 5,
        opdStatus: "Moderate Flow",
        slots: [
          {
            id: "ped-1715",
            timeWindow: "05:15 PM – 05:30 PM",
            label: "Earliest Urgent",
            patientsAhead: 3,
            estimatedWaitMinutes: 14,
            estimatedTurnTime: "05:29 PM",
            tokenNumber: "SC-PED-042",
            queueLoadPercent: 58,
            recommended: true,
          },
          {
            id: "ped-1745",
            timeWindow: "05:45 PM – 06:00 PM",
            label: "Next Evening",
            patientsAhead: 5,
            estimatedWaitMinutes: 24,
            estimatedTurnTime: "06:09 PM",
            tokenNumber: "SC-PED-045",
            queueLoadPercent: 74,
          },
          {
            id: "ped-1830",
            timeWindow: "06:30 PM – 06:45 PM",
            label: "Low Queue",
            patientsAhead: 2,
            estimatedWaitMinutes: 10,
            estimatedTurnTime: "06:40 PM",
            tokenNumber: "SC-PED-049",
            queueLoadPercent: 36,
          },
        ],
      },
      tokenSlip: {
        clinicTitle: SHIFACARE_CLINIC.fullDisplay,
        verificationPrefix: "SC9A",
        feeEstimate: SHIFACARE_DOCTORS.paeds.feeEstimate,
        arrivalNoteEn:
          "Arrive 10 mins early for paediatric temperature & weight check. Bring recent syrup or medicine names.",
        arrivalNoteRomanUrdu:
          "Barah-e-karam 10 minute pehle tashreef layein taake bukhar aur wazan check ho sake. Pehli dawaiyon ke naam sath layein.",
      },
    },
  },
  {
    id: "dental-toothache",
    pillLabel: "Dental · Toothache",
    pillMeta: "EN + Roman Urdu",
    inputText:
      "Need a morning dental slot for Bilal Hassan (age 31). Right side ke daant mein 2 din se tez dard aur masooray mein halka sa soojan hai, thanda pani lagta hai. Please book Dr. Kashif Mir before 12 PM.",
    result: {
      scenarioId: "dental-toothache",
      metrics: {
        totalLatencyMs: 122,
        fastModelMs: 37,
        reasoningModelMs: 85,
        fastModel: "llama-3.1-8b-instant",
        reasoningModel: "llama-3.3-70b-versatile",
        languageMix: "Roman Urdu + EN",
        confidencePercent: 97,
        parsedAt: "Just now",
      },
      triage: {
        patientName: "Bilal Hassan",
        patientAge: "31 yrs · Male",
        patientEmail: "bilal@shifacare.example",
        specialty: SHIFACARE_DOCTORS.dentist.specialty,
        departmentCode: SHIFACARE_DOCTORS.dentist.departmentCode,
        doctorName: SHIFACARE_DOCTORS.dentist.name,
        doctorCredentials: SHIFACARE_DOCTORS.dentist.credentials,
        clinicLocation: SHIFACARE_CLINIC.fullDisplay,
        roomNumber: SHIFACARE_DOCTORS.dentist.roomNumber,
        urgency: "Priority",
        symptoms: [
          {
            sourcePhrase: "daant mein tez dard",
            clinicalTerm: "Acute Odontalgia (Right Molar)",
            severity: "high",
          },
          {
            sourcePhrase: "masooray mein soojan",
            clinicalTerm: "Localized Gingival Swelling",
            severity: "moderate",
          },
          {
            sourcePhrase: "thanda pani lagta hai",
            clinicalTerm: "Thermal Hypersensitivity",
            severity: "moderate",
          },
        ],
        handoffSummary:
          "31-year-old male (Bilal Hassan) with 48h right molar pain, mild gum swelling, and cold sensitivity. Prep Dental Suite 02 for periapical X-ray assessment.",
        prepFlags: ["Periapical X-Ray Standby", "Avoid Cold Drinks Pre-Exam"],
      },
      queue: {
        currentlyServingToken: "SC-DNT-016",
        avgConsultMinutes: 7,
        opdStatus: "Moving Smoothly",
        slots: [
          {
            id: "dnt-1045",
            timeWindow: "10:45 AM – 11:00 AM",
            label: "Best Morning",
            patientsAhead: 2,
            estimatedWaitMinutes: 12,
            estimatedTurnTime: "10:57 AM",
            tokenNumber: "SC-DNT-018",
            queueLoadPercent: 34,
            recommended: true,
          },
          {
            id: "dnt-1115",
            timeWindow: "11:15 AM – 11:30 AM",
            label: "Mid Morning",
            patientsAhead: 4,
            estimatedWaitMinutes: 26,
            estimatedTurnTime: "11:41 AM",
            tokenNumber: "SC-DNT-021",
            queueLoadPercent: 62,
          },
          {
            id: "dnt-1145",
            timeWindow: "11:45 AM – 12:00 PM",
            label: "Before Noon",
            patientsAhead: 3,
            estimatedWaitMinutes: 19,
            estimatedTurnTime: "12:04 PM",
            tokenNumber: "SC-DNT-024",
            queueLoadPercent: 48,
          },
        ],
      },
      tokenSlip: {
        clinicTitle: SHIFACARE_CLINIC.fullDisplay,
        verificationPrefix: "SC4C",
        feeEstimate: SHIFACARE_DOCTORS.dentist.feeEstimate,
        arrivalNoteEn:
          "Check in at ShifaCare Reception 10 minutes before your dental slot and mention any painkillers taken today.",
        arrivalNoteRomanUrdu:
          "Apnay dental slot se 10 minute pehle ShifaCare Reception par check-in karein aur aaj li hui dard ki dawai ka batayein.",
      },
    },
  },
  {
    id: "gp-high-bp",
    pillLabel: "General · High BP",
    pillMeta: "Priority OPD",
    inputText:
      "Usama Tariq (age 46) ka blood pressure subah se 158/94 aa raha hai aur halka sa chakkar aur sar mein bhari pan feel ho raha hai. Please book earliest General Physician token with Dr. Nadia Rehman at ShifaCare Family Clinic.",
    result: {
      scenarioId: "gp-high-bp",
      metrics: {
        totalLatencyMs: 148,
        fastModelMs: 44,
        reasoningModelMs: 104,
        fastModel: "llama-3.1-8b-instant",
        reasoningModel: "llama-3.3-70b-versatile",
        languageMix: "Roman Urdu + EN",
        confidencePercent: 99,
        parsedAt: "Just now",
      },
      triage: {
        patientName: "Usama Tariq",
        patientAge: "46 yrs · Male",
        patientEmail: "usama@shifacare.example",
        specialty: SHIFACARE_DOCTORS.gp.specialty,
        departmentCode: SHIFACARE_DOCTORS.gp.departmentCode,
        doctorName: SHIFACARE_DOCTORS.gp.name,
        doctorCredentials: SHIFACARE_DOCTORS.gp.credentials,
        clinicLocation: SHIFACARE_CLINIC.fullDisplay,
        roomNumber: SHIFACARE_DOCTORS.gp.roomNumber,
        urgency: "Urgent",
        symptoms: [
          {
            sourcePhrase: "BP 158/94",
            clinicalTerm: "Elevated Blood Pressure (158/94)",
            severity: "high",
          },
          {
            sourcePhrase: "halka sa chakkar",
            clinicalTerm: "Lightheadedness / Dizziness",
            severity: "moderate",
          },
          {
            sourcePhrase: "sar mein bhari pan",
            clinicalTerm: "Cranial Heaviness / Headache",
            severity: "moderate",
          },
        ],
        handoffSummary:
          "46-year-old male (Usama Tariq) with morning BP 158/94, mild dizziness, and headache. Record seated repeat BP & pulse oximetry at Triage Desk before GP consult.",
        prepFlags: ["Repeat Seated BP at Triage", "Bring Current BP Med List"],
      },
      queue: {
        currentlyServingToken: "SC-GP-011",
        avgConsultMinutes: 6,
        opdStatus: "High Morning Load",
        slots: [
          {
            id: "gp-1100",
            timeWindow: "11:00 AM – 11:15 AM",
            label: "Priority Fast-Track",
            patientsAhead: 1,
            estimatedWaitMinutes: 7,
            estimatedTurnTime: "11:07 AM",
            tokenNumber: "SC-GP-012",
            queueLoadPercent: 82,
            recommended: true,
          },
          {
            id: "gp-1130",
            timeWindow: "11:30 AM – 11:45 AM",
            label: "Standard OPD",
            patientsAhead: 4,
            estimatedWaitMinutes: 25,
            estimatedTurnTime: "11:55 AM",
            tokenNumber: "SC-GP-015",
            queueLoadPercent: 74,
          },
          {
            id: "gp-1215",
            timeWindow: "12:15 PM – 12:30 PM",
            label: "Afternoon Slot",
            patientsAhead: 3,
            estimatedWaitMinutes: 18,
            estimatedTurnTime: "12:33 PM",
            tokenNumber: "SC-GP-019",
            queueLoadPercent: 54,
          },
        ],
      },
      tokenSlip: {
        clinicTitle: SHIFACARE_CLINIC.fullDisplay,
        verificationPrefix: "SC7F",
        feeEstimate: SHIFACARE_DOCTORS.gp.feeEstimate,
        arrivalNoteEn:
          "Please proceed to Triage Desk 1 upon arrival for a seated BP reading before entering OPD Room 01.",
        arrivalNoteRomanUrdu:
          "Clinic pohanch kar pehle Triage Desk 1 par baith kar apna BP check karwayein, phir OPD Room 01 mein tashreef le jayein.",
      },
    },
  },
];

function detectLanguageMix(text: string): LanguageMix {
  const romanUrduTokens =
    /\b(hai|hain|ko|ka|ki|ke|mein|se|aur|bukhar|dard|khansi|chakkar|chahiye|aaj|kal|shaam|subah|baje|beti|beta|walid|ghutnay|soojan|seene|daant|masooray|kharish|saal|parchi|hoon)\b/i;
  const englishTokens =
    /\b(need|urgent|slot|clinic|morning|evening|doctor|pain|fever|blood|pressure|follow|appointment|please|checkup|cough|dental|tooth|physician|paediatric|pediatric)\b/i;

  const hasUrdu = romanUrduTokens.test(text);
  const hasEn = englishTokens.test(text);

  if (hasUrdu && hasEn) return "Roman Urdu + EN";
  if (hasUrdu) return "Roman Urdu";
  return "English";
}

function matchKnownDemoPatient(text: string): {
  name: string;
  email?: string;
} {
  const lower = text.toLowerCase();
  const patientAccounts = SHIFACARE_DEMO_ACCOUNTS.filter(
    (acct) => acct.role === "patient"
  );

  for (const acct of patientAccounts) {
    const firstName = acct.name.split(" ")[0].toLowerCase();
    if (lower.includes(acct.name.toLowerCase()) || lower.includes(firstName)) {
      return { name: acct.name, email: acct.email };
    }
  }

  const patterns = [
    /(?:for|patient|name is|naam|main)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i,
    /\(([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)(?:,|\s+\d)/,
  ];
  for (const regex of patterns) {
    const match = text.match(regex);
    if (match?.[1]) {
      const formatted = match[1]
        .split(" ")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ");
      return { name: formatted };
    }
  }

  return { name: "Walk-In Patient" };
}

function extractAge(text: string): string {
  const ageMatch = text.match(
    /(?:age\s*[:=]?\s*(\d{1,2})|(\d{1,2})\s*(?:saal|yrs?|years?|yo)|,\s*(\d{1,2})\s*\))/i
  );
  const num = ageMatch?.[1] || ageMatch?.[2] || ageMatch?.[3];
  return num ? `${num} yrs` : "Age confirmed at reception";
}

/**
 * Deterministic client-side mock parser aligned with the ShifaCare Family Clinic
 * roster and the JSON contract planned for /api/triage (Groq 8B + 70B).
 */
export function runMockGroqAnalysis(rawInput: string): TriageIntelligence {
  const trimmed = rawInput.trim();

  const exactPreset = SAMPLE_SCENARIOS.find(
    (s) => s.inputText.trim() === trimmed
  );
  if (exactPreset) {
    const jitter = ((trimmed.length + Date.now()) % 17) - 8;
    const fastMs = Math.max(
      29,
      exactPreset.result.metrics.fastModelMs + Math.round(jitter * 0.4)
    );
    const reasoningMs = Math.max(
      68,
      exactPreset.result.metrics.reasoningModelMs + Math.round(jitter * 0.6)
    );
    return {
      ...exactPreset.result,
      metrics: {
        ...exactPreset.result.metrics,
        fastModelMs: fastMs,
        reasoningModelMs: reasoningMs,
        totalLatencyMs: fastMs + reasoningMs,
        parsedAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      },
    };
  }

  const lower = trimmed.toLowerCase();
  const languageMix = detectLanguageMix(trimmed);
  const matchedPatient = matchKnownDemoPatient(trimmed);
  const patientAge = extractAge(trimmed);

  const symptoms: ParsedSymptom[] = [];
  let doctor = SHIFACARE_DOCTORS.gp;
  let urgency: TriageUrgency = "Routine";

  if (
    /(daant|tooth|dental|dentist|molar|gums|masooray|kashif|cavity|filling)/i.test(
      lower
    )
  ) {
    doctor = SHIFACARE_DOCTORS.dentist;
    urgency = /(tez dard|severe|swelling|soojan|urgent)/i.test(lower)
      ? "Priority"
      : "Routine";
    symptoms.push({
      sourcePhrase: "Daant / Dental complaint",
      clinicalTerm: "Dental & Oral Assessment",
      severity: urgency === "Priority" ? "high" : "moderate",
    });
  } else if (
    /(beti|beta|child|baby|bacha|bachi|paediatric|pediatric|amna|2 saal|3 saal|4 saal|5 saal|6 saal)/i.test(
      lower
    )
  ) {
    doctor = SHIFACARE_DOCTORS.paeds;
    urgency = /(urgent|102|103|104|tez bukhar)/i.test(lower)
      ? "Urgent"
      : "Priority";
  } else {
    doctor = SHIFACARE_DOCTORS.gp;
    if (/(bp|blood pressure|150|160|chakkar|chest|seene)/i.test(lower)) {
      urgency = "Urgent";
      symptoms.push({
        sourcePhrase: "BP / Dizziness",
        clinicalTerm: "Blood Pressure & Vitals Review",
        severity: "high",
      });
    }
  }

  if (/(bukhar|fever|101|102|103)/i.test(lower)) {
    symptoms.push({
      sourcePhrase: "Bukhar / Fever",
      clinicalTerm: "Febrile Illness Screening",
      severity: /(102|103|104|tez)/i.test(lower) ? "high" : "moderate",
    });
    if (/(102|103|104|tez|urgent)/i.test(lower)) urgency = "Urgent";
  }
  if (/(khansi|cough|gala|throat|flu|zukam)/i.test(lower)) {
    symptoms.push({
      sourcePhrase: "Khansi / Throat",
      clinicalTerm: "Upper Respiratory Symptoms",
      severity: "moderate",
    });
  }
  if (
    /(dard|pain|headache|sar dard|migraine)/i.test(lower) &&
    symptoms.length < 3
  ) {
    symptoms.push({
      sourcePhrase: "Dard / Pain",
      clinicalTerm: "Localized Pain Review",
      severity: "moderate",
    });
  }
  if (symptoms.length === 0) {
    symptoms.push({
      sourcePhrase: trimmed.slice(0, 32) + (trimmed.length > 32 ? "…" : ""),
      clinicalTerm: `${doctor.specialty} Consultation`,
      severity: "mild",
    });
  }

  const seed = trimmed
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const fastMs = 34 + (seed % 18);
  const reasoningMs = 76 + (seed % 32);
  const baseTokenNum = 20 + (seed % 45);
  const pad = (n: number) => String(n).padStart(3, "0");

  return {
    scenarioId: "custom-live",
    metrics: {
      totalLatencyMs: fastMs + reasoningMs,
      fastModelMs: fastMs,
      reasoningModelMs: reasoningMs,
      fastModel: "llama-3.1-8b-instant",
      reasoningModel: "llama-3.3-70b-versatile",
      languageMix,
      confidencePercent: Math.min(97, 88 + symptoms.length * 3),
      parsedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    },
    triage: {
      patientName: matchedPatient.name,
      patientAge,
      patientEmail: matchedPatient.email,
      specialty: doctor.specialty,
      departmentCode: doctor.departmentCode,
      doctorName: doctor.name,
      doctorCredentials: doctor.credentials,
      clinicLocation: SHIFACARE_CLINIC.fullDisplay,
      roomNumber: doctor.roomNumber,
      urgency,
      symptoms: symptoms.slice(0, 4),
      handoffSummary: `Parsed bilingual intake routed to ${doctor.name} (${doctor.specialty}) at ${SHIFACARE_CLINIC.fullDisplay}. ${symptoms.length} clinical indicator${symptoms.length > 1 ? "s" : ""} extracted for reception verification.`,
      prepFlags: [
        doctor.departmentCode === "DNT"
          ? "Dental X-Ray Standby"
          : "Standard Vitals at Triage Desk",
        /report|x-ray|test/i.test(lower)
          ? "Bring Existing Lab/Imaging"
          : "Carry Current Med List",
      ],
    },
    queue: {
      currentlyServingToken: `SC-${doctor.departmentCode}-${pad(baseTokenNum - 2)}`,
      avgConsultMinutes: doctor.departmentCode === "DNT" ? 7 : 6,
      opdStatus: urgency === "Urgent" ? "Moderate Flow" : "Moving Smoothly",
      slots: [
        {
          id: "custom-slot-1",
          timeWindow: "04:30 PM – 04:45 PM",
          label: urgency === "Urgent" ? "Priority Slot" : "Earliest Open",
          patientsAhead: 2,
          estimatedWaitMinutes: 11,
          estimatedTurnTime: "04:41 PM",
          tokenNumber: `SC-${doctor.departmentCode}-${pad(baseTokenNum)}`,
          queueLoadPercent: 42,
          recommended: true,
        },
        {
          id: "custom-slot-2",
          timeWindow: "05:15 PM – 05:30 PM",
          label: "Evening OPD",
          patientsAhead: 4,
          estimatedWaitMinutes: 22,
          estimatedTurnTime: "05:37 PM",
          tokenNumber: `SC-${doctor.departmentCode}-${pad(baseTokenNum + 3)}`,
          queueLoadPercent: 66,
        },
        {
          id: "custom-slot-3",
          timeWindow: "06:00 PM – 06:15 PM",
          label: "Low Wait",
          patientsAhead: 1,
          estimatedWaitMinutes: 6,
          estimatedTurnTime: "06:06 PM",
          tokenNumber: `SC-${doctor.departmentCode}-${pad(baseTokenNum + 6)}`,
          queueLoadPercent: 25,
        },
      ],
    },
    tokenSlip: {
      clinicTitle: SHIFACARE_CLINIC.fullDisplay,
      verificationPrefix: `SC${(seed % 90) + 10}`,
      feeEstimate: doctor.feeEstimate,
      arrivalNoteEn:
        "Please arrive 10 minutes before your slot window and present this digital token at ShifaCare Reception.",
      arrivalNoteRomanUrdu:
        "Barah-e-karam apnay slot se 10 minute pehle ShifaCare Family Clinic pohanch kar reception par yeh digital token dikhayein.",
    },
  };
}
