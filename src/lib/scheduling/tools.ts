import { randomUUID } from "node:crypto";
import {
  addDaysToDate,
  DOCTOR_SCHEDULES,
  generateDoctorSlotsForDate,
  getClinicToday,
  getWeekdayForDate,
  isClinicOpenOnDate,
  isDoctorWorkingOnDate,
  minutesToTime,
  timeToMinutes,
  validateDoctorSlot,
  WEEKDAY_SHORT_NAMES,
} from "@/lib/clinic-schedule";
import {
  AppointmentRecord,
  DoctorRecord,
  ensureDatabaseSeeded,
  listAppointments,
  listDoctors,
} from "@/lib/db";
import type { SessionUser } from "@/lib/auth/session";
import {
  formatFullClinicDate,
  formatFullClinicDateTime,
  normalizeTimeExpression,
  resolveRelativeClinicDate,
} from "@/lib/scheduling/date-parser";

export type ProposalAction = "BOOK" | "RESCHEDULE" | "CANCEL";
export type ProposalStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "EXPIRED";

export interface PendingProposalRecord {
  id: string;
  sessionUserId: string;
  patientId: string;
  action: ProposalAction;
  targetAppointmentId: string | null;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  roomNumber: string;
  oldStartAt: string | null;
  oldEndAt: string | null;
  oldFormatted: string | null;
  newStartAt: string | null;
  newEndAt: string | null;
  newFormatted: string | null;
  note: string;
  status: ProposalStatus;
  summaryText: string;
  createdAt: string;
  resolvedAt: string | null;
}

export interface AlternativeSlotSuggestion {
  dateStr: string;
  fullDate: string;
  startTime: string;
  endTime: string;
  startAt: string;
  fullDateTime: string;
}

export interface DoctorWithScheduleSummary extends DoctorRecord {
  scheduleLabel: string;
  workingDayNames: string[];
  lastBookableSlot: string;
}

/**
 * Tool 1: list_doctors()
 * Authoritative doctor list & schedules directly from SQLite + clinic schedule config.
 */
export function list_doctors(): DoctorWithScheduleSummary[] {
  const doctors = listDoctors();
  return doctors.map((doc) => {
    const cfg = DOCTOR_SCHEDULES[doc.id];
    const lastSlot = minutesToTime(
      timeToMinutes(doc.endTime) - doc.slotMinutes
    );
    return {
      ...doc,
      scheduleLabel: cfg?.scheduleLabel ?? `${doc.startTime}–${doc.endTime}`,
      workingDayNames: doc.workingDays.map(
        (d) => WEEKDAY_SHORT_NAMES[d as keyof typeof WEEKDAY_SHORT_NAMES]
      ),
      lastBookableSlot: lastSlot,
    };
  });
}

/**
 * Resolves a doctor ID, name, or specialty string to an authoritative doctor record.
 */
export function resolveDoctor(
  doctorQuery: string
): DoctorWithScheduleSummary | null {
  const q = doctorQuery.trim().toLowerCase();
  if (!q) return null;
  const doctors = list_doctors();

  const exactId = doctors.find((d) => d.id.toLowerCase() === q);
  if (exactId) return exactId;

  const byNameOrSpec = doctors.find(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      q.includes(d.name.toLowerCase().replace(/^dr\.\s*/i, "")) ||
      d.specialty.toLowerCase().includes(q) ||
      (q.includes("dent") && d.departmentCode === "DNT") ||
      (q.includes("daant") && d.departmentCode === "DNT") ||
      ((q.includes("کاشف") || q.includes("دانت")) && d.departmentCode === "DNT") ||
      ((q.includes("paed") ||
        q.includes("ped") ||
        q.includes("child") ||
        q.includes("bach") ||
        q.includes("آمنہ") ||
        q.includes("بچوں") ||
        q.includes("بچے")) &&
        d.departmentCode === "PED") ||
      ((q.includes("gp") ||
        q.includes("general") ||
        q.includes("physician") ||
        q.includes("نادیہ")) &&
        d.departmentCode === "GP")
  );
  return byNameOrSpec ?? null;
}

/**
 * Tool 2: get_my_appointments(sessionUser)
 * Strictly scoped to the authenticated session patient's ID (TRD.md §4).
 */
export function get_my_appointments(
  sessionUserOrId: SessionUser | string
): Array<AppointmentRecord & { formattedStart: string }> {
  const patientId =
    typeof sessionUserOrId === "string" ? sessionUserOrId : sessionUserOrId.id;
  if (!patientId) return [];
  const appts = listAppointments({ patientId });
  return appts.map((a) => ({
    ...a,
    formattedStart: formatFullClinicDateTime(a.startAt),
  }));
}

/**
 * Finds the next real free slots from SQLite for a given doctor across upcoming working days.
 */
export function findNextAvailableSlots(
  doctorId: string,
  fromDateStr?: string,
  maxSlots = 5,
  maxDaysToSearch = 14
): AlternativeSlotSuggestion[] {
  const db = ensureDatabaseSeeded();
  const schedule = DOCTOR_SCHEDULES[doctorId];
  if (!schedule) return [];

  const clinicToday = getClinicToday();
  const startFrom =
    fromDateStr && fromDateStr >= clinicToday ? fromDateStr : clinicToday;

  const suggestions: AlternativeSlotSuggestion[] = [];

  for (
    let offset = 0;
    offset <= maxDaysToSearch && suggestions.length < maxSlots;
    offset++
  ) {
    const candidateDate = addDaysToDate(startFrom, offset);
    if (!isDoctorWorkingOnDate(schedule.workingDays, candidateDate)) continue;

    const dailySlots = generateDoctorSlotsForDate(schedule, candidateDate);
    if (dailySlots.length === 0) continue;

    const bookedRows = db
      .prepare(
        `SELECT start_at AS startAt
         FROM appointments
         WHERE doctor_id = ? AND status = 'BOOKED' AND start_at LIKE ?`
      )
      .all(doctorId, `${candidateDate}%`) as Array<{ startAt: string }>;

    const bookedSet = new Set(bookedRows.map((r) => r.startAt));

    for (const slot of dailySlots) {
      if (!bookedSet.has(slot.startDatetime)) {
        suggestions.push({
          dateStr: candidateDate,
          fullDate: formatFullClinicDate(candidateDate),
          startTime: slot.startTime,
          endTime: slot.endTime,
          startAt: slot.startDatetime,
          fullDateTime: formatFullClinicDateTime(slot.startDatetime),
        });
        if (suggestions.length >= maxSlots) break;
      }
    }
  }

  return suggestions;
}

export interface AvailableSlotsResult {
  ok: boolean;
  doctorId: string;
  doctorName: string;
  specialty: string;
  scheduleLabel: string;
  requestedDate: string;
  fullDate: string;
  clinicOpen: boolean;
  doctorWorking: boolean;
  reason?: string;
  freeSlots: Array<{
    startTime: string;
    endTime: string;
    startAt: string;
    fullDateTime: string;
  }>;
  bookedTimes: string[];
  alternativeSlots: AlternativeSlotSuggestion[];
}

/**
 * Tool 3: get_available_slots(doctorId, date)
 * Checks schedule + DB occupancy for a doctor on a given date (YYYY-MM-DD or natural EN/Roman Urdu).
 * Automatically includes real upcoming alternative free slots from SQLite when unavailable.
 */
export function get_available_slots(
  doctorIdOrName: string,
  dateInput: string
): AvailableSlotsResult {
  const doctor = resolveDoctor(doctorIdOrName);
  if (!doctor) {
    return {
      ok: false,
      doctorId: doctorIdOrName,
      doctorName: doctorIdOrName,
      specialty: "Unknown",
      scheduleLabel: "",
      requestedDate: dateInput,
      fullDate: dateInput,
      clinicOpen: false,
      doctorWorking: false,
      reason: `Doctor "${doctorIdOrName}" was not found at ShifaCare Family Clinic.`,
      freeSlots: [],
      bookedTimes: [],
      alternativeSlots: [],
    };
  }

  const resolvedDate = resolveRelativeClinicDate(dateInput);
  if (!resolvedDate) {
    return {
      ok: false,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      scheduleLabel: doctor.scheduleLabel,
      requestedDate: dateInput,
      fullDate: dateInput,
      clinicOpen: false,
      doctorWorking: false,
      reason: `Could not understand the date "${dateInput}". Please provide a date such as Friday 18 December 2026.`,
      freeSlots: [],
      bookedTimes: [],
      alternativeSlots: findNextAvailableSlots(doctor.id, getClinicToday(), 5),
    };
  }

  const clinicToday = getClinicToday();
  const fullDate = formatFullClinicDate(resolvedDate);

  if (resolvedDate < clinicToday) {
    return {
      ok: false,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      scheduleLabel: doctor.scheduleLabel,
      requestedDate: resolvedDate,
      fullDate,
      clinicOpen: false,
      doctorWorking: false,
      reason: `${fullDate} is in the past (clinic date is ${formatFullClinicDate(clinicToday)}).`,
      freeSlots: [],
      bookedTimes: [],
      alternativeSlots: findNextAvailableSlots(doctor.id, clinicToday, 5),
    };
  }

  if (!isClinicOpenOnDate(resolvedDate)) {
    return {
      ok: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      scheduleLabel: doctor.scheduleLabel,
      requestedDate: resolvedDate,
      fullDate,
      clinicOpen: false,
      doctorWorking: false,
      reason: `ShifaCare Family Clinic is closed on ${fullDate} (closed Saturday and Sunday).`,
      freeSlots: [],
      bookedTimes: [],
      alternativeSlots: findNextAvailableSlots(doctor.id, resolvedDate, 5),
    };
  }

  const schedule = DOCTOR_SCHEDULES[doctor.id];
  if (!isDoctorWorkingOnDate(schedule.workingDays, resolvedDate)) {
    const dayName = WEEKDAY_SHORT_NAMES[getWeekdayForDate(resolvedDate)];
    return {
      ok: true,
      doctorId: doctor.id,
      doctorName: doctor.name,
      specialty: doctor.specialty,
      scheduleLabel: doctor.scheduleLabel,
      requestedDate: resolvedDate,
      fullDate,
      clinicOpen: true,
      doctorWorking: false,
      reason: `${doctor.name} (${doctor.specialty}) does not have clinic hours on ${dayName}, ${fullDate}. Schedule: ${doctor.scheduleLabel}.`,
      freeSlots: [],
      bookedTimes: [],
      alternativeSlots: findNextAvailableSlots(doctor.id, resolvedDate, 5),
    };
  }

  const db = ensureDatabaseSeeded();
  const dailySlots = generateDoctorSlotsForDate(schedule, resolvedDate);
  const bookedRows = db
    .prepare(
      `SELECT start_at AS startAt
       FROM appointments
       WHERE doctor_id = ? AND status = 'BOOKED' AND start_at LIKE ?`
    )
    .all(doctor.id, `${resolvedDate}%`) as Array<{ startAt: string }>;

  const bookedSet = new Set(bookedRows.map((r) => r.startAt));
  const freeSlots = dailySlots
    .filter((s) => !bookedSet.has(s.startDatetime))
    .map((s) => ({
      startTime: s.startTime,
      endTime: s.endTime,
      startAt: s.startDatetime,
      fullDateTime: formatFullClinicDateTime(s.startDatetime),
    }));

  const bookedTimes = dailySlots
    .filter((s) => bookedSet.has(s.startDatetime))
    .map((s) => s.startTime);

  return {
    ok: true,
    doctorId: doctor.id,
    doctorName: doctor.name,
    specialty: doctor.specialty,
    scheduleLabel: doctor.scheduleLabel,
    requestedDate: resolvedDate,
    fullDate,
    clinicOpen: true,
    doctorWorking: true,
    reason:
      freeSlots.length === 0
        ? `${doctor.name} has no free slots remaining on ${fullDate}.`
        : undefined,
    freeSlots,
    bookedTimes,
    alternativeSlots:
      freeSlots.length === 0
        ? findNextAvailableSlots(doctor.id, addDaysToDate(resolvedDate, 1), 5)
        : [],
  };
}

function hydrateProposalRow(row: {
  id: string;
  sessionUserId: string;
  patientId: string;
  action: ProposalAction;
  targetAppointmentId: string | null;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  roomNumber: string;
  oldStartAt: string | null;
  oldEndAt: string | null;
  newStartAt: string | null;
  newEndAt: string | null;
  note: string;
  status: ProposalStatus;
  summaryText: string;
  createdAt: string;
  resolvedAt: string | null;
}): PendingProposalRecord {
  return {
    ...row,
    oldFormatted: row.oldStartAt
      ? formatFullClinicDateTime(row.oldStartAt)
      : null,
    newFormatted: row.newStartAt
      ? formatFullClinicDateTime(row.newStartAt)
      : null,
  };
}

export function getPendingProposalById(
  proposalId: string
): PendingProposalRecord | null {
  const db = ensureDatabaseSeeded();
  const row = db
    .prepare(
      `SELECT p.id, p.session_user_id AS sessionUserId, p.patient_id AS patientId,
              p.action, p.target_appointment_id AS targetAppointmentId,
              p.doctor_id AS doctorId, d.name AS doctorName, d.specialty AS doctorSpecialty,
              d.room_number AS roomNumber,
              p.old_start_at AS oldStartAt, p.old_end_at AS oldEndAt,
              p.new_start_at AS newStartAt, p.new_end_at AS newEndAt,
              p.note, p.status,
              p.summary_text AS summaryText, p.created_at AS createdAt, p.resolved_at AS resolvedAt
       FROM pending_proposals p
       JOIN doctors d ON d.id = p.doctor_id
       WHERE p.id = ?`
    )
    .get(proposalId) as Parameters<typeof hydrateProposalRow>[0] | undefined;

  return row ? hydrateProposalRow(row) : null;
}

export function getLatestPendingProposal(
  sessionUserId: string
): PendingProposalRecord | null {
  const db = ensureDatabaseSeeded();
  const row = db
    .prepare(
      `SELECT p.id, p.session_user_id AS sessionUserId, p.patient_id AS patientId,
              p.action, p.target_appointment_id AS targetAppointmentId,
              p.doctor_id AS doctorId, d.name AS doctorName, d.specialty AS doctorSpecialty,
              d.room_number AS roomNumber,
              p.old_start_at AS oldStartAt, p.old_end_at AS oldEndAt,
              p.new_start_at AS newStartAt, p.new_end_at AS newEndAt,
              p.note, p.status,
              p.summary_text AS summaryText, p.created_at AS createdAt, p.resolved_at AS resolvedAt
       FROM pending_proposals p
       JOIN doctors d ON d.id = p.doctor_id
       WHERE p.session_user_id = ? AND p.status = 'PENDING'
       ORDER BY p.created_at DESC
       LIMIT 1`
    )
    .get(sessionUserId) as Parameters<typeof hydrateProposalRow>[0] | undefined;

  return row ? hydrateProposalRow(row) : null;
}

export interface ProposeChangeInput {
  action: ProposalAction;
  doctorId?: string;
  appointmentId?: string;
  date?: string;
  startTime?: string;
  note?: string;
}

export interface ProposeChangeResult {
  ok: boolean;
  proposal?: PendingProposalRecord;
  error?: string;
  alternatives?: AlternativeSlotSuggestion[];
}

/**
 * Tool 4: propose_change(input, sessionUser)
 * Validates ALL clinic/doctor/schedule/ownership/availability rules and returns
 * a structured pending confirmation proposal WITHOUT mutating the appointments table.
 */
export function propose_change(
  input: ProposeChangeInput,
  sessionUser: SessionUser
): ProposeChangeResult {
  const db = ensureDatabaseSeeded();
  const action = input.action;

  if (!["BOOK", "RESCHEDULE", "CANCEL"].includes(action)) {
    return { ok: false, error: "Unsupported appointment action." };
  }

  let targetAppointment: AppointmentRecord | undefined;
  let doctor = input.doctorId ? resolveDoctor(input.doctorId) : null;

  if (action === "RESCHEDULE" || action === "CANCEL") {
    const scopedAppts =
      sessionUser.role === "reception"
        ? listAppointments({ status: "BOOKED" })
        : listAppointments({
            patientId: sessionUser.id,
            status: "BOOKED",
          });

    if (input.appointmentId) {
      targetAppointment = scopedAppts.find(
        (a) =>
          a.id === input.appointmentId ||
          a.tokenNumber.toLowerCase() === input.appointmentId!.toLowerCase()
      );
      if (!targetAppointment) {
        return {
          ok: false,
          error:
            "That booked appointment was not found under your account. You can only modify your own booked appointments.",
        };
      }
    } else if (scopedAppts.length === 1) {
      targetAppointment = scopedAppts[0];
    } else if (doctor) {
      targetAppointment = scopedAppts.find((a) => a.doctorId === doctor!.id);
      if (!targetAppointment) {
        return {
          ok: false,
          error: `You don't currently have a booked appointment with ${doctor.name}.`,
        };
      }
    } else if (scopedAppts.length === 0) {
      return {
        ok: false,
        error: "You currently have no active booked appointments to change.",
      };
    } else {
      return {
        ok: false,
        error:
          "You have multiple booked appointments. Please specify which doctor or appointment you want to change.",
      };
    }

    doctor = resolveDoctor(targetAppointment.doctorId);
  }

  if (!doctor) {
    return {
      ok: false,
      error:
        "Please specify which ShifaCare doctor you would like to see: Dr. Nadia Rehman (General Physician), Dr. Kashif Mir (Dentist), or Dr. Amna Farooq (Paediatrician).",
    };
  }

  let newStartAt: string | null = null;
  let newEndAt: string | null = null;

  if (action === "BOOK" || action === "RESCHEDULE") {
    if (!input.date) {
      return {
        ok: false,
        error: "Please specify a preferred date for the appointment.",
        alternatives: findNextAvailableSlots(doctor.id, getClinicToday(), 5),
      };
    }

    const resolvedDate = resolveRelativeClinicDate(input.date);
    if (!resolvedDate) {
      return {
        ok: false,
        error: `I couldn't resolve the date "${input.date}". Please specify a clear date such as Friday 18 December 2026.`,
        alternatives: findNextAvailableSlots(doctor.id, getClinicToday(), 5),
      };
    }

    const rawTime =
      input.startTime ||
      (targetAppointment ? targetAppointment.startAt.slice(11, 16) : "");
    const normalizedTime = normalizeTimeExpression(rawTime);

    if (!normalizedTime) {
      const avail = get_available_slots(doctor.id, resolvedDate);
      return {
        ok: false,
        error: avail.freeSlots.length
          ? `Please pick a 30-minute time slot with ${doctor.name} on ${avail.fullDate}.`
          : avail.reason || `No slots available on ${avail.fullDate}.`,
        alternatives:
          avail.freeSlots.length > 0
            ? avail.freeSlots.slice(0, 5).map((s) => ({
                dateStr: resolvedDate,
                fullDate: avail.fullDate,
                startTime: s.startTime,
                endTime: s.endTime,
                startAt: s.startAt,
                fullDateTime: s.fullDateTime,
              }))
            : avail.alternativeSlots,
      };
    }

    const schedule = DOCTOR_SCHEDULES[doctor.id];
    const validation = validateDoctorSlot(schedule, resolvedDate, normalizedTime);

    if (!validation.valid || !validation.startDatetime || !validation.endDatetime) {
      const availOnDate = get_available_slots(doctor.id, resolvedDate);
      const alternatives =
        availOnDate.freeSlots.length > 0
          ? availOnDate.freeSlots.slice(0, 5).map((s) => ({
              dateStr: resolvedDate,
              fullDate: availOnDate.fullDate,
              startTime: s.startTime,
              endTime: s.endTime,
              startAt: s.startAt,
              fullDateTime: s.fullDateTime,
            }))
          : findNextAvailableSlots(doctor.id, resolvedDate, 5);

      return {
        ok: false,
        error: validation.reason || "Requested slot is not valid.",
        alternatives,
      };
    }

    const conflict = db
      .prepare(
        `SELECT id FROM appointments
         WHERE doctor_id = ? AND start_at = ? AND status = 'BOOKED'`
      )
      .get(doctor.id, validation.startDatetime) as { id: string } | undefined;

    if (conflict && conflict.id === targetAppointment?.id) {
      return {
        ok: false,
        error: `Your appointment with ${doctor.name} is already scheduled for ${formatFullClinicDateTime(validation.startDatetime)}.`,
      };
    }

    if (conflict) {
      const availOnDate = get_available_slots(doctor.id, resolvedDate);
      const alternatives =
        availOnDate.freeSlots.length > 0
          ? availOnDate.freeSlots.slice(0, 5).map((s) => ({
              dateStr: resolvedDate,
              fullDate: availOnDate.fullDate,
              startTime: s.startTime,
              endTime: s.endTime,
              startAt: s.startAt,
              fullDateTime: s.fullDateTime,
            }))
          : findNextAvailableSlots(
              doctor.id,
              addDaysToDate(resolvedDate, 1),
              5
            );

      return {
        ok: false,
        error: `${doctor.name} is already booked on ${formatFullClinicDateTime(validation.startDatetime)}.`,
        alternatives,
      };
    }

    newStartAt = validation.startDatetime;
    newEndAt = validation.endDatetime;
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE pending_proposals
     SET status = 'EXPIRED', resolved_at = ?
     WHERE session_user_id = ? AND status = 'PENDING'`
  ).run(nowIso, sessionUser.id);

  const proposalId = `prop-${randomUUID().slice(0, 8)}`;
  const oldFormatted = targetAppointment
    ? formatFullClinicDateTime(targetAppointment.startAt)
    : null;
  const newFormatted = newStartAt ? formatFullClinicDateTime(newStartAt) : null;

  let summaryText = "";
  if (action === "BOOK") {
    summaryText = `Book appointment with ${doctor.name} (${doctor.specialty}, ${doctor.roomNumber}) on ${newFormatted}.`;
  } else if (action === "RESCHEDULE") {
    summaryText = `Reschedule ${targetAppointment!.tokenNumber} with ${doctor.name} from ${oldFormatted} to ${newFormatted}.`;
  } else {
    summaryText = `Cancel ${targetAppointment!.tokenNumber} with ${doctor.name} scheduled for ${oldFormatted}.`;
  }

  const patientId = targetAppointment
    ? targetAppointment.patientId
    : sessionUser.id;
  const note = (input.note ?? targetAppointment?.note ?? "").slice(0, 200);

  db.prepare(
    `INSERT INTO pending_proposals (
       id, session_user_id, patient_id, action, target_appointment_id,
       doctor_id, old_start_at, old_end_at,
       new_start_at, new_end_at,
       note, status, summary_text, created_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)`
  ).run(
    proposalId,
    sessionUser.id,
    patientId,
    action,
    targetAppointment?.id ?? null,
    doctor.id,
    targetAppointment?.startAt ?? null,
    targetAppointment?.endAt ?? null,
    newStartAt,
    newEndAt,
    note,
    summaryText,
    nowIso
  );

  const proposal = getPendingProposalById(proposalId);
  if (!proposal) {
    return { ok: false, error: "Could not create confirmation proposal." };
  }

  return { ok: true, proposal };
}

export interface ConfirmChangeResult {
  ok: boolean;
  action?: ProposalAction;
  appointment?: AppointmentRecord & { formattedStart: string };
  message: string;
  conflict?: boolean;
  alternatives?: AlternativeSlotSuggestion[];
}

function isUniqueSlotViolation(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("unique constraint failed") ||
    msg.includes("idx_appointments_active_slot")
  );
}

/**
 * Tool 5a: confirm_change(proposalId, sessionUser)
 * Re-validates on commit, executes inside BEGIN IMMEDIATE transaction,
 * catches DB UNIQUE collisions cleanly, and writes a TRD-compliant ChangeLog entry.
 */
export function confirm_change(
  proposalId: string,
  sessionUser: SessionUser
): ConfirmChangeResult {
  const db = ensureDatabaseSeeded();
  const proposal = getPendingProposalById(proposalId);

  if (!proposal) {
    return {
      ok: false,
      message: "No matching pending appointment change was found.",
    };
  }

  if (
    proposal.sessionUserId !== sessionUser.id &&
    sessionUser.role !== "reception"
  ) {
    return {
      ok: false,
      message: "You are not authorized to confirm another user's proposal.",
    };
  }

  if (proposal.status !== "PENDING") {
    return {
      ok: false,
      message: `This proposal has already been ${proposal.status.toLowerCase()}.`,
    };
  }

  const nowIso = new Date().toISOString();

  if (proposal.action === "BOOK" || proposal.action === "RESCHEDULE") {
    if (!proposal.newStartAt || !proposal.newEndAt) {
      return { ok: false, message: "Proposal is missing a valid target slot." };
    }
    const schedule = DOCTOR_SCHEDULES[proposal.doctorId];
    const dateStr = proposal.newStartAt.slice(0, 10);
    const timeHHMM = proposal.newStartAt.slice(11, 16);
    const check = validateDoctorSlot(schedule, dateStr, timeHHMM);
    if (!check.valid) {
      return {
        ok: false,
        message: check.reason || "Slot is no longer valid.",
        alternatives: findNextAvailableSlots(proposal.doctorId, dateStr, 5),
      };
    }
  }

  let affectedAppointmentId = proposal.targetAppointmentId ?? "";

  db.exec("BEGIN IMMEDIATE");
  try {
    const lockRow = db
      .prepare("SELECT status FROM pending_proposals WHERE id = ?")
      .get(proposal.id) as { status: ProposalStatus } | undefined;
    if (!lockRow || lockRow.status !== "PENDING") {
      db.exec("ROLLBACK");
      return {
        ok: false,
        message: "This change was already processed.",
      };
    }

    if (proposal.action === "BOOK") {
      const patientRow = db
        .prepare("SELECT id, name, email FROM users WHERE id = ?")
        .get(proposal.patientId) as { id: string; name: string; email: string };
      const docRow = db
        .prepare(
          "SELECT department_code AS departmentCode FROM doctors WHERE id = ?"
        )
        .get(proposal.doctorId) as { departmentCode: string };
      const countRow = db
        .prepare("SELECT COUNT(*) AS count FROM appointments WHERE doctor_id = ?")
        .get(proposal.doctorId) as { count: number };

      affectedAppointmentId = `appt-${randomUUID().slice(0, 8)}`;
      const seq = String(countRow.count + 1).padStart(3, "0");
      const tokenNumber = `SC-${docRow.departmentCode}-${seq}-${randomUUID().slice(0, 3).toUpperCase()}`;

      db.prepare(
        `INSERT INTO appointments (
           id, token_number, patient_id, patient_name,
           doctor_id, start_at, end_at, status, note,
           created_by_user_id, created_at, updated_at
         ) VALUES (?, ?, ?, ?, ?, ?, ?, 'BOOKED', ?, ?, ?, ?)`
      ).run(
        affectedAppointmentId,
        tokenNumber,
        patientRow.id,
        patientRow.name,
        proposal.doctorId,
        proposal.newStartAt,
        proposal.newEndAt,
        proposal.note,
        sessionUser.id,
        nowIso,
        nowIso
      );

      db.prepare(
        `INSERT INTO change_logs (
           id, appointment_id, action, old_start, new_start,
           actor_role, actor_label, summary, created_at
         ) VALUES (?, ?, 'CREATED', NULL, ?, ?, ?, ?, ?)`
      ).run(
        `log-${randomUUID().slice(0, 8)}`,
        affectedAppointmentId,
        proposal.newStartAt,
        sessionUser.role,
        sessionUser.name,
        `Booked ${tokenNumber} for ${patientRow.name} with ${proposal.doctorName} on ${proposal.newFormatted}`,
        nowIso
      );
    } else if (proposal.action === "RESCHEDULE") {
      const existing = db
        .prepare(
          `SELECT id, token_number AS tokenNumber, patient_id AS patientId,
                  patient_name AS patientName, start_at AS startAt, status
           FROM appointments WHERE id = ?`
        )
        .get(proposal.targetAppointmentId) as
        | {
            id: string;
            tokenNumber: string;
            patientId: string;
            patientName: string;
            startAt: string;
            status: string;
          }
        | undefined;

      if (!existing || existing.status !== "BOOKED") {
        db.exec("ROLLBACK");
        return {
          ok: false,
          message: "The original appointment is no longer active.",
        };
      }
      if (
        existing.patientId !== sessionUser.id &&
        sessionUser.role !== "reception"
      ) {
        db.exec("ROLLBACK");
        return {
          ok: false,
          message: "You cannot reschedule another patient's appointment.",
        };
      }

      affectedAppointmentId = existing.id;

      db.prepare(
        `UPDATE appointments
         SET start_at = ?, end_at = ?, updated_at = ?
         WHERE id = ?`
      ).run(proposal.newStartAt, proposal.newEndAt, nowIso, existing.id);

      db.prepare(
        `INSERT INTO change_logs (
           id, appointment_id, action, old_start, new_start,
           actor_role, actor_label, summary, created_at
         ) VALUES (?, ?, 'RESCHEDULED', ?, ?, ?, ?, ?, ?)`
      ).run(
        `log-${randomUUID().slice(0, 8)}`,
        existing.id,
        existing.startAt,
        proposal.newStartAt,
        sessionUser.role,
        sessionUser.name,
        `Rescheduled ${existing.tokenNumber} (${existing.patientName}) with ${proposal.doctorName} from ${proposal.oldFormatted} to ${proposal.newFormatted}`,
        nowIso
      );
    } else if (proposal.action === "CANCEL") {
      const existing = db
        .prepare(
          `SELECT id, token_number AS tokenNumber, patient_id AS patientId,
                  patient_name AS patientName, start_at AS startAt, status
           FROM appointments WHERE id = ?`
        )
        .get(proposal.targetAppointmentId) as
        | {
            id: string;
            tokenNumber: string;
            patientId: string;
            patientName: string;
            startAt: string;
            status: string;
          }
        | undefined;

      if (!existing || existing.status !== "BOOKED") {
        db.exec("ROLLBACK");
        return {
          ok: false,
          message: "The appointment is already cancelled or not found.",
        };
      }
      if (
        existing.patientId !== sessionUser.id &&
        sessionUser.role !== "reception"
      ) {
        db.exec("ROLLBACK");
        return {
          ok: false,
          message: "You cannot cancel another patient's appointment.",
        };
      }

      affectedAppointmentId = existing.id;

      db.prepare(
        `UPDATE appointments SET status = 'CANCELLED', updated_at = ? WHERE id = ?`
      ).run(nowIso, existing.id);

      db.prepare(
        `INSERT INTO change_logs (
           id, appointment_id, action, old_start, new_start,
           actor_role, actor_label, summary, created_at
         ) VALUES (?, ?, 'CANCELLED', ?, NULL, ?, ?, ?, ?)`
      ).run(
        `log-${randomUUID().slice(0, 8)}`,
        existing.id,
        existing.startAt,
        sessionUser.role,
        sessionUser.name,
        `Cancelled ${existing.tokenNumber} (${existing.patientName}) with ${proposal.doctorName} on ${proposal.oldFormatted}`,
        nowIso
      );
    }

    db.prepare(
      `UPDATE pending_proposals SET status = 'CONFIRMED', resolved_at = ? WHERE id = ?`
    ).run(nowIso, proposal.id);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    if (isUniqueSlotViolation(err)) {
      const dateStr = proposal.newStartAt?.slice(0, 10) ?? getClinicToday();
      const alternatives = findNextAvailableSlots(proposal.doctorId, dateStr, 5);
      return {
        ok: false,
        conflict: true,
        message: `That slot (${proposal.newFormatted}) with ${proposal.doctorName} was just taken by another booking. Please choose one of the available alternatives.`,
        alternatives,
      };
    }
    throw err;
  }

  const saved = listAppointments().find((a) => a.id === affectedAppointmentId);
  const formattedSaved = saved
    ? { ...saved, formattedStart: formatFullClinicDateTime(saved.startAt) }
    : undefined;

  let message = "";
  if (proposal.action === "BOOK" && formattedSaved) {
    message = `Confirmed! Your appointment with ${formattedSaved.doctorName} (${formattedSaved.doctorSpecialty}, ${formattedSaved.roomNumber}) is booked for ${formattedSaved.formattedStart}. Token: ${formattedSaved.tokenNumber}.`;
  } else if (proposal.action === "RESCHEDULE" && formattedSaved) {
    message = `Confirmed! Your appointment (${formattedSaved.tokenNumber}) with ${formattedSaved.doctorName} has been rescheduled from ${proposal.oldFormatted} to ${formattedSaved.formattedStart}.`;
  } else if (formattedSaved) {
    message = `Confirmed! Your appointment (${formattedSaved.tokenNumber}) with ${formattedSaved.doctorName} on ${proposal.oldFormatted} has been cancelled.`;
  }

  return {
    ok: true,
    action: proposal.action,
    appointment: formattedSaved,
    message,
  };
}

export interface CancelChangeResult {
  ok: boolean;
  message: string;
}

/**
 * Tool 5b: cancel_change(proposalId, sessionUser)
 * Discards the pending proposal and leaves appointments untouched.
 */
export function cancel_change(
  proposalId: string,
  sessionUser: SessionUser
): CancelChangeResult {
  const db = ensureDatabaseSeeded();
  const proposal = getPendingProposalById(proposalId);

  if (!proposal) {
    return {
      ok: false,
      message: "No pending appointment change was found to discard.",
    };
  }

  if (
    proposal.sessionUserId !== sessionUser.id &&
    sessionUser.role !== "reception"
  ) {
    return {
      ok: false,
      message: "You are not authorized to cancel another user's proposal.",
    };
  }

  if (proposal.status !== "PENDING") {
    return {
      ok: true,
      message: "No changes were made to your appointments.",
    };
  }

  db.prepare(
    `UPDATE pending_proposals SET status = 'CANCELLED', resolved_at = ? WHERE id = ?`
  ).run(new Date().toISOString(), proposal.id);

  return {
    ok: true,
    message:
      "Understood — no changes were made. Your existing appointment remains unchanged.",
  };
}
