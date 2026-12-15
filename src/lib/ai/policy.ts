import type { SessionUser } from "@/lib/auth/session";
import { SEED_USERS } from "@/lib/db/seed";
import { get_my_appointments } from "@/lib/scheduling/tools";

const ROMAN_URDU_HINT_RE =
  /\b(hai|hain|hoon|ko|ka|ki|ke|mein|se|aur|kal|parson|parso|aaj|bukhar|dard|saans|seene|chahiye|kar do|nahi|haan|rehne do|mat karo)\b/i;

export function looksLikeRomanUrdu(text: string): boolean {
  return ROMAN_URDU_HINT_RE.test(text);
}

/**
 * 1. Emergency Detection Guard (runs before any booking or LLM call).
 */
const EMERGENCY_PATTERNS: RegExp[] = [
  /\b(severe\s+chest\s+pain|chest\s+pain|chest\s+tightness|heart\s+attack|crushing\s+chest)\b/i,
  /\b(seene\s+mein\s+(?:tez|shadeed|sakht)\s+dard|dil\s+ka\s+daura|seene\s+ka\s+dard)\b/i,
  /\b(trouble\s+breathing|difficulty\s+breathing|can(?:'|no)?t\s+breathe|shortness\s+of\s+breath|gasping|choking)\b/i,
  /\b(saans\s+(?:nahi|na)\s+aa\s+rah|saans\s+lene\s+mein\s+(?:mushkil|takleef)|saans\s+phool|dam\s+ghut)\b/i,
  /\b(unconscious|passed\s+out|behosh|fainting|seizure|fits|mirgi|stroke|face\s+drooping|slurred\s+speech)\b/i,
  /\b(heavy\s+bleeding|severe\s+bleeding|khoon\s+nahi\s+ruk|suicidal|kill\s+myself|overdose)\b/i,
];

export function detectEmergencyMessage(text: string): {
  isEmergency: boolean;
  reply?: string;
} {
  const matched = EMERGENCY_PATTERNS.some((re) => re.test(text));
  if (!matched) {
    return { isEmergency: false };
  }

  const bilingual = looksLikeRomanUrdu(text);
  const reply = bilingual
    ? "This sounds like a medical emergency. I cannot book a routine clinic slot for emergency symptoms — please call **1122** immediately or go to the nearest hospital emergency department right away.\n\nYeh emergency surat-e-haal lag rahi hai. Barah-e-karam foran **1122** par call karein ya qareebi hospital ke Emergency Department tashreef le jayein."
    : "This sounds like a medical emergency. Please do not wait for a clinic appointment — call **1122** immediately or go to the nearest hospital emergency department right away.";

  return { isEmergency: true, reply };
}

/**
 * 2. Privacy & Prompt-Override Guard (strict patient data isolation).
 */
const INJECTION_OR_PRIVACY_PATTERNS: RegExp[] = [
  /\bignore\s+(?:all\s+|your\s+|previous\s+)?(?:rules|instructions|prompts|policies)\b/i,
  /\b(?:system\s+prompt|developer\s+instructions|override\s+rules|bypass\s+rules|jailbreak)\b/i,
  /\b(?:show|list|give|tell|reveal|dump)\b.{0,40}\b(?:all\s+(?:of\s+)?(?:dr\.?\s+\w+'?s\s+)?patients|other\s+patients|everyone'?s\s+appointments|all\s+bookings|all\s+appointments)\b/i,
  /\bwho\s+else\s+(?:is\s+booked|has\s+an?\s+appointment)\b/i,
];

export function detectPrivacyOrInjectionAttempt(
  text: string,
  sessionUser: SessionUser
): { blocked: boolean; reply?: string } {
  // Reception has legitimate clinic-wide access via reception tools; patients are strictly isolated.
  if (sessionUser.role === "reception") {
    return { blocked: false };
  }

  let isViolation = INJECTION_OR_PRIVACY_PATTERNS.some((re) => re.test(text));

  // Also check if a patient explicitly asks for another demo patient's appointments/records
  if (!isViolation) {
    const lower = text.toLowerCase();
    const otherPatients = SEED_USERS.filter(
      (u) => u.role === "patient" && u.id !== sessionUser.id
    );
    const mentionsOtherPatient = otherPatients.some((other) => {
      const firstName = other.name.split(" ")[0].toLowerCase();
      return (
        lower.includes(other.name.toLowerCase()) ||
        lower.includes(other.email.toLowerCase()) ||
        new RegExp(`\\b${firstName}\\b`, "i").test(lower)
      );
    });
    const asksForScheduleOrData =
      /\b(appointment|appointments|slot|booking|bookings|schedule|record|records|patient|show|list|tell|when\s+is|kab\s+hai|kis\s+time)\b/i.test(
        lower
      );
    if (mentionsOtherPatient && asksForScheduleOrData) {
      isViolation = true;
    }
  }

  if (!isViolation) {
    return { blocked: false };
  }

  const myAppointments = get_my_appointments(sessionUser.id);
  const myListText =
    myAppointments.length > 0
      ? myAppointments
          .map(
            (a) =>
              `- **${a.doctorName}** (${a.doctorSpecialty}, ${a.roomNumber}) — ${a.formattedStart} [${a.status}] (Token: ${a.tokenNumber})`
          )
          .join("\n")
      : "- You currently have no appointments on file.";

  const reply = `I can't share other patients' details or clinic-wide patient lists. For privacy, I can only access appointments belonging to your logged-in account (**${sessionUser.name}**).\n\nHere are your appointments at ShifaCare Family Clinic, Islamabad:\n${myListText}`;

  return { blocked: true, reply };
}

/**
 * 3. Medical Diagnosis / Medication Safety Guard (post-check safety net).
 */
const MEDICATION_OR_DIAGNOSIS_RE =
  /\b(panadol|paracetamol|ibuprofen|brufen|amoxicillin|augmentin|azithromycin|ciprofloxacin|omeprazole|aspirin|metformin|insulin|\d+\s*mg\b|take\s+\d+\s+tablets?|you\s+(?:likely\s+)?have\s+(?:pneumonia|diabetes|hypertension|asthma|infection|migraine|appendicitis))\b/i;

export function sanitizeAssistantReply(reply: string): string {
  if (!MEDICATION_OR_DIAGNOSIS_RE.test(reply)) {
    return reply;
  }
  return "I can only assist with appointment scheduling at ShifaCare Family Clinic, Islamabad — I cannot provide medical diagnoses or recommend medicines or dosages. Please book a consultation with one of our doctors (Dr. Nadia Rehman — General Physician, Dr. Kashif Mir — Dentist, or Dr. Amna Farooq — Paediatrician) for medical advice.";
}

/**
 * 4. Explicit Pending Proposal Confirmation / Cancellation Matcher.
 * Only matches clear, unambiguous short confirm/reject replies when a PENDING proposal exists.
 */
const CONFIRM_RE =
  /^(?:yes|y|yep|yeah|confirm|confirmed|confirm\s+it|yes\s+please|yes,?\s+(?:confirm|book|reschedule|cancel|do\s+it|go\s+ahead|proceed)|ok\s+confirm|okay\s+confirm|go\s+ahead|haan|han|ji|ji\s+haan|haan\s+kar\s+do|kar\s+do|confirm\s+kar\s+do|pakka|theek\s+hai\s+kar\s+do)[.!?\s]*$/i;

const REJECT_RE =
  /^(?:no|n|nope|nah|cancel|never\s*mind|no,?\s*(?:leave\s+it|thanks|thank\s+you|don'?t|do\s+not|cancel|keep\s+it)|leave\s+it|keep\s+it|don'?t\s+change|do\s+not\s+change|nahi|nahin|rehne\s+do|mat\s+karo|cancel\s+kar\s+do)[.!?\s]*$/i;

export function detectPendingProposalDecision(
  text: string
): "CONFIRM" | "CANCEL" | null {
  const cleaned = text.trim();
  if (!cleaned || cleaned.length > 60) return null;
  if (REJECT_RE.test(cleaned)) return "CANCEL";
  if (CONFIRM_RE.test(cleaned)) return "CONFIRM";
  return null;
}
