import type { DatabaseSync } from "node:sqlite";
import {
  buildKarachiIso,
  DOCTOR_SCHEDULES,
  getClinicNowIso,
  getClinicToday,
} from "@/lib/clinic-schedule";
import { getRawDatabase } from "@/lib/db/client";
import { hashPassword } from "@/lib/db/password";

export const DEMO_PASSWORD = "Demo123!";

export type DbUserRole = "patient" | "reception" | "doctor";

export interface SeedUser {
  id: string;
  email: string;
  name: string;
  role: DbUserRole;
  patientKey: string | null;
  doctorKey: string | null;
}

export interface SeedDoctor {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  departmentCode: "GP" | "DNT" | "PED";
  credentials: string;
  roomNumber: string;
  email: string;
  workingDays: readonly number[];
  startTime: string;
  endTime: string;
  slotMinutes: number;
  feePkr: number;
}

export interface SeedAppointment {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  dateStr: string;
  startTime: string;
  endTime: string;
  status: "BOOKED";
  note: string;
}

export const SEED_USERS: readonly SeedUser[] = [
  {
    id: "user-reception",
    email: "reception@shifacare.example",
    name: "Reception Desk",
    role: "reception",
    patientKey: null,
    doctorKey: null,
  },
  {
    id: "user-bilal",
    email: "bilal@shifacare.example",
    name: "Bilal Hassan",
    role: "patient",
    patientKey: "bilal",
    doctorKey: null,
  },
  {
    id: "user-usama",
    email: "usama@shifacare.example",
    name: "Usama Tariq",
    role: "patient",
    patientKey: "usama",
    doctorKey: null,
  },
  {
    id: "user-rabia",
    email: "rabia@shifacare.example",
    name: "Rabia Anwar",
    role: "patient",
    patientKey: "rabia",
    doctorKey: null,
  },
  {
    id: "user-hira",
    email: "hira@shifacare.example",
    name: "Hira Siddiqui",
    role: "patient",
    patientKey: "hira",
    doctorKey: null,
  },
  {
    id: "user-dr-nadia",
    email: "nadia@shifacare.example",
    name: "Dr. Nadia Rehman",
    role: "doctor",
    patientKey: null,
    doctorKey: "dr-nadia-rehman",
  },
  {
    id: "user-dr-kashif",
    email: "kashif@shifacare.example",
    name: "Dr. Kashif Mir",
    role: "doctor",
    patientKey: null,
    doctorKey: "dr-kashif-mir",
  },
  {
    id: "user-dr-amna",
    email: "amna@shifacare.example",
    name: "Dr. Amna Farooq",
    role: "doctor",
    patientKey: null,
    doctorKey: "dr-amna-farooq",
  },
] as const;

export const SEED_DOCTORS: readonly SeedDoctor[] = [
  {
    id: "dr-nadia-rehman",
    userId: "user-dr-nadia",
    name: "Dr. Nadia Rehman",
    specialty: "General Physician",
    departmentCode: "GP",
    credentials: "MBBS, FCPS (Family Medicine)",
    roomNumber: "OPD Room 01",
    email: "nadia@shifacare.example",
    workingDays: DOCTOR_SCHEDULES["dr-nadia-rehman"].workingDays,
    startTime: DOCTOR_SCHEDULES["dr-nadia-rehman"].startTime,
    endTime: DOCTOR_SCHEDULES["dr-nadia-rehman"].endTime,
    slotMinutes: DOCTOR_SCHEDULES["dr-nadia-rehman"].slotMinutes,
    feePkr: 2000,
  },
  {
    id: "dr-kashif-mir",
    userId: "user-dr-kashif",
    name: "Dr. Kashif Mir",
    specialty: "Dentist",
    departmentCode: "DNT",
    credentials: "BDS, FCPS (Operative Dentistry)",
    roomNumber: "Dental Suite 02",
    email: "kashif@shifacare.example",
    workingDays: DOCTOR_SCHEDULES["dr-kashif-mir"].workingDays,
    startTime: DOCTOR_SCHEDULES["dr-kashif-mir"].startTime,
    endTime: DOCTOR_SCHEDULES["dr-kashif-mir"].endTime,
    slotMinutes: DOCTOR_SCHEDULES["dr-kashif-mir"].slotMinutes,
    feePkr: 2500,
  },
  {
    id: "dr-amna-farooq",
    userId: "user-dr-amna",
    name: "Dr. Amna Farooq",
    specialty: "Paediatrician",
    departmentCode: "PED",
    credentials: "MBBS, FCPS (Paediatrics)",
    roomNumber: "OPD Room 03",
    email: "amna@shifacare.example",
    workingDays: DOCTOR_SCHEDULES["dr-amna-farooq"].workingDays,
    startTime: DOCTOR_SCHEDULES["dr-amna-farooq"].startTime,
    endTime: DOCTOR_SCHEDULES["dr-amna-farooq"].endTime,
    slotMinutes: DOCTOR_SCHEDULES["dr-amna-farooq"].slotMinutes,
    feePkr: 2200,
  },
] as const;

/**
 * Exact 3 initial BOOKED appointments per PRD.md §3.
 * Hira Siddiqui starts with 0 appointments.
 */
export const SEED_APPOINTMENTS: readonly SeedAppointment[] = [
  {
    id: "appt-seed-bilal",
    tokenNumber: "SC-GP-001",
    patientId: "user-bilal",
    patientName: "Bilal Hassan",
    doctorId: "dr-nadia-rehman",
    dateStr: "2026-12-17", // Thu 17 Dec 2026
    startTime: "11:00",
    endTime: "11:30",
    status: "BOOKED",
    note: "",
  },
  {
    id: "appt-seed-usama",
    tokenNumber: "SC-DNT-001",
    patientId: "user-usama",
    patientName: "Usama Tariq",
    doctorId: "dr-kashif-mir",
    dateStr: "2026-12-16", // Wed 16 Dec 2026
    startTime: "16:00",
    endTime: "16:30",
    status: "BOOKED",
    note: "",
  },
  {
    id: "appt-seed-rabia",
    tokenNumber: "SC-PED-001",
    patientId: "user-rabia",
    patientName: "Rabia Anwar",
    doctorId: "dr-amna-farooq",
    dateStr: "2026-12-17", // Thu 17 Dec 2026
    startTime: "11:00",
    endTime: "11:30",
    status: "BOOKED",
    note: "for her child",
  },
] as const;

function writeExactSeedRecords(db: DatabaseSync): void {
  const clinicNow = getClinicNowIso();

  const upsertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, name, role, patient_key, doctor_key, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      email = excluded.email,
      password_hash = excluded.password_hash,
      name = excluded.name,
      role = excluded.role,
      patient_key = excluded.patient_key,
      doctor_key = excluded.doctor_key
  `);

  for (const user of SEED_USERS) {
    const passwordHash = hashPassword(DEMO_PASSWORD, `shifacare_${user.id}`);
    upsertUser.run(
      user.id,
      user.email.toLowerCase(),
      passwordHash,
      user.name,
      user.role,
      user.patientKey,
      user.doctorKey,
      clinicNow
    );
  }

  const upsertDoctor = db.prepare(`
    INSERT INTO doctors (
      id, user_id, name, specialty, department_code, credentials, room_number,
      email, working_days_json, start_time, end_time, slot_minutes, fee_pkr, created_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      user_id = excluded.user_id,
      name = excluded.name,
      specialty = excluded.specialty,
      department_code = excluded.department_code,
      credentials = excluded.credentials,
      room_number = excluded.room_number,
      email = excluded.email,
      working_days_json = excluded.working_days_json,
      start_time = excluded.start_time,
      end_time = excluded.end_time,
      slot_minutes = excluded.slot_minutes,
      fee_pkr = excluded.fee_pkr
  `);

  for (const doc of SEED_DOCTORS) {
    upsertDoctor.run(
      doc.id,
      doc.userId,
      doc.name,
      doc.specialty,
      doc.departmentCode,
      doc.credentials,
      doc.roomNumber,
      doc.email.toLowerCase(),
      JSON.stringify(doc.workingDays),
      doc.startTime,
      doc.endTime,
      doc.slotMinutes,
      doc.feePkr,
      clinicNow
    );
  }

  const insertAppointment = db.prepare(`
    INSERT INTO appointments (
      id, token_number, patient_id, patient_name,
      doctor_id, start_at, end_at, status, note,
      created_by_user_id, created_at, updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const appt of SEED_APPOINTMENTS) {
    insertAppointment.run(
      appt.id,
      appt.tokenNumber,
      appt.patientId,
      appt.patientName,
      appt.doctorId,
      buildKarachiIso(appt.dateStr, appt.startTime),
      buildKarachiIso(appt.dateStr, appt.endTime),
      appt.status,
      appt.note,
      "user-reception",
      clinicNow,
      clinicNow
    );
  }
}

export interface ResetDemoResult {
  clinicToday: string;
  clinicNowIso: string;
  usersCount: number;
  doctorsCount: number;
  appointmentsCount: number;
  chatMessagesCount: number;
  changeLogsCount: number;
}

/**
 * Ensures initial seed data exists on first boot without overwriting persisted user state.
 */
export function ensureDatabaseSeeded(): DatabaseSync {
  const db = getRawDatabase();
  const row = db
    .prepare("SELECT COUNT(*) AS count FROM users")
    .get() as { count: number };

  if (row.count === 0) {
    resetDemoData();
  }
  return db;
}

/**
 * Deletes all appointments, pending proposals, chat messages, and change logs,
 * then restores the exact 8 demo users, 3 doctors, and 3 BOOKED appointments atomically.
 */
export function resetDemoData(): ResetDemoResult {
  const db = getRawDatabase();

  db.exec("BEGIN IMMEDIATE");
  try {
    db.exec("DELETE FROM pending_proposals;");
    db.exec("DELETE FROM change_logs;");
    db.exec("DELETE FROM chat_messages;");
    db.exec("DELETE FROM appointments;");
    db.exec("DELETE FROM doctors;");
    db.exec("DELETE FROM users;");

    writeExactSeedRecords(db);

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const usersCount = (
    db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }
  ).count;
  const doctorsCount = (
    db.prepare("SELECT COUNT(*) AS count FROM doctors").get() as { count: number }
  ).count;
  const appointmentsCount = (
    db.prepare("SELECT COUNT(*) AS count FROM appointments").get() as {
      count: number;
    }
  ).count;
  const chatMessagesCount = (
    db.prepare("SELECT COUNT(*) AS count FROM chat_messages").get() as {
      count: number;
    }
  ).count;
  const changeLogsCount = (
    db.prepare("SELECT COUNT(*) AS count FROM change_logs").get() as {
      count: number;
    }
  ).count;

  return {
    clinicToday: getClinicToday(),
    clinicNowIso: getClinicNowIso(),
    usersCount,
    doctorsCount,
    appointmentsCount,
    chatMessagesCount,
    changeLogsCount,
  };
}
