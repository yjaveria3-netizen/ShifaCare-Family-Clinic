import {
  addDaysToDate,
  getClinicToday,
  getWeekdayForDate,
  splitKarachiIso,
  WeekdayNumber,
} from "@/lib/clinic-schedule";

const FULL_WEEKDAYS: Record<WeekdayNumber, string> = {
  0: "Sunday",
  1: "Monday",
  2: "Tuesday",
  3: "Wednesday",
  4: "Thursday",
  5: "Friday",
  6: "Saturday",
};

const FULL_MONTHS = [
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

const MONTH_NAME_MAP: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const WEEKDAY_NAME_MAP: Record<string, WeekdayNumber> = {
  sunday: 0,
  sun: 0,
  itwaar: 0,
  itwar: 0,
  monday: 1,
  mon: 1,
  peer: 1,
  tuesday: 2,
  tue: 2,
  tues: 2,
  mangal: 2,
  wednesday: 3,
  wed: 3,
  budh: 3,
  thursday: 4,
  thu: 4,
  thurs: 4,
  jumerat: 4,
  jumeraat: 4,
  friday: 5,
  fri: 5,
  juma: 5,
  jumma: 5,
  saturday: 6,
  sat: 6,
  hafta: 6,
};

/**
 * Formats a YYYY-MM-DD date in full unambiguous form, e.g.:
 * "Friday 18 December 2026"
 */
export function formatFullClinicDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const weekday = FULL_WEEKDAYS[getWeekdayForDate(dateStr)];
  const month = FULL_MONTHS[m - 1];
  return `${weekday} ${d} ${month} ${y}`;
}

/**
 * Formats a Karachi ISO timestamp in full unambiguous form, e.g.:
 * "Friday 18 December 2026 at 11:00"
 */
export function formatFullClinicDateTime(isoDatetime: string): string {
  const { dateStr, timeHHMM } = splitKarachiIso(isoDatetime);
  return `${formatFullClinicDate(dateStr)} at ${timeHHMM}`;
}

/**
 * Resolves a YYYY-MM-DD date OR natural English / Roman Urdu date phrase
 * strictly anchored to CLINIC_TODAY (default 2026-12-15, Tuesday).
 *
 * Examples (when CLINIC_TODAY = 2026-12-15, Tue):
 * - "today" / "aaj" -> "2026-12-15"
 * - "tomorrow" / "kal" -> "2026-12-16"
 * - "day after tomorrow" / "parson" / "parso" -> "2026-12-17"
 * - "Friday" / "Friday kar do" -> "2026-12-18"
 * - "next Monday" -> "2026-12-21"
 * - "next Tuesday" -> "2026-12-22"
 * - "18 Dec" / "18 December 2026" -> "2026-12-18"
 */
export function resolveRelativeClinicDate(
  input: string,
  anchorToday?: string
): string | null {
  const today = anchorToday ?? getClinicToday();
  const raw = input.trim();
  if (!raw) return null;

  // 1. Direct ISO YYYY-MM-DD
  const isoMatch = raw.match(/\b(\d{4}-\d{2}-\d{2})\b/);
  if (isoMatch) {
    return isoMatch[1];
  }

  const lower = raw.toLowerCase();
  const [anchorYear] = today.split("-").map(Number);

  // 2. Explicit "18 Dec 2026" or "18 December" or "Dec 18"
  const dmyMatch = lower.match(
    /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b/
  );
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = MONTH_NAME_MAP[dmyMatch[2]];
    const year = dmyMatch[3] ? Number(dmyMatch[3]) : anchorYear;
    if (day >= 1 && day <= 31 && month) {
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }

  const mdyMatch = lower.match(
    /\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:,?\s+(\d{4}))?\b/
  );
  if (mdyMatch) {
    const month = MONTH_NAME_MAP[mdyMatch[1]];
    const day = Number(mdyMatch[2]);
    const year = mdyMatch[3] ? Number(mdyMatch[3]) : anchorYear;
    if (day >= 1 && day <= 31 && month) {
      return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    }
  }

  // 3. Relative day words (check "day after tomorrow" & "parson" before "tomorrow"/"kal")
  if (/\b(day after tomorrow|parson|parso)\b/.test(lower) || /پرسوں/.test(raw)) {
    return addDaysToDate(today, 2);
  }
  if (/\b(tomorrow|kal)\b/.test(lower) || /(?:^|\s)کل(?:\s|$|[،۔.!?])/.test(raw)) {
    return addDaysToDate(today, 1);
  }
  if (/\b(today|aaj)\b/.test(lower) || /(?:^|\s)آج(?:\s|$|[،۔.!?])/.test(raw)) {
    return today;
  }

  // 3b. Urdu script weekday references (e.g. "جمعہ", "اگلے پیر", "جمعرات")
  const urduWeekdayMap: Array<[RegExp, WeekdayNumber]> = [
    [/اتوار/, 0],
    [/پیر/, 1],
    [/منگل/, 2],
    [/بدھ/, 3],
    [/جمعرات/, 4],
    [/جمعہ|جمعے/, 5],
    [/ہفتہ|ہفتے/, 6],
  ];
  for (const [pattern, targetDay] of urduWeekdayMap) {
    if (pattern.test(raw)) {
      const todayWeekday = getWeekdayForDate(today);
      let delta = (targetDay - todayWeekday + 7) % 7;
      if (/(اگلے|اگلا|اگلی)/.test(raw) && delta === 0) {
        delta = 7;
      }
      return addDaysToDate(today, delta);
    }
  }

  // 4. Weekday references ("next Monday", "next Tuesday", "Friday", "agle jumma")
  const weekdayRegex =
    /\b(?:(next|agla|aglay|agle|this|is)\s+)?(sunday|sun|itwaar|itwar|monday|mon|peer|tuesday|tue|tues|mangal|wednesday|wed|budh|thursday|thu|thurs|jumerat|jumeraat|friday|fri|juma|jumma|saturday|sat|hafta)\b/;
  const wdMatch = lower.match(weekdayRegex);
  if (wdMatch) {
    const qualifier = wdMatch[1] ?? "";
    const targetDay = WEEKDAY_NAME_MAP[wdMatch[2]];
    const todayWeekday = getWeekdayForDate(today);

    let delta = (targetDay - todayWeekday + 7) % 7;
    const isNextQualifier = ["next", "agla", "aglay", "agle"].includes(qualifier);

    if (isNextQualifier) {
      // If today is Tuesday (2):
      // - "next Monday" (1): delta is 6 -> Mon 21 Dec 2026 (next week's Monday)
      // - "next Tuesday" (2): delta is 0 -> +7 -> Tue 22 Dec 2026
      // - "next Wednesday" (3): if delta is small within same week, push to next week (+7) if explicitly "next",
      //   Wait: standard English clinic convention on Tue 15 Dec:
      //   "next Monday" = Mon 21 Dec (delta=6), "next Tuesday" = Tue 22 Dec (delta=7).
      if (delta === 0) {
        delta = 7;
      }
    }

    return addDaysToDate(today, delta);
  }

  return null;
}

/**
 * Normalizes natural time expressions (English & Roman Urdu) into 24h HH:MM.
 * Examples: "11:00", "4 pm", "16:00", "11 baje", "sham 4 baje", "12:30 pm".
 */
export function normalizeTimeExpression(input: string): string | null {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;

  // 24h HH:MM
  const hhmm = raw.match(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(am|pm)?\b/);
  if (hhmm) {
    let hour = Number(hhmm[1]);
    const min = Number(hhmm[2]);
    const meridiem = hhmm[3];
    if (meridiem === "pm" && hour < 12) hour += 12;
    if (meridiem === "am" && hour === 12) hour = 0;
    return `${String(hour).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
  }

  // "4 pm", "11 am", "sham 4 baje", "subah 11 baje"
  const simpleHour = raw.match(
    /\b(?:(subah|morning|dopehar|afternoon|shaam|sham|evening)\s+)?(\d{1,2})(?:\s*(am|pm|baje))?\b/
  );
  if (simpleHour && (simpleHour[1] || simpleHour[3])) {
    const context = simpleHour[1] ?? "";
    let hour = Number(simpleHour[2]);
    const suffix = simpleHour[3] ?? "";

    if (hour >= 1 && hour <= 23) {
      if (suffix === "pm" && hour < 12) {
        hour += 12;
      } else if (suffix === "am" && hour === 12) {
        hour = 0;
      } else if (
        ["shaam", "sham", "evening", "afternoon", "dopehar"].includes(context) &&
        hour >= 1 &&
        hour <= 7
      ) {
        hour += 12;
      } else if (suffix === "baje" && hour >= 1 && hour <= 6) {
        // Clinic hours are 10:00–18:00; 1–6 baje refers to 13:00–18:00
        hour += 12;
      }
      return `${String(hour).padStart(2, "0")}:00`;
    }
  }

  return null;
}

/**
 * Generates a concise calendar reference table for the next 10 days starting at CLINIC_TODAY
 * so the LLM never miscalculates weekdays or relative dates.
 */
export function buildClinicCalendarContext(daysAhead = 10): string {
  const today = getClinicToday();
  const lines: string[] = [];
  for (let i = 0; i <= daysAhead; i++) {
    const dateStr = addDaysToDate(today, i);
    const wd = getWeekdayForDate(dateStr);
    const closedTag = wd === 0 || wd === 6 ? " (CLINIC CLOSED)" : "";
    const relTag =
      i === 0
        ? " [TODAY / AAJ]"
        : i === 1
          ? " [TOMORROW / KAL]"
          : i === 2
            ? " [DAY AFTER TOMORROW / PARSON]"
            : "";
    lines.push(`- ${dateStr}: ${formatFullClinicDate(dateStr)}${relTag}${closedTag}`);
  }
  return lines.join("\n");
}
