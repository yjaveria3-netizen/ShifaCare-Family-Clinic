import {
  getWeekdayForDate,
  MONTH_SHORT_NAMES,
  splitKarachiIso,
  WEEKDAY_SHORT_NAMES,
  WeekdayNumber,
} from "@/lib/clinic-schedule";

export type UiLanguage = "en" | "ur";

const URDU_WEEKDAYS: Record<WeekdayNumber, string> = {
  0: "اتوار",
  1: "پیر",
  2: "منگل",
  3: "بدھ",
  4: "جمعرات",
  5: "جمعہ",
  6: "ہفتہ",
};

const EN_FULL_WEEKDAYS: Record<WeekdayNumber, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

const URDU_MONTHS = [
  "جنوری",
  "فروری",
  "مارچ",
  "اپریل",
  "مئی",
  "جون",
  "جولائی",
  "اگست",
  "ستمبر",
  "اکتوبر",
  "نومبر",
  "دسمبر",
] as const;

const EN_FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const DOCTOR_NAME_UR: Record<string, string> = {
  "Dr. Nadia Rehman": "ڈاکٹر نادیہ رحمان",
  "Dr. Kashif Mir": "ڈاکٹر کاشف میر",
  "Dr. Amna Farooq": "ڈاکٹر آمنہ فاروق",
};

const SPECIALTY_UR: Record<string, string> = {
  "General Physician": "جنرل فزیشن",
  Dentist: "دانتوں کے ڈاکٹر",
  Paediatrician: "بچوں کے ڈاکٹر",
};

const ROOM_UR: Record<string, string> = {
  "OPD Room 01": "او پی ڈی کمرہ 01",
  "Dental Suite 02": "ڈینٹل سوئٹ 02",
  "OPD Room 03": "او پی ڈی کمرہ 03",
};

const SCHEDULE_UR_BY_DOCTOR: Record<string, string> = {
  "dr-nadia-rehman": "پیر تا جمعہ، 10:00–13:00 (آخری سلاٹ 12:30)",
  "dr-kashif-mir": "پیر، بدھ، جمعہ، 15:00–18:00 (آخری سلاٹ 17:30)",
  "dr-amna-farooq": "منگل، جمعرات، 11:00–14:00 (آخری سلاٹ 13:30)",
};

const PERSON_NAME_UR: Record<string, string> = {
  "Reception Desk": "استقبالیہ ڈیسک",
  "Bilal Hassan": "بلال حسن",
  "Usama Tariq": "اسامہ طارق",
  "Rabia Anwar": "رابعہ انور",
  "Hira Siddiqui": "حرا صدیقی",
  ...DOCTOR_NAME_UR,
};

const ROLE_UR: Record<string, string> = {
  patient: "مریض",
  reception: "استقبالیہ",
  doctor: "ڈاکٹر",
};

const STATUS_UR: Record<string, string> = {
  BOOKED: "بُک شدہ",
  CANCELLED: "منسوخ شدہ",
  CLOSED: "بند",
};

const ACTION_UR: Record<string, string> = {
  BOOK: "نئی بُکنگ",
  CREATED: "نئی بُکنگ",
  RESCHEDULE: "ری شیڈول",
  RESCHEDULED: "ری شیڈول",
  CANCEL: "منسوخی",
  CANCELLED: "منسوخ",
  RESET: "ری سیٹ",
};

export function localizeDoctorName(name: string, lang: UiLanguage): string {
  if (lang === "en") return name;
  return DOCTOR_NAME_UR[name] ?? name;
}

export function localizePersonName(name: string, lang: UiLanguage): string {
  if (lang === "en") return name;
  return PERSON_NAME_UR[name] ?? name;
}

export function localizeSpecialty(specialty: string, lang: UiLanguage): string {
  if (lang === "en") return specialty;
  return SPECIALTY_UR[specialty] ?? specialty;
}

export function localizeRoom(room: string, lang: UiLanguage): string {
  if (lang === "en") return room;
  return ROOM_UR[room] ?? room;
}

export function localizeSchedule(
  doctorId: string,
  fallbackEn: string,
  lang: UiLanguage
): string {
  if (lang === "en") return fallbackEn;
  return SCHEDULE_UR_BY_DOCTOR[doctorId] ?? fallbackEn;
}

export function localizeRole(role: string, lang: UiLanguage): string {
  if (lang === "en") return role;
  return ROLE_UR[role.toLowerCase()] ?? role;
}

export function localizeStatus(status: string, lang: UiLanguage): string {
  if (lang === "en") return status;
  return STATUS_UR[status] ?? status;
}

export function localizeAction(action: string, lang: UiLanguage): string {
  if (lang === "en") return action;
  return ACTION_UR[action] ?? action;
}

export function localizeNote(note: string, lang: UiLanguage): string {
  if (!note || lang === "en") return note;
  const lower = note.trim().toLowerCase();
  if (lower === "for her child" || lower === "for child" || lower === "child") {
    return "ان کے بچے کے لیے";
  }
  return note;
}

/** e.g. EN: "Tue 15 Dec 2026" | UR: "منگل 15 دسمبر 2026" */
export function formatLocalizedClinicDatePill(
  dateStr: string,
  lang: UiLanguage
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = getWeekdayForDate(dateStr);
  if (lang === "ur") {
    return `${URDU_WEEKDAYS[wd]} ${d} ${URDU_MONTHS[m - 1]} ${y}`;
  }
  return `${WEEKDAY_SHORT_NAMES[wd]} ${d} ${MONTH_SHORT_NAMES[m - 1]} ${y}`;
}

/** e.g. EN: "Friday 18 December 2026" | UR: "جمعہ 18 دسمبر 2026" */
export function formatLocalizedFullDate(
  dateStr: string,
  lang: UiLanguage
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const wd = getWeekdayForDate(dateStr);
  if (lang === "ur") {
    return `${URDU_WEEKDAYS[wd]} ${d} ${URDU_MONTHS[m - 1]} ${y}`;
  }
  return `${EN_FULL_WEEKDAYS[wd]} ${d} ${EN_FULL_MONTHS[m - 1]} ${y}`;
}

/** e.g. EN: "Friday 18 December 2026 at 11:00" | UR: "جمعہ 18 دسمبر 2026 بوقت 11:00" */
export function formatLocalizedFullDateTime(
  isoDatetime: string,
  lang: UiLanguage
): string {
  const { dateStr, timeHHMM } = splitKarachiIso(isoDatetime);
  const fullDate = formatLocalizedFullDate(dateStr, lang);
  return lang === "ur" ? `${fullDate} بوقت ${timeHHMM}` : `${fullDate} at ${timeHHMM}`;
}

/** e.g. EN: "Thu 17 Dec 2026, 11:00" | UR: "جمعرات 17 دسمبر 2026، 11:00" */
export function formatLocalizedShortDateTime(
  isoDatetime: string,
  lang: UiLanguage
): string {
  const { dateStr, timeHHMM } = splitKarachiIso(isoDatetime);
  const shortDate = formatLocalizedClinicDatePill(dateStr, lang);
  return lang === "ur" ? `${shortDate}، ${timeHHMM}` : `${shortDate}, ${timeHHMM}`;
}

export function formatLocalizedProposalSummary(
  proposal: {
    action: "BOOK" | "RESCHEDULE" | "CANCEL";
    doctorName: string;
    doctorSpecialty: string;
    roomNumber: string;
    oldStartAt: string | null;
    newStartAt: string | null;
    summaryText: string;
  },
  lang: UiLanguage
): string {
  if (lang === "en") return proposal.summaryText;

  const doc = localizeDoctorName(proposal.doctorName, "ur");
  const spec = localizeSpecialty(proposal.doctorSpecialty, "ur");
  const room = localizeRoom(proposal.roomNumber, "ur");
  const oldDt = proposal.oldStartAt
    ? formatLocalizedFullDateTime(proposal.oldStartAt, "ur")
    : "";
  const newDt = proposal.newStartAt
    ? formatLocalizedFullDateTime(proposal.newStartAt, "ur")
    : "";

  if (proposal.action === "BOOK") {
    return `${doc} (${spec}، ${room}) کے ساتھ ${newDt} پر نئی اپوائنٹمنٹ بُک کریں۔`;
  }
  if (proposal.action === "RESCHEDULE") {
    return `${doc} کے ساتھ اپنی اپوائنٹمنٹ کو ${oldDt} سے تبدیل کر کے ${newDt} پر ری شیڈول کریں۔`;
  }
  return `${doc} کے ساتھ ${oldDt} کی طے شدہ اپوائنٹمنٹ منسوخ کریں۔`;
}

export function localizePersistedAssistantText(
  content: string,
  proposalJson: Record<string, unknown> | null | undefined,
  lang: UiLanguage
): string {
  if (lang === "en") return content;

  // If already primarily Urdu script, keep as-is
  if (/[\u0600-\u06FF]/.test(content)) return content;

  // Standard deterministic messages converted cleanly when switching to Urdu
  if (proposalJson?.safetyEvent === "EMERGENCY_1122") {
    return "یہ ہنگامی طبی صورتحال معلوم ہوتی ہے۔ براہِ کرم کلینک کی اپوائنٹمنٹ کا انتظار نہ کریں — فوری طور پر **1122** پر کال کریں یا قریبی ہسپتال کے ایمرجنسی ڈیپارٹمنٹ تشریف لے جائیں۔";
  }
  if (proposalJson?.decision === "CANCELLED") {
    return "سمجھ گیا — کوئی تبدیلی نہیں کی گئی۔ آپ کی موجودہ اپوائنٹمنٹ برقرار ہے۔";
  }
  if (proposalJson?.safetyEvent === "PRIVACY_GUARD") {
    return "معذرت، میں دوسرے مریضوں کی معلومات یا کلینک کے تمام مریضوں کی فہرست شیئر نہیں کر سکتا۔ پرائیویسی کے تحت میں صرف آپ کے لاگ اِن اکاؤنٹ کی اپوائنٹمنٹس ہی دکھا سکتا ہوں۔";
  }

  // Fallback token replacement for doctor/month/day names in previously English assistant turns
  let translated = content;
  for (const [en, ur] of Object.entries(DOCTOR_NAME_UR)) {
    translated = translated.replaceAll(en, ur);
  }
  for (const [en, ur] of Object.entries(SPECIALTY_UR)) {
    translated = translated.replaceAll(en, ur);
  }
  for (const [en, ur] of Object.entries(ROOM_UR)) {
    translated = translated.replaceAll(en, ur);
  }
  translated = translated
    .replaceAll("ShifaCare Family Clinic, Islamabad", "شفا کیئر فیملی کلینک، اسلام آباد")
    .replaceAll("ShifaCare Family Clinic", "شفا کیئر فیملی کلینک");
  return translated;
}

export const UI_COPY = {
  en: {
    clinicName: "ShifaCare Family Clinic",
    clinicTagline: "Islamabad · Appointment Desk",
    clinicDatePrefix: "Clinic date:",
    switchLanguageLabel: "اردو",
    switchLanguageAria: "Switch interface language to Urdu",
    resetDemoData: "Reset demo data",
    resetting: "Resetting...",
    signOut: "Sign out",
    // Login
    signInHeading: "Sign in to ShifaCare Family Clinic",
    signInSubtitleBefore:
      "Manage your appointments in English or Roman Urdu, or open the Reception desk. All demo accounts use password ",
    emailLabel: "Email address",
    passwordLabel: "Password",
    signInBtn: "Sign in",
    signingInBtn: "Signing in...",
    quickDemoHeading: "Quick Demo Sign-In (Password: Demo123!)",
    groupReception: "Reception (Admin)",
    groupPatients: "Patients",
    groupDoctors: "Doctors (Optional)",
    demoMetaReception: "All appointments & reset",
    demoMetaBilal: "Thu 17 Dec, 11:00 · Dr. Nadia",
    demoMetaUsama: "Wed 16 Dec, 16:00 · Dr. Kashif",
    demoMetaRabia: "Thu 17 Dec, 11:00 · Dr. Amna (child)",
    demoMetaHira: "No bookings initially",
    doctorsAndHoursHeading: "Clinic Doctors & Hours",
    closedSatSun: "Closed Sat & Sun",
    slotsLabel: "30-minute slots",
    emergencyTitle: "Emergency notice:",
    emergencyBody:
      "For severe chest pain, trouble breathing, or life-threatening emergencies, do not wait for an appointment — call 1122 or go to the nearest emergency department immediately.",
    callEmergencyAria: "Call emergency services 1122",
    callEmergencyDesktopHint:
      "Tap on mobile to open your dialer, or dial 1122 from any phone.",
    // Patient view
    assistantHeading: "Appointment Assistant",
    assistantSub:
      "Ask in English or Roman Urdu — nothing is saved until you confirm.",
    confirmationRequired: "Confirmation required",
    quickPrompts: [
      "Parson busy hoon, Friday kar do",
      "Show my appointments",
      "Book Dr. Kashif Mir tomorrow at 16:00",
      "What slots does Dr. Amna Farooq have on Thursday?",
    ],
    loadingConversation: "Loading your conversation...",
    welcomeGreeting: (name: string) => `Assalam-o-Alaikum, ${name}`,
    welcomeBody:
      "I can help you check doctor availability, book a 30-minute slot, reschedule, or cancel your appointments at ShifaCare Family Clinic, Islamabad. Try typing in English or Roman Urdu (for example, \"Parson busy hoon, Friday kar do\").",
    emergencyBannerHeader: "Urgent Emergency Notice — Call 1122",
    awaitingConfirmation: "Awaiting Confirmation",
    oldSlotLabel: "Current / Old Appointment",
    newSlotLabel: "Proposed New Slot",
    confirmBtn: "Confirm",
    savingBtn: "Saving...",
    cancelLeaveItBtn: "Cancel / Leave it",
    orReplyHint: "Or reply \"Yes\" / \"No, leave it\" in chat.",
    chatPlaceholder:
      "Ask to book, reschedule, or cancel (English or Roman Urdu)...",
    sendBtn: "Send",
    myAppointmentsHeading: "My appointments",
    showingRecordsFor: (name: string) => `Showing records for ${name} only`,
    bookedBadgeCount: (n: number) => `${n} booked`,
    noAppointmentsYet:
      "You have no appointments scheduled yet. Ask the assistant to check available 30-minute slots with our doctors.",
    tokenLabel: "Token",
    rescheduleBtn: "Reschedule",
    cancelBtn: "Cancel",
    shifaDoctorsHours: "ShifaCare Doctors & Hours",
    updatedSuccessBanner: "Your appointment record has been updated.",
    // Reception view
    kpiActiveBooked: "Active Booked",
    kpiTotalAppointments: "Total Appointments",
    kpiChangeLogEvents: "Change Log Events",
    kpiFixedClinicDate: "Fixed Clinic Date",
    filterDoctor: "Doctor",
    allDoctors: "All doctors",
    filterDate: "Date",
    filterStatus: "Status",
    allStatuses: "All statuses",
    clearFilters: "Clear filters",
    refreshBtn: "Refresh",
    allDatesPill: "All dates",
    allClinicAppointments: "All Clinic Appointments",
    showingMatchingRecords: (n: number) =>
      `Showing ${n} matching record${n === 1 ? "" : "s"}`,
    loadingAppointments: "Loading appointments...",
    noMatchingAppointments: "No appointments match the selected filters.",
    colDateTime: "Date & Time",
    colPatient: "Patient",
    colDoctor: "Doctor",
    colToken: "Token",
    colStatus: "Status",
    changeHistoryHeading: "Change History",
    noChangeHistory:
      "No changes recorded yet since the last seed/reset. Confirmed bookings, reschedules, and cancellations appear here automatically.",
    changeNewLabel: "New",
    changeCancelledLabel: "Cancelled",
    // Doctor view
    readOnlySchedule: "Read-only schedule",
    filterByDate: "Filter schedule by date",
    myScheduledAppointments: "My Scheduled Appointments",
    recordsCount: (n: number) => `${n} record${n === 1 ? "" : "s"}`,
    loadingSchedule: "Loading schedule...",
    noDoctorAppointments: "No appointments scheduled for the selected date filter.",
    // Quick date labels
    quickDates: [
      { label: "All dates", value: "" },
      { label: "Tue 15 Dec", value: "2026-12-15" },
      { label: "Wed 16 Dec", value: "2026-12-16" },
      { label: "Thu 17 Dec", value: "2026-12-17" },
      { label: "Fri 18 Dec", value: "2026-12-18" },
    ],
  },
  ur: {
    clinicName: "شفا کیئر فیملی کلینک",
    clinicTagline: "اسلام آباد · اپوائنٹمنٹ ڈیسک",
    clinicDatePrefix: "کلینک کی تاریخ:",
    switchLanguageLabel: "English",
    switchLanguageAria: "انٹرفیس کی زبان انگریزی میں تبدیل کریں",
    resetDemoData: "ڈیمو ڈیٹا ری سیٹ کریں",
    resetting: "ری سیٹ ہو رہا ہے...",
    signOut: "لاگ آؤٹ",
    // Login
    signInHeading: "شفا کیئر فیملی کلینک میں لاگ ان کریں",
    signInSubtitleBefore:
      "اپنی اپوائنٹمنٹس اردو یا انگریزی میں بُک اور تبدیل کریں، یا استقبالیہ ڈیسک کھولیں۔ تمام ڈیمو اکاؤنٹس کا پاس ورڈ ہے ",
    emailLabel: "ای میل ایڈریس",
    passwordLabel: "پاس ورڈ",
    signInBtn: "لاگ ان کریں",
    signingInBtn: "لاگ ان ہو رہا ہے...",
    quickDemoHeading: "فوری ڈیمو لاگ ان (پاس ورڈ: Demo123!)",
    groupReception: "استقبالیہ (ایڈمن)",
    groupPatients: "مریض",
    groupDoctors: "ڈاکٹرز (اختیاری)",
    demoMetaReception: "تمام اپوائنٹمنٹس اور ری سیٹ",
    demoMetaBilal: "جمعرات 17 دسمبر، 11:00 · ڈاکٹر نادیہ",
    demoMetaUsama: "بدھ 16 دسمبر، 16:00 · ڈاکٹر کاشف",
    demoMetaRabia: "جمعرات 17 دسمبر، 11:00 · ڈاکٹر آمنہ (بچے کے لیے)",
    demoMetaHira: "ابتدائی طور پر کوئی بُکنگ نہیں",
    doctorsAndHoursHeading: "کلینک کے ڈاکٹرز اور اوقاتِ کار",
    closedSatSun: "ہفتہ اور اتوار بند",
    slotsLabel: "30 منٹ کے سلاٹس",
    emergencyTitle: "ہنگامی اطلاع:",
    emergencyBody:
      "سینے میں شدید درد، سانس لینے میں دشواری، یا کسی بھی ہنگامی طبی حالت میں اپوائنٹمنٹ کا انتظار نہ کریں — فوری طور پر 1122 پر کال کریں یا قریبی ہسپتال کے ایمرجنسی ڈیپارٹمنٹ جائیں۔",
    callEmergencyAria: "ہنگامی طبی امداد کے لیے 1122 پر کال کریں",
    callEmergencyDesktopHint:
      "موبائل پر کال کے لیے ٹیپ کریں، یا کسی بھی فون سے 1122 ڈائل کریں۔",
    // Patient view
    assistantHeading: "اپوائنٹمنٹ اسسٹنٹ",
    assistantSub:
      "اردو یا انگریزی میں پیغام لکھیں — آپ کی تصدیق کے بغیر کوئی تبدیلی محفوظ نہیں ہوگی۔",
    confirmationRequired: "تصدیق ضروری ہے",
    quickPrompts: [
      "پرسوں مصروف ہوں، جمعہ کر دو",
      "میری اپوائنٹمنٹس دکھائیں",
      "کل 16:00 بجے ڈاکٹر کاشف میر کے ساتھ بُک کریں",
      "جمعرات کو ڈاکٹر آمنہ فاروق کے کون سے سلاٹس خالی ہیں؟",
    ],
    loadingConversation: "آپ کی گفتگو لوڈ ہو رہی ہے...",
    welcomeGreeting: (name: string) => `السلام علیکم، ${name}`,
    welcomeBody:
      "میں شفا کیئر فیملی کلینک، اسلام آباد میں ڈاکٹر کی دستیابی چیک کرنے، 30 منٹ کا سلاٹ بُک کرنے، وقت تبدیل کرنے یا اپوائنٹمنٹ منسوخ کرنے میں آپ کی مدد کر سکتا ہوں۔ مثال کے طور پر لکھیں: \"پرسوں مصروف ہوں، جمعہ کر دو\"۔",
    emergencyBannerHeader: "فوری ہنگامی اطلاع — 1122 پر کال کریں",
    awaitingConfirmation: "تصدیق کے منتظر",
    oldSlotLabel: "موجودہ / پرانی اپوائنٹمنٹ",
    newSlotLabel: "تجویز کردہ نیا سلاٹ",
    confirmBtn: "تصدیق کریں",
    savingBtn: "محفوظ ہو رہا ہے...",
    cancelLeaveItBtn: "منسوخ / رہنے دیں",
    orReplyHint: "یا چیٹ میں \"ہاں\" / \"نہیں، رہنے دیں\" لکھیں۔",
    chatPlaceholder:
      "بُکنگ، ری شیڈول یا منسوخی کے لیے یہاں لکھیں (اردو یا انگریزی)...",
    sendBtn: "بھیجیں",
    myAppointmentsHeading: "میری اپوائنٹمنٹس",
    showingRecordsFor: (name: string) => `صرف ${name} کا ریکارڈ دکھایا جا رہا ہے`,
    bookedBadgeCount: (n: number) => `${n} بُک شدہ`,
    noAppointmentsYet:
      "آپ کی ابھی کوئی اپوائنٹمنٹ طے نہیں ہے۔ ہمارے ڈاکٹرز کے خالی 30 منٹ کے سلاٹس چیک کرنے کے لیے اسسٹنٹ سے پوچھیں۔",
    tokenLabel: "ٹوکن",
    rescheduleBtn: "وقت بدلیں",
    cancelBtn: "منسوخ کریں",
    shifaDoctorsHours: "شفا کیئر کے ڈاکٹرز اور اوقاتِ کار",
    updatedSuccessBanner: "آپ کی اپوائنٹمنٹ کا ریکارڈ اپ ڈیٹ کر دیا گیا ہے۔",
    // Reception view
    kpiActiveBooked: "فعال بُک شدہ",
    kpiTotalAppointments: "کل اپوائنٹمنٹس",
    kpiChangeLogEvents: "تبدیلیوں کی تاریخ",
    kpiFixedClinicDate: "مقررہ کلینک تاریخ",
    filterDoctor: "ڈاکٹر",
    allDoctors: "تمام ڈاکٹرز",
    filterDate: "تاریخ",
    filterStatus: "اسٹیٹس",
    allStatuses: "تمام اسٹیٹس",
    clearFilters: "فلٹرز صاف کریں",
    refreshBtn: "ریفریش",
    allDatesPill: "تمام تاریخیں",
    allClinicAppointments: "کلینک کی تمام اپوائنٹمنٹس",
    showingMatchingRecords: (n: number) => `${n} مماثل ریکارڈ دکھائے جا رہے ہیں`,
    loadingAppointments: "اپوائنٹمنٹس لوڈ ہو رہی ہیں...",
    noMatchingAppointments: "منتخب فلٹرز کے مطابق کوئی اپوائنٹمنٹ نہیں ملی۔",
    colDateTime: "تاریخ اور وقت",
    colPatient: "مریض",
    colDoctor: "ڈاکٹر",
    colToken: "ٹوکن",
    colStatus: "اسٹیٹس",
    changeHistoryHeading: "تبدیلیوں کی تاریخ",
    noChangeHistory:
      "آخری ری سیٹ کے بعد ابھی کوئی تبدیلی ریکارڈ نہیں ہوئی۔ تصدیق شدہ بُکنگ، ری شیڈول اور منسوخی یہاں خودکار طور پر ظاہر ہوں گی۔",
    changeNewLabel: "نئی بُکنگ",
    changeCancelledLabel: "منسوخ شدہ",
    // Doctor view
    readOnlySchedule: "صرف مطالعہ شیڈول",
    filterByDate: "تاریخ کے لحاظ سے شیڈول فلٹر کریں",
    myScheduledAppointments: "میری طے شدہ اپوائنٹمنٹس",
    recordsCount: (n: number) => `${n} ریکارڈ`,
    loadingSchedule: "شیڈول لوڈ ہو رہا ہے...",
    noDoctorAppointments: "منتخب تاریخ کے مطابق کوئی اپوائنٹمنٹ طے نہیں ہے۔",
    // Quick date labels
    quickDates: [
      { label: "تمام تاریخیں", value: "" },
      { label: "منگل 15 دسمبر", value: "2026-12-15" },
      { label: "بدھ 16 دسمبر", value: "2026-12-16" },
      { label: "جمعرات 17 دسمبر", value: "2026-12-17" },
      { label: "جمعہ 18 دسمبر", value: "2026-12-18" },
    ],
  },
} as const;
