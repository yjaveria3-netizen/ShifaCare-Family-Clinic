export { getRawDatabase, closeDatabase, resolveDatabasePath } from "@/lib/db/client";
export { applySchema, SCHEMA_SQL } from "@/lib/db/schema";
export { hashPassword, verifyPassword } from "@/lib/db/password";
export {
  DEMO_PASSWORD,
  SEED_USERS,
  SEED_DOCTORS,
  SEED_APPOINTMENTS,
  ensureDatabaseSeeded,
  resetDemoData,
} from "@/lib/db/seed";
export type {
  DbUserRole,
  SeedUser,
  SeedDoctor,
  SeedAppointment,
  ResetDemoResult,
} from "@/lib/db/seed";
export {
  DoubleBookingError,
  SlotValidationError,
  listUsers,
  authenticateDemoUser,
  listDoctors,
  listAppointments,
  getDoctorAvailability,
  createAppointment,
  appendChatMessage,
  listChatMessages,
  listChangeLogs,
  getClinicDatabaseSnapshot,
} from "@/lib/db/repository";
export type {
  UserRecord,
  DoctorRecord,
  AppointmentStatus,
  AppointmentRecord,
  ChatMessageRecord,
  ChangeLogAction,
  ChangeLogRecord,
  CreateAppointmentInput,
} from "@/lib/db/repository";
