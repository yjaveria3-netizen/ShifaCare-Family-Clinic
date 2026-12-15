/**
 * Centralized date, timezone, and doctor schedule helper for ShifaCare Family Clinic, Islamabad.
 *
 * All relative dates ("today", "tomorrow", upcoming slots) are anchored to:
 *   CLINIC_TODAY (default: 2026-12-15) in Asia/Karachi (+05:00), starting at 09:00.
 */

export const DEFAULT_CLINIC_TODAY = "2026-12-15";
export const CLINIC_TIMEZONE = "Asia/Karachi";
export const CLINIC_UTC_OFFSET = "+05:00";
export const CLINIC_DAY_START_TIME = "09:00";
export const CLINIC_SLOT_DURATION_MINUTES = 30;

/** 0 = Sun, 1 = Mon, 2 = Tue, 3 = Wed, 4 = Thu, 5 = Fri, 6 = Sat */
export type WeekdayNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const CLOSED_WEEKDAYS: readonly WeekdayNumber[] = [0, 6];

export const WEEKDAY_SHORT_NAMES: Record<WeekdayNumber, string> = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};

export const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export interface DoctorScheduleConfig {
  doctorId: string;
  doctorName: string;
  specialty: string;
  /** Working weekdays (1=Mon .. 5=Fri). Clinic is closed Sat (6) & Sun (0). */
  workingDays: readonly WeekdayNumber[];
  /** Opening time in 24h HH:MM (inclusive) */
  startTime: string;
  /** Closing time in 24h HH:MM (exclusive; last bookable slot starts 30 min prior) */
  endTime: string;
  /** Slot duration in minutes (30) */
  slotMinutes: number;
  /** Human-readable schedule summary */
  scheduleLabel: string;
}

export const DOCTOR_SCHEDULES: Record<string, DoctorScheduleConfig> = {
  "dr-nadia-rehman": {
    doctorId: "dr-nadia-rehman",
    doctorName: "Dr. Nadia Rehman",
    specialty: "General Physician",
    workingDays: [1, 2, 3, 4, 5], // Mon-Fri
    startTime: "10:00",
    endTime: "13:00", // Last bookable slot: 12:30
    slotMinutes: CLINIC_SLOT_DURATION_MINUTES,
    scheduleLabel: "Mon–Fri, 10:00–13:00 (last slot 12:30)",
  },
  "dr-kashif-mir": {
    doctorId: "dr-kashif-mir",
    doctorName: "Dr. Kashif Mir",
    specialty: "Dentist",
    workingDays: [1, 3, 5], // Mon, Wed, Fri
    startTime: "15:00",
    endTime: "18:00", // Last bookable slot: 17:30
    slotMinutes: CLINIC_SLOT_DURATION_MINUTES,
    scheduleLabel: "Mon, Wed, Fri, 15:00–18:00 (last slot 17:30)",
  },
  "dr-amna-farooq": {
    doctorId: "dr-amna-farooq",
    doctorName: "Dr. Amna Farooq",
    specialty: "Paediatrician",
    workingDays: [2, 4], // Tue, Thu
    startTime: "11:00",
    endTime: "14:00", // Last bookable slot: 13:30
    slotMinutes: CLINIC_SLOT_DURATION_MINUTES,
    scheduleLabel: "Tue, Thu, 11:00–14:00 (last slot 13:30)",
  },
};

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HHMM_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

/** Returns the fixed clinic "today" date (YYYY-MM-DD) from CLINIC_TODAY or default 2026-12-15. */
export function getClinicToday(): string {
  const envVal = process.env.CLINIC_TODAY?.trim();
  if (envVal && ISO_DATE_RE.test(envVal)) {
    return envVal;
  }
  return DEFAULT_CLINIC_TODAY;
}

/** Returns the clinic's fixed start-of-day timestamp in Asia/Karachi (+05:00), e.g. 2026-12-15T09:00:00+05:00. */
export function getClinicNowIso(): string {
  const startTime = process.env.CLINIC_DAY_START?.trim();
  const validTime =
    startTime && HHMM_RE.test(startTime) ? startTime : CLINIC_DAY_START_TIME;
  return buildKarachiIso(getClinicToday(), validTime);
}

/** Builds a canonical Asia/Karachi ISO-8601 timestamp for a given YYYY-MM-DD and HH:MM. */
export function buildKarachiIso(dateStr: string, timeHHMM: string): string {
  if (!ISO_DATE_RE.test(dateStr)) {
    throw new Error(`Invalid clinic date format "${dateStr}". Expected YYYY-MM-DD.`);
  }
  if (!HHMM_RE.test(timeHHMM)) {
    throw new Error(`Invalid clinic time format "${timeHHMM}". Expected HH:MM.`);
  }
  return `${dateStr}T${timeHHMM}:00${CLINIC_UTC_OFFSET}`;
}

/** Parses YYYY-MM-DD and HH:MM from a Karachi ISO timestamp. */
export function splitKarachiIso(isoDatetime: string): {
  dateStr: string;
  timeHHMM: string;
} {
  const match = isoDatetime.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
  if (!match) {
    throw new Error(`Invalid ISO datetime "${isoDatetime}".`);
  }
  return { dateStr: match[1], timeHHMM: match[2] };
}

/** Converts HH:MM to minutes since midnight. */
export function timeToMinutes(timeHHMM: string): number {
  const match = timeHHMM.match(HHMM_RE);
  if (!match) {
    throw new Error(`Invalid time "${timeHHMM}". Expected HH:MM.`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

/** Converts minutes since midnight back to HH:MM. */
export function minutesToTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

/** Adds minutes to an HH:MM time string. */
export function addMinutesToTime(timeHHMM: string, deltaMinutes: number): string {
  return minutesToTime(timeToMinutes(timeHHMM) + deltaMinutes);
}

/** Computes calendar day-of-week (0=Sun..6=Sat) for YYYY-MM-DD deterministically (UTC-based, host-TZ independent). */
export function getWeekdayForDate(dateStr: string): WeekdayNumber {
  if (!ISO_DATE_RE.test(dateStr)) {
    throw new Error(`Invalid date "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as WeekdayNumber;
}

/** Adds N calendar days to YYYY-MM-DD deterministically. */
export function addDaysToDate(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns false on Saturdays (6) and Sundays (0). */
export function isClinicOpenOnDate(dateStr: string): boolean {
  const weekday = getWeekdayForDate(dateStr);
  return !CLOSED_WEEKDAYS.includes(weekday);
}

/** Returns true if the doctor is scheduled to work on the given YYYY-MM-DD. */
export function isDoctorWorkingOnDate(
  workingDays: readonly number[],
  dateStr: string
): boolean {
  if (!isClinicOpenOnDate(dateStr)) return false;
  return workingDays.includes(getWeekdayForDate(dateStr));
}

export interface GeneratedSlot {
  dateStr: string;
  startTime: string;
  endTime: string;
  startDatetime: string;
  endDatetime: string;
}

/**
 * Generates all 30-minute bookable slots for a doctor on a specific date.
 * Returns [] if the clinic is closed (Sat/Sun) or the doctor does not work that day.
 * Last bookable slot always starts `slotMinutes` (30m) before `endTime`.
 */
export function generateDoctorSlotsForDate(
  schedule: Pick<
    DoctorScheduleConfig,
    "workingDays" | "startTime" | "endTime" | "slotMinutes"
  >,
  dateStr: string
): GeneratedSlot[] {
  if (!isDoctorWorkingOnDate(schedule.workingDays, dateStr)) {
    return [];
  }

  const startMins = timeToMinutes(schedule.startTime);
  const endMins = timeToMinutes(schedule.endTime);
  const step = schedule.slotMinutes || CLINIC_SLOT_DURATION_MINUTES;

  const slots: GeneratedSlot[] = [];
  for (let current = startMins; current + step <= endMins; current += step) {
    const slotStart = minutesToTime(current);
    const slotEnd = minutesToTime(current + step);
    slots.push({
      dateStr,
      startTime: slotStart,
      endTime: slotEnd,
      startDatetime: buildKarachiIso(dateStr, slotStart),
      endDatetime: buildKarachiIso(dateStr, slotEnd),
    });
  }
  return slots;
}

export interface SlotValidationResult {
  valid: boolean;
  reason?: string;
  startDatetime?: string;
  endDatetime?: string;
}

/** Validates whether a date + HH:MM slot is bookable for a given doctor schedule. */
export function validateDoctorSlot(
  schedule: DoctorScheduleConfig,
  dateStr: string,
  timeHHMM: string
): SlotValidationResult {
  if (!ISO_DATE_RE.test(dateStr)) {
    return { valid: false, reason: "Invalid date format (use YYYY-MM-DD)." };
  }
  if (!HHMM_RE.test(timeHHMM)) {
    return { valid: false, reason: "Invalid time format (use HH:MM)." };
  }

  const clinicToday = getClinicToday();
  if (dateStr < clinicToday) {
    return {
      valid: false,
      reason: `Cannot book appointments before clinic today (${clinicToday}).`,
    };
  }

  if (!isClinicOpenOnDate(dateStr)) {
    return {
      valid: false,
      reason: "ShifaCare Family Clinic is closed on Saturdays and Sundays.",
    };
  }

  if (!isDoctorWorkingOnDate(schedule.workingDays, dateStr)) {
    return {
      valid: false,
      reason: `${schedule.doctorName} is not scheduled on ${WEEKDAY_SHORT_NAMES[getWeekdayForDate(dateStr)]} (${schedule.scheduleLabel}).`,
    };
  }

  const slotStartMins = timeToMinutes(timeHHMM);
  const openMins = timeToMinutes(schedule.startTime);
  const closeMins = timeToMinutes(schedule.endTime);
  const step = schedule.slotMinutes || CLINIC_SLOT_DURATION_MINUTES;

  if (slotStartMins < openMins || slotStartMins + step > closeMins) {
    const lastBookable = minutesToTime(closeMins - step);
    return {
      valid: false,
      reason: `Outside ${schedule.doctorName}'s hours (${schedule.startTime}–${schedule.endTime}; last bookable slot is ${lastBookable}).`,
    };
  }

  if ((slotStartMins - openMins) % step !== 0) {
    return {
      valid: false,
      reason: `Appointments must align to ${step}-minute slot boundaries.`,
    };
  }

  const startDatetime = buildKarachiIso(dateStr, timeHHMM);
  const endDatetime = buildKarachiIso(dateStr, addMinutesToTime(timeHHMM, step));

  if (startDatetime < getClinicNowIso()) {
    return {
      valid: false,
      reason: `Slot ${timeHHMM} on ${dateStr} is earlier than clinic start-of-day (${getClinicNowIso()}).`,
    };
  }

  return { valid: true, startDatetime, endDatetime };
}

/** Formats a Karachi ISO timestamp cleanly, e.g. "Thu 17 Dec 2026, 11:00". */
export function formatClinicDatetime(isoDatetime: string): string {
  const { dateStr, timeHHMM } = splitKarachiIso(isoDatetime);
  const [y, m, d] = dateStr.split("-").map(Number);
  const weekday = WEEKDAY_SHORT_NAMES[getWeekdayForDate(dateStr)];
  const month = MONTH_SHORT_NAMES[m - 1];
  return `${weekday} ${d} ${month} ${y}, ${timeHHMM}`;
}
