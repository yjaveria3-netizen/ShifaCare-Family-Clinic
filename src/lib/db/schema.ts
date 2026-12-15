import type { DatabaseSync } from "node:sqlite";

/**
 * ShifaCare Family Clinic SQLite Schema — aligned strictly to TRD.md §3.
 */
export const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('patient', 'reception', 'doctor')),
  patient_key TEXT,
  doctor_key TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS doctors (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  specialty TEXT NOT NULL,
  department_code TEXT NOT NULL,
  credentials TEXT NOT NULL,
  room_number TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  working_days_json TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  slot_minutes INTEGER NOT NULL DEFAULT 30,
  fee_pkr INTEGER NOT NULL DEFAULT 2000,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  token_number TEXT NOT NULL UNIQUE,
  patient_id TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  doctor_id TEXT NOT NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'BOOKED' CHECK (status IN ('BOOKED', 'CANCELLED')),
  note TEXT NOT NULL DEFAULT '',
  created_by_user_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Database-level guarantee (TRD.md §3): two active BOOKED rows can never share (doctor_id, start_at),
-- even under concurrent confirmations. Cancelled appointments free the slot cleanly.
CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_active_slot
  ON appointments (doctor_id, start_at)
  WHERE status = 'BOOKED';

CREATE INDEX IF NOT EXISTS idx_appointments_patient
  ON appointments (patient_id, start_at);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor_date
  ON appointments (doctor_id, start_at);

CREATE TABLE IF NOT EXISTS chat_messages (
  id TEXT PRIMARY KEY,
  session_or_user_id TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  proposal_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_messages_session
  ON chat_messages (session_or_user_id, created_at);

CREATE TABLE IF NOT EXISTS change_logs (
  id TEXT PRIMARY KEY,
  appointment_id TEXT,
  action TEXT NOT NULL CHECK (action IN ('CREATED', 'RESCHEDULED', 'CANCELLED', 'RESET')),
  old_start TEXT,
  new_start TEXT,
  actor_role TEXT NOT NULL,
  actor_label TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_change_logs_created
  ON change_logs (created_at DESC);

CREATE TABLE IF NOT EXISTS pending_proposals (
  id TEXT PRIMARY KEY,
  session_user_id TEXT NOT NULL,
  patient_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('BOOK', 'RESCHEDULE', 'CANCEL')),
  target_appointment_id TEXT,
  doctor_id TEXT NOT NULL,
  old_start_at TEXT,
  old_end_at TEXT,
  new_start_at TEXT,
  new_end_at TEXT,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED')),
  summary_text TEXT NOT NULL,
  created_at TEXT NOT NULL,
  resolved_at TEXT,
  FOREIGN KEY (session_user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_pending_proposals_user_status
  ON pending_proposals (session_user_id, status, created_at DESC);
`;

export function applySchema(db: DatabaseSync): void {
  // Detect legacy pre-TRD column names (e.g. appointments.start_datetime) and migrate cleanly
  const apptCols = db
    .prepare("PRAGMA table_info(appointments)")
    .all() as Array<{ name: string }>;
  const hasLegacySchema =
    apptCols.length > 0 && !apptCols.some((c) => c.name === "start_at");

  if (hasLegacySchema) {
    db.exec(`
      PRAGMA foreign_keys = OFF;
      DROP TABLE IF EXISTS pending_proposals;
      DROP TABLE IF EXISTS change_logs;
      DROP TABLE IF EXISTS chat_messages;
      DROP TABLE IF EXISTS appointments;
      DROP TABLE IF EXISTS doctors;
      DROP TABLE IF EXISTS users;
      PRAGMA foreign_keys = ON;
    `);
  }

  db.exec(SCHEMA_SQL);
}
