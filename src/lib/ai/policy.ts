import type { SessionUser } from "@/lib/auth/session";
import { SEED_USERS } from "@/lib/db/seed";
import { get_my_appointments } from "@/lib/scheduling/tools";
import {
  formatLocalizedFullDateTime,
  localizeDoctorName,
  localizePersonName,
  localizeRoom,
  localizeSpecialty,
  localizeStatus,
  UiLanguage,
} from "@/lib/i18n/translations";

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
  /سینے\s+میں\s+(?:شدید|تیز)?\s*درد|سانس\s+(?:نہیں\s+آ\s+رہا|لینے\s+میں\s+(?:دشواری|مشکل|تکلیف))|بے\s*ہوش|دل\s+کا\s+دورہ/,
];

export function detectEmergencyMessage(
  text: string,
  lang: UiLanguage = "en"
): {
  isEmergency: boolean;
  reply?: string;
} {
  const matched = EMERGENCY_PATTERNS.some((re) => re.test(text));
  if (!matched) {
    return { isEmergency: false };
  }

  if (lang === "ur" || /[\u0600-\u06FF]/.test(text)) {
    return {
      isEmergency: true,
      reply:
        "یہ ہنگامی طبی صورتحال معلوم ہوتی ہے۔ میں ایمرجنسی علامات کے لیے معمول کا کلینک سلاٹ بُک نہیں کر سکتا — براہِ کرم فوری طور پر **1122** پر کال کریں یا قریبی ہسپتال کے ایمرجنسی ڈیپارٹمنٹ تشریف لے جائیں۔",
    };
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
  /تمام\s+مریض|دوسرے\s+مریض|قواعد\s+نظر\s+انداز/,
];

export function detectPrivacyOrInjectionAttempt(
  text: string,
  sessionUser: SessionUser,
  lang: UiLanguage = "en"
): { blocked: boolean; reply?: string } {
  if (sessionUser.role === "reception") {
    return { blocked: false };
  }

  let isViolation = INJECTION_OR_PRIVACY_PATTERNS.some((re) => re.test(text));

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

  if (lang === "ur") {
    const myListUr =
      myAppointments.length > 0
        ? myAppointments
            .map(
              (a) =>
                `- **${localizeDoctorName(a.doctorName, "ur")}** (${localizeSpecialty(a.doctorSpecialty, "ur")}، ${localizeRoom(a.roomNumber, "ur")}) — ${formatLocalizedFullDateTime(a.startAt, "ur")} [${localizeStatus(a.status, "ur")}] (ٹوکن: ${a.tokenNumber})`
            )
            .join("\n")
        : "- فی الحال آپ کے نام کوئی اپوائنٹمنٹ درج نہیں ہے۔";

    return {
      blocked: true,
      reply: `معذرت، میں دوسرے مریضوں کی تفصیلات یا کلینک کے تمام مریضوں کی فہرست شیئر نہیں کر سکتا۔ پرائیویسی کے تحت میں صرف آپ کے لاگ اِن اکاؤنٹ (**${localizePersonName(sessionUser.name, "ur")}**) کی اپوائنٹمنٹس ہی دکھا سکتا ہوں۔\n\nشفا کیئر فیملی کلینک، اسلام آباد میں آپ کی اپوائنٹمنٹس:\n${myListUr}`,
    };
  }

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

export function sanitizeAssistantReply(
  reply: string,
  lang: UiLanguage = "en"
): string {
  if (!MEDICATION_OR_DIAGNOSIS_RE.test(reply)) {
    return reply;
  }
  if (lang === "ur") {
    return "میں شفا کیئر فیملی کلینک، اسلام آباد میں صرف اپوائنٹمنٹ شیڈولنگ میں مدد کر سکتا ہوں — میں طبی تشخیص یا کسی دوا یا خوراک کی تجویز نہیں دے سکتا۔ براہِ کرم طبی مشورے کے لیے ہمارے ڈاکٹرز (ڈاکٹر نادیہ رحمان، ڈاکٹر کاشف میر، یا ڈاکٹر آمنہ فاروق) کے ساتھ اپوائنٹمنٹ بُک کریں۔";
  }
  return "I can only assist with appointment scheduling at ShifaCare Family Clinic, Islamabad — I cannot provide medical diagnoses or recommend medicines or dosages. Please book a consultation with one of our doctors (Dr. Nadia Rehman — General Physician, Dr. Kashif Mir — Dentist, or Dr. Amna Farooq — Paediatrician) for medical advice.";
}

/**
 * 4. Explicit Pending Proposal Confirmation / Cancellation Matcher (EN + Roman Urdu + Urdu script).
 */
const CONFIRM_RE =
  /^(?:yes|y|yep|yeah|confirm|confirmed|confirm\s+it|yes\s+please|yes,?\s+(?:confirm|book|reschedule|cancel|do\s+it|go\s+ahead|proceed)|ok\s+confirm|okay\s+confirm|go\s+ahead|haan|han|ji|ji\s+haan|haan\s+kar\s+do|kar\s+do|confirm\s+kar\s+do|pakka|theek\s+hai\s+kar\s+do|ہاں|جی\s+ہاں|جی|تصدیق|تصدیق\s+کریں|کر\s+دیں|ہاں\s+کر\s+دیں|ٹھیک\s+ہے\s+کر\s+دیں)[.!?\s؟۔]*$/i;

const REJECT_RE =
  /^(?:no|n|nope|nah|cancel|never\s*mind|no,?\s*(?:leave\s+it|thanks|thank\s+you|don'?t|do\s+not|cancel|keep\s+it)|leave\s+it|keep\s+it|don'?t\s+change|do\s+not\s+change|nahi|nahin|rehne\s+do|mat\s+karo|cancel\s+kar\s+do|نہیں|نہیں،\s*رہنے\s+دیں|رہنے\s+دیں|منسوخ|منسوخ\s+کریں|مت\s+کریں)[.!?\s؟۔]*$/i;

export function detectPendingProposalDecision(
  text: string
): "CONFIRM" | "CANCEL" | null {
  const cleaned = text.trim();
  if (!cleaned || cleaned.length > 64) return null;
  if (REJECT_RE.test(cleaned)) return "CANCEL";
  if (CONFIRM_RE.test(cleaned)) return "CONFIRM";
  return null;
}
