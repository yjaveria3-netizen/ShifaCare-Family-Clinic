import { randomUUID } from "node:crypto";
import {
  DOCTOR_SCHEDULES,
  generateDoctorSlotsForDate,
  getClinicNowIso,
  validateDoctorSlot,
} from "@/lib/clinic-schedule";
import { ensureDatabaseSeeded, DbUserRole } from "@/lib/db/seed";
import { verifyPassword } from "@/lib/db/password";

export class DoubleBookingError extends Error {
  readonly code = "DOUBLE_BOOKING_CONFLICT";
  constructor(doctorId: string, startAt: string) {
    super(`Slot ${startAt} for doctor ${doctorId} is already booked.`);
    this.name = "DoubleBookingError";
  }
}

export class SlotValidationError extends Error {
  readonly code = "INVALID_SLOT";
  constructor(message: string) {
    super(message);
    this.name = "SlotValidationError";
  }
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  role: DbUserRole;
  patientKey: string | null;
  doctorKey: string | null;
  createdAt: string;
}

export interface DoctorRecord {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  departmentCode: string;
  credentials: string;
  roomNumber: string;
  email: string;
  workingDays: number[];
  startTime: string;
  endTime: string;
  slotMinutes: number;
  feePkr: number;
}

export type AppointmentStatus = "BOOKED" | "CANCELLED";

export interface AppointmentRecord {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  doctorSpecialty: string;
  roomNumber: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRecord {
  id: string;
  sessionOrUserId: string;
  role: "user" | "assistant" | "system";
  content: string;
  proposalJson: Record<string, unknown> | null;
  createdAt: string;
}

export type ChangeLogAction = "CREATED" | "RESCHEDULED" | "CANCELLED" | "RESET";

export interface ChangeLogRecord {
  id: string;
  appointmentId: string | null;
  action: ChangeLogAction;
  oldStart: string | null;
  newStart: string | null;
  actorRole: string;
  actorLabel: string;
  summary: string;
  createdAt: string;
}

export function listUsers(): UserRecord[] {
  const db = ensureDatabaseSeeded();
  const rows = db
    .prepare(
      `SELECT id, email, name, role,
              patient_key AS patientKey, doctor_key AS doctorKey,
              created_at AS createdAt
       FROM users
       ORDER BY CASE role WHEN 'reception' THEN 1 WHEN 'patient' THEN 2 ELSE 3 END, name ASC`
    )
    .all() as unknown as UserRecord[];
  return rows.map((r) => ({ ...r }));
}

export function authenticateDemoUser(
  email: string,
  password: string
): UserRecord | null {
  const db = ensureDatabaseSeeded();
  const row = db
    .prepare(
      `SELECT id, email, password_hash AS passwordHash, name, role,
              patient_key AS patientKey, doctor_key AS doctorKey,
              created_at AS createdAt
       FROM users WHERE lower(email) = lower(?)`
    )
    .get(email.trim()) as
    | (UserRecord & { passwordHash: string })
    | undefined;

  if (!row || !verifyPassword(password, row.passwordHash)) {
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    patientKey: row.patientKey,
    doctorKey: row.doctorKey,
    createdAt: row.createdAt,
  };
}

export function listDoctors(): DoctorRecord[] {
  const db = ensureDatabaseSeeded();
  const rows = db
    .prepare(
      `SELECT id, user_id AS userId, name, specialty, department_code AS departmentCode,
              credentials, room_number AS roomNumber, email,
              working_days_json AS workingDaysJson, start_time AS startTime,
              end_time AS endTime, slot_minutes AS slotMinutes, fee_pkr AS feePkr
       FROM doctors
       ORDER BY room_number ASC`
    )
    .all() as Array<{
    id: string;
    userId: string;
    name: string;
    specialty: string;
    departmentCode: string;
    credentials: string;
    roomNumber: string;
    email: string;
    workingDaysJson: string;
    startTime: string;
    endTime: string;
    slotMinutes: number;
    feePkr: number;
  }>;

  return rows.map((r) => ({
    id: r.id,
    userId: r.userId,
    name: r.name,
    specialty: r.specialty,
    departmentCode: r.departmentCode,
    credentials: r.credentials,
    roomNumber: r.roomNumber,
    email: r.email,
    workingDays: JSON.parse(r.workingDaysJson) as number[],
    startTime: r.startTime,
    endTime: r.endTime,
    slotMinutes: r.slotMinutes,
    feePkr: r.feePkr,
  }));
}

export function listAppointments(filters?: {
  status?: AppointmentStatus;
  doctorId?: string;
  patientId?: string;
  dateStr?: string;
}): AppointmentRecord[] {
  const db = ensureDatabaseSeeded();
  const clauses: string[] = [];
  const params: string[] = [];

  if (filters?.status) {
    clauses.push("a.status = ?");
    params.push(filters.status);
  }
  if (filters?.doctorId) {
    clauses.push("a.doctor_id = ?");
    params.push(filters.doctorId);
  }
  if (filters?.patientId) {
    clauses.push("a.patient_id = ?");
    params.push(filters.patientId);
  }
  if (filters?.dateStr) {
    clauses.push("a.start_at LIKE ?");
    params.push(`${filters.dateStr}%`);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";

  const rows = db
    .prepare(
      `SELECT a.id, a.token_number AS tokenNumber,
              a.patient_id AS patientId,
              a.patient_name AS patientName,
              u.email AS patientEmail,
              a.doctor_id AS doctorId,
              d.name AS doctorName,
              d.specialty AS doctorSpecialty,
              d.room_number AS roomNumber,
              a.start_at AS startAt,
              a.end_at AS endAt,
              a.status, a.note,
              a.created_at AS createdAt,
              a.updated_at AS updatedAt
       FROM appointments a
       JOIN users u ON u.id = a.patient_id
       JOIN doctors d ON d.id = a.doctor_id
       ${whereSql}
       ORDER BY a.start_at ASC, a.token_number ASC`
    )
    .all(...params) as unknown as AppointmentRecord[];
  return rows.map((r) => ({ ...r }));
}

export function getDoctorAvailability(doctorId: string, dateStr: string) {
  const db = ensureDatabaseSeeded();
  const schedule = DOCTOR_SCHEDULES[doctorId];
  if (!schedule) {
    throw new SlotValidationError(`Unknown doctor "${doctorId}".`);
  }

  const allSlots = generateDoctorSlotsForDate(schedule, dateStr);
  const bookedRows = db
    .prepare(
      `SELECT start_at AS startAt
       FROM appointments
       WHERE doctor_id = ? AND status = 'BOOKED' AND start_at LIKE ?`
    )
    .all(doctorId, `${dateStr}%`) as Array<{ startAt: string }>;

  const bookedSet = new Set(bookedRows.map((row) => row.startAt));

  return allSlots.map((slot) => ({
    ...slot,
    available: !bookedSet.has(slot.startDatetime),
  }));
}

export interface CreateAppointmentInput {
  patientId: string;
  doctorId: string;
  dateStr: string;
  startTime: string;
  note?: string;
  actorRole?: DbUserRole;
  actorLabel?: string;
  actorUserId?: string;
}

function isUniqueConstraintError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("unique constraint failed") ||
    msg.includes("idx_appointments_active_slot")
  );
}

export function createAppointment(
  input: CreateAppointmentInput
): AppointmentRecord {
  const db = ensureDatabaseSeeded();
  const schedule = DOCTOR_SCHEDULES[input.doctorId];
  if (!schedule) {
    throw new SlotValidationError(`Unknown doctor "${input.doctorId}".`);
  }

  const validation = validateDoctorSlot(schedule, input.dateStr, input.startTime);
  if (!validation.valid || !validation.startDatetime || !validation.endDatetime) {
    throw new SlotValidationError(validation.reason || "Invalid slot.");
  }

  const patient = db
    .prepare("SELECT id, name, email, role FROM users WHERE id = ?")
    .get(input.patientId) as
    | { id: string; name: string; email: string; role: DbUserRole }
    | undefined;
  if (!patient) {
    throw new SlotValidationError("Patient account not found.");
  }

  const doctor = db
    .prepare("SELECT id, department_code AS departmentCode, name FROM doctors WHERE id = ?")
    .get(input.doctorId) as
    | { id: string; departmentCode: string; name: string }
    | undefined;
  if (!doctor) {
    throw new SlotValidationError("Doctor not found.");
  }

  const id = `appt-${randomUUID().slice(0, 8)}`;
  const nowIso = new Date().toISOString();

  db.exec("BEGIN IMMEDIATE");
  try {
    const seqRow = db
      .prepare("SELECT COUNT(*) AS count FROM appointments WHERE doctor_id = ?")
      .get(doctor.id) as { count: number };
    const nextNum = String(seqRow.count + 1).padStart(3, "0");
    const tokenNumber = `SC-${doctor.departmentCode}-${nextNum}-${randomUUID().slice(0, 3).toUpperCase()}`;

    db.prepare(
      `INSERT INTO appointments (
         id, token_number, patient_id, patient_name,
         doctor_id, start_at, end_at, status, note,
         created_by_user_id, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, 'BOOKED', ?, ?, ?, ?)`
    ).run(
      id,
      tokenNumber,
      patient.id,
      patient.name,
      doctor.id,
      validation.startDatetime,
      validation.endDatetime,
      input.note ?? "",
      input.actorUserId ?? patient.id,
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
      id,
      validation.startDatetime,
      input.actorRole ?? patient.role,
      input.actorLabel ?? patient.name,
      `Booked ${tokenNumber} for ${patient.name} with ${doctor.name} (${validation.startDatetime})`,
      nowIso
    );

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    if (isUniqueConstraintError(err)) {
      throw new DoubleBookingError(input.doctorId, validation.startDatetime);
    }
    throw err;
  }

  const created = listAppointments().find((a) => a.id === id);
  if (!created) {
    throw new Error("Appointment created but could not be reloaded.");
  }
  return created;
}

export function appendChatMessage(input: {
  sessionOrUserId: string;
  role: "user" | "assistant" | "system";
  content: string;
  proposalJson?: Record<string, unknown> | null;
}): ChatMessageRecord {
  const db = ensureDatabaseSeeded();
  const id = `msg-${randomUUID().slice(0, 8)}`;
  const createdAt = new Date().toISOString();

  db.prepare(
    `INSERT INTO chat_messages (id, session_or_user_id, role, content, proposal_json, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.sessionOrUserId,
    input.role,
    input.content,
    input.proposalJson ? JSON.stringify(input.proposalJson) : null,
    createdAt
  );

  return {
    id,
    sessionOrUserId: input.sessionOrUserId,
    role: input.role,
    content: input.content,
    proposalJson: input.proposalJson ?? null,
    createdAt,
  };
}

export function listChatMessages(sessionOrUserId?: string): ChatMessageRecord[] {
  const db = ensureDatabaseSeeded();
  const rows = (
    sessionOrUserId
      ? db
          .prepare(
            `SELECT id, session_or_user_id AS sessionOrUserId, role, content,
                    proposal_json AS proposalJson, created_at AS createdAt
             FROM chat_messages WHERE session_or_user_id = ? ORDER BY created_at ASC`
          )
          .all(sessionOrUserId)
      : db
          .prepare(
            `SELECT id, session_or_user_id AS sessionOrUserId, role, content,
                    proposal_json AS proposalJson, created_at AS createdAt
             FROM chat_messages ORDER BY created_at ASC`
          )
          .all()
  ) as Array<{
    id: string;
    sessionOrUserId: string;
    role: "user" | "assistant" | "system";
    content: string;
    proposalJson: string | null;
    createdAt: string;
  }>;

  return rows.map((r) => ({
    id: r.id,
    sessionOrUserId: r.sessionOrUserId,
    role: r.role,
    content: r.content,
    proposalJson: r.proposalJson
      ? (JSON.parse(r.proposalJson) as Record<string, unknown>)
      : null,
    createdAt: r.createdAt,
  }));
}

export function listChangeLogs(limit = 100): ChangeLogRecord[] {
  const db = ensureDatabaseSeeded();
  const rows = db
    .prepare(
      `SELECT id, appointment_id AS appointmentId, action,
              old_start AS oldStart, new_start AS newStart,
              actor_role AS actorRole, actor_label AS actorLabel,
              summary, created_at AS createdAt
       FROM change_logs
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(limit) as unknown as ChangeLogRecord[];
  return rows.map((r) => ({ ...r }));
}

export function getClinicDatabaseSnapshot() {
  ensureDatabaseSeeded();
  return {
    clinicNowIso: getClinicNowIso(),
    users: listUsers(),
    doctors: listDoctors(),
    appointments: listAppointments(),
    chatMessages: listChatMessages(),
    changeLogs: listChangeLogs(),
  };
}
